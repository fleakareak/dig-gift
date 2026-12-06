# Your Gentle Bear 🧸

A small, cozy personal website for a friend: see Teddy, talk to Teddy,
hug Teddy, receive a personal letter.

## Running it

No build step, no server needed. Just open `index.html` directly in a
browser (double-click it, or drag it into a browser window). It works the
same way on desktop and on mobile.

## What's placeholder right now

Every image in `assets/` is currently a dashed placeholder box with its
filename printed on it, so the site already runs end-to-end. As soon as
you drop in a real file with the **exact same filename** into the same
folder, it replaces the placeholder automatically — no code changes
needed. Each `assets/.../README.txt` lists the exact filenames and a
recommended pixel size.

Sounds work the same way: they're referenced by filename in `js/sound.js`
but no audio files are included yet. Drop matching files into
`assets/sounds/...` and they'll just start playing. Until then, the site
runs perfectly fine silently — a missing sound never breaks anything.

## A note on sounds sometimes not playing

Every sound gets "unlocked" (briefly played muted, then paused) the moment
the start screen is tapped — see `SoundSystem.unlockAll()` in `js/sound.js`,
called from `js/start.js`. This matters because the hug sound and the
letter song both start from inside a `setTimeout` (they're timed to begin
exactly when the hug/letter animation reaches that point), and strict
mobile browsers (iOS Safari especially) only trust audio played directly
inside a real tap — anything played from a delayed callback can get
silently blocked otherwise. If you add a new sound anywhere in the future
that also plays from inside a `setTimeout`, you don't need to do anything
extra for it — `unlockAll()` loops over every loaded track automatically,
occasion songs included.

## Adding more letters

Open `js/letter.js` and add more objects to the `letterMessages` array at
the top, following the same `{ title, paragraphs: [...] }` shape as the
existing ones. The random picker and the "don't repeat the last few"
history both work automatically on the full list — no other code needs
to change.

## Changing Teddy's messages

Open `js/dialogue.js` and edit the `messages` array — one of these is
chosen at random every time Teddy is tapped.

## Special occasions (like a friend's birthday)

Open `js/occasion.js`. Near the top is an `OCCASIONS` array — each entry
is one special date:

```js
{
  id: "friend-birthday",
  month: 1, // 1-12
  day: 1,
  signImage: "assets/occasions/friend-birthday/sign.png",
  balloonsImage: "assets/occasions/friend-birthday/balloons.png",
  hintText: "HUG THE TEDDY FOR A SURPRISE",
  letters: [
    { title: "...", paragraphs: ["...", "..."] },
    // add as many as you like — each hug picks one at random
  ],
  songKey: "occasionSong_friend-birthday",
  songPath: "assets/sounds/occasions/friend-birthday/song.mp3",
}
```

Set the real `month`/`day` (it checks the visitor's device date, every
year — no year field needed). On that date:

- Balloon decorations + a top sign appear, with a hint line under the
  sign ("hug the teddy for a surprise"), drawn *behind* Teddy and
  *behind* the dialogue box — so none of it ever covers Teddy talking.
- **Every** hug that day gives one of that occasion's own letters
  (picked at random from its `letters` array, won't immediately repeat
  the last one), with its own song playing instead of the normal
  letter song. There's no "once per day" limit — hug as many times as
  you want and it keeps giving occasion letters all day.
- On any other date, all of this stays completely hidden and the site
  behaves exactly like normal. Next year, on the same date, it unlocks
  again automatically.

To add a second special day later, just add another object to the
array — no other file needs to change. Same for adding more letters to
an existing occasion: just add more entries to its `letters` array.

## Resetting Teddy's saved name (for testing)

Teddy's name is saved in the browser via `localStorage` under the key
`teddyName`. To make the site ask for a name again, open the browser
console on the page and run:

```js
localStorage.removeItem("teddyName");
```

then reload the page.

## Project structure

```
teddy-gift/
│
├── index.html
│
├── css/
│   ├── style.css          global reset + shared variables
│   ├── start-screen.css   "Your Gentle Bear" / tap to enter
│   ├── name-screen.css    "What should we call Teddy?"
│   ├── scene.css          layout for the main 2:3 scene, Teddy, hug sizes, letter
│   ├── dialogue.css       Teddy's speech box
│   ├── occasion.css       balloons / sign / hint for special dates
│   └── animation.css      shared keyframes (shake, pulse, pop-in)
│
├── js/
│   ├── sound.js     all audio, one place, no overlapping duplicates
│   ├── teddy.js     Teddy's animation states: snowAngel / wave / hug
│   ├── dialogue.js  Teddy's name + random messages + typing effect
│   ├── letter.js    envelope, random letters, scrolling, closing
│   ├── occasion.js  special dates: decorations + a special letter on every hug
│   ├── start.js     start screen + name screen + localStorage
│   └── main.js      wires everything together, handles tap/hold + background tap
│
└── assets/
    ├── background/         envelope-bg.png
    ├── dialogue/           dialogue-box.png
    ├── teddy/
    │   ├── snow-angel/     teddy1.png, teddy2.png
    │   ├── wave/           wave1.png, wave2.png
    │   └── hug/            hug1.png … hug4.png
    ├── letter/
    │   ├── envelope/       envelope-open1.png … envelope-open3.png
    │   └── paper.png
    ├── occasions/
    │   └── friend-birthday/   sign.png, balloons.png (example — add more folders for more dates)
    └── sounds/
        ├── music/          cozy-theme.mp3
        ├── background/     background-tap.mp3
        ├── teddy/          teddy-tap.mp3, teddy-wave.mp3, teddy-hug.mp3
        ├── letter/         envelope-open.mp3, pocketful-of-sunshine.mp3 (the default letter song)
        └── occasions/
            └── friend-birthday/   song.mp3 (the birthday-only letter song)
```

## How the experience flows

1. **Start screen** — tap anywhere to enter (also starts the background music).
2. **Name screen** — first visit only; the name is remembered after that.
3. **Main scene** — Teddy does his snow-angel idle loop on the envelope background.
   - **Tap Teddy** → he waves and says a random gentle message.
   - **Hold Teddy** (~500ms) → he hugs the whole screen.
4. After the hug, a **special envelope** appears.
5. **Tap the envelope** → it opens, the paper letter appears with a random
   message (won't repeat one of the last 3 shown).
6. Read (scroll if it's long), then **tap outside the paper to close**.
   The envelope disappears again until the next hug — each hug is its own
   little moment of getting a letter.
