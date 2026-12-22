(function (global) {
  "use strict";

  /**
   * 音频播放引擎：
   * 1. 优先加载并自动播放指定 MP3 文件（如 ./assets/audio/tokyo-hot.mp3）。
   * 2. 若浏览器触发 Autoplay 策略拦截（NotAllowedError），切换到 blocked 状态，等待用户单次轻触立即释放。
   * 3. 若 MP3 文件尚未放入目录（404 / 加载失败），自动降级为内置 Web Audio API 电子合成测试节奏，
   *    确保 NFC 碰卡流程可立刻完整测试。
   */
  function AudioEngine(options) {
    this.src = options.src;
    this.loop = options.loop !== false;
    this.muted = false;
    this.mode = "file"; // "file" | "synth"
    this.state = "idle"; // "idle" | "playing" | "paused" | "blocked"
    this.onStateChange = options.onStateChange || function () {};
    this.onBeat = options.onBeat || function () {};

    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.loop = this.loop;
    this.audio.playsInline = true;

    this._audioCtx = null;
    this._synthTimer = null;
    this._synthStep = 0;
    this._beatTimer = null;
    this._fileChecked = false;
    this._fileMissing = false;

    this._bindAudioEvents();
  }

  AudioEngine.prototype._bindAudioEvents = function () {
    var self = this;

    this.audio.addEventListener("playing", function () {
      self._setState("playing");
      self._startVisualBeat();
    });

    this.audio.addEventListener("pause", function () {
      if (self.mode === "file" && self.state !== "blocked") {
        self._setState("paused");
        self._stopVisualBeat();
      }
    });

    this.audio.addEventListener("ended", function () {
      if (!self.loop) {
        self._setState("paused");
        self._stopVisualBeat();
      }
    });

    this.audio.addEventListener("error", function () {
      self._fileMissing = true;
      self.mode = "synth";
      self._emit();
    });
  };

  AudioEngine.prototype._setState = function (nextState) {
    this.state = nextState;
    this._emit();
  };

  AudioEngine.prototype._emit = function () {
    this.onStateChange({
      state: this.state,
      mode: this.mode,
      muted: this.muted,
      loop: this.loop,
      fileMissing: this._fileMissing,
      src: this.src
    });
  };

  AudioEngine.prototype._startVisualBeat = function () {
    var self = this;
    this._stopVisualBeat();
    var phase = 0;
    this._beatTimer = global.setInterval(function () {
      phase = (phase + 1) % 4;
      var intensity = phase === 0 ? 1.12 : phase === 2 ? 1.07 : 1.02;
      self.onBeat(intensity);
    }, 230);
  };

  AudioEngine.prototype._stopVisualBeat = function () {
    if (this._beatTimer) {
      global.clearInterval(this._beatTimer);
      this._beatTimer = null;
    }
    this.onBeat(1);
  };

  AudioEngine.prototype.checkFileExists = function () {
    var self = this;
    if (this._fileChecked) {
      return Promise.resolve(!this._fileMissing);
    }
    this._fileChecked = true;

    return fetch(this.src, { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) {
          self._fileMissing = true;
          self.mode = "synth";
          return false;
        }
        self._fileMissing = false;
        self.mode = "file";
        self.audio.src = self.src;
        return true;
      })
      .catch(function () {
        // file:// 直接双击打开等情况，尝试交由 <audio> 自行加载
        self._fileMissing = false;
        self.mode = "file";
        self.audio.src = self.src;
        return true;
      });
  };

  AudioEngine.prototype.tryAutoplay = function () {
    var self = this;
    return this.checkFileExists().then(function (exists) {
      if (!exists) {
        // 未放 MP3 时使用合成测试音效，也尝试直接播放（若被拦截则进入 blocked）
        return self._playSynth(true);
      }
      return self._playFile();
    });
  };

  AudioEngine.prototype._playFile = function () {
    var self = this;
    if (!this.audio.src) {
      this.audio.src = this.src;
    }
    this.audio.loop = this.loop;
    this.audio.muted = this.muted;

    var playPromise;
    try {
      playPromise = this.audio.play();
    } catch (err) {
      this._setState("blocked");
      return Promise.resolve(false);
    }

    if (playPromise && typeof playPromise.then === "function") {
      return playPromise
        .then(function () {
          self._setState("playing");
          return true;
        })
        .catch(function (err) {
          if (err && err.name === "NotAllowedError") {
            self._setState("blocked");
            return false;
          }
          // 音频解码失败或路径缺失，降级到内置合成测试音效
          self._fileMissing = true;
          self.mode = "synth";
          return self._playSynth(true);
        });
    }

    this._setState("playing");
    return Promise.resolve(true);
  };

  AudioEngine.prototype._ensureAudioContext = function () {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this._audioCtx) {
      this._audioCtx = new AudioCtx();
    }
    return this._audioCtx;
  };

  AudioEngine.prototype._playSynthNote = function (ctx, freq, duration, type, volume) {
    if (this.muted) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || "sawtooth";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  };

  AudioEngine.prototype._playSynth = function (isAutoplayAttempt) {
    var self = this;
    var ctx = this._ensureAudioContext();
    if (!ctx) {
      this._setState("paused");
      return Promise.resolve(false);
    }

    var startLoop = function () {
      self._stopSynthLoop();
      // 轻快的 8-bit 电子测试序列（仅在用户尚未放入 tokyo-hot.mp3 时用于联调测试）
      var leadNotes = [330, 392, 440, 392, 494, 440, 392, 330, 294, 330, 392, 440, 494, 523, 494, 440];
      var bassNotes = [110, 110, 130.8, 130.8, 146.8, 146.8, 130.8, 98];

      self._setState("playing");
      self._synthTimer = global.setInterval(function () {
        var idx = self._synthStep % leadNotes.length;
        var bassIdx = Math.floor(self._synthStep / 2) % bassNotes.length;
        self._playSynthNote(ctx, leadNotes[idx], 0.19, "triangle", 0.14);
        if (self._synthStep % 2 === 0) {
          self._playSynthNote(ctx, bassNotes[bassIdx], 0.34, "sawtooth", 0.07);
          self.onBeat(1.13);
        } else {
          self.onBeat(1.03);
        }
        self._synthStep += 1;

        if (!self.loop && self._synthStep >= leadNotes.length) {
          self.pause();
          self._synthStep = 0;
        }
      }, 220);
      return true;
    };

    if (ctx.state === "suspended") {
      return ctx
        .resume()
        .then(function () {
          if (ctx.state !== "running") {
            self._setState("blocked");
            return false;
          }
          return startLoop();
        })
        .catch(function () {
          self._setState("blocked");
          return false;
        });
    }

    if (isAutoplayAttempt && ctx.state !== "running") {
      this._setState("blocked");
      return Promise.resolve(false);
    }

    return Promise.resolve(startLoop());
  };

  AudioEngine.prototype._stopSynthLoop = function () {
    if (this._synthTimer) {
      global.clearInterval(this._synthTimer);
      this._synthTimer = null;
    }
    this.onBeat(1);
  };

  /**
   * 必须在用户的同步点击/触摸事件中调用，确保满足安卓浏览器的用户手势解锁要求
   */
  AudioEngine.prototype.play = function () {
    if (this.mode === "file" && !this._fileMissing) {
      return this._playFile();
    }
    return this._playSynth(false);
  };

  AudioEngine.prototype.pause = function () {
    if (this.mode === "file") {
      this.audio.pause();
      this._stopVisualBeat();
    } else {
      this._stopSynthLoop();
    }
    this._setState("paused");
  };

  AudioEngine.prototype.replay = function () {
    if (this.mode === "file" && !this._fileMissing) {
      this.audio.currentTime = 0;
      return this._playFile();
    }
    this._synthStep = 0;
    return this._playSynth(false);
  };

  AudioEngine.prototype.togglePlay = function () {
    if (this.state === "playing") {
      this.pause();
      return Promise.resolve(false);
    }
    return this.play();
  };

  AudioEngine.prototype.toggleMute = function () {
    this.muted = !this.muted;
    this.audio.muted = this.muted;
    this._emit();
    return this.muted;
  };

  AudioEngine.prototype.toggleLoop = function () {
    this.loop = !this.loop;
    this.audio.loop = this.loop;
    this._emit();
    return this.loop;
  };

  AudioEngine.prototype.setSource = function (nextSrc) {
    if (nextSrc === this.src) return;
    this.pause();
    this.src = nextSrc;
    this._fileChecked = false;
    this._fileMissing = false;
    this.mode = "file";
    this.audio.src = nextSrc;
    this.tryAutoplay();
  };

  global.NFCAudioEngine = AudioEngine;
})(window);
