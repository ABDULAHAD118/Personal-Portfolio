---
title: 'Inside CliqBot, a RAG assistant that waits for a doctor'
seoTitle: "Building a RAG Chatbot That Waits for a Doctor's Approval"
description: 'How an AI assistant inside Zoho Cliq reads messages and scanned files, retrieves approved answers, and keeps a doctor in the loop before replying.'
date: '2026-11-16'
updated: '2026-12-07'
tags: ['AI', 'RAG', 'AdonisJS', 'PostgreSQL']
cover: '/work/banners/cliqbot.jpg'
coverAlt: 'CliqBot assistant, admin dashboard and mobile approval app'
takeaways:
  - 'CliqBot drafts answers inside Zoho Cliq, but a doctor must approve each one before it is sent.'
  - 'Only approved answers enter pgvector memory, so retrieval improves instead of repeating guesses.'
  - 'Most of the work is operational: OCR quality, provider adapters, visible queues and an approval audit trail.'
faq:
  - question: 'What is CliqBot?'
    answer: "CliqBot is an AI assistant inside a clinic's Zoho Cliq workspace. It reads messages and scanned documents, retrieves previously approved answers from a pgvector index, drafts a response and sends it to a doctor's phone for approval. Only approved answers reach the channel and the memory index."
  - question: 'Why does CliqBot require doctor approval?'
    answer: 'A wrong answer in a clinic is a liability, not a bad demo. Making approval mandatory turns every answer into a job with a state, lets the model fail safely and keeps unverified guesses out of the retrieval set. It also creates a record of who approved what, when and whether they edited it.'
  - question: 'How does CliqBot handle scanned documents?'
    answer: 'Images and PDFs go through OCR before retrieval. Tesseract is the default, with Google Vision or AWS Textract available for harder documents. The pipeline checks whether OCR quality is good enough and tells the doctor when it is not, instead of passing noise to the model.'
draft: false
---

A clinic does not need an AI that is usually right. It needs one that is accountable. That was the constraint behind CliqBot, an assistant I built for Home Doctor USA inside their Zoho Cliq workspace.

Doctors were answering the same operational questions all day, often while looking at a scanned document someone had dropped into a channel. The obvious pitch was "let a model answer". The obvious problem was that a wrong answer in a clinic is not a bad demo, it is a liability. So CliqBot does draft answers, but a doctor approves them, and every approval becomes memory the assistant can reuse.

## The flow, end to end

A message arrives in a Cliq channel or a file is uploaded. The bot reacts in four steps:

1. **Read the input.** Text is taken as-is. Images and PDFs go through OCR, with Tesseract as the default and Google Vision or AWS Textract available when a document needs better accuracy.
2. **Find what the clinic already knows.** The message is embedded and matched against a pgvector index of previously approved doctor answers.
3. **Draft an answer.** The best matches become context for the model, along with the question. Providers are swappable: OpenAI, Anthropic, Gemini, or a local Ollama model for testing.
4. **Ask for approval.** The draft goes to a Flutter app on the doctor's phone as a push notification. Approve, edit or reject.

Only an approved answer is sent back into Cliq, and only an approved answer is written into the memory index.

<figure class="post-figure">
    <img src="/work/cliqbot.jpg" alt="The CliqBot admin dashboard showing queue health, conversations and AI provider settings" />
    <figcaption>The admin dashboard: conversations, queue health, approvals and provider settings in one place.</figcaption>
</figure>

## Why approval was the architecture, not a feature

The tempting shortcut is to let the model answer and add a thumbs-up button later. That inverts the trust model. If the default path is "answer first, review later", the clinic is already exposed by the time anyone notices.

Making approval mandatory changes the design:

- **The queue is the product.** Answers are jobs with a state: drafted, waiting, approved, rejected. The chat integration becomes a thin layer over that queue.
- **The model can fail safely.** If a provider times out or returns something unusable, the job can be retried or reassigned. The user sees "a doctor is reviewing this" instead of a broken answer.
- **Memory gets better on purpose.** Because only approved answers are embedded, the retrieval set does not fill up with plausible guesses. Review is both a safety gate and a data-quality gate.

That last point matters more than it sounds. A RAG system is only as good as what it retrieves. If you index every draft, you teach the assistant to repeat its own mistakes at higher confidence.

## The unglamorous parts

Most of the work was not the model call.

**OCR is a product surface.** A scanned referral letter photographed at an angle is not text yet. The pipeline has to decide whether OCR quality is good enough, and when it is not, tell the doctor instead of feeding noise into the model.

**Providers are not interchangeable.** Prompt formats, token limits, streaming behaviour and error shapes all differ. A small adapter per provider kept the rest of the system from caring.

**Queues need to be visible.** BullMQ and Redis handle retries and backpressure, but the admin dashboard also shows how many jobs are waiting, how long they have waited and where they failed. A queue you cannot see is a queue you cannot trust.

**Approval needs a paper trail.** Who approved what, when, and whether they edited it. That is ordinary database work, and it is what makes the assistant auditable later.

## What I would change

Two things.

First, I would measure retrieval quality separately from answer quality. Right now a bad answer can come from bad retrieval or a bad generation, and the approval queue does not tell you which. Labelling a small set of questions with the expected source document would make that visible.

Second, I would let doctors correct an answer once and reuse that correction as the preferred response for similar questions, rather than only editing the single reply. That is the same idea as approval memory, applied at the answer level instead of the document level.

## The takeaway

If you are adding AI to a workflow where mistakes are expensive, the interesting engineering is the state machine around the model: what gets drafted, who can approve it, what gets remembered, and how you can prove it later. The prompt is the easy part.

See the full [CliqBot case study](/work/cliqbot), or read how I [build AI features](/services/ai-integration) for clients.
