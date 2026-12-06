/* ==========================================================================
   letter.js
   The special envelope that appears after a hug, the letters inside it,
   and everything about opening / reading / closing it.
   ========================================================================== */

const LetterSystem = {
  // Add as many letters here as you like — the random picker and the
  // "don't repeat too soon" history both work automatically on the full list.
  letterMessages: [
    {
      title: "For you",
      paragraphs: [
        "Hey, I just wanted to leave a little reminder here for you.",
        "You don't have to have everything figured out right away.",
        "Take things one step at a time, and remember to be gentle with yourself.",
      ],
    },

    {
      title: "Just a reminder",
      paragraphs: [
        "Nothing drains you more than your own mind. Stop stressing over what you cannot control. You did enough today. You are enough.",
        "Let yourself rest in that truth, you are going to be okay.",
      ],
    },

    {
      title: "Hello my Favorite Human",
      paragraphs: [
        "I'm really glad you're here.",
        "Even on the days when things feel a little heavy, I hope you remember that you don't have to face every moment alone.",
      ],
    },

    {
      title: "Don't lose hope",
      paragraphs: [
        "Life doesn't end when you feel a little lost or unsure.",
        "It's only a moment, not forever. You can take a breath, and then take the next step.",
      ],
    },

    {
      title: "You are...",
      paragraphs: [
        "You are strong, brave, cool, sweet, smart, cute, pretty, and you can literally do anything you set your mind to. ",
        "Don't let the storms, chaos, of the world get you down. You got this, and you are loved in this planet.",
      ],
    },
  ],

  recentHistory: [],
  recentHistoryLimit: 3,

  envelopeFrames: [
    "assets/letter/envelope/envelope-open1.png",
    "assets/letter/envelope/envelope-open2.png",
    "assets/letter/envelope/envelope-open3.png",
  ],

  isOpening: false,
  isOpen: false,

  // Which sound key is playing for the currently-open letter — "letterMusic"
  // normally, or an occasion's own songKey on its special day.
  currentSongKey: "letterMusic",

  // Elements (assigned in init)
  mainLetterEl: null,
  envelopeImgEl: null,
  overlayEl: null,
  paperEl: null,
  scrollEl: null,
  titleEl: null,
  paragraphsEl: null,

  pointerStart: null,

  MOVE_THRESHOLD: 12, // px — tells a tap apart from a swipe/drag

  init({
    mainLetterEl,
    envelopeImgEl,
    overlayEl,
    paperEl,
    scrollEl,
    titleEl,
    paragraphsEl,
  }) {
    this.mainLetterEl = mainLetterEl;
    this.envelopeImgEl = envelopeImgEl;
    this.overlayEl = overlayEl;
    this.paperEl = paperEl;
    this.scrollEl = scrollEl;
    this.titleEl = titleEl;
    this.paragraphsEl = paragraphsEl;

    this.preloadFrames();
    this.bindEnvelopeTap();
    this.bindCloseInteraction();
  },

  preloadFrames() {
    this.envelopeFrames.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  },

  // Called by main.js once Teddy's hug finishes.
  revealMainLetter() {
    this.envelopeImgEl.src = this.envelopeFrames[0];

    this.mainLetterEl.classList.remove("hidden");
    this.mainLetterEl.classList.add("visible");
  },

  hideMainLetter() {
    this.mainLetterEl.classList.remove("visible");
    this.mainLetterEl.classList.add("hidden");
  },

  // Tapping the envelope opens it. This listener lives on the container div
  // (not the <img>) so it works the same way Teddy's tap target does.
  bindEnvelopeTap() {
    this.mainLetterEl.addEventListener("click", (e) => {
      e.stopPropagation();

      this.openEnvelope();
    });
  },

  openEnvelope() {
    if (this.isOpening || this.isOpen) return;

    this.isOpening = true;

    // ✉️ Envelope opening sound
    SoundSystem.play("envelopeOpen");

    const FRAME_TIME = 300;

    this.envelopeFrames.forEach((src, index) => {
      setTimeout(() => {
        this.envelopeImgEl.src = src;
      }, index * FRAME_TIME);
    });

    const totalTime = this.envelopeFrames.length * FRAME_TIME;

    setTimeout(() => {
      this.isOpening = false;
      this.isOpen = true;

      this.showPaper();
    }, totalTime);
  },

  // Picks a random letter, avoiding ones shown in the last few opens.
  // Works automatically no matter how many letters are in the array.
  pickRandomLetter() {
    const total = this.letterMessages.length;

    if (this.recentHistory.length >= total) {
      this.recentHistory = [];
    }

    let index;

    do {
      index = Math.floor(Math.random() * total);
    } while (
      this.recentHistory.includes(index) &&
      this.recentHistory.length < total
    );

    this.recentHistory.push(index);

    if (this.recentHistory.length > this.recentHistoryLimit) {
      this.recentHistory.shift();
    }

    return this.letterMessages[index];
  },

  showPaper() {
    // On a special occasion's date, EVERY hug gives one of that occasion's
    // own letters (with its own song) instead of a random one — no limit.
    const todaysSpecial = OccasionSystem.getLetterForToday();

    let letter;
    if (todaysSpecial) {
      letter = todaysSpecial.letter;
      this.currentSongKey = todaysSpecial.songKey;
    } else {
      letter = this.pickRandomLetter();
      this.currentSongKey = "letterMusic";
    }

    this.titleEl.textContent = letter.title;

    this.paragraphsEl.innerHTML = "";

    letter.paragraphs.forEach((paragraphText) => {
      const p = document.createElement("p");

      p.textContent = paragraphText;

      this.paragraphsEl.appendChild(p);
    });

    this.scrollEl.scrollTop = 0;

    this.overlayEl.classList.remove("hidden");
    this.overlayEl.classList.add("visible");

    // 🎵 START LETTER MUSIC
    // The song begins only after the letter has actually appeared.
    SoundSystem.playLoop(this.currentSongKey);
  },

  // Distinguishes a tap (closes) from a swipe/scroll (does nothing) using a
  // small movement threshold, and never closes when the gesture started on
  // the paper itself.
  bindCloseInteraction() {
    this.overlayEl.addEventListener("pointerdown", (e) => {
      this.pointerStart = {
        x: e.clientX,
        y: e.clientY,
        onPaper: !!e.target.closest("#letter-paper"),
      };
    });

    this.overlayEl.addEventListener("pointerup", (e) => {
      if (!this.pointerStart) return;

      const dx = Math.abs(e.clientX - this.pointerStart.x);

      const dy = Math.abs(e.clientY - this.pointerStart.y);

      const moved = dx > this.MOVE_THRESHOLD || dy > this.MOVE_THRESHOLD;

      const startedOnPaper = this.pointerStart.onPaper;

      this.pointerStart = null;

      // Only a real tap that starts outside the paper closes the letter.
      if (!startedOnPaper && !moved) {
        this.closeLetter();
      }
    });
  },

  closeLetter() {
    // 🎵 STOP LETTER MUSIC
    SoundSystem.stopLoop(this.currentSongKey);

    this.overlayEl.classList.remove("visible");
    this.overlayEl.classList.add("hidden");

    this.envelopeImgEl.src = this.envelopeFrames[0];

    this.isOpen = false;

    // The envelope only reappears after the next hug — each hug is its own
    // little moment of receiving a letter.
    this.hideMainLetter();
  },
};
