---
title: 'Why the approval queue is the architecture in human-in-the-loop RAG'
seoTitle: 'Human in the Loop RAG With pgvector, a Practical Build Guide'
description: 'A practical design for RAG where a person approves every answer: a pgvector schema, a job state machine, retrieval over approved memory and an audit trail.'
date: '2026-12-07'
tags: ['AI', 'RAG', 'pgvector', 'PostgreSQL', 'Node.js']
cover: '/work/cliqbot.jpg'
coverAlt: 'The CliqBot admin dashboard showing conversations, queue health, approvals and AI provider settings'
takeaways:
  - 'Approval is a state machine, not a button: answers move through drafted, waiting, approved, rejected and sent, and only approved answers are embedded.'
  - 'One unique constraint plus an idempotent embed job keeps the memory index clean when approvals are retried or processed twice.'
  - 'Retrieval quality and answer quality are separate problems; log both or you will tune the wrong one.'
faq:
  - question: 'When should a RAG system require human approval?'
    answer: 'When a wrong answer costs more than a review: clinical advice, legal or financial guidance, anything that leaves the company as a commitment, or any workflow where you need a named person accountable for the response. If a bad answer is cheap and easy to correct, approval mostly adds latency.'
  - question: 'Should rejected answers be stored in the vector index?'
    answer: 'No. Store the rejected draft and the reason in the job record for auditing, but never embed it as a trusted answer. Indexing drafts teaches retrieval to surface the system’s own mistakes with the same confidence as an approved response.'
  - question: 'How do you stop retrieval quality from degrading over time?'
    answer: 'Write only approved and corrected answers to memory, keep a unique record per source job so replays cannot duplicate entries, and review a labelled sample of questions against the source they should retrieve. Track approval edits as a signal that the retrieved context was missing something.'
---

A clinic does not need an AI that is usually right. It needs an AI that can be held to account. That constraint is what shaped [CliqBot](/work/cliqbot), an assistant I built for Home Doctor USA inside their Zoho Cliq workspace, and it is the part most RAG tutorials skip.

The usual demo is short: embed some documents, retrieve the closest chunks, ask a model to answer. That works when the cost of a wrong answer is a shrug. It stops working when the answer goes to a patient, a customer, or a regulator.

The fix is not a better prompt. It is a state machine around the model: what gets drafted, who can approve it, what gets remembered, and how you prove later what happened. This post walks through that design with the schema and code I would use again.

<figure class="post-figure">
    <img src="/work/cliqbot/doctor-phone.jpg" alt="A doctor in a white coat taking a call at his desk, with a laptop and patient notes in front of him" />
    <figcaption>The reviewer is usually mid-shift, on a phone, with someone waiting. The approval flow has to fit that, not a desktop dashboard. Photo: <a href="https://unsplash.com/@silverkblack">Vitaly Gariev</a> on Unsplash.</figcaption>
</figure>

## Why answer-first RAG fails in high-stakes workflows

An answer-first system has one path: question in, answer out. Adding a thumbs-up button afterwards does not change the trust model, because by the time someone clicks it, the answer has already been sent.

There are three specific failure modes:

- **A plausible wrong answer becomes a trusted source.** If drafts are embedded, the next retrieval is more likely to repeat the same mistake, now with a citation.
- **Failures have no state.** When a provider times out, you cannot tell whether the answer was never generated, generated and lost, or sent twice. There is nothing to retry.
- **Nobody owns the output.** Without an approval record, you cannot answer “who signed off on this?” a month later.

Making approval mandatory turns each answer into a job with a lifecycle. That single change gives you retries, auditability and a clean write path into memory.

<figure class="post-figure">
    <img src="/work/cliqbot/approval-flow.png" alt="Eight-stage human-in-the-loop RAG flow: input, OCR gate, embedding, pgvector retrieval, LLM draft, approval queue, doctor review and approved memory" />
    <figcaption>The approval gate sits between the model and both destinations: the conversation and the memory index.</figcaption>
</figure>

## Model the answer as a job, not a message

The database is the design. If you get the tables right, the rest is bookkeeping.

