/* ==========================================================================
   teddy.js
   Teddy's animation system: snow angel, wave, and hug.
   ========================================================================== */

const TeddyAnimator = {

    STATE_SNOW_ANGEL: "snowAngel",
    STATE_WAVE: "wave",
    STATE_HUG: "hug",

    state: "snowAngel",

    imgEl: null,
    wrapperEl: null,

    frames: {
        snowAngel: [
            "assets/teddy/snow-angel/teddy1.png",
            "assets/teddy/snow-angel/teddy2.png"
        ],

        wave: [
            "assets/teddy/wave/wave1.png",
            "assets/teddy/wave/wave2.png"
        ],

        hug: [
            "assets/teddy/hug/hug1.png",
            "assets/teddy/hug/hug2.png",
            "assets/teddy/hug/hug3.png",
            "assets/teddy/hug/hug4.png",
            "assets/teddy/hug/hug3.png",
            "assets/teddy/hug/hug2.png",
            "assets/teddy/hug/hug1.png"
        ]
    },

    activeTimers: [],
    loopTimer: null,

    init(imgElement, wrapperElement) {

        this.imgEl = imgElement;
        this.wrapperEl = wrapperElement;

        this.preloadAll();
        this.startSnowAngelLoop();
    },

    preloadAll() {

        Object.values(this.frames)
            .flat()
            .forEach((src) => {

                const img = new Image();
                img.src = src;

            });
    },

    clearTimers() {

        this.activeTimers.forEach((timer) => {
            clearTimeout(timer);
        });

        this.activeTimers = [];

        if (this.loopTimer) {
            clearInterval(this.loopTimer);
            this.loopTimer = null;
        }
    },

    isBusy() {

        return this.state !== this.STATE_SNOW_ANGEL;
    },

    startSnowAngelLoop() {

        this.clearTimers();

        this.state = this.STATE_SNOW_ANGEL;

        // Return Teddy to his normal size and position.
        this.wrapperEl.className = "";

        const frames = this.frames.snowAngel;

        let frame = 0;

        this.imgEl.src = frames[0];

        this.loopTimer = setInterval(() => {

            frame = (frame + 1) % frames.length;

            this.imgEl.src = frames[frame];

        }, 500);
    },

    playWave(onComplete) {

        if (this.isBusy()) {
            return;
        }

        this.clearTimers();

        this.state = this.STATE_WAVE;

        const frames = this.frames.wave;

        let frame = 0;

        this.imgEl.src = frames[0];

        this.loopTimer = setInterval(() => {

            frame = (frame + 1) % frames.length;

            this.imgEl.src = frames[frame];

        }, 350);

        const WAVE_DURATION = 4000;

        const timer = setTimeout(() => {

            this.startSnowAngelLoop();

            if (onComplete) {
                onComplete();
            }

        }, WAVE_DURATION);

        this.activeTimers.push(timer);
    },

    playHug(onComplete) {

        if (this.isBusy()) {
            return;
        }

        this.clearTimers();

        this.state = this.STATE_HUG;

        const frames = this.frames.hug;

        const FRAME_TIME = 350;
        const HOLD_ON_FULL_HUG = 1000;

        // hug4 is the fourth frame, so its index is 3.
        const FULL_HUG_FRAME_INDEX = 3;

        let elapsed = 0;

        frames.forEach((src, index) => {

            const timer = setTimeout(() => {

                this.imgEl.src = src;

                // All hug images are 800x1200,
                // so every frame covers the entire scene.
                this.wrapperEl.className = "hug-fullscreen";

            }, elapsed);

            this.activeTimers.push(timer);

            elapsed += FRAME_TIME;

            // Hold on hug4 for one second.
            if (index === FULL_HUG_FRAME_INDEX) {
                elapsed += HOLD_ON_FULL_HUG;
            }

        });

        const finishTimer = setTimeout(() => {

            this.startSnowAngelLoop();

            if (onComplete) {
                onComplete();
            }

        }, elapsed);

        this.activeTimers.push(finishTimer);
    }

};