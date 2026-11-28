# How the first prototype works

## Start with the screen

`src/App.tsx` chooses the world and screen: Island home, Explore, Activities, Ask, or Play.
React's `useState` remembers small pieces of information, such as the selected
planet and reading level. When you click a button, we update that value and React
redraws the relevant part of the screen. We do not rebuild the entire app by hand.

The experiments and quiz have their own components because their controls and
state belong together. There is no need for a complicated navigation library
for these small screens in this first version.

## How the encyclopedia grew

Afia requested broader subjects on November 28. `src/content/library.ts` now
holds a catalog: worlds, their topic IDs, the activities they link to, source
metadata, passages, and each world's quiz. A world ID is a stable name such as
`animals`; it is not the text displayed on a button. TypeScript checks these names
so a typo cannot quietly create a broken destination.

`IslandHome.tsx` draws the home map and local topic index. `searchTopics` checks
the words in our bundled explanations. Searching for “oxygen” can find Heart
and Lungs without making a web request. A related-topic link uses the same catalog
to take you from Frog to Lungs or Butterfly to Sun.

`SpaceScene.tsx` keeps the existing Space drawing. `WorldScene.tsx` renders the
new subject scenes using original pictures in `TopicArt.tsx`. Facts stay in the
catalog instead of being copied into each screen. Each world's quiz uses the
same Quiz component with different questions, so its feedback and score logic
only need one implementation. Focus moves to feedback and the next question
to keep keyboard users in the game.

`NatureLab.tsx` displays a life-cycle stage selected by a slider or button. The
ordered stages and their limits live in `src/content/lifeCycles.ts`. They are
not a timer or a claim that every species develops at the same speed. The pollen
trail tracks three discrete steps: a visit, pollen carried, and pollen delivered.

`BodyLab.tsx` changes the selected team member and reuses that topic's original
explanation. This is an interactive body tour, not a simulated real human body.
The discovery passport counts topics visited in this page; it is not a child
account or a stored personal profile.

## Keep the science separate from the picture

`src/science/geometry.ts` contains functions that do not depend on React or the
browser. Give a function an angle and it returns a result. That makes it possible
to test the science without opening a window or clicking a slider.

In both experiments, the Sun stays on the right. Zero degrees points right;
90 degrees points up; 180 points left; 270 points down. SVG coordinates grow
downward, so we subtract the vertical part when drawing counterclockwise motion.
The slider and drag control both update this same angle. They cannot silently
disagree about where the Moon or the marked place should be.

For day/night, a place facing right is in sunlight. A place facing left is in
darkness. The halfway crossings are sunrise and sunset in this simplified model.
We are teaching Earth's rotation, not predicting the local sunrise in a real town.

For phases, the bright fraction is `(1 - cos(angle)) / 2`. It gives 0 at new Moon,
one half at a quarter Moon, and 1 at full Moon. The Earth-view picture uses that
same geometry to draw the bright part. The tests check both the number and the
area of the actual SVG polygon, so a correct label cannot hide a wrong picture.

## Give facts a home

`src/content/library.ts` holds original explanations, two reading levels, source
links, and quiz questions. Stable source IDs let us connect a passage to a real
NASA URL. Keeping the text here makes it easier to review or improve an
explanation without changing the drawing code. See CONTENT.md for the source
checks and the limits of the simplified diagrams.

## What the guide does today

`src/guide/libraryGuide.ts` is a small question matcher. It picks a related,
prepared passage from our library. It does not call an AI model or search the web.
That is why the screen says Library guide and Prepared answers.

It now matches whole question patterns instead of isolated words. “Why is it
dark at night?” is about our library; “Why can't I sleep at night?” is not. A
shared word cannot establish that two questions need the same explanation.
Capitalization, common ending punctuation, and curly apostrophes are normalized
first, so those small typing differences do not change the result. This remains
a small, conservative matcher and will not understand every possible phrasing.

Each matched answer has a passage ID. The suggested question list uses that ID
to leave out the question we just answered and offer other discoveries instead.
After a new question, a React effect focuses the answer heading. That runs after
the screen updates, so the heading exists. It keeps keyboard users at the result
when the suggestion they selected disappears from the list. Changing reading
level leaves focus on that control.

Unknown topics get an honest scope message. Source and activity IDs are checked
against our known list before they become links. `validateGuideResponse` is a
prepared boundary for future AI output: it checks the answer's shape and length
and requires a real passage from the model's supplied context. Our own library
provides the title, links, and activity. Knowing a citation exists does not prove
the model's claim is true. The endpoint, timeout, provider, and factual review
still need work. See AI-GUIDE.md for the planned connection.

Questions stay in the current page's memory and disappear when it reloads.
There are no accounts, stored question histories, API keys, or inference charges.

## Why use SVG and ordinary controls?

SVG pictures are shapes and paths, not large downloaded images. They stay sharp
when the layout changes size. Plain buttons and sliders also give us keyboard
access without building custom controls for every interaction. The illustrations
are in `src/components/Illustrations.tsx`; their styling is in `src/styles.css`.

## Where Kiro fits next

Codex wrote this first prototype after Afia authorized coding while the grant was
pending. No Kiro session or credits were used. Kiro still needs to make a meaningful,
documented application contribution before the hackathon submission. The next
prepared prompt in KIRO-START.md starts from the existing work and tells Kiro to
record what it actually changes.