```sql
create extension if not exists vector;

create type answer_status as enum (
  'drafted', 'waiting', 'approved', 'rejected', 'sent'
);

create table answer_jobs (
  id              uuid primary key default gen_random_uuid(),
  conversation_id text not null,
  question        text not null,
  draft           text,
  final_text      text,
  status          answer_status not null default 'drafted',
  provider        text not null,
  reviewer_id     uuid references users(id),
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table answer_memory (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null unique references answer_jobs(id),
  question    text not null,
  answer      text not null,
  embedding   vector(1536) not null,
  approved_by uuid references users(id),
  approved_at timestamptz not null
);

create index answer_memory_embedding_idx
  on answer_memory using hnsw (embedding vector_cosine_ops);
```

Two details matter more than they look.

`job_id` is **unique**. That one constraint is the difference between a memory index and a memory index with duplicates from every retried job. The embed worker can run twice; the database refuses the second write.

`final_text` is separate from `draft`. A doctor who edits an answer is producing the version that should be remembered, so store both and embed the edited one. The diff between them is also the most useful quality signal you will get.

## The transition table is the safety property

Status columns drift when any route can update them. Make the allowed moves explicit and enforce them in one function.

```ts
type Status = 'drafted' | 'waiting' | 'approved' | 'rejected' | 'sent';

const allowed: Record<Status, Status[]> = {
    drafted: ['waiting', 'rejected'],
    waiting: ['approved', 'rejected'],
    approved: ['sent'],
    rejected: [],
    sent: [],
};

export async function transition(
    id: string,
    from: Status,
    to: Status,
    patch: Record<string, unknown> = {}
) {
    if (!allowed[from].includes(to)) {
        throw new Error(`Illegal transition ${from} -> ${to}`);
    }

    const [row] = await db('answer_jobs')
        .where({ id, status: from })
        .update({ ...patch, status: to, updated_at: new Date() })
        .returning('*');

    // Zero rows means someone else already moved the job.
    if (!row) throw new ConflictError('Job changed while you were reviewing it');
    return row;
}
```

The `where status = from` clause is optimistic locking. Two devices approving the same job at once is not hypothetical; it happens the moment a doctor has a phone and a laptop open. The second request loses cleanly instead of sending a second message.

Approval runs in a transaction that writes the decision, then queues the embedding work. The queue call is outside the transaction, and the worker is idempotent because of the unique `job_id`, so a crash between the two is recoverable.

## Retrieve only what a person approved

Retrieval is a plain SQL query, and that is a feature. You can read it, explain it and test it without a framework.

```sql
select
  question,
  answer,
  1 - (embedding <=> $1) as score
from answer_memory
where 1 - (embedding <=> $1) > 0.78
order by embedding <=> $1
limit 5;
```

Three notes from using this in practice:

- **Use the same embedding model for writes and reads.** Changing models means re-embedding the whole table; store the model name on the row so you can migrate in batches instead of guessing.
- **Treat the threshold as data, not a constant.** `0.78` came from looking at real questions and their best match. Cosine similarity is not correctness, and the right cut-off differs by domain and model.
- **Send the score, not just the text.** If the best match is weak, the prompt should say so. A model that knows the context is thin is more likely to hedge, which is exactly what you want in a draft a person will review.

The context you pass to the model should include the matched question and its approved answer, not a pile of unrelated chunks. Pairs are compact and they carry the voice the clinic already approved.

## Gate the input before you gate the output

A scanned referral photographed at an angle is not text yet. If OCR returns noise, no amount of retrieval or prompting will save the answer, and the reviewer spends their time rejecting garbage.

<figure class="post-figure">
    <img src="/work/cliqbot/paper-scanner.jpg" alt="A pile of folded and crumpled printed pages resting on top of an office printer" />
    <figcaption>Paper arrives folded, photographed and partly legible. The OCR gate is there because the input is the first failure point, not the model. Photo: <a href="https://unsplash.com/@brett_jordan">Brett Jordan</a> on Unsplash.</figcaption>
</figure>

Run a cheap quality check before the job reaches a person:

