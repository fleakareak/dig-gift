/* ==========================================================================
   occasion.js
   Special one-off days (like a friend's birthday). On a matching date, the
   scene gets decorations (balloons + a top sign) with a hint line under the
   sign, and EVERY hug that day gives one of that occasion's own letters
   (picked from a small pool, so it doesn't just repeat the same text) with
   its own song, instead of a random one from the normal letter pool.

   Once the date has passed, everything here just stays inactive and the
   site looks completely normal again — nothing needs to be undone by hand.

   Add more special days by adding more objects to OCCASIONS below, and add
   more letters to an occasion's `letters` array any time — nothing else in
   this file (or in letter.js/sound.js) needs to change for either.
   ========================================================================== */

const OccasionSystem = {
  // ---- Configure your special days here ----
  // month is 1-12, day is the day of the month. Checked against the
  // visitor's local device date, every year — no year needed.
  OCCASIONS: [
    {
      id: "friend-birthday",
      month: 10, // TODO: set the real month (1-12)
      day: 5, // TODO: set the real day
      signImage: "assets/occasions/friend-birthday/sign.png",
      balloonsImage: "assets/occasions/friend-birthday/balloons.png",
      hintText: "HUG TEDDY FOR A SURPRISE",
      // Every hug today picks one of these at random (won't immediately
      // repeat the last one or two shown). Add as many as you like, any
      // time — nothing else needs to change.
      letters: [
        {
          title: "Happy Birthday",
          paragraphs: [
            "Dear Jiji,",
            "Happy Birthday! I hope your day is as amazing and special as you are. Today is all about you, and I hope its filled with love, laughter, and wonderful memories",
            "Thank you for being such an incredible person. Your kindness, generosity, and positivity make the world a better place. I'm so grateful to have you in my life.",
            "I hope this year brings you closer to your dreams and fills your life with endless joy and beautiful moments. You deserve all the happiness in the world, and I can't wait to see all the amazing things you'll accomplish.",
            "Enjoy your special day to the fullest! Celebrate make wonderful moments, and create memories that will last a lifetime, know how much you are loved and appreciated.",
            "Sincerely, Ostin.",
          ],
        },
      ],
      songKey: "occasionSong_friend-birthday",
      songPath: "assets/sounds/occasions/friend-birthday/song.mp3",
    },
    // Add more occasions here later, same shape as above.
  ],

  // Set once init() runs, to whichever occasion (if any) matches today.
  activeOccasion: null,

  // In-memory "don't immediately repeat" history, one list per occasion id.
  // Resets on reload, same as the normal letter pool in letter.js.
  recentHistoryByOccasion: {},

  // Elements (assigned in init)
  balloonsEl: null,
  signEl: null,
  hintEl: null,

  // Call this BEFORE SoundSystem.init(), so every occasion's song gets
  // loaded as a normal track, the same way every other sound does.
  registerSounds() {
    this.OCCASIONS.forEach((occasion) => {
      SoundSystem.paths[occasion.songKey] = occasion.songPath;
    });
  },

  init({ balloonsEl, signEl, hintEl }) {
    this.balloonsEl = balloonsEl;
    this.signEl = signEl;
    this.hintEl = hintEl;

    this.activeOccasion = this.getActiveOccasion();
    if (!this.activeOccasion) return; // nothing special today — stay hidden

    this.balloonsEl.src = this.activeOccasion.balloonsImage;
    this.signEl.src = this.activeOccasion.signImage;
    this.hintEl.textContent = this.activeOccasion.hintText;

    this.balloonsEl.classList.remove("hidden");
    this.signEl.classList.remove("hidden");
    this.hintEl.classList.remove("hidden");
  },

  // Finds whichever configured occasion matches today's month + day, if any.
  getActiveOccasion() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();

    return this.OCCASIONS.find((o) => o.month === month && o.day === day) || null;
  },

  isActiveToday() {
    return !!this.activeOccasion;
  },

  // Picks one of an occasion's letters at random, avoiding an immediate
  // repeat. Works automatically no matter how many letters are configured
  // (including just one — it'll simply keep returning that one).
  pickLetterFor(occasion) {
    const total = occasion.letters.length;

    if (!this.recentHistoryByOccasion[occasion.id]) {
      this.recentHistoryByOccasion[occasion.id] = [];
    }
    const history = this.recentHistoryByOccasion[occasion.id];

    if (history.length >= total) {
      history.length = 0;
    }

    let index;
    do {
      index = Math.floor(Math.random() * total);
    } while (history.includes(index) && history.length < total);

    history.push(index);
    const limit = Math.max(1, total - 1);
    if (history.length > limit) {
      history.shift();
    }

    return occasion.letters[index];
  },

  // Called by letter.js every time the envelope is opened. Returns a
  // special letter + song whenever today matches an occasion — every hug,
  // with no "once per day" limit — or null on a normal day.
  getLetterForToday() {
    if (!this.activeOccasion) return null;

    return {
      letter: this.pickLetterFor(this.activeOccasion),
      songKey: this.activeOccasion.songKey,
    };
  },
};
