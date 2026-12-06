/* ==========================================================================
   main.js
   Ties every system together: grabs the DOM elements, initializes each
   module, and owns the main-scene interactions (Teddy tap/hold detection
   and background tap) plus keeping the "TAP TO TALK / HOLD TO HUG" hint
   in sync with what Teddy is doing.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ---- Start / name screen elements ----
  const startScreenEl = document.getElementById("start-screen");
  const nameScreenEl = document.getElementById("name-screen");
  const nameInputEl = document.getElementById("teddy-name-input");
  const continueBtnEl = document.getElementById("name-continue-btn");

  // ---- Main scene elements ----
  const mainSceneEl = document.getElementById("main-scene");
  const teddyWrapperEl = document.getElementById("teddy-wrapper");
  const teddyImgEl = document.getElementById("teddy");
  const teddyInstructionsEl = document.getElementById("teddy-instructions");

  // ---- Occasion elements (balloons / sign / hint — hidden on normal days) ----
  const occasionBalloonsEl = document.getElementById("occasion-balloons");
  const occasionSignEl = document.getElementById("occasion-sign");
  const occasionHintEl = document.getElementById("occasion-hint");

  // ---- Dialogue elements ----
  const dialogueBoxEl = document.getElementById("dialogue-box");
  const dialogueNameEl = document.getElementById("dialogue-name");
  const dialogueTextEl = document.getElementById("dialogue-text");

  // ---- Letter elements ----
  const mainLetterContainerEl = document.getElementById("main-letter-container");
  const envelopeImgEl = document.getElementById("envelope-img");
  const letterOverlayEl = document.getElementById("letter-overlay");
  const letterPaperEl = document.getElementById("letter-paper");
  const letterScrollEl = document.getElementById("letter-scroll");
  const letterTitleEl = document.getElementById("letter-title");
  const letterParagraphsEl = document.getElementById("letter-paragraphs");

  // ---- Initialize every system ----
  // OccasionSystem registers its songs into SoundSystem.paths BEFORE
  // SoundSystem.init() runs, so they get loaded as normal tracks.
  OccasionSystem.registerSounds();
  SoundSystem.init();
  TeddyAnimator.init(teddyImgEl, teddyWrapperEl);
  DialogueSystem.init(dialogueBoxEl, dialogueNameEl, dialogueTextEl);
  LetterSystem.init({
    mainLetterEl: mainLetterContainerEl,
    envelopeImgEl,
    overlayEl: letterOverlayEl,
    paperEl: letterPaperEl,
    scrollEl: letterScrollEl,
    titleEl: letterTitleEl,
    paragraphsEl: letterParagraphsEl,
  });
  OccasionSystem.init({
    balloonsEl: occasionBalloonsEl,
    signEl: occasionSignEl,
    hintEl: occasionHintEl,
  });

  StartFlow.init({
    startScreenEl,
    nameScreenEl,
    nameInputEl,
    continueBtnEl,
    onReady: enterMainScene,
  });

  // ---- Helpers for the "TAP TO TALK / HOLD TO HUG" hint ----
  function showInstructions() {
    teddyInstructionsEl.classList.remove("hidden");
  }
  function hideInstructions() {
    teddyInstructionsEl.classList.add("hidden");
  }

  function enterMainScene() {
    mainSceneEl.classList.remove("hidden");
    mainSceneEl.classList.add("visible");
    bindSceneInteractions();
  }

  // ---- What happens on a Teddy tap ----
  function handleTeddyTap() {
    if (TeddyAnimator.isBusy()) return;

    SoundSystem.startMusic();

    hideInstructions();
    SoundSystem.play("teddyTap");
    SoundSystem.play("teddyWave");
    DialogueSystem.showRandomMessage();

    TeddyAnimator.playWave(() => {
      DialogueSystem.hide();
      showInstructions();
    });
  }

  // ---- What happens on a Teddy hold (hug) ----
  function handleTeddyHug() {
    if (TeddyAnimator.isBusy()) return;

    hideInstructions();
    DialogueSystem.hide();
    SoundSystem.playLoop("teddyHug");

    TeddyAnimator.playHug(() => {
      SoundSystem.stopLoop("teddyHug");
      showInstructions();
      LetterSystem.revealMainLetter();
    });
  }

  // ---- Scene interactions: Teddy tap/hold + background tap ----
  function bindSceneInteractions() {
    const HOLD_DURATION = 500; // ms
    let holdTimer = null;
    let pressActive = false;
    let holdTriggered = false;

    // Using Pointer Events so this behaves the same for mouse, touch, and pen.
    teddyWrapperEl.addEventListener("pointerdown", (e) => {
      if (TeddyAnimator.isBusy()) return;

      e.preventDefault();
      pressActive = true;
      holdTriggered = false;

      try {
        teddyWrapperEl.setPointerCapture(e.pointerId);
      } catch (err) {
        // Pointer capture isn't critical — safe to ignore if unsupported.
      }

      holdTimer = setTimeout(() => {
        holdTriggered = true;
        handleTeddyHug();
      }, HOLD_DURATION);
    });

    function cancelHoldTimer() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    }

    teddyWrapperEl.addEventListener("pointerup", () => {
      if (!pressActive) return;
      cancelHoldTimer();

      if (!holdTriggered) {
        handleTeddyTap();
      }
      pressActive = false;
    });

    teddyWrapperEl.addEventListener("pointercancel", () => {
      cancelHoldTimer();
      pressActive = false;
    });

    // If the finger/mouse slides off Teddy mid-press, don't leave a stuck timer.
    teddyWrapperEl.addEventListener("pointerleave", () => {
      if (pressActive && holdTimer) {
        cancelHoldTimer();
        pressActive = false;
      }
    });

    // Background tap: anything in the scene that ISN'T Teddy or the letter.
    mainSceneEl.addEventListener("click", (e) => {
      const onTeddy = e.target.closest("#teddy-wrapper");
      const onLetter =
        e.target.closest("#main-letter-container") || e.target.closest("#letter-overlay");

      if (onTeddy || onLetter) return;
 
      SoundSystem.startMusic(); // safety net, see handleTeddyTap()


      SoundSystem.play("backgroundTap");

      // Restart the shake animation even if one is already mid-way.
      mainSceneEl.classList.remove("shake");
      void mainSceneEl.offsetWidth; // force reflow so the animation can replay
      mainSceneEl.classList.add("shake");
    });

    mainSceneEl.addEventListener("animationend", (e) => {
      if (e.animationName === "gentle-shake") {
        mainSceneEl.classList.remove("shake");
      }
    });
  }
});
