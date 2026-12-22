(function (global) {
  "use strict";

  var params = new URLSearchParams(global.location.search);
  var currentCard = global.NFC_CARDS.getCardConfig(params.get("card"));

  var el = {
    cardBadgeText: document.getElementById("cardBadgeText"),
    statusPill: document.getElementById("statusPill"),
    ritualTrigger: document.getElementById("ritualTrigger"),
    tapOverlay: document.getElementById("tapOverlay"),
    cardTitle: document.getElementById("cardTitle"),
    cardSubtitle: document.getElementById("cardSubtitle"),
    audioHint: document.getElementById("audioHint"),
    btnToggle: document.getElementById("btnToggle"),
    btnReplay: document.getElementById("btnReplay"),
    btnMute: document.getElementById("btnMute"),
    btnLoop: document.getElementById("btnLoop"),
    cardSwitcher: document.getElementById("cardSwitcher"),
    starfield: document.getElementById("starfield")
  };

  function applyCardTheme(card) {
    currentCard = card;
    var root = document.documentElement.style;
    root.setProperty("--accent", card.accent);
    root.setProperty("--accent-soft", card.accentSoft);
    root.setProperty("--accent-glow", card.accentGlow);

    el.cardBadgeText.textContent = card.badge;
    el.cardTitle.textContent = card.title;
    el.cardSubtitle.textContent = card.subtitle;
    document.title = card.title + " · NFC";

    var swatches = el.cardSwitcher.querySelectorAll(".swatch");
    swatches.forEach(function (btn) {
      btn.classList.toggle("is-current", btn.dataset.cardId === card.id);
    });
  }

  function renderCardSwitcher() {
    var cards = global.NFC_CARDS.getAllCards();
    el.cardSwitcher.innerHTML = "";
    cards.forEach(function (card) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch" + (card.id === currentCard.id ? " is-current" : "");
      btn.dataset.cardId = card.id;
      btn.innerHTML =
        '<span class="swatch-dot" style="background:' +
        card.accent +
        ";box-shadow:0 0 8px " +
        card.accent +
        '"></span>' +
        card.label;

      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        applyCardTheme(card);
        if (global.history && global.history.replaceState) {
          var nextUrl = new URL(global.location.href);
          nextUrl.searchParams.set("card", card.id);
          global.history.replaceState(null, "", nextUrl.toString());
        }
        engine.setSource(card.audioSrc);
      });

      el.cardSwitcher.appendChild(btn);
    });
  }

  function updateUI(info) {
    var isPlaying = info.state === "playing";
    var isBlocked = info.state === "blocked";

    document.body.classList.toggle("is-playing", isPlaying);
    el.tapOverlay.hidden = !isBlocked;

    if (isPlaying) {
      el.statusPill.textContent = info.mode === "synth" ? "测试旋律播放中" : "音频播放中";
      el.btnToggle.textContent = "暂停播放";
    } else if (isBlocked) {
      el.statusPill.textContent = "轻触屏幕唤醒声音";
      el.btnToggle.textContent = "点击播放";
    } else {
      el.statusPill.textContent = "已暂停";
      el.btnToggle.textContent = "开始播放";
    }

    el.btnMute.textContent = info.muted ? "已静音" : "静音";
    el.btnMute.classList.toggle("btn-active", info.muted);

    el.btnLoop.textContent = info.loop ? "循环: 开" : "循环: 关";
    el.btnLoop.setAttribute("aria-pressed", String(info.loop));
    el.btnLoop.classList.toggle("btn-active", info.loop);

    if (info.fileMissing) {
      el.audioHint.hidden = false;
      el.audioHint.textContent =
        "未检测到 web/assets/audio/tokyo-hot.mp3，当前已启用内置合成测试音效；放入该 MP3 文件并刷新即可播放目标音频。";
    } else {
      el.audioHint.hidden = true;
    }
  }

  var engine = new global.NFCAudioEngine({
    src: currentCard.audioSrc,
    loop: true,
    onStateChange: updateUI,
    onBeat: function (scale) {
      document.documentElement.style.setProperty("--beat-scale", String(scale));
    }
  });

  // 魔法阵点击：播放 / 暂停（或被拦截时立刻解锁）
  el.ritualTrigger.addEventListener("click", function () {
    if (engine.state === "blocked") {
      engine.play();
    } else {
      engine.togglePlay();
    }
  });

  el.ritualTrigger.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      el.ritualTrigger.click();
    }
  });

  // 自动播放被浏览器拦截时，轻触页面任意空白处都能直接唤醒声音
  document.addEventListener(
    "pointerdown",
    function (ev) {
      if (engine.state !== "blocked") return;
      if (ev.target && ev.target.closest && ev.target.closest("button")) return;
      engine.play();
    },
    { passive: true }
  );

  el.btnToggle.addEventListener("click", function () {
    engine.togglePlay();
  });

  el.btnReplay.addEventListener("click", function () {
    engine.replay();
  });

  el.btnMute.addEventListener("click", function () {
    engine.toggleMute();
  });

  el.btnLoop.addEventListener("click", function () {
    engine.toggleLoop();
  });

  // 轻量星空背景
  function initStarfield() {
    var canvas = el.starfield;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var stars = [];
    var count = 64;

    function resize() {
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(global.innerWidth * dpr);
      canvas.height = Math.floor(global.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * global.innerWidth,
          y: Math.random() * global.innerHeight,
          r: Math.random() * 1.5 + 0.4,
          a: Math.random() * 0.7 + 0.2,
          v: Math.random() * 0.015 + 0.004
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, global.innerWidth, global.innerHeight);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.a += s.v;
        if (s.a > 0.95 || s.a < 0.15) s.v = -s.v;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(235, 242, 255, " + s.a.toFixed(2) + ")";
        ctx.fill();
      }
      global.requestAnimationFrame(draw);
    }

    resize();
    seed();
    global.addEventListener("resize", function () {
      resize();
      seed();
    });
    draw();
  }

  renderCardSwitcher();
  applyCardTheme(currentCard);
  initStarfield();
  engine.tryAutoplay();
})(window);
