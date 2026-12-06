/* ==========================================================================
   sound.js
   Centralized audio system.
   - Loads every sound once.
   - Plays effects without ever stacking duplicate overlapping copies.
   - Quietly ignores missing/blocked audio instead of breaking the page.
   ========================================================================== */

const SoundSystem = {
  paths: {
    music: "assets/sounds/music/cozy-theme.mp3",
    backgroundTap: "assets/sounds/background/background-tap.mp3",
    teddyTap: "assets/sounds/teddy/teddy-tap.mp3",
    teddyWave: "assets/sounds/teddy/teddy-wave.mp3",
    teddyHug: "assets/sounds/teddy/teddy-hug.mp3",
    envelopeOpen: "assets/sounds/letter/envelope-open.mp3",
    letterMusic: "assets/sounds/letter/pocketful-of-sunshine.mp3",
  },

  tracks: {},

  musicStarted: false,

  init() {
    Object.keys(this.paths).forEach((name) => {
      const audio = new Audio(this.paths[name]);

      audio.preload = "auto";
      audio.volume = 0.4; // default — any track not overridden below just uses this

      audio.addEventListener("error", () => {
        console.warn(`SoundSystem: "${name}" could not be loaded yet.`);
      });

      this.tracks[name] = audio;
    });

    // =========================
    // VOLUME SETTINGS
    // (occasion songs registered by occasion.js just keep the 0.4 default
    // above unless you add a line for them here too)
    // =========================

    this.tracks.music.volume = 0.15;
    this.tracks.backgroundTap.volume = 0.25;
    this.tracks.teddyTap.volume = 0.4;
    this.tracks.teddyWave.volume = 0.3;
    this.tracks.teddyHug.volume = 0.45;
    this.tracks.envelopeOpen.volume = 0.4;
    this.tracks.letterMusic.volume = 0.4;

    // =========================
    // LOOP SETTINGS
    // =========================

    this.tracks.music.loop = true;
    this.tracks.teddyHug.loop = true;
    this.tracks.letterMusic.loop = true;
  },

  // THE MAIN FIX for "some sounds work, some don't":
  // Teddy's hug sound only starts after a 500ms hold timer fires, and the
  // letter song only starts after the envelope's ~900ms opening animation
  // finishes — both from inside setTimeout(), not directly inside the
  // click/tap event itself. Strict mobile browsers (iOS Safari especially)
  // only trust audio playback that happens synchronously inside a real
  // user gesture; anything played from a delayed callback can get silently
  // blocked, even though the code triggering it looks completely normal.
  // This "unlocks" every track in one shot, during the very first tap
  // (the start screen), by briefly play()-ing and pause()-ing each one
  // muted. Once a track has played like that inside a real gesture, the
  // browser allows that same track to be played later from anywhere —
  // including from a setTimeout. New occasion songs get unlocked
  // automatically too, since this just loops over every loaded track.
  unlockAll() {
  Object.keys(this.tracks).forEach((name) => {
      if (name === "music") return;
  
      const audio = this.tracks[name];
      const wasMuted = audio.muted;
      audio.muted = true;
  
      const playPromise = audio.play();
      if (playPromise && playPromise.then) {
        playPromise
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = wasMuted;
          })
          .catch(() => {
            audio.muted = wasMuted;
          });
      } else {
        audio.pause();
        audio.muted = wasMuted;
      }
    });
  },


  startMusic() {
  const audio = this.tracks.music;
    if (!audio) return;
    if (!audio.paused) return; // already playing — nothing to do
  
    audio
      .play()
      .then(() => {
        this.musicStarted = true;
      })
      .catch(() => {
        this.musicStarted = false; // leaves it retryable from elsewhere
      });
  },


  play(name) {
    const audio = this.tracks[name];

    if (!audio) return;

    // Resetting currentTime before a track's metadata has loaded can throw
    // in some browsers — keep that failure from blocking the play() call.
    try {
      audio.currentTime = 0;
    } catch (err) {
      /* not loaded yet — play() below will just start from the beginning anyway */
    }

    audio.play().catch(() => {});
  },

  playLoop(name) {
    const audio = this.tracks[name];

    if (!audio) return;

    try {
      audio.currentTime = 0;
    } catch (err) {
      /* not loaded yet — harmless, see play() above */
    }

    audio.loop = true;
    audio.play().catch(() => {});
  },

  stopLoop(name) {
    const audio = this.tracks[name];

    if (!audio) return;

    try {
      audio.pause();
      audio.currentTime = 0;
    } catch (err) {
      console.warn(`SoundSystem: Could not stop "${name}".`);
    }
  },
};
