/*
 * スリーカード以上の役で勝ったときの演出。役が強いほど、派手になる。
 *   WeboraEffects.play(level, 役の名前)  level：3=スリーカード … 8=ストレートフラッシュ、9=ロイヤルフラッシュ
 *   WeboraEffects.victory()              対戦に勝ったときの、金色の「勝利」
 *   WeboraEffects.defeat()               対戦に負けたときの、上から落ちてくる石の「敗北」
 *   WeboraEffects.stop()                 演出を止める
 * 見た目（文字・光・ゆれ）は css/effects.css、紙ふぶきと花火は、ここで canvas に描く。
 * 派手さを変えるときは、下の LEVELS の数字を変える。
 */
(() => {
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /*
   * time：演出の長さ（ミリ秒）
   * sparkle：キラキラの量　confetti：紙ふぶきの数　rockets：花火の数
   * flash：画面の光（0〜1）　shake：画面のゆれ（px）　rays：後ろの光の筋（0〜1）
   */
  const LEVELS = {
    3: { time: 2800, sparkle: 2, confetti: 0, rockets: 0, flash: 0, shake: 0, rays: 0, sub: "ナイス！", palette: ["#67e8f9", "#a5f3fc", "#ffffff"] },
    4: { time: 3200, sparkle: 3, confetti: 40, rockets: 0, flash: 0.15, shake: 0, rays: 0, sub: "やったね！", palette: ["#67e8f9", "#86efac", "#ffffff", "#fde68a"] },
    5: { time: 3600, sparkle: 4, confetti: 90, rockets: 1, flash: 0.25, shake: 0, rays: 0, sub: "すごいっ！", palette: ["#67e8f9", "#a78bfa", "#f9a8d4", "#ffffff"] },
    6: { time: 4200, sparkle: 5, confetti: 140, rockets: 3, flash: 0.4, shake: 3, rays: 0.45, sub: "ビッグハンド！", palette: ["#fde047", "#fb923c", "#f472b6", "#67e8f9", "#ffffff"] },
    7: { time: 5000, sparkle: 6, confetti: 210, rockets: 6, flash: 0.55, shake: 6, rays: 0.75, sub: "超ラッキー！！", palette: ["#fde047", "#f59e0b", "#fb7185", "#a78bfa", "#ffffff"] },
    8: { time: 6200, sparkle: 8, confetti: 300, rockets: 10, flash: 0.75, shake: 9, rays: 1, sub: "奇跡のハンド！！", palette: ["#fde047", "#f97316", "#ef4444", "#d946ef", "#22d3ee", "#4ade80", "#ffffff"] },
    9: { time: 8000, sparkle: 10, confetti: 420, rockets: 16, flash: 0.95, shake: 12, rays: 1, rain: true, sub: "伝説の役、降臨！！！", palette: ["#fde047", "#facc15", "#f59e0b", "#fff7c2", "#ffffff", "#f472b6", "#22d3ee"] }
  };
  const GOLD = ["#fde047", "#facc15", "#f59e0b", "#fff7c2", "#fbbf24"];

  /* 対戦に勝ったとき（役の演出より派手にする） */
  const VICTORY = { time: 8000, sparkle: 10, confetti: 460, rockets: 18, flash: 0.95, shake: 11, rays: 1, rain: true,
    palette: ["#fde047", "#facc15", "#f59e0b", "#fff7c2", "#ffffff", "#fb923c"] };
  /*
   * 対戦に負けたとき。石の文字を1つずつ落とす。
   * drop：落ち始める時刻　fall：落ちる時間（css の effect-stone-drop と合わせる）　land：そのうち地面に着くまでの割合
   */
  const DEFEAT = { time: 5600, shake: 13, drop: [200, 1300], fall: 800, land: 0.68 };

  let session = null;  /* いま流れている演出 */

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  /* ---- 演出の予定表：いつ・何を出すか ---- */
  const makePlan = (level, config) => {
    const events = [];
    const add = (t, kind, extra) => events.push(Object.assign({ t, kind }, extra));

    /* キラキラは、文字のまわりに出し続ける */
    for (let t = 0; t < config.time * 0.75; t += 110) add(t, "sparkle", { n: config.sparkle });

    /* 紙ふぶきは、数回に分けて、上から降らせる。強い役では、左右の下から打ち上げる */
    if (config.confetti) {
      const waves = Math.max(1, Math.ceil(config.confetti / 55));
      for (let k = 0; k < waves; k++) {
        const t = (k / waves) * config.time * 0.6;
        const n = Math.round(config.confetti / waves);
        if (level >= 5 && k % 2 === 1) add(t, "cannon", { n, side: (k / 2 | 0) % 2 ? 1 : -1 });
        else add(t, "confetti", { n });
      }
    }
    if (config.rain) {
      for (let t = 0; t < config.time * 0.8; t += 70) add(t, "gold", { n: 3 });
    }
    /* 花火 */
    for (let k = 0; k < config.rockets; k++) {
      const t = 250 + (config.rockets > 1 ? (k / (config.rockets - 1)) * config.time * 0.65 : 0);
      add(t, "rocket", { x: rand(0.12, 0.88) });
    }
    if (config.flash) add(0, "flash");
    if (config.flash >= 0.55) add(config.time * 0.28, "flash");
    if (config.flash >= 0.9) add(config.time * 0.5, "flash");
    if (config.shake) add(150, "shake");
    return events.sort((a, b) => a.t - b.t);
  };

  /* ---- 紙ふぶき・花火の粒（canvas） ---- */
  const makeCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.className = "hand-effect-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
    const state = { canvas, ctx: canvas.getContext("2d"), w: 0, h: 0 };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = window.innerWidth;
      state.h = window.innerHeight;
      canvas.width = Math.round(state.w * dpr);
      canvas.height = Math.round(state.h * dpr);
      state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    state.resize = resize;
    window.addEventListener("resize", resize);
    return state;
  };

  const spawn = (view, particles, event, config) => {
    const { w, h } = view;
    const colors = config.palette;
    const unit = Math.min(w, 700) / 700;  /* 小さい画面では、粒も小さくする */
    switch (event.kind) {
      case "sparkle":
        for (let i = 0; i < event.n; i++) {
          particles.push({
            kind: "spark", x: w * 0.5 + rand(-0.42, 0.42) * Math.min(w, 560), y: h * 0.4 + rand(-0.2, 0.16) * h,
            size: rand(7, 17) * unit + 4, age: 0, life: rand(500, 950), color: pick(colors)
          });
        }
        break;
      case "confetti":
        for (let i = 0; i < event.n; i++) {
          particles.push({
            kind: "confetti", x: rand(0, w), y: rand(-40, -6), vx: rand(-1, 1), vy: rand(1.5, 4),
            w: rand(6, 11) * unit + 3, h: rand(10, 17) * unit + 4, rot: rand(0, 6.28), spin: rand(-0.2, 0.2),
            phase: rand(0, 6.28), color: pick(colors)
          });
        }
        break;
      case "gold":
        for (let i = 0; i < event.n; i++) {
          particles.push({
            kind: "confetti", x: rand(0, w), y: rand(-40, -6), vx: rand(-0.4, 0.4), vy: rand(2, 5),
            w: rand(4, 8) * unit + 2, h: rand(8, 14) * unit + 3, rot: rand(0, 6.28), spin: rand(-0.25, 0.25),
            phase: rand(0, 6.28), color: pick(GOLD)
          });
        }
        break;
      case "cannon":
        for (let i = 0; i < event.n; i++) {
          const toward = -event.side;  /* 左から打つときは右向き */
          particles.push({
            kind: "confetti", x: event.side < 0 ? 0 : w, y: h * 0.82, vx: toward * rand(3, 11) * (0.5 + unit * 0.5),
            vy: -rand(9, 19) * (0.6 + unit * 0.4), w: rand(6, 11) * unit + 3, h: rand(10, 17) * unit + 4,
            rot: rand(0, 6.28), spin: rand(-0.3, 0.3), phase: rand(0, 6.28), color: pick(colors)
          });
        }
        break;
      case "dust":
        /* 石が落ちた所から、左右に広がる土ぼこり */
        for (let i = 0; i < 34; i++) {
          const side = i % 2 ? 1 : -1;
          particles.push({
            kind: "dust", x: event.x + side * rand(0, event.width * 0.45), y: event.y + rand(-10, 6),
            vx: side * rand(0.6, 5) * (0.6 + unit * 0.4), vy: -rand(0.1, 1.6), size: rand(8, 22) * (0.5 + unit * 0.5),
            age: 0, life: rand(500, 1100), color: pick(["#a8a29e", "#8b8480", "#bdb7ab"])
          });
        }
        /* 飛び散る石のかけら */
        for (let i = 0; i < 16; i++) {
          particles.push({
            kind: "rock", x: event.x + rand(-0.4, 0.4) * event.width, y: event.y, vx: rand(-6, 6) * (0.6 + unit * 0.4),
            vy: -rand(4, 12) * (0.6 + unit * 0.4), size: rand(3, 9) * (0.5 + unit * 0.5),
            rot: rand(0, 6.28), spin: rand(-0.25, 0.25), color: pick(["#8d877e", "#6b655e", "#aaa49a"])
          });
        }
        break;
      case "rocket":
        particles.push({
          kind: "rocket", x: event.x * w, y: h + 4, px: event.x * w, py: h + 4,
          vy: -rand(10, 14) * (0.6 + unit * 0.4), targetY: h * rand(0.12, 0.4), color: pick(colors)
        });
        break;
      default:
    }
  };

  const burst = (view, particles, rocket, config) => {
    const unit = Math.min(view.w, 700) / 700;
    const count = Math.round(rand(46, 70));
    const ring = Math.random() < 0.35;
    const power = rand(3.6, 5.4) * (0.65 + unit * 0.35);
    const colors = Math.random() < 0.5 ? [rocket.color] : [rocket.color, pick(config.palette)];
    for (let i = 0; i < count; i++) {
      const angle = ring ? (i / count) * Math.PI * 2 : rand(0, Math.PI * 2);
      const speed = ring ? power : power * Math.sqrt(Math.random());
      particles.push({
        kind: "fw", x: rocket.x, y: rocket.y, px: rocket.x, py: rocket.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: rand(55, 90), color: pick(colors)
      });
    }
  };

  const update = (view, particles, dt, config) => {
    const { h } = view;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.kind === "confetti") {
        p.vy = Math.min(p.vy + 0.2 * dt, 5.2);
        p.vx *= Math.pow(0.985, dt);
        p.phase += 0.09 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.9) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        if (p.y > h + 30) particles.splice(i, 1);
      } else if (p.kind === "spark") {
        p.age += dt * 16.7;
        if (p.age > p.life) particles.splice(i, 1);
      } else if (p.kind === "dust") {
        p.age += dt * 16.7;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.93, dt);
        p.vy *= Math.pow(0.95, dt);
        p.size += 0.45 * dt;
        if (p.age > p.life) particles.splice(i, 1);
      } else if (p.kind === "rock") {
        p.vy += 0.55 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        if (p.y > h + 30) particles.splice(i, 1);
      } else if (p.kind === "rocket") {
        p.px = p.x;
        p.py = p.y;
        p.y += p.vy * dt;
        p.vy *= Math.pow(0.985, dt);
        if (p.y <= p.targetY || p.vy > -2.4) {
          burst(view, particles, p, config);
          if (view.onBurst) view.onBurst();
          particles.splice(i, 1);
        }
      } else if (p.kind === "fw") {
        p.px = p.x;
        p.py = p.y;
        p.vy += 0.065 * dt;
        p.vx *= Math.pow(0.985, dt);
        p.vy *= Math.pow(0.985, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.age += dt;
        if (p.age > p.life) particles.splice(i, 1);
      }
    }
  };

  const drawStar = (ctx, x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  };

  const draw = (view, particles) => {
    const { ctx, w, h } = view;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (const p of particles) {
      if (p.kind === "confetti") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.phase * 1.7));  /* ひらひら裏返る */
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else if (p.kind === "dust") {
        ctx.globalAlpha = Math.max(1 - p.age / p.life, 0) * 0.55;
        const puff = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        puff.addColorStop(0, p.color);
        puff.addColorStop(1, p.color + "00");  /* まわりは、ぼかして透明に */
        ctx.fillStyle = puff;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (p.kind === "rock") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.4);
        ctx.lineTo(p.size * 0.2, -p.size);
        ctx.lineTo(p.size, p.size * 0.1);
        ctx.lineTo(-p.size * 0.1, p.size * 0.8);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      if (p.kind === "spark") {
        const t = p.age / p.life;
        const scale = Math.sin(Math.PI * t);
        ctx.globalAlpha = Math.max(scale, 0);
        ctx.fillStyle = p.color;
        drawStar(ctx, p.x, p.y, p.size * (0.4 + scale * 0.8));
      } else if (p.kind === "rocket") {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py + 14);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else if (p.kind === "fw") {
        ctx.globalAlpha = Math.max(1 - p.age / p.life, 0);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  /* ---- 文字と光（DOM） ---- */
  const makeBanner = (level, config, name) => {
    const root = document.createElement("div");
    root.className = "hand-effect";
    root.dataset.level = String(level);
    root.setAttribute("aria-hidden", "true");
    root.style.setProperty("--time", config.time + "ms");
    root.style.setProperty("--rays", String(config.rays));

    const rays = document.createElement("div");
    rays.className = "hand-effect-rays";
    const sub = document.createElement("p");
    sub.className = "hand-effect-sub";
    sub.textContent = config.sub;
    const title = document.createElement("p");
    title.className = "hand-effect-name";
    /* ロイヤルフラッシュは、2行に分けて大きく出す（ロイヤル／フラッシュ） */
    const lines = name.startsWith("ロイヤル") ? ["ロイヤル", name.slice(4)] : [name];
    lines.forEach((line, i) => {
      if (i) title.append(document.createElement("br"));
      title.append(line);
    });
    title.style.setProperty("--len", String(Math.max(...lines.map((line) => line.length)) + 1));
    root.append(rays, sub, title);
    document.body.append(root);
    return root;
  };

  const flash = (strength) => {
    if (reduceMotion || !strength) return;
    const element = document.createElement("div");
    element.className = "hand-effect-flash";
    element.style.setProperty("--strength", String(strength));
    document.body.append(element);
    element.addEventListener("animationend", () => element.remove());
  };

  const shake = (amount, duration) => {
    const target = document.getElementById("gameScreen");
    if (!target || reduceMotion) return;
    target.style.setProperty("--shake", amount + "px");
    target.style.setProperty("--shake-time", duration + "ms");
    target.classList.remove("effect-shake");
    void target.offsetWidth;  /* アニメーションを最初からやり直す */
    target.classList.add("effect-shake");
    setTimeout(() => target.classList.remove("effect-shake"), duration + 50);
  };

  const stop = () => {
    if (!session) return;
    const old = session;
    session = null;
    cancelAnimationFrame(old.frame);
    old.timers.forEach(clearTimeout);
    window.removeEventListener("resize", old.view && old.view.resize);
    if (old.view) old.view.canvas.remove();
    old.banner.classList.add("is-leaving");
    setTimeout(() => old.banner.remove(), 350);
    const target = document.getElementById("gameScreen");
    if (target) target.classList.remove("effect-shake");
  };

  /* 文字（banner）を出したまま、予定表（events）のとおりに、光・ゆれ・紙ふぶきなどを出す */
  const run = (config, banner, events) => {
    const current = { banner, view: null, frame: 0, timers: [] };
    session = current;

    /* 画面のゆれ・光は、予定の時刻に出す */
    let index = 0;
    const particles = [];
    let view = null;
    if (!reduceMotion) {
      view = makeCanvas();
      current.view = view;
      let lastBoom = 0;
      view.onBurst = () => {
        const now = performance.now();
        if (now - lastBoom < 160) return;
        lastBoom = now;
        if (window.WeboraSound) WeboraSound.play("boom");
      };
    }
    const started = performance.now();
    let last = started;

    const tick = (now) => {
      if (session !== current) return;
      const elapsed = now - started;
      const dt = Math.min((now - last) / 16.7, 3);
      last = now;
      while (index < events.length && events[index].t <= elapsed) {
        const event = events[index++];
        if (event.kind === "flash") flash(config.flash);
        else if (event.kind === "shake") shake(config.shake, Math.min(config.time * 0.55, 3200));
        else if (event.kind === "impact") {
          /* 石の文字が着いた瞬間：音・ゆれ・土ぼこり */
          if (window.WeboraSound) WeboraSound.play(event.sound);
          shake(config.shake, 450);
          const box = event.letter.getBoundingClientRect();
          if (view) spawn(view, particles, { kind: "dust", x: box.left + box.width / 2, y: box.top + box.height * 0.9, width: box.width }, config);
        }
        else if (view) spawn(view, particles, event, config);
      }
      if (view) {
        update(view, particles, dt, config);
        draw(view, particles);
      }
      if (elapsed > config.time + 500 && index >= events.length && !particles.length) {
        stop();
        return;
      }
      /* 文字は、決めた長さで消える。粒が残っていれば、落ちきるまで待つ */
      if (elapsed > config.time + 6000) {
        stop();
        return;
      }
      current.frame = requestAnimationFrame(tick);
    };
    current.frame = requestAnimationFrame(tick);
    /* 文字の表示が終わったら、紙ふぶきが落ちきっていなくても、粒の発生は止まっている。保険として最後に必ず片付ける */
    current.timers.push(setTimeout(() => { if (session === current) stop(); }, config.time + 7000));
  };

  const play = (level, name) => {
    const config = LEVELS[level];
    if (!config) return;
    stop();
    if (window.WeboraSound) WeboraSound.play("win" + level);
    run(config, makeBanner(level, config, name), makePlan(level, config));
  };

  /* ---- 対戦終了の大きな文字 ---- */
  const makeMatchBanner = (result, config, label, letters) => {
    const root = document.createElement("div");
    root.className = "hand-effect match-effect";
    root.dataset.result = result;
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", label);
    root.style.setProperty("--time", config.time + "ms");
    root.style.setProperty("--rays", String(config.rays || 0));

    const rays = document.createElement("div");
    rays.className = "hand-effect-rays";
    const word = document.createElement("div");
    word.className = "match-word";
    const boxes = letters.map((canvas, i) => {
      const box = document.createElement("span");  /* 位置を決める枠（中の文字だけを動かす） */
      box.className = "match-letter";
      box.style.setProperty("--i", String(i));
      const body = document.createElement("span");
      body.className = "match-letter-body";
      body.append(canvas);
      box.append(body);
      word.append(box);
      return box;
    });
    root.append(rays, word);
    document.body.append(root);
    return { root, boxes };
  };

  const victory = () => {
    stop();
    const letters = ["勝", "利"].map((char) => WeboraLetters.gold(char));
    const { root, boxes } = makeMatchBanner("win", VICTORY, "勝利", letters);
    /* 金の文字の上を、光の帯が何度も通る（帯は、文字の形に切り抜く） */
    boxes.forEach((box, i) => {
      const shine = document.createElement("span");
      shine.className = "match-shine";
      const mask = `url("${letters[i].toDataURL()}")`;
      shine.style.webkitMaskImage = mask;
      shine.style.maskImage = mask;
      box.firstChild.append(shine);
    });
    if (window.WeboraSound) WeboraSound.play("win9");
    run(VICTORY, root, makePlan(9, VICTORY));
  };

  const defeat = () => {
    stop();
    const letters = ["敗", "北"].map((char, i) => WeboraLetters.stone(char, i + 1));
    const { root, boxes } = makeMatchBanner("lose", DEFEAT, "敗北", letters);
    const events = boxes.map((box, i) => {
      box.style.setProperty("--drop", DEFEAT.drop[i] + "ms");
      box.style.setProperty("--fall", DEFEAT.fall + "ms");
      return { t: DEFEAT.drop[i] + DEFEAT.fall * DEFEAT.land, kind: "impact", letter: box, sound: "stone" };
    });
    run(DEFEAT, root, events);
    session.view && session.view.canvas.classList.add("is-front");  /* 土ぼこりは、暗くした画面と文字の手前に出す */
    if (window.WeboraSound) WeboraSound.play("lose", events[events.length - 1].t + 350);
  };

  window.WeboraEffects = { play, victory, defeat, stop, levels: LEVELS };
})();
