# Requirements Document: World intros

## Introduction

Afia approved this feature on December 1, 2026. Each of the three worlds (Space,
Animals, Human Body) gets an illustrated, animated entrance before its learning
trail. It is an introduction only. It is not a new simulator, quiz, or mission.
The accepted orange and cream look, the welcome page, the local learner profile,
current facts, Library guide labels, progress, activities, and the Earth mission
stay as they are. The profile is saved on this browser. It is not online login.

## Requirements

### 1. When an intro appears
1.1 The profile page always comes before any intro.
1.2 When a learner first enters the app from the profile page in this page session, show Space's intro.
1.3 Editing the profile later in the same session goes back to the trail as it does today and does not replay an intro.
1.4 `openWorld` shows that world's intro. It is used by the top bar world buttons, the island map, and world cards.
1.5 Pressing the selected world's button from another view replays that world's intro. Pressing it while that intro is already showing does nothing new (no restart or refocus is promised).
1.7 The Learn item in the main navigation stays highlighted while an intro shows.
1.6 These keep their exact destinations and never show an intro: topic search, Collection, related topics, guide activity links, and quiz Investigate.

### 2. Leaving an intro
2.1 An "Enter world" button is available at once. There is no timer, loading wait, or automatic redirect.
2.2 A "Skip intro" button goes to the same place.
2.3 Both go to that world's LearningTrail.
2.4 Viewing or skipping an intro never records a visit, a completed mission, or a quiz score.

### 3. Scenes (original SVG and CSS)
3.1 Space: a large globe pops into view and turns inside its circle. Continents move and stars drift gently. If day and night are shown, the light direction stays fixed. Question: "Why does night happen if the Sun keeps shining?"
3.2 Animals: a meadow and pond with the existing frog, butterfly, and bee, plus flowers and reeds, moving gently. It must not suggest instant life cycles. Question: "How does a bee help a flower?"
3.3 Human Body: a playful body-team headquarters with a human silhouette or portal, gently breathing lungs, a beating heart, and signals joined to the brain. Question: "How do your heart, lungs, and brain work as a team?" The diagram is marked simplified.
3.4 Each scene has a short plain-words caption, and decorative art is hidden from screen readers.

### 4. Motion and accessibility
4.1 A Pause/Play button controls the motion and its label changes.
4.2 With reduced motion set on the device, the scene is static and readable. The control then says motion is off because of the device setting (it never says the scene is playing). The preference is watched, so changing it while the page is open updates the scene and the control. Enter world and Skip intro are usable at all times.
4.3 No timers, JavaScript animation loops, strobing, or unguarded SVG `animate` elements. Only CSS transforms and opacity.
4.4 The intro heading takes keyboard focus. App's general focus on `main` must not override it.
4.5 Visible focus, readable text, 44px touch targets, and layouts that work at 320px.
4.6 On phones the fixed bottom navigation does not cover the buttons.

### 5. Limits
5.1 No 3D engine, new runtime dependency, remote asset, sound, backend, or API call.
5.2 CSS is scoped to the feature (a `world-intro` prefix) in its own file.
5.3 No em dashes in text. Beginner wording.
5.4 No commits, pushes, deployment, posts, or submission. Existing uncommitted work is kept.
