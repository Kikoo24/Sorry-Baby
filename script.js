/* =====================================================================
   A CUTE APOLOGY WEBSITE — script.js
   ---------------------------------------------------------------------
   ✏️  EVERYTHING YOU NEED TO CUSTOMIZE IS IN THE "CONFIG" OBJECT BELOW.
       Change names, messages, the letter, button text, music and photos
       there — you do not need to touch the rest of the file.
   ===================================================================== */

const CONFIG = {

  /* ---------- 1. NAMES ---------- */
  herName: "Keke",           // <-- put her name here
  myName:  "Kiki",             // <-- put your name here

  /* ---------- 2. WELCOME SCREEN ---------- */
  welcome: {
    headline: "Hey… I made something for you 💗",
    subtext:  "It's small, but I really meant every part of it.",
    openButton: "Open it ✨",
  },

  /* ---------- 3. APOLOGY MESSAGES ----------
     Add, remove or edit as many lines as you want.
     They appear one at a time, each with a "next" button.        */
  messages: [
    "I know I messed up…",
    "And I'm really sorry.",
    "I never wanted to make you upset.",
    "You mean so much to me.",
    "I know saying sorry doesn't automatically fix everything…",
    "But I wanted you to know that I really mean it.",
    "You deserve better from me.",
    "And I'll try to do better.",
  ],

  /* Which message numbers get an extra little heart-burst (1-based). */
  heartBurstOnMessages: [4, 8],

  /* Text on the "next" button (a random one is picked each time). */
  nextButtonLabels: ["Next 💗", "Continue 🌸", "Okay… 🥺", "Go on ✨", "And then? 💫"],

  /* ---------- 4. THE QUESTION ---------- */
  question: {
    text: "So… can you forgive me? 🥺💗",
    yesButton: "Yes, I forgive you 💗",
    noButton:  "No, I won't forgive you 😤",
    // Funny/cute labels the No button cycles through while dodging:
    noTeases: [
      "Are you sure? 🥺",
      "Pleaseee 😭",
      "Think again 💔",
      "One more chance? 🥹",
      "Don't be like that 🥺👉👈",
      "I made you a website though 😩",
    ],
    // How many times the No button dodges before it can really be clicked:
    dodgesBeforeClickable: 5,
  },

  /* ---------- 5. CELEBRATION (after "Yes") ---------- */
  celebration: {
    lines: [
      "YAYYYY 💗",
      "Thank you for forgiving me.",
      "I love you, and I promise I'll keep trying to be better.",
    ],
    lastThingButton: "One last thing… 💗",
  },

  /* ---------- 6. LOVE LETTER (the long personal message) ----------
     Write freely. Use blank lines for paragraph breaks —
     they are kept exactly as typed.                                */
  letter: {
    title: "A little letter for you 💌",
    body: `Hi ${"{{her}}"},

I've been thinking a lot about what happened, and about you.

You matter to me more than I sometimes show, and I'm sorry for the moment I made you feel small instead of loved. That's not who I want to be for you.

I'm not asking you to pretend it didn't happen. I just want you to know I see it, I understand why it hurt, and I'm going to put in the effort to be better — not with words, with actions.

Thank you for being patient with me. Thank you for being you.

I love you.`,
    signature: "— {{me}}",
  },

  /* ---------- 7. GENTLE RESPONSE (after "No") ---------- */
  noResponse: {
    lines: [
      "I understand.",
      "You don't have to forgive me immediately.",
      "I'm still sorry, and I'll respect how you feel.",
      "I'm here whenever you're ready. 💗",
    ],
  },

  /* ---------- 8. BACKGROUND MUSIC ----------
     Put an audio file (e.g. song.mp3) next to index.html and set the
     name below. Music is OFF by default; she turns it on with the
     🎵 button. Leave src as "" to hide nothing (button still shows a
     gentle note if no file is found).                              */
  music: {
    // Song: "Sparks" by Coldplay.
    // Copyright music can't be bundled here — download/rip your own copy,
    // rename it to "sparks.mp3", and drop it next to index.html.
    src: "sparks.mp3",        // <-- your audio file name, or "" for none
    labelOff: "Play Sparks 🎵",
    labelOn:  "Sparks ♫",
    volume: 0.5,
  },

  /* ---------- 9. PHOTOS / POLAROIDS (optional) ----------
     Add objects like: { src: "us1.jpg", caption: "our first trip" }
     Put the images next to index.html. Empty array = no photo strip. */
  polaroids: [
    // { src: "photo1.jpg", caption: "you & me 💕" },
    // { src: "photo2.jpg", caption: "that one night" },
  ],

  /* ---------- 10. SECRET EASTER EGG ---------- */
  secretMessages: [
    "you found the secret heart 🤍 → i love you",
    "psst… you're the best thing that's happened to me",
    "extra hidden hug incoming 🫂💗",
  ],

  /* ---------- 11. EXTRAS ---------- */
  cursorTrail: true,          // cute heart trail on desktop
  floatingHeartsRate: 900,    // ms between background hearts (lower = more)
};


