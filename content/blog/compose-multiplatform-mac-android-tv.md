---
title: 'One Kotlin codebase for Mac, Android and Android TV'
seoTitle: 'Compose Multiplatform: One Codebase for Mac and Android TV'
description: 'What shipping Hyper Stream with Compose Multiplatform taught me about sharing UI across desktop, phones and TV, and where the platforms still disagree.'
date: '2026-11-28'
updated: '2026-12-07'
tags: ['Kotlin', 'Compose Multiplatform', 'Android TV', 'Desktop']
cover: '/work/banners/hyper-stream.jpg'
coverAlt: 'Hyper Stream running on desktop and Android TV'
takeaways:
  - 'Hyper Stream shares Compose UI, navigation, state and most business logic across five form factors.'
  - 'Playback, input, storage and packaging stay platform-specific: VLC on desktop, ExoPlayer on Android, D-pad focus on TV.'
  - 'The TV remote is the constraint that makes the rest of the interface simpler and easier to test.'
faq:
  - question: 'Can Compose Multiplatform share one codebase across desktop, Android and Android TV?'
    answer: 'Yes, for the UI, navigation, state and most business logic. Hyper Stream uses one Kotlin codebase for macOS, Windows, Linux, Android phones and tablets, and Android TV. The parts that touch the operating system, such as playback, input, storage and packaging, still need platform-specific implementations.'
  - question: "What can't be shared in a Compose Multiplatform app?"
    answer: 'Playback engines, input handling, packaging and storage. Desktop uses VLC and Android uses ExoPlayer. A phone has touch, a TV has a D-pad and a desktop has a mouse and keyboard. Each build also has its own signing, installer and update path, so those layers stay separate.'
  - question: 'How do you design a Compose app for a TV remote?'
    answer: 'Treat focus as part of the model. Every row and tile knows what sits next to it instead of relying on layout order, and each screen keeps the number of focusable elements small. A screen that works with a remote usually works with a keyboard, which also makes it easier to test.'
draft: false
---

Hyper Stream is a media center that runs on macOS, Windows, Linux, Android phones and tablets, and Android TV. It is one Kotlin codebase built with Compose Multiplatform, maintained with Kamran Allahyar on top of the CloudStream project.

"One codebase" is a useful goal and a misleading promise. The interesting question is not whether the code is shared, but which parts _should_ be shared. After shipping builds for five form factors, the split is clearer than it was at the start.

## What sharing Compose actually buys you

The screens, navigation, state and most of the business logic are shared. A row of posters, a details page, a settings form and a download queue are written once. That is the majority of the app by line count, and it is why a small team can ship to desktop and TV at the same time.

The parts that do not share are the ones that touch the operating system:

- **Playback.** VLC on desktop, ExoPlayer on Android. Both sit behind the same player interface, but buffering, subtitles and hardware decoding behave differently enough that the implementations cannot be the same.
- **Input.** A phone has touch and gestures. A TV has a D-pad and a back button. A desktop has a mouse, a keyboard and a window that can be resized to any shape.
- **Packaging.** A `.dmg` for Apple silicon, another for Intel, an `.exe`, an AppImage or tarball for Linux, and one APK for Android and TV. Each has its own signing and update path.
- **Storage.** Desktop gets a Hyper Stream data folder for extensions and downloads. Android uses scoped storage.
- **Lifecycle.** A phone app is killed aggressively. A TV app lives for days. A desktop window can be minimised mid-download.

None of that is a Compose problem. It is the shape of the platforms, and a shared UI layer does not remove it.

<figure class="post-figure">
    <img src="/work/hyper-stream/home.jpg" alt="Hyper Stream home screen with Continue watching and rows of media" />
    <figcaption>The home screen is one composable on every platform; only the input and window size change.</figcaption>
</figure>

## Extensions were the hard port

Hyper Stream loads the same `.cs3` extensions as CloudStream's Android app. On Android they run as they are. On desktop they have to run on the JVM, which meant building a compatibility layer for the APIs those extensions expect.

This is the least visible and most fragile part of the project. A provider extension is third-party code written against an Android-shaped runtime: network clients, HTML parsing, sometimes assumptions about storage. Every assumption that does not hold on the JVM becomes a bug report from one platform only.

The lesson generalises beyond this app: when your product depends on a plugin ecosystem, the compatibility layer is a first-class feature. It needs tests and a way to report which extension failed and why, or every issue looks like "the app is broken".

<figure class="post-figure">
    <img src="/work/hyper-stream/browse.jpg" alt="Hyper Stream browse screen with category rows of films and series" />
    <figcaption>Browse rows on desktop. The same layout becomes a focusable D-pad grid on TV.</figcaption>
</figure>

## Designing for three inputs at once

The TV was the constraint that improved the design. On a TV, there is no hover, no scroll wheel and no pointer. Everything is focus. If the focus order is wrong, the app is unusable, no matter how good it looks.

Two rules helped:

1. **Make focus explicit in the model.** Each row and tile knows what is next to it. Do not rely on layout order to produce a sensible path.
2. **Keep the number of focusable things per screen small.** A screen that works with a remote is usually a screen that works with a keyboard, and a screen that works with a keyboard is easier to test.

The details of that path are in [the Android TV focus post](/blog/jetpack-compose-tv-focus-navigation): the focus graph, `focusRestorer` on lazy rows and what happens when the focused button disappears.

Touch and mouse then become enhancements: drag gestures on phones, hover states on desktop. The reverse approach, building a mouse-first interface and bolting focus on later, tends to produce TV screens that need a redesign.

## Release engineering is part of the product

Every platform needs a build: two Mac architectures, Windows, Linux, Android and TV. GitHub Actions produces them; a Mac is still involved for the Apple builds. The app checks GitHub for the build that matches your system, downloads it and opens the installer.

Self-updating sounds like a small feature until you ship it. It needs a stable naming scheme, a way to verify the download, and a fallback when the update check fails offline. More than once, a release was correct and the updater was the bug.

## What I would do differently

I would define the player interface earlier and test both implementations against the same set of awkward files: variable frame rate, multiple audio tracks, subtitles in odd encodings, a stream that stalls halfway. Most playback bugs are not in the UI, and finding that out late is expensive.

I would also separate "extension compatibility" from "app release" in the issue tracker from day one. They fail for different reasons and are fixed by different people.

## The takeaway

Compose Multiplatform let a two-person team ship a real media center on five platforms. It did not make the platforms the same. The win came from deciding what to share deliberately: UI, state and logic yes; playback, input and packaging no.

Try [Hyper Stream](/work/hyper-stream) on your own machine, or read about the [cross-platform work](/services/mobile-app) I do for clients.