- minimum character count for the detected language;
- ratio of letters and digits to punctuation and symbols;
- OCR engine confidence, when the engine exposes it;
- whether the extracted text contains any of the expected field labels.

If the check fails, move the job to a state that asks for a better photo instead of drafting an answer. In CliqBot, images and PDFs go through Tesseract by default, with Google Vision or AWS Textract available for documents that need better accuracy. The product decision is not “which OCR is best”; it is “tell the doctor when the input is bad”.

## Providers are adapters, not architecture

Every provider differs in prompt format, token limits, streaming, retry behaviour and error shape. Keep that variance in one place.

```ts
export type Draft = { text: string; model: string; tokens: number };

export interface AnswerProvider {
    name: string;
    draft(input: {
        question: string;
        context: { question: string; answer: string; score: number }[];
    }): Promise<Draft>;
}
```

The job table stores `provider` and `model` per draft. When an answer is later questioned, you can see which model produced it. When a provider has an outage, you switch the adapter, not the workflow.

This is also where cost control lives. Retrieval usually shrinks the prompt a lot; the approved answer pairs are shorter than raw documents and more relevant than semantic chunks. Log tokens per job from day one, because the first invoice is a bad time to discover a retry loop.

## The audit trail is a table, not a status field

A status field tells you where a job is now. It cannot tell you how it got there. For anything with a reviewer, keep an append-only events table:

```sql
create table answer_events (
  id         bigserial primary key,
  job_id     uuid not null references answer_jobs(id),
  actor_id   uuid references users(id),
  action     text not null,
  detail     jsonb not null default '{}',
  created_at timestamptz not null default now()
);
```

Write an event on draft, queue, approve, edit, reject and send. Store the edit distance or the previous text in `detail` for edits. This is ordinary database work and it is what makes the system defensible six months later, when the question is not “does it work” but “what did it say on the fourteenth”.

## What this costs

Human review adds latency, and pretending otherwise leads to bad UX. Design for it:

- Tell the user a person is reviewing, with an expected window, instead of showing a fake typing indicator.
- Send the draft to the reviewer’s phone with the source context attached, so approval takes seconds rather than a trip to a dashboard.
- Make editing the default path, not a hidden option. The edited answer is the training signal.
- Batch low-urgency questions; interrupt for the ones that are blocking someone.

<figure class="post-figure">
    <img src="/work/cliqbot/review-documents.jpg" alt="Two people reviewing a printed form together at a table, with a phone and laptop nearby" />
    <figcaption>Review is real work, not a thumbs-up. Give the reviewer the source, the draft and a fast edit path in one place. Photo: <a href="https://unsplash.com/@sixtynice">Olena Kholina</a> on Unsplash.</figcaption>
</figure>

The economics are simple. Approval is worth it when the cost of one bad answer exceeds the cost of the reviews. For a clinic, that is obviously true. For an internal wiki search, it usually is not, and you should skip the queue.

## What I would measure

Two numbers, kept separate:

- **Retrieval hit rate.** For a labelled sample of questions, did the correct approved answer appear in the top results? If not, the problem is the index or the query, not the prompt.
- **Answer quality after retrieval.** Given the right context, was the draft acceptable, edited or rejected? This tells you whether to work on generation or on the context.

Then watch the operational signals: rejection rate by category, median time to approval, and how often a reviewer edits. A rising edit rate usually means retrieval is returning something adjacent but not the answer.

## When not to use human-in-the-loop RAG

Skip the approval queue when answers are low-stakes and easy to correct, when the volume makes review impossible, or when the real requirement is a deterministic lookup that should not involve a model at all.

Use it when the answer leaves the building as advice, a commitment or a clinical note, and when you need a person’s name attached to it. In those cases the queue is not overhead. It is the part that makes the system usable.

The prompt is the easy part. The state machine, the clean memory index and the audit trail are the work.

If you are adding AI to a workflow where a wrong answer is expensive, see how I [build AI integrations](/services/ai-integration), or read the [CliqBot case study](/work/cliqbot) and the [full build story](/blog/inside-cliqbot-rag-assistant-doctor-approval).
