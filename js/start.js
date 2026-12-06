/* ==========================================================================
   start.js
   The very first flow: start screen -> (first time only) name screen ->
   handing off to the main scene. Also owns the teddyName localStorage key.
   ========================================================================== */

const StartFlow = {
  startScreenEl: null,
  nameScreenEl: null,
  nameInputEl: null,
  continueBtnEl: null,
  onReady: null,

  init({ startScreenEl, nameScreenEl, nameInputEl, continueBtnEl, onReady }) {
    this.startScreenEl = startScreenEl;
    this.nameScreenEl = nameScreenEl;
    this.nameInputEl = nameInputEl;
    this.continueBtnEl = continueBtnEl;
    this.onReady = onReady;

    // { once: true } — the start screen only needs to be tapped one time.
    this.startScreenEl.addEventListener("click", () => this.enterFromStartScreen(), {
      once: true,
    });

    this.continueBtnEl.addEventListener("click", () => this.saveNameAndContinue());
    this.nameInputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.saveNameAndContinue();
    });
  },

  enterFromStartScreen() {
  // Unlocks every sound except music (hug sound, letter song, etc.) — some
  // of them only ever play later from inside a setTimeout, which strict
  // mobile browsers won't allow unless the track was already played once
  // during a direct tap like this one.
  SoundSystem.unlockAll();
  
    // Music must start on a real user interaction to satisfy autoplay rules.
  SoundSystem.startMusic();
    this.startScreenEl.classList.add("fade-out");
    setTimeout(() => {
      this.startScreenEl.classList.add("hidden");
      this.goToNameOrScene();
    }, 700);
  },

  goToNameOrScene() {
    const savedName = localStorage.getItem("teddyName");
    if (savedName) {
      this.onReady();
    } else {
      this.nameScreenEl.classList.remove("hidden");
      this.nameScreenEl.classList.add("visible");
      this.nameInputEl.focus();
    }
  },

  saveNameAndContinue() {
    const name = this.nameInputEl.value.trim();
    if (!name) {
      this.nameInputEl.focus();
      return;
    }

    localStorage.setItem("teddyName", name);

    this.nameScreenEl.classList.remove("visible");
    this.nameScreenEl.classList.add("hidden");
    this.onReady();
  },
};
