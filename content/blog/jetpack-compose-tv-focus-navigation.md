---
title: 'Designing focus for Android TV in Compose Multiplatform'
seoTitle: 'Android TV Focus Handling in Compose With D-pad Navigation'
description: 'How D-pad focus works in Compose on Android TV: an explicit focus graph, focusRestorer on lazy rows, and how the player gets focus back when controls hide.'
date: '2026-12-10'
updated: '2026-12-10'
tags: ['Compose Multiplatform', 'Android TV', 'Kotlin', 'Accessibility']
cover: '/work/banners/hyper-stream.jpg'
coverAlt: 'Hyper Stream running on Android TV beside the desktop build'
takeaways:
  - 'On a TV every interaction is focus, so the focus graph belongs in the screen model rather than in a fix at the end.'
  - 'focusRestorer on a LazyRow makes the remote come back to the poster it left; without it every return starts at the first item.'
  - 'Compose drops focus when the focused element disappears, so a player has to take focus back explicitly when its controls fade out.'
faq:
  - question: 'How does focus navigation work on Android TV?'
    answer: 'A TV remote sends direction keys, not taps, and Compose moves a single focused element between nodes that declared where focus may go. Directional moves use focus search over layout bounds, and modifiers such as focusProperties and focusRestorer override that search. If nothing is focused, no key reaches the screen.'
  - question: 'Why does Compose focus jump to the wrong item?'
    answer: 'Focus search picks the nearest node in the pressed direction by layout bounds, not by intent. Uneven card heights in a shelf, or a bar drawn over the page, make the nearest node the wrong one. Link the two areas with focusProperties, or wrap a shelf in focusRestorer, and the path stops depending on geometry alone.'
  - question: 'Does TV focus code affect the desktop or phone build?'
    answer: 'It compiles into every target but is only installed on TV. Hyper Stream checks Platform.isTv, which reads the Android UI mode, the leanback feature and the Fire TV feature; the desktop build reports false. Focus rings, extra focus stops and small-target rules then return unchanged modifiers on phones and desktops.'
draft: false
---

Jetpack Compose TV focus is a graph, not a side effect of layout: the remote sends direction keys, and Compose moves one focused element between nodes that declared where focus may go. Miss a shelf, a bar or a fading control and the remote stops or jumps, however good the screen looks.

Hyper Stream is a media center that runs on macOS, Windows, Linux, Android phones and tablets, and Android TV from one Kotlin codebase. The desktop and TV builds share the same composables, including the home shelves, the details page and the player. Focus is the part that behaves least like the others.

## How does focus navigation work on Android TV?

On a phone a tap lands where the finger is. A remote has no finger: it sends up, down, left, right, select and back, and every one of those needs something to be focused already. Compose keeps a single focused node per screen. Directional moves go through focus search, which looks at the bounds of focusable nodes and picks the nearest one in that direction. Explicit links override the search.

That has two consequences I did not appreciate before shipping:

1. **A screen with nothing focused is a dead screen.** Back out of a dialog, hide a control, change a route, and if focus lands nowhere, the remote does nothing at all until the user presses a key that happens to restore it.
2. **Layout order is not focus order.** Focus search is geometric. Two rows of different heights, a card with a progress bar, a bar floating over content — each one can make the nearest node the wrong node.

The same composables build for desktop, where the mouse and keyboard still work. The TV-only parts sit behind a platform flag: `Platform.isTv` is an `expect val`, false on the JVM and, on Android, true when the UI mode is television, the device reports `FEATURE_LEANBACK`, or it is a Fire TV. So `tvIndication` returns a focus ring on TV and null elsewhere, `tvFocusStop()` returns the modifier unchanged, and small controls opt out of focus with `focusProperties { canFocus = !Platform.isTv }`.

<figure class="post-figure">
    <img src="/blog/jetpack-compose-tv-focus-navigation/focus-graph.png" alt="Diagram of the focus graph in Hyper Stream: a top bar that links down into a page focus group holding two lazy rows with focusRestorer, and a focused poster drawn with a white ring" />
    <figcaption>The three regions that matter on TV: the bar, the page group and each shelf. The arrows are real links in the code, not layout guesses.</figcaption>
</figure>

## Why could the remote not get off the top bar?

