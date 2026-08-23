/*
 * ═══════════════════════════════════════════════════════════════
 *  💕 ANNIVERSARY WEBSITE — MAIN SCRIPT
 * ═══════════════════════════════════════════════════════════════
 */

(function () {
  "use strict";

  /* ─── STATE ──────────────────────────────────────────────── */
  const state = {
    noClickCount: 0,
    currentLightboxIndex: 0,
    musicPlaying: false,
    sectionsUnlocked: 1,      // track which sections are unlocked
    scrollSectionsRevealed: false,
  };

  /* ─── DOM REFS ───────────────────────────────────────────── */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const loadingScreen = $("#loading-screen");
  const musicToggle = $("#music-toggle");
  const bgMusic = $("#bg-music");
  const particlesCanvas = $("#particles-canvas");
  const ctx = particlesCanvas.getContext("2d");
  const progressContainer = $("#progress-container");
  const progressBar = $("#progress-bar");

  /* ─── INITIALIZATION ─────────────────────────────────────── */
  function init() {
    resizeCanvas();
    setupMusic();
    populateGallery();
    populateLoveCards();
    populateAnniversaryMessage();
    createFloatingHearts();
    setupPage1();
    setupPage2();
    setupPage3();
    setupLightbox();
    setupRestart();
    setupScrollReveal();
    setupCursorHearts();

    // Loading screen
    setTimeout(() => {
      loadingScreen.classList.add("hidden");
      document.body.classList.remove("no-scroll");
      musicToggle.classList.add("visible");
    }, 2500);
  }

  /* ─── CANVAS RESIZE ─────────────────────────────────────── */
  function resizeCanvas() {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);

  /* ─── MUSIC ──────────────────────────────────────────────── */
  function setupMusic() {
    if (CONFIG.backgroundMusic) {
      bgMusic.src = CONFIG.backgroundMusic;
    }

    musicToggle.addEventListener("click", () => {
      if (state.musicPlaying) {
        bgMusic.pause();
        musicToggle.classList.remove("playing");
        state.musicPlaying = false;
      } else {
        bgMusic.play().then(() => {
          musicToggle.classList.add("playing");
          state.musicPlaying = true;
        }).catch(() => {
          // Browser blocked autoplay — user will try again
        });
      }
    });
  }

  /* ─── FLOATING HEARTS ───────────────────────────────────── */
  function createFloatingHearts() {
    const containers = $$(".floating-hearts");
    const hearts = ["♥", "♡", "❤", "💕", "✦", "·"];

    containers.forEach((container) => {
      for (let i = 0; i < 15; i++) {
        const heart = document.createElement("span");
        heart.className = "floating-heart";
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = Math.random() * 100 + "%";
        heart.style.animationDuration = 8 + Math.random() * 12 + "s";
        heart.style.animationDelay = Math.random() * 10 + "s";
        heart.style.fontSize = 0.6 + Math.random() * 1.2 + "rem";
        container.appendChild(heart);
      }
    });
  }

  /* ─── CURSOR-FOLLOWING HEARTS (Desktop) ──────────────────── */
  function setupCursorHearts() {
    if (window.matchMedia("(pointer: fine)").matches) {
      let lastTime = 0;
      document.addEventListener("mousemove", (e) => {
        const now = Date.now();
        if (now - lastTime < 120) return; // throttle
        lastTime = now;

        const heartEl = document.createElement("span");
        heartEl.className = "cursor-heart";
        heartEl.textContent = ["♥", "♡", "✦"][Math.floor(Math.random() * 3)];
        heartEl.style.left = e.clientX + "px";
        heartEl.style.top = e.clientY + "px";
        heartEl.style.color = [
          "rgba(244,160,181,0.6)",
          "rgba(200,162,212,0.5)",
          "rgba(212,85,107,0.5)",
        ][Math.floor(Math.random() * 3)];
        heartEl.style.setProperty("--dx", (Math.random() - 0.5) * 40 + "px");
        heartEl.style.setProperty("--rot", (Math.random() - 0.5) * 120 + "deg");
        document.body.appendChild(heartEl);

        setTimeout(() => heartEl.remove(), 1500);
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════
   *  PAGE 1 — BEST FRIEND QUESTION
   * ═══════════════════════════════════════════════════════════ */
  function setupPage1() {
    const btnYes = $("#btn-yes-bf");
    const btnNo = $("#btn-no-bf");
    const msgArea = $("#no-message-area");

    // YES button
    btnYes.addEventListener("click", () => {
      triggerConfetti();
      triggerHeartBurst(btnYes);
      createSparkles(btnYes);

      // Try to start music on first interaction
      if (!state.musicPlaying) {
        bgMusic.play().then(() => {
          musicToggle.classList.add("playing");
          state.musicPlaying = true;
        }).catch(() => {});
      }

      setTimeout(() => {
        transitionToSection("page-2");
      }, 1200);
    });

    // NO button
    btnNo.addEventListener("click", () => {
      state.noClickCount++;
      const messages = CONFIG.noButtonMessages;

      if (state.noClickCount <= messages.length) {
        // Show rotating messages
        msgArea.innerHTML = "";
        const msg = document.createElement("p");
        msg.className = "no-message";
        msg.textContent = messages[state.noClickCount - 1];
        msgArea.appendChild(msg);
      }

      // After a few clicks, make the button dodge
      if (state.noClickCount >= 4) {
        btnNo.classList.add("dodging");
        dodgeButton(btnNo);
      }

      // After many attempts, show final message
      if (state.noClickCount >= messages.length) {
        setTimeout(() => {
          msgArea.innerHTML = "";
          const finalMsg = document.createElement("p");
          finalMsg.className = "final-no-message";
          finalMsg.textContent = "Okay okay... you have only one correct answer. 😌";
          msgArea.appendChild(finalMsg);

          // Hide NO button, make YES glow
          btnNo.style.display = "none";
          btnYes.classList.add("btn-yes-final");
        }, 600);
      }
    });
  }

  function dodgeButton(btn) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const newX = Math.random() * (vw - 200) + 50;
    const newY = Math.random() * (vh - 100) + 50;
    btn.style.left = newX + "px";
    btn.style.top = newY + "px";
  }

  /* ═══════════════════════════════════════════════════════════
   *  PAGE 2 — A LITTLE SECRET
   * ═══════════════════════════════════════════════════════════ */
  function setupPage2() {
    const btnSecret = $("#btn-secret");

    btnSecret.addEventListener("click", () => {
      createSparkles(btnSecret);
      setTimeout(() => {
        transitionToSection("page-3");
        startPage3Animations();
      }, 600);
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  PAGE 3 — THE REAL QUESTION
   * ═══════════════════════════════════════════════════════════ */
  function setupPage3() {
    const btnYes = $("#btn-yes-lifetime");
    const btnThink = $("#btn-think");
    const thinkArea = $("#think-message-area");

    btnYes.addEventListener("click", () => {
      triggerConfetti();
      triggerHeartBurst(btnYes);

      setTimeout(() => {
        revealScrollSections();
      }, 1200);
    });

    btnThink.addEventListener("click", () => {
      thinkArea.innerHTML = "";
      const msg = document.createElement("p");
      msg.className = "think-message";
      msg.textContent = "Take your time... I'll just be here waiting forever. 👀❤️";
      thinkArea.appendChild(msg);

      // After some time, hide think button and glow yes
      setTimeout(() => {
        btnThink.style.opacity = "0.4";
        btnThink.style.pointerEvents = "none";
        btnYes.classList.add("btn-yes-final");
      }, 2000);
    });
  }

  function startPage3Animations() {
    const stayText = $(".stay-with-me");
    const lines = $$("#typing-text .line");
    const lifetimeQ = $("#lifetime-q");
    const buttons = $("#page3-buttons");

    setTimeout(() => stayText.classList.add("animate"), 300);

    // Reveal lines one by one
    lines.forEach((line, i) => {
      setTimeout(() => line.classList.add("visible"), 1200 + i * 500);
    });

    // Show the lifetime question after all lines
    const totalLineDelay = 1200 + lines.length * 500 + 400;
    setTimeout(() => lifetimeQ.classList.add("animate"), totalLineDelay);
    setTimeout(() => buttons.classList.add("animate"), totalLineDelay + 600);
  }

  /* ═══════════════════════════════════════════════════════════
   *  REVEAL SCROLL SECTIONS (Pages 4–8 + Footer)
   * ═══════════════════════════════════════════════════════════ */
  function revealScrollSections() {
    if (state.scrollSectionsRevealed) return;
    state.scrollSectionsRevealed = true;

    const sections = ["page-4", "page-5", "page-6", "page-7", "page-8"];
    sections.forEach((id) => {
      const section = document.getElementById(id);
      section.classList.remove("hidden-section");
      section.classList.add("fade-in");
    });

    // Show footer
    $("#site-footer").classList.remove("hidden-section");

    // Show progress bar
    progressContainer.classList.add("visible");

    // Smooth scroll to page 4
    setTimeout(() => {
      document.getElementById("page-4").scrollIntoView({ behavior: "smooth" });
    }, 400);

    // Enable scroll-based progress
    setupProgressBar();
  }

  /* ─── PROGRESS BAR ──────────────────────────────────────── */
  function setupProgressBar() {
    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min((scrollTop / docHeight) * 100, 100);
      progressBar.style.width = progress + "%";
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  SECTION TRANSITIONS
   * ═══════════════════════════════════════════════════════════ */
  function transitionToSection(targetId) {
    // Get all sections
    const allSections = $$(".section");
    const target = document.getElementById(targetId);

    // Fade out current visible sections (the interactive ones)
    allSections.forEach((sec) => {
      if (!sec.classList.contains("hidden-section") && sec.id !== targetId) {
        sec.style.transition = "opacity 0.6s ease";
        sec.style.opacity = "0";
        setTimeout(() => {
          sec.classList.add("hidden-section");
          sec.style.opacity = "";
        }, 600);
      }
    });

    // Reveal target
    setTimeout(() => {
      target.classList.remove("hidden-section");
      target.classList.add("fade-in");
      window.scrollTo({ top: 0, behavior: "auto" });

      // Animate page 2 elements
      if (targetId === "page-2") {
        setTimeout(() => $(".good-choice").classList.add("animate"), 300);
        setTimeout(() => $(".secret-text").classList.add("animate"), 1000);
        setTimeout(() => $(".btn-mystery").classList.add("animate"), 1700);
      }
    }, 650);
  }

  /* ═══════════════════════════════════════════════════════════
   *  PHOTO GALLERY
   * ═══════════════════════════════════════════════════════════ */
  function populateGallery() {
    const gallery = $("#photo-gallery");
    gallery.innerHTML = "";

    CONFIG.photos.forEach((photo, i) => {
      const card = document.createElement("div");
      card.className = "photo-card reveal";
      card.style.transitionDelay = (i % 3) * 0.15 + "s";
      card.dataset.index = i;

      card.innerHTML = `
        <img src="${photo.src}" alt="Our memory ${i + 1}"
             onerror="this.parentElement.innerHTML='<div class=\\'photo-placeholder\\'>📷<span>Photo ${i + 1}</span></div><div class=\\'photo-overlay\\'><p>${photo.caption}</p></div>'">
        <div class="photo-overlay">
          <p>${photo.caption}</p>
        </div>
      `;

      card.addEventListener("click", () => openLightbox(i));
      gallery.appendChild(card);
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  LIGHTBOX
   * ═══════════════════════════════════════════════════════════ */
  function setupLightbox() {
    const lightbox = $("#lightbox");
    const closeBtn = $(".lightbox-close");
    const prevBtn = $(".lightbox-prev");
    const nextBtn = $(".lightbox-next");

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => navigateLightbox(-1));
    nextBtn.addEventListener("click", () => navigateLightbox(1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("active")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") navigateLightbox(-1);
      if (e.key === "ArrowRight") navigateLightbox(1);
    });
  }

  function openLightbox(index) {
    state.currentLightboxIndex = index;
    const photo = CONFIG.photos[index];
    const lightbox = $("#lightbox");
    const img = $("#lightbox-img");
    const caption = $("#lightbox-caption");

    img.src = photo.src;
    caption.textContent = photo.caption;
    lightbox.classList.add("active");
    document.body.classList.add("no-scroll");

    // Add floating hearts in lightbox
    spawnLightboxHearts();
  }

  function closeLightbox() {
    const lightbox = $("#lightbox");
    lightbox.classList.remove("active");
    document.body.classList.remove("no-scroll");
  }

  function navigateLightbox(dir) {
    const total = CONFIG.photos.length;
    state.currentLightboxIndex = (state.currentLightboxIndex + dir + total) % total;
    const photo = CONFIG.photos[state.currentLightboxIndex];
    const img = $("#lightbox-img");
    const caption = $("#lightbox-caption");

    img.style.opacity = "0";
    img.style.transform = "scale(0.9)";
    setTimeout(() => {
      img.src = photo.src;
      caption.textContent = photo.caption;
      img.style.opacity = "1";
      img.style.transform = "scale(1)";
    }, 200);
  }

  function spawnLightboxHearts() {
    const container = $(".lightbox-hearts");
    container.innerHTML = "";
    for (let i = 0; i < 8; i++) {
      const heart = document.createElement("span");
      heart.className = "floating-heart";
      heart.textContent = ["♥", "♡", "❤"][Math.floor(Math.random() * 3)];
      heart.style.left = Math.random() * 100 + "%";
      heart.style.animationDuration = 6 + Math.random() * 8 + "s";
      heart.style.animationDelay = Math.random() * 3 + "s";
      heart.style.opacity = "0.1";
      container.appendChild(heart);
    }
  }

  /* ═══════════════════════════════════════════════════════════
   *  LOVE CARDS
   * ═══════════════════════════════════════════════════════════ */
  function populateLoveCards() {
    const container = $("#love-cards");
    container.innerHTML = "";

    CONFIG.loveList.forEach((item, i) => {
      const card = document.createElement("div");
      card.className = "love-card reveal";
      card.style.transitionDelay = i * 0.1 + "s";
      card.innerHTML = `
        <span class="love-emoji">${item.emoji}</span>
        <span class="love-text">${item.text}</span>
      `;
      container.appendChild(card);
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  ANNIVERSARY MESSAGE
   * ═══════════════════════════════════════════════════════════ */
  function populateAnniversaryMessage() {
    const container = $("#anniversary-message");
    container.innerHTML = "";

    CONFIG.anniversaryMessage.forEach((text, i) => {
      const p = document.createElement("p");
      p.className = "reveal";
      p.style.transitionDelay = i * 0.2 + "s";
      p.textContent = `"${text}"`;
      container.appendChild(p);
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  RESTART
   * ═══════════════════════════════════════════════════════════ */
  function setupRestart() {
    const btn = $("#btn-restart");
    btn.addEventListener("click", () => {
      createSparkles(btn);

      setTimeout(() => {
        // Reset state
        state.noClickCount = 0;
        state.scrollSectionsRevealed = false;

        // Hide all sections except page-1
        $$(".section").forEach((s) => {
          s.classList.add("hidden-section");
          s.classList.remove("fade-in");
          s.style.opacity = "";
        });

        // Reset page 1 elements
        const btnNo = $("#btn-no-bf");
        const btnYes = $("#btn-yes-bf");
        btnNo.style.display = "";
        btnNo.classList.remove("dodging");
        btnNo.style.left = "";
        btnNo.style.top = "";
        btnYes.classList.remove("btn-yes-final");
        $("#no-message-area").innerHTML = "";

        // Reset page 2
        $(".good-choice").classList.remove("animate");
        $(".secret-text").classList.remove("animate");
        $(".btn-mystery").classList.remove("animate");

        // Reset page 3
        $(".stay-with-me").classList.remove("animate");
        $$("#typing-text .line").forEach((l) => l.classList.remove("visible"));
        $("#lifetime-q").classList.remove("animate");
        $("#page3-buttons").classList.remove("animate");
        const btnThink = $("#btn-think");
        btnThink.style.opacity = "";
        btnThink.style.pointerEvents = "";
        $("#btn-yes-lifetime").classList.remove("btn-yes-final");
        $("#think-message-area").innerHTML = "";

        // Reset reveals
        $$(".reveal.visible").forEach((el) => el.classList.remove("visible"));

        // Hide footer and progress
        $("#site-footer").classList.add("hidden-section");
        progressContainer.classList.remove("visible");
        progressBar.style.width = "0%";

        // Show page 1
        const page1 = document.getElementById("page-1");
        page1.classList.remove("hidden-section");
        page1.classList.add("fade-in");

        window.scrollTo({ top: 0, behavior: "auto" });
      }, 400);
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  SCROLL REVEAL (IntersectionObserver)
   * ═══════════════════════════════════════════════════════════ */
  function setupScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );

    // Observe all .reveal and .photo-card elements
    // We need to re-observe periodically since elements might be added later
    function observeAll() {
      $$(".reveal:not(.visible)").forEach((el) => observer.observe(el));
      $$(".photo-card:not(.visible)").forEach((el) => observer.observe(el));
    }

    observeAll();

    // Re-observe when scroll sections are revealed
    const origReveal = revealScrollSections;
    const origRevealRef = window._revealRef;
    // Use MutationObserver to catch new elements
    const mutObs = new MutationObserver(() => {
      observeAll();
    });
    mutObs.observe(document.getElementById("main-content"), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  /* ═══════════════════════════════════════════════════════════
   *  CONFETTI
   * ═══════════════════════════════════════════════════════════ */
  function triggerConfetti() {
    const colors = [
      "#f4a0b5", "#c8a2d4", "#d4556b", "#fcd5df",
      "#e8d5f0", "#d4a574", "#f0d4a8", "#ffffff",
    ];

    for (let i = 0; i < 80; i++) {
      const confetti = document.createElement("div");
      confetti.className = "confetti-piece";
      const size = 6 + Math.random() * 10;
      confetti.style.width = size + "px";
      confetti.style.height = size + "px";
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      confetti.style.left = Math.random() * 100 + "vw";
      confetti.style.top = "-10px";

      const dx = (Math.random() - 0.5) * 300;
      const dy = window.innerHeight + 100;
      const rot = Math.random() * 1440;
      const duration = 2 + Math.random() * 2;

      confetti.style.setProperty("--confetti-dx", dx + "px");
      confetti.style.setProperty("--confetti-dy", dy + "px");
      confetti.style.setProperty("--confetti-rot", rot + "deg");
      confetti.style.setProperty("--fall-duration", duration + "s");

      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), duration * 1000);
    }
  }

  /* ═══════════════════════════════════════════════════════════
   *  HEART BURST (button click effect)
   * ═══════════════════════════════════════════════════════════ */
  function triggerHeartBurst(element) {
    const rect = element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const hearts = ["❤️", "💕", "💖", "💗", "♥"];

    for (let i = 0; i < 12; i++) {
      const heart = document.createElement("span");
      heart.className = "cursor-heart";
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = cx + "px";
      heart.style.top = cy + "px";
      heart.style.fontSize = 16 + Math.random() * 16 + "px";
      heart.style.setProperty("--dx", (Math.random() - 0.5) * 120 + "px");
      heart.style.setProperty("--rot", (Math.random() - 0.5) * 180 + "deg");
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1500);
    }
  }

  /* ═══════════════════════════════════════════════════════════
   *  SPARKLES
   * ═══════════════════════════════════════════════════════════ */
  function createSparkles(element) {
    const rect = element.getBoundingClientRect();

    for (let i = 0; i < 8; i++) {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";
      sparkle.style.left = rect.left + Math.random() * rect.width + "px";
      sparkle.style.top = rect.top + Math.random() * rect.height + "px";
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1500);
    }
  }

  /* ═══════════════════════════════════════════════════════════
   *  LAUNCH
   * ═══════════════════════════════════════════════════════════ */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
