---
title: 'What building an AI farming app taught me about shipping for real users'
seoTitle: 'What Shipping an Urdu AI App Taught Me About Real Users'
description: 'Notes from Zabaan-e-Kissan, my final year project: designing an Urdu-first AI assistant for farmers, and the constraints that changed how I build software.'
date: '2026-12-07'
updated: '2026-12-07'
tags: ['AI', 'React Native', 'FastAPI']
cover: '/work/banners/zabaan-e-kissan.jpg'
coverAlt: 'Zabaan-e-Kissan disease detection, AI chat and crop price screens'
takeaways:
  - 'Zabaan-e-Kissan is an Urdu-first Android app: photo diagnosis, voice chat and city crop prices.'
  - 'The model is a Keras classifier trained on 17 wheat, rice, corn, potato and sugarcane disease classes.'
  - 'The parts that matter most sit around the model: confidence, offline history, slow networks and plain-language guidance.'
faq:
  - question: 'What is Zabaan-e-Kissan?'
    answer: 'Zabaan-e-Kissan is an Urdu-first Android app that helps farmers diagnose crop diseases from a photo, ask questions by voice and check local crop prices. It was my final year project and uses a Keras image classifier, a FastAPI backend and a React Native interface.'
  - question: 'How does the crop disease detection work?'
    answer: 'A farmer photographs an affected leaf. The image goes to a Keras classifier trained on 17 classes across wheat, rice, corn, potato and sugarcane. The app returns a likely disease, a confidence score, severity, treatment steps and prevention advice, so the result is guidance rather than a bare label.'
  - question: 'Does the app work without an internet connection?'
    answer: 'Partly. Scan history is stored in SQLite on the phone, so earlier diagnoses can be reopened offline. New photo analysis, voice chat and live crop prices need the network. The download site is a static Next.js build, so farmers can still reach it when the API is down.'
draft: false
---

Most AI demos are built for the person demoing them. A clean photo, a fast connection, a question typed in perfect English. Zabaan-e-Kissan started from the opposite direction: a farmer in a field, holding a phone, asking a question in Urdu about a crop that is already losing leaves.

That difference shaped almost every technical decision in the project.

## Start with the person, not the model

The app is for farmers in Pakistan who may not read English comfortably and may not be able to reach an agriculture expert before a disease spreads. So the first requirement was not "add a model". It was: let someone get a useful answer, in their language, on an ordinary Android phone.

The system ended up with three parts:

- A React Native app built with Expo, with a full Urdu and English interface
- A FastAPI backend that serves the image model, the chatbot, speech-to-text and price data
- A Next.js site where farmers download the Android build

The model is a Keras image classifier trained on 17 classes across wheat, rice, corn, potato and sugarcane. But the model is only one step in the flow. A photo becomes a diagnosis, the diagnosis becomes a report with severity, treatment and prevention advice, and the report has to be readable by someone standing in a field.

<figure class="post-figure post-figure--pair">
    <img src="/education/screens/en-scan.jpg" alt="Zabaan-e-Kissan scanning a crop leaf and reporting a diagnosis with confidence" />
    <img src="/education/screens/ur-chat.jpg" alt="Zabaan-e-Kissan chat answering a farming question in Urdu" />
    <figcaption>The scan flow and the chat, both readable on an ordinary Android phone.</figcaption>
</figure>

## Urdu is not a translation layer

The easiest version of "support Urdu" is a settings toggle that swaps labels. That is not the same as building for Urdu speakers.

Voice is the clearest example. Many users are more comfortable speaking a question than typing one, especially in Urdu script. The app records a question, transcribes it with Whisper, sends it to the LangChain and LangGraph chatbot over a WebSocket, streams the answer back, and can read that answer aloud. Each of those steps can fail independently, and each failure needs a message a person can act on.

The lesson: localisation is an interaction design problem before it is a string problem. If the voice input is slow, the user needs to see that it is working. If the transcription is wrong, they need an easy way to try again. If the answer is long, it needs to be readable on a small screen.

## Trust is part of the interface

A disease label by itself is not useful. "This looks like leaf rust" invites the question: how sure are you, how serious is it, and what should I do today?

So the report includes the confidence score, the severity, treatment steps and prevention tips. The confidence score is not decoration. It is a signal that the system can be wrong, and it gives the user a reason to treat the output as advice rather than certainty.

This is the part I think about most when I build AI features now. A model that is right 80% of the time can still be useful, as long as the product is honest about uncertainty and gives people a path when the answer is unclear.

The backend returns that guidance with the prediction, so the app never has to guess how to phrase a low-confidence result:

```ts
type Diagnosis = {
    label: string;
    confidence: number;
};

function guidance({ label, confidence }: Diagnosis): string {
    if (confidence >= 0.8)
        return `Most likely ${label}. Start with the treatment below.`;
    if (confidence >= 0.5)
        return `Possibly ${label}. Check the photos and prevention tips.`;
    return 'Not clear enough. Try another photo of the affected leaf.';
}
```

## Build for the bad connection

The app also shows live crop prices, scraped daily with Selenium and filtered by city, plus field analysis from GPS and weather data. Both features depend on the network. The field does not.

Two decisions helped:

1. **Cache locally.** Scan history lives in SQLite on the phone, so a farmer can reopen an earlier diagnosis without a connection.
2. **Keep the download site separate.** The marketing and download site is a static Next.js build. It does not need the backend to be useful.

Neither is clever. They are just reminders that the happy path in a demo is rarely the path a real user takes.

## What I would do next

If I rebuilt it, I would spend more time on measurement before adding features:

- Track accuracy per crop and per disease class, not just overall accuracy.
- Log where the chat fails: unclear question, missing data, slow response or a bad transcription.
- Put a human review step behind low-confidence diagnoses.
- Make the price scraper resilient to markup changes, with alerts when a source breaks.

The current version is a final year project, not a product. But those are the gaps I would close first.

## What it changed about how I build

Zabaan-e-Kissan taught me that the interesting engineering is usually around the model, not inside it: the interface, the failure states, the language, the network and the trust. That is the same approach I bring to client work now — start with the constraint, then choose the stack.

You can see the app in action on the [project page](/work/zabaan-e-kissan), read how I [build AI features](/services/ai-integration) for clients, or start with the [CliqBot build story](/blog/inside-cliqbot-rag-assistant-doctor-approval) for the approval-queue side of the same problem.