The first TV build looked right and was unusable from the sofa. On the home screen the top bar floats over the content, so it is drawn after the page in the same box. Pressing down on a tab did nothing, because focus search compared the tab with a page it did not consider a neighbour, and the page sat underneath an overlay.

The fix is two lines and a requester:

```kotlin
val page = remember { FocusRequester() }

Box(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing)) {
    Box(
        Modifier.fillMaxSize()
            .focusRequester(page)
            .focusGroup(),
    ) { screen() }

    if (showBar) {
        TopBar(nav, modifier = Modifier.focusProperties { down = page }) { /* ... */ }
    }
}
```

`focusGroup()` makes the page one entry in the focus graph; `focusProperties { down = page }` says exactly where down goes from the bar. Without the group, down from a tab could land on whatever card happened to be nearest.

The second half of the same bug only showed up later: after watching something and pressing back, focus returned to the page but the remote started on the bar's first tab, not the row it left. Compose has to pick a focusable node on its own when a route changes, and the first one it finds wins. A short delay before requesting focus inside the page fixed it:

```kotlin
if (Platform.isTv && route !is Route.Details) {
    LaunchedEffect(route) {
        delay(150)
        runCatching { page.requestFocus() }
    }
}
```

The delay is not decorative. On the frame the route changes, the new screen has not been laid out yet, and `requestFocus()` on a node that does not exist throws. `runCatching` covers the remaining race; the 150 ms gives layout time to settle on a television box, which is slower than the dev machine.

## Why does the remote skip to the wrong poster?

Because focus search is geometric. A shelf of 2:3 posters next to a shelf of 16:9 cards has two different heights, and the node "below" a poster is often not the one a person would pick. On the details page the same problem appears vertically: the episode list is long, and the first focusable thing below the play button may be an episode three rows down.

The tools I use now, and the symptom each one fixes:

| Symptom | What I add | What it does |
| --- | --- | --- |
| Down from the bar does nothing | `focusProperties { down = page }` | Links two separate focus areas |
| A shelf always restarts at its first poster | `Modifier.focusRestorer()` on the `LazyRow` | Remembers the last focused child |
| Back starts on the bar, not the shelf | `focusRequester(page) + focusGroup()`, then `requestFocus()` | Focus enters the page where it was |
| A page cannot scroll to a title or an image | `Modifier.tvFocusStop()` | Makes a passive element a legal stop |
| A dot or a close icon is unreachable by remote | `focusProperties { canFocus = false }` | Removes it from the graph |
| Controls fade out and the keys stop arriving | `Modifier.reclaimFocus(focus)` | Takes focus back when nothing inside has it |

Two of those deserve their own explanation.

`focusRestorer()` is the one that makes shelves feel right. Without it, leaving a row and coming back puts the remote on the first poster; with it, the row returns to the poster it left. It needs stable keys to work, which is why the row items are keyed by position, provider and URL rather than by index alone:

```kotlin
LazyRow(
    state = listState,
    modifier = Modifier.focusRestorer(),
) {
    itemsIndexed(items, key = { i, it -> "$i|${it.apiName}|${it.url}" }) { _, item ->
        PosterCard(item, size, horizontal) { onClick(item) }
    }
}
```

`tvFocusStop()` is the opposite move: it makes a non-interactive element focusable so the page can scroll to it. A title page whose last focusable elements were the episodes could never reveal the cast and facts underneath, because a remote can only move between focusable things. Giving the heading a focus ring is odd for two seconds and correct for the rest of the session.

## What happens when the focused button disappears?

This was the worst bug to diagnose because nothing throws. The player shows controls over the video, and the play button takes focus. After three seconds without input the controls fade out, taking the focused button with them. Compose drops focus with the node, and from then on the space bar, the arrows and the back key on the player surface stop working until the user clicks something.

Focus has to be reclaimed, and the retry needs a delay because the node may still be leaving the composition:

```kotlin
@Composable
fun Modifier.reclaimFocus(focus: FocusRequester, paused: Boolean = false): Modifier {
    var hasFocus by remember { mutableStateOf(false) }
    LaunchedEffect(hasFocus, paused) {
        if (hasFocus || paused) return@LaunchedEffect
        delay(100)
        runCatching { focus.requestFocus() }
    }
    return onFocusChanged { hasFocus = it.hasFocus }
        .focusRequester(focus)
        .focusable()
}
```

