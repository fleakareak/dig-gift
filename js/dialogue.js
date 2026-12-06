/* ==========================================================================
   dialogue.js
   Teddy's name, his little positive messages, and the typing animation
   that reveals them character by character.
   ========================================================================== */

const DialogueSystem = {
  boxEl: null,
  nameEl: null,
  textEl: null,
  typingTimer: null,

  messages: [
    "I'm glad you're here.",
    "You can stay here for a while.",
    "Take a little break, okay?",
    "You don't have to rush.",
    "I'm here with you.",
    "You are doing better than you think.",
    "You are appreciated and loved.",
    "It's okay to rest sometimes.",
    "You deserve a little kindness too.",
    "Hey, you're doing okay.",
    "I'm happy you came back.",
    "You can always come back here.",
    "Please don't be harsh to yourself.",
    "You are more than enough.",
    "You are an amazing and incredible person.",
  ],

  init(boxElement, nameElement, textElement) {
    this.boxEl = boxElement;
    this.nameEl = nameElement;
    this.textEl = textElement;
  },

  getTeddyName() {
    return localStorage.getItem("teddyName") || "Teddy";
  },

  showRandomMessage() {
    const message = this.messages[Math.floor(Math.random() * this.messages.length)];
    this.nameEl.textContent = this.getTeddyName();
    this.typeMessage(message);
    this.boxEl.classList.remove("hidden");
    this.boxEl.classList.add("visible");
  },

  typeMessage(message) {
    clearInterval(this.typingTimer);
    this.textEl.textContent = "";

    let i = 0;
    const TYPING_SPEED = 35; // ms per character

    this.typingTimer = setInterval(() => {
      this.textEl.textContent += message.charAt(i);
      i++;
      if (i >= message.length) {
        clearInterval(this.typingTimer);
        this.typingTimer = null;
      }
    }, TYPING_SPEED);
  },

  hide() {
    clearInterval(this.typingTimer);
    this.typingTimer = null;
    this.boxEl.classList.remove("visible");
    this.boxEl.classList.add("hidden");
  },
};