/* =====================================================================
   ⚙️  BELOW THIS LINE IS THE ENGINE — you normally don't need to edit it.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- helpers ---------- */
  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const rand  = (min, max) => Math.random() * (max - min) + min;
  const pick  = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fill  = (str) => String(str)
      .replaceAll("{{her}}", CONFIG.herName)
      .replaceAll("{{me}}",  CONFIG.myName)
      .replaceAll("{her}}",  CONFIG.herName)   // tolerate small typos
      .replaceAll("{{me}",   CONFIG.myName);

  const isTouch = window.matchMedia("(hover: none)").matches
                  || "ontouchstart" in window;

  /* ---------- screen switching (cinematic transition) ---------- */
  let currentScreen = $("#screen-welcome");

  function goTo(screenId) {
    const next = document.getElementById(screenId);
    if (!next || next === currentScreen) return;

    const leaving = currentScreen;
    leaving.classList.add("is-leaving");

    setTimeout(() => {
      leaving.classList.remove("is-active", "is-leaving");
      next.classList.add("is-active");
      currentScreen = next;
      // re-trigger the pop-in animation on the card inside
      const card = next.querySelector(".card, .letter-paper, .envelope-wrap");
      if (card) {
        card.classList.remove("pop-in");
        void card.offsetWidth;           // force reflow
        card.classList.add("pop-in");
      }
    }, 450);
  }

  /* =========================================================
     PROGRESS INDICATOR (little hearts)
     Steps: each apology message + the final question
     ========================================================= */
  const totalSteps = CONFIG.messages.length + 1;
  const progressEl = $("#progress");

  function buildProgress() {
    progressEl.innerHTML = "";
    for (let i = 0; i < totalSteps; i++) {
      const d = document.createElement("span");
      d.className = "dot";
      d.textContent = "💗";
      progressEl.appendChild(d);
    }
  }
  function setProgress(step) {   // step is 0-based; -1 hides all
    $$("#progress .dot").forEach((d, i) => {
      d.classList.toggle("is-done", i < step);
      d.classList.toggle("is-current", i === step);
    });
  }
  buildProgress();
  setProgress(-1);

  /* =========================================================
     VISUAL EFFECTS: sparkles, heart bursts, confetti
     ========================================================= */
  const fxLayer = $("#fxLayer");

  function sparkleAt(x, y) {
    const icons = ["✨", "⭐", "💫", "🌟", "💗"];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      s.textContent = pick(icons);
      s.style.left = x + "px";
      s.style.top  = y + "px";
      s.style.setProperty("--dx", rand(-60, 60) + "px");
      s.style.setProperty("--dy", rand(-70, 20) + "px");
      s.style.fontSize = rand(0.7, 1.4) + "rem";
      fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 750);
    }
  }

  function heartBurstAt(x, y) {
    const hearts = ["💗", "💖", "💓", "💞", "❤️", "🩷"];
    for (let i = 0; i < 16; i++) {
      const h = document.createElement("span");
      h.className = "burst-heart";
      h.textContent = pick(hearts);
      h.style.left = x + "px";
      h.style.top  = y + "px";
      const angle = (Math.PI * 2 * i) / 16;
      const dist  = rand(70, 150);
      h.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      h.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      fxLayer.appendChild(h);
      setTimeout(() => h.remove(), 950);
    }
  }

  function confettiRain(duration = 2600) {
    const bits = ["💗", "💖", "✨", "🌸", "⭐", "🎀", "💜", "🩷", "🫧"];
    const end = Date.now() + duration;
    (function frame() {
      for (let i = 0; i < 3; i++) {
        const c = document.createElement("span");
        c.className = "confetti";
        c.textContent = pick(bits);
        c.style.left = rand(0, 100) + "vw";
        c.style.fontSize = rand(0.9, 1.7) + "rem";
        c.style.animationDuration = rand(2.2, 4) + "s";
        fxLayer.appendChild(c);
        setTimeout(() => c.remove(), 4200);
      }
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  // Any element with data-fx="sparkle" sparkles when pressed.
  function attachSparkle(el) {
    el.addEventListener("click", (e) => {
      const x = e.clientX || (el.getBoundingClientRect().left + el.offsetWidth / 2);
      const y = e.clientY || (el.getBoundingClientRect().top + el.offsetHeight / 2);
      sparkleAt(x, y);
    });
  }
  $$(".btn").forEach(attachSparkle);

  /* =========================================================
     FLOATING BACKGROUND HEARTS
     ========================================================= */
  const fhLayer = $("#floatingHearts");
  function spawnFloatingHeart() {
    const h = document.createElement("span");
    h.className = "fh";
    h.textContent = pick(["💗", "💖", "🩷", "💕", "🌸", "✨", "💜"]);
    h.style.left = rand(0, 100) + "vw";
    h.style.fontSize = rand(0.9, 1.9) + "rem";
    h.style.animationDuration = rand(7, 14) + "s";
    fhLayer.appendChild(h);
    setTimeout(() => h.remove(), 15000);
  }
  setInterval(spawnFloatingHeart, CONFIG.floatingHeartsRate);
  for (let i = 0; i < 6; i++) setTimeout(spawnFloatingHeart, i * 300);

  /* =========================================================
     CURSOR TRAIL (desktop only)
     ========================================================= */
  if (CONFIG.cursorTrail && !isTouch) {
    const trail = $("#cursorTrail");
    let last = 0;
    document.addEventListener("mousemove", (e) => {
      const now = Date.now();
      if (now - last < 45) return;
      last = now;
      const d = document.createElement("span");
      d.className = "trail-dot";
      d.textContent = pick(["💗", "✨", "🩷", "·"]);
      d.style.left = e.clientX + "px";
      d.style.top  = e.clientY + "px";
      trail.appendChild(d);
      setTimeout(() => d.remove(), 650);
    });
  }

  /* =========================================================
     MUSIC TOGGLE (off by default, no autoplay)
     ========================================================= */
  const music = $("#bgMusic");
  const musicBtn = $("#musicToggle");
  const musicLabel = musicBtn.querySelector(".music-label");
  music.src = CONFIG.music.src || "";
  music.volume = CONFIG.music.volume;
  musicLabel.textContent = CONFIG.music.labelOff;

  let musicOn = false;
  musicBtn.addEventListener("click", () => {
    if (!CONFIG.music.src) {
      musicLabel.textContent = "add sparks.mp3 🎧";
      setTimeout(() => (musicLabel.textContent = CONFIG.music.labelOff), 1800);
      return;
    }
    musicOn = !musicOn;
    if (musicOn) {
      music.play().catch(() => {
        musicLabel.textContent = "tap again 🙏";
      });
      musicBtn.classList.add("is-on");
      musicBtn.setAttribute("aria-pressed", "true");
      musicLabel.textContent = CONFIG.music.labelOn;
    } else {
      music.pause();
      musicBtn.classList.remove("is-on");
      musicBtn.setAttribute("aria-pressed", "false");
      musicLabel.textContent = CONFIG.music.labelOff;
    }
  });

  /* =========================================================
     SCREEN 1 — WELCOME
     ========================================================= */
  $("#welcomeHeadline").textContent = fill(CONFIG.welcome.headline);
  $("#welcomeSub").textContent      = fill(CONFIG.welcome.subtext);
  $("#openBtn").textContent         = CONFIG.welcome.openButton;

  $("#openBtn").addEventListener("click", () => {
    goTo("screen-envelope");
  });

  /* =========================================================
     SCREEN 2 — ENVELOPE
     ========================================================= */
  const envelope = $("#envelope");
  envelope.addEventListener("click", () => {
    envelope.classList.add("is-open");
    const r = envelope.getBoundingClientRect();
    heartBurstAt(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(() => {
      startApology();
      goTo("screen-apology");
    }, 800);
  });

  /* =========================================================
     SCREEN 3 — APOLOGY MESSAGES (one at a time)
     ========================================================= */
  const messageText = $("#messageText");
  const nextBtn = $("#nextBtn");
  const mascotMessage = $("#mascotMessage .mascot__face");
  const mascotMoods = ["•ᴗ•", "◞‸◟", "｡•́︿•̀｡", "◕‿◕", "•︵•"];
  let msgIndex = 0;

  function showMessage(i) {
    messageText.style.animation = "none";
    void messageText.offsetWidth;
    messageText.style.animation = "lineIn .5s ease forwards";
    messageText.textContent = fill(CONFIG.messages[i]);
    mascotMessage.textContent = pick(mascotMoods);
    nextBtn.textContent = pick(CONFIG.nextButtonLabels);
    setProgress(i);

    // last message -> button leads to the question
    if (i === CONFIG.messages.length - 1) {
      nextBtn.textContent = "💗 I'm listening…";
    }
  }

  function startApology() {
    msgIndex = 0;
    showMessage(0);
  }

  nextBtn.addEventListener("click", (e) => {
    // optional heart burst on important messages
    if (CONFIG.heartBurstOnMessages.includes(msgIndex + 1)) {
      heartBurstAt(e.clientX || window.innerWidth / 2,
                   e.clientY || window.innerHeight / 2);
    }
    msgIndex++;
    if (msgIndex < CONFIG.messages.length) {
      showMessage(msgIndex);
    } else {
      setProgress(totalSteps - 1);
      goTo("screen-question");
    }
  });

  /* =========================================================
     SCREEN 4 — THE QUESTION (Yes / playful No)
     ========================================================= */
  $("#questionText").textContent = fill(CONFIG.question.text);
  const yesBtn = $("#yesBtn");
  const noBtn  = $("#noBtn");
  yesBtn.textContent = CONFIG.question.yesButton;
  noBtn.textContent  = CONFIG.question.noButton;

  let dodgeCount = 0;

  function dodgeNoButton() {
    dodgeCount++;

    // change the text to a cute plea
    const teaseIndex = (dodgeCount - 1) % CONFIG.question.noTeases.length;
    noBtn.textContent = CONFIG.question.noTeases[teaseIndex];

    // move it somewhere else on the screen
    noBtn.classList.add("is-dodging");
    const pad = 20;
    const maxX = window.innerWidth  - noBtn.offsetWidth  - pad;
    const maxY = window.innerHeight - noBtn.offsetHeight - pad;
    const nx = Math.max(pad, rand(pad, maxX));
    const ny = Math.max(pad, rand(pad, maxY));
    noBtn.style.left = nx + "px";
    noBtn.style.top  = ny + "px";

    // make the Yes button a little bigger each time — gentle nudge
    const grow = Math.min(1 + dodgeCount * 0.08, 1.5);
    yesBtn.style.transform = `scale(${grow})`;
  }

  // Desktop: dodge when the mouse gets near. Mobile: dodge on tap.
  noBtn.addEventListener("mouseenter", () => {
    if (dodgeCount < CONFIG.question.dodgesBeforeClickable) dodgeNoButton();
  });

  noBtn.addEventListener("click", (e) => {
    if (dodgeCount < CONFIG.question.dodgesBeforeClickable) {
      e.preventDefault();
      dodgeNoButton();
      return;
    }
    // She really means it — respect the choice.
    showNoResponse();
    goTo("screen-no");
  });

  function resetNoButton() {
    dodgeCount = 0;
    noBtn.classList.remove("is-dodging");
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtn.textContent = CONFIG.question.noButton;
    yesBtn.style.transform = "";
  }

  yesBtn.addEventListener("click", (e) => {
    resetNoButton();
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;
    heartBurstAt(x, y);
    confettiRain(2600);
    showCelebration();
    goTo("screen-celebration");
  });

  /* =========================================================
     SCREEN 5 — CELEBRATION
     ========================================================= */
  function renderLines(container, lines) {
    container.innerHTML = "";
    lines.forEach((line, i) => {
      const p = document.createElement("p");
      p.textContent = fill(line);
      p.style.animationDelay = i * 0.45 + "s";
      container.appendChild(p);
    });
  }

  function showCelebration() {
    renderLines($("#celebrationLines"), CONFIG.celebration.lines);
    $("#lastThingBtn").textContent = CONFIG.celebration.lastThingButton;
    confettiRain(1800);
    setTimeout(() => confettiRain(1600), 1200);
  }

  $("#lastThingBtn").addEventListener("click", () => {
    showLetter();
    goTo("screen-letter");
  });

  /* =========================================================
     SCREEN 6 — LOVE LETTER + POLAROIDS
     ========================================================= */
  function showLetter() {
    $("#letterTitle").textContent = fill(CONFIG.letter.title);
    $("#letterBody").textContent  = fill(CONFIG.letter.body);
    $("#letterSign").textContent  = fill(CONFIG.letter.signature);

    const wrap = $("#polaroids");
    wrap.innerHTML = "";
    CONFIG.polaroids.forEach((p, i) => {
      const fig = document.createElement("figure");
      fig.className = "polaroid";
      fig.style.setProperty("--tilt", (i % 2 ? 3 : -3) + "deg");
      fig.innerHTML =
        `<img src="${p.src}" alt="${p.caption || "us"}" ` +
        `onerror="this.style.background='#e7ddff';this.removeAttribute('src');">` +
        `<span>${p.caption || ""}</span>`;
      wrap.appendChild(fig);
    });

    setTimeout(() => confettiRain(1400), 300);
  }

  $("#restartBtn").addEventListener("click", restart);

  /* =========================================================
     SCREEN 7 — GENTLE "NO" RESPONSE
     ========================================================= */
  function showNoResponse() {
    renderLines($("#noLines"), CONFIG.noResponse.lines);
  }
  $("#noRestartBtn").addEventListener("click", restart);

  /* =========================================================
     RESTART
     ========================================================= */
  function restart() {
    resetNoButton();
    msgIndex = 0;
    setProgress(-1);
    envelope.classList.remove("is-open");
    goTo("screen-welcome");
  }

  /* =========================================================
     SECRET HEART EASTER EGG
     ========================================================= */
  const secretHeart = $("#secretHeart");
  const secretMsg = $("#secretMsg");
  let secretIndex = 0;
  secretHeart.addEventListener("click", (e) => {
    secretMsg.textContent = pick(CONFIG.secretMessages);
    secretMsg.classList.add("is-show");
    heartBurstAt(e.clientX, e.clientY);
    secretIndex++;
    clearTimeout(secretHeart._t);
    secretHeart._t = setTimeout(() => secretMsg.classList.remove("is-show"), 3500);
  });

});
