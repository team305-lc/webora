/*
 * 効果音。音声ファイルは使わず、ブラウザ（Web Audio）でノイズを加工して作る。
 * ブラウザは、画面を一度操作するまで音を出さないことがある。
 */
(() => {
  const KEY = "webora-poker:sound";  /* "off" のときは鳴らさない */
  const Context = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let enabled = true;
  try {
    enabled = localStorage.getItem(KEY) !== "off";
  } catch (error) { /* 保存できない環境では、オンで始める */ }

  const getContext = () => {
    if (!context && Context) context = new Context();
    return context;
  };

  /* 音の出口。stop() で切り離すと、鳴っている音も、このあと鳴る予定の音も止まる */
  let output = null;
  let generation = 0;  /* stop() のたびに増える */
  const outputOf = (ctx) => {
    if (!output) {
      output = ctx.createGain();
      output.connect(ctx.destination);
    }
    return output;
  };

  /* ノイズをフィルターに通して、短く鳴らす */
  const noise = (ctx, start, { duration, volume, type, from, to = from, q = 1, attack = 0.005 }) => {
    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(outputOf(ctx));
    source.start(start);
  };

  /* 音程のある音を、短く鳴らす（役の演出用） */
  const tone = (ctx, start, { freq, duration, volume = 0.2, type = "triangle", attack = 0.01 }) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(outputOf(ctx));
    osc.start(start);
    osc.stop(start + duration + 0.05);
  };

  /* 音名 → 周波数（C5 = 真ん中のドの1オクターブ上） */
  const NOTE = {
    C3: 130.81, G3: 196, C4: 261.63, D4: 293.66, F4: 349.23, G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880,
    B5: 987.77, C6: 1046.5, E6: 1318.5, G6: 1568, C7: 2093
  };

  /* 音をひとつずつ上げながら鳴らして、最後に和音を鳴らす */
  const rise = (ctx, time, notes, { step, volume = 0.2, chord, hold = 0.6, type = "triangle" }) => {
    notes.forEach((name, i) => tone(ctx, time + i * step, { freq: NOTE[name], duration: 0.22, volume, type }));
    const end = time + notes.length * step;
    (chord || []).forEach((name) => tone(ctx, end, { freq: NOTE[name], duration: hold, volume: volume * 0.8, type: "sine", attack: 0.02 }));
    return end;
  };

  /* きらきらした高い音 */
  const glitter = (ctx, time, count, gap) => {
    for (let i = 0; i < count; i++) {
      tone(ctx, time + i * gap, { freq: NOTE.C7 * (0.8 + Math.random() * 0.5), duration: 0.12, volume: 0.07, type: "sine", attack: 0.004 });
    }
  };

  /* 「ドン」と鳴る花火の音 */
  const boom = (ctx, time, volume = 0.9) => {
    noise(ctx, time, { duration: 0.5, volume, type: "lowpass", from: 900, to: 90, q: 0.7, attack: 0.004 });
    noise(ctx, time + 0.01, { duration: 0.25, volume: volume * 0.35, type: "highpass", from: 2500, attack: 0.002 });
  };

  /* 音色（音を変えたいときはここ） */
  const SOUNDS = {
    /* カードを配る「シュッ」 */
    deal: (ctx, time) => {
      noise(ctx, time, { duration: 0.14, volume: 0.55, type: "bandpass", from: 3600, to: 1300, q: 0.8, attack: 0.02 });
    },
    /* カードをめくる「ペラッ」 */
    flip: (ctx, time) => {
      noise(ctx, time, { duration: 0.05, volume: 0.3, type: "highpass", from: 2800 });
      noise(ctx, time + 0.045, { duration: 0.08, volume: 0.9, type: "bandpass", from: 1600, to: 900, q: 1.4, attack: 0.002 });
    },
    /* 花火 */
    boom: (ctx, time) => boom(ctx, time, 0.7),
    /* 石が落ちる「ズシン」 */
    stone: (ctx, time) => {
      boom(ctx, time, 1);
      tone(ctx, time, { freq: 62, duration: 0.45, volume: 0.5, type: "sine", attack: 0.004 });
      noise(ctx, time + 0.02, { duration: 0.18, volume: 0.45, type: "bandpass", from: 1100, to: 400, q: 1.6, attack: 0.002 });
      noise(ctx, time + 0.12, { duration: 0.35, volume: 0.2, type: "bandpass", from: 700, to: 250, q: 1.2 });
    },
    /* 対戦に負けたときの、沈んでいく音 */
    lose: (ctx, time) => {
      [["G4", 0], ["F4", 0.34], ["D4", 0.68]].forEach(([name, gap]) => {
        tone(ctx, time + gap, { freq: NOTE[name], duration: 0.38, volume: 0.17, type: "triangle", attack: 0.03 });
      });
      ["C4", "G3", "C3"].forEach((name) => tone(ctx, time + 1.02, { freq: NOTE[name], duration: 1.6, volume: 0.14, type: "sine", attack: 0.05 }));
    },

    /*
     * 役で勝ったときのファンファーレ（強い役ほど、長く・にぎやかになる）
     * win3 = スリーカード … win8 = ストレートフラッシュ、win9 = ロイヤルフラッシュ
     */
    win3: (ctx, time) => {
      rise(ctx, time, ["C5", "E5", "G5"], { step: 0.09, chord: ["C5", "E5", "G5"], hold: 0.5 });
    },
    win4: (ctx, time) => {
      const end = rise(ctx, time, ["C5", "E5", "G5", "C6"], { step: 0.08, chord: ["C5", "G5", "C6", "E6"], hold: 0.7 });
      glitter(ctx, end, 4, 0.07);
    },
    win5: (ctx, time) => {
      const end = rise(ctx, time, ["C5", "E5", "G5", "C6", "E6"], { step: 0.075, chord: ["C5", "E5", "G5", "C6"], hold: 0.9 });
      glitter(ctx, end, 8, 0.06);
      boom(ctx, end, 0.45);
    },
    win6: (ctx, time) => {
      const end = rise(ctx, time, ["G4", "C5", "E5", "G5", "C6", "E6"], { step: 0.085, chord: ["C5", "E5", "G5", "C6", "E6"], hold: 1.1, type: "square", volume: 0.1 });
      rise(ctx, time, ["G4", "C5", "E5", "G5", "C6", "E6"], { step: 0.085, volume: 0.16 });
      glitter(ctx, end, 12, 0.06);
      boom(ctx, end, 0.7);
    },
    win7: (ctx, time) => {
      const notes = ["C5", "E5", "G5", "C6", "E6", "G6"];
      rise(ctx, time, notes, { step: 0.07, volume: 0.1, type: "square" });
      const end = rise(ctx, time, notes, { step: 0.07, volume: 0.17, chord: ["C5", "E5", "G5", "C6", "E6"], hold: 1.4 });
      boom(ctx, end, 0.9);
      boom(ctx, end + 0.28, 0.8);
      glitter(ctx, end, 16, 0.055);
      rise(ctx, end + 0.5, ["G5", "C6", "E6", "G6"], { step: 0.09, volume: 0.15, chord: ["C6", "E6", "G6"], hold: 0.9 });
    },
    win8: (ctx, time) => {
      const notes = ["C5", "D5", "E5", "G5", "A5", "C6", "E6", "G6"];
      rise(ctx, time, notes, { step: 0.065, volume: 0.1, type: "square" });
      const end = rise(ctx, time, notes, { step: 0.065, volume: 0.18, chord: ["C5", "E5", "G5", "C6", "E6", "G6"], hold: 1.8 });
      [0, 0.25, 0.5, 0.85].forEach((gap) => boom(ctx, end + gap, 0.95));
      glitter(ctx, end, 26, 0.05);
      rise(ctx, end + 0.6, ["G5", "C6", "E6", "G6", "C7"], { step: 0.08, volume: 0.16, chord: ["C6", "E6", "G6", "C7"], hold: 1.4 });
    },
    win9: (ctx, time) => {
      const notes = ["C4", "G4", "C5", "E5", "G5", "A5", "B5", "C6", "E6", "G6"];
      rise(ctx, time, notes, { step: 0.07, volume: 0.1, type: "square" });
      const end = rise(ctx, time, notes, { step: 0.07, volume: 0.19, chord: ["C5", "E5", "G5", "C6", "E6", "G6"], hold: 2.4 });
      [0, 0.2, 0.4, 0.65, 0.9, 1.3].forEach((gap) => boom(ctx, end + gap, 1));
      glitter(ctx, end, 44, 0.05);
      rise(ctx, end + 0.5, ["C6", "E6", "G6", "C7"], { step: 0.1, volume: 0.17, chord: ["C6", "E6", "G6", "C7"], hold: 2 });
      rise(ctx, end + 1.6, ["G5", "C6", "E6", "G6", "C7"], { step: 0.09, volume: 0.17, chord: ["C5", "G5", "C6", "E6", "G6", "C7"], hold: 2.2 });
      boom(ctx, end + 2.1, 1);
    }
  };

  /* name の音を delay ミリ秒後に鳴らす */
  const play = (name, delay = 0) => {
    if (!enabled) return;
    const ctx = getContext();
    if (!ctx) return;
    const due = performance.now() + delay;
    const requested = generation;
    const schedule = () => {
      if (requested !== generation) return;  /* 鳴らす前に止められた */
      const rest = due - performance.now();
      /* 音を出せるようになるのが遅れたときは、まとめて鳴らないように捨てる */
      if (rest > -100) SOUNDS[name](ctx, ctx.currentTime + Math.max(rest, 0) / 1000);
    };
    if (ctx.state === "running") schedule();
    else ctx.resume().then(schedule).catch(() => {});
  };

  /* 鳴っている音と、予定している音を止める */
  const stop = () => {
    generation += 1;
    if (!output) return;
    const old = output;
    output = null;
    old.gain.setTargetAtTime(0, context.currentTime, 0.02);  /* 「ぷつっ」と鳴らないように、すばやく小さくする */
    setTimeout(() => old.disconnect(), 200);
  };

  /* 画面を操作したときに、音を出せる状態にする */
  const unlock = () => {
    const ctx = enabled && getContext();
    if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
  };
  ["pointerdown", "touchend", "keydown"].forEach((type) => document.addEventListener(type, unlock, true));

  const setEnabled = (value) => {
    enabled = value;
    try {
      localStorage.setItem(KEY, value ? "on" : "off");
    } catch (error) { /* 保存できない環境では、この画面の間だけ有効 */ }
    unlock();
  };

  window.WeboraSound = { play, stop, setEnabled, isEnabled: () => enabled, SOUNDS };
})();