`paused` exists for dialogs and menus, which take focus on purpose; without it the container fights the dialog for focus and the remote flickers between them. The player uses the same idea with a state effect: controls visible means the play button gets focus, controls hidden means the surface does, and a 50 ms delay separates the two.

I did not trust this until it was a test. `ReclaimFocusTest` renders a button, presses space, hides the button, presses space again, and asserts both presses arrived:

```kotlin
frames(10)
space()
assertEquals(1, spaces, "Space works while the button has focus")

controlsVisible = false
frames(30)
space()
assertEquals(2, spaces, "Space still works after the focused button went away")
```

That test fails the moment someone removes `reclaimFocus`, which is exactly what a focus regression needs.

## How do you show which element has focus from three metres away?

A hover tint that reads well under a mouse is invisible on a television. On TV the app draws a ring: 3 dp of white, a 2 dp dark edge underneath it, and a corner radius of `min(height / 2, 14 dp)` so capsules get a capsule ring and cards get a rounded one. The dark edge is there because the light theme has white surfaces, and a white ring on white is no ring at all; on the light theme the ring switches to the accent colour for the same reason.

Hover and focus also merge into one state, so the same lift and shadow appear whether the pointer or the remote is responsible:

```kotlin
val tv = Platform.isTv
derivedStateOf { hovered.value || (tv && focused.value) }
```

The lift is a 1.05 scale and a 28 dp shadow on a critically damped spring that settles in about 0.35 seconds. No overshoot: a poster that bounces feels like a toy, and the eye reads the ring before it reads the motion.

<figure class="post-figure">
    <img src="/blog/jetpack-compose-tv-focus-navigation/focus-ring-render.png" alt="Two renders of the same Material controls: on the dark theme the focused Sign in button has a white ring, on the light theme a dark ring, both clearly visible" />
    <figcaption>Rendered from the app's own <code>TvFocusRenderTest</code>, dark theme above and light below. The ring is the only reason a focused control is identifiable without a pointer.</figcaption>
</figure>

## How do you test TV focus without a TV?

Partly in CI, partly with a remote in your hand.

The screenshot above comes from a JVM test, not a device. `ImageComposeScene` renders the real composables off-screen, a `FocusRequester` focuses a control, and `sendKeyEvent(Key.Tab)` is what makes Material draw the focus ring, because Material shows focus for key events and not for touch:

```kotlin
val scene = ImageComposeScene(760, 200, Density(1.5f)) {
    // real app theme and controls
    LaunchedEffect(Unit) { focus[1].requestFocus() }
}
repeat(10) { scene.render(it * 50_000_000L) }
scene.sendKeyEvent(KeyEvent(Key.Tab, KeyEventType.KeyDown))
scene.sendKeyEvent(KeyEvent(Key.Tab, KeyEventType.KeyUp))
```

It writes images only when `CS_TVFOCUS_OUT` is set, so CI does not produce files nobody looks at. Behaviour gets ordinary assertions instead: focus returns to the player after controls hide, a request for a node that is not there does not crash, and back from a dialog goes to the page.

What a test cannot tell you is whether the ring is visible from a sofa. The manual list is short:

- Walk every screen with only the remote: no dead ends, no stop where select does nothing visible.
- Press back from a title, the player and another tab: focus returns to the shelf and poster you left.
- Hold the remote at three metres: the ring is obvious without leaning in.
- Open a dialog over a screen that reclaims focus: the dialog keeps focus, the screen behind does not steal it back.

## What I would change next

The focus graph in Hyper Stream is built by hand in places, and that is the honest limitation. A screen that grows a new row can end up with a sensible graph by accident, and nothing warns me when a stop is added in a bad place. The next step is to count focusable stops per screen in a test and fail above a threshold, since every stop is a press a user has to make to reach the content they want.

The other gap is accessibility. A focus ring is the right shape for a TV, but it is not a substitute for TalkBack reading order, and that order still follows layout rather than the graph I built for the remote.

None of this is exotic. It is a handful of modifiers used deliberately, and a rule I now apply to every screen: if I cannot predict where the remote goes next by looking at the code, the user cannot predict it either.

Hyper Stream is on the [project page](/work/hyper-stream) if you want the app itself. If you are building a TV or cross-platform client, that is the kind of [cross-platform work](/services/mobile-app) I do for clients, and the [Compose Multiplatform write-up](/blog/compose-multiplatform-mac-android-tv) covers what is shared across the five builds and what is not.
