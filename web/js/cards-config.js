(function (global) {
  "use strict";

  // 默认音频文件路径：把你的音频命名为 tokyo-hot.mp3 放入 web/assets/audio/ 目录即可直接生效
  var DEFAULT_AUDIO_SRC = "./assets/audio/tokyo-hot.mp3";

  // 对应 B2-R3 实体卡片的 5 种 LED 颜色配置
  var CARDS = {
    red: {
      id: "red",
      label: "红卡",
      badge: "NFC CARD · 绯红星阵",
      title: "绯红星阵 · 仪式启动",
      subtitle: "红色 LED 能量共鸣中",
      accent: "#ff3b5c",
      accentSoft: "#ff9a76",
      accentGlow: "rgba(255, 59, 92, 0.44)",
      audioSrc: DEFAULT_AUDIO_SRC
    },
    yellow: {
      id: "yellow",
      label: "黄卡",
      badge: "NFC CARD · 辉金星阵",
      title: "辉金星阵 · 仪式启动",
      subtitle: "黄色 LED 能量共鸣中",
      accent: "#ffd147",
      accentSoft: "#fff1a8",
      accentGlow: "rgba(255, 209, 71, 0.42)",
      audioSrc: DEFAULT_AUDIO_SRC
    },
    orange: {
      id: "orange",
      label: "橙卡",
      badge: "NFC CARD · 炽阳星阵",
      title: "炽阳星阵 · 仪式启动",
      subtitle: "橙色 LED 能量共鸣中",
      accent: "#ff7a29",
      accentSoft: "#ffc278",
      accentGlow: "rgba(255, 122, 41, 0.44)",
      audioSrc: DEFAULT_AUDIO_SRC
    },
    green: {
      id: "green",
      label: "绿卡",
      badge: "NFC CARD · 翠星法阵",
      title: "翠星法阵 · 仪式启动",
      subtitle: "黄绿 LED 能量共鸣中",
      accent: "#5cff6a",
      accentSoft: "#c2ff73",
      accentGlow: "rgba(92, 255, 106, 0.38)",
      audioSrc: DEFAULT_AUDIO_SRC
    },
    purple: {
      id: "purple",
      label: "紫卡",
      badge: "NFC CARD · 紫微星阵",
      title: "紫微星阵 · 仪式启动",
      subtitle: "紫色 LED 能量共鸣中",
      accent: "#b15cff",
      accentSoft: "#ff7be5",
      accentGlow: "rgba(177, 92, 255, 0.46)",
      audioSrc: DEFAULT_AUDIO_SRC
    }
  };

  function getCardConfig(rawCardId) {
    var key = typeof rawCardId === "string" ? rawCardId.trim().toLowerCase() : "";
    return CARDS[key] || CARDS.red;
  }

  function getAllCards() {
    return [CARDS.red, CARDS.yellow, CARDS.orange, CARDS.green, CARDS.purple];
  }

  global.NFC_CARDS = {
    DEFAULT_AUDIO_SRC: DEFAULT_AUDIO_SRC,
    CARDS: CARDS,
    getCardConfig: getCardConfig,
    getAllCards: getAllCards
  };
})(window);
