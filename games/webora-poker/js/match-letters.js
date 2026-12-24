/*
 * 対戦終了の大きな文字を canvas に描く（js/effects.js が使う）。画像ファイルは使わない。
 *   WeboraLetters.gold("勝")       金色の立体文字
 *   WeboraLetters.stone("敗", 1)   ひび割れた石の文字（数字を変えると、ひびの入り方が変わる）
 */
(() => {
  const SIZE = 512;      /* 描く大きさ（表示の大きさは css/effects.css） */
  const FONT = '900 400px "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", serif';

  /* いつも同じ形になる乱数（ひびの形が、表示のたびに変わらないように） */
  const seeded = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const makeCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    return [canvas, canvas.getContext("2d")];
  };

  /* 文字を、枠のまん中に置く */
  const write = (ctx, char, dx = 0, dy = 0, method = "fillText") => {
    ctx.font = FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const box = ctx.measureText(char);
    const up = box.actualBoundingBoxAscent || 340;
    const down = box.actualBoundingBoxDescent || 40;
    ctx[method](char, SIZE / 2 + dx, SIZE / 2 + (up - down) / 2 + dy);
  };

  /* 文字のふちだけを切り出す（dx, dy の反対側のふちが残る） */
  const rim = (char, color, dx, dy) => {
    const [canvas, ctx] = makeCanvas();
    ctx.fillStyle = color;
    write(ctx, char);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    write(ctx, char, dx, dy);
    return canvas;
  };

  /* 文字の形の中だけに、表の面を作る */
  const face = (char, paint, lines) => {
    const [canvas, ctx] = makeCanvas();
    const fill = ctx.createLinearGradient(0, 70, 0, SIZE - 70);
    paint.forEach(([at, color]) => fill.addColorStop(at, color));
    ctx.fillStyle = fill;
    write(ctx, char);
    ctx.globalCompositeOperation = "source-atop";
    if (lines) lines(ctx);
    return canvas;
  };

  /* 下へ少しずつずらして重ね、厚みを出す */
  const extrude = (ctx, char, depth, from, to) => {
    for (let d = depth; d > 0; d--) {
      const t = d / depth;
      const mix = from.map((value, i) => Math.round(value + (to[i] - value) * t));
      ctx.fillStyle = `rgb(${mix.join(",")})`;
      write(ctx, char, d * 0.25, d);
    }
  };

  const gold = (char) => {
    const [canvas, ctx] = makeCanvas();
    ctx.lineJoin = "round";
    /* いちばん外の濃いふち */
    ctx.strokeStyle = "#3b1d00";
    ctx.lineWidth = 22;
    write(ctx, char, 0, 0, "strokeText");
    write(ctx, char, 4, 18, "strokeText");
    extrude(ctx, char, 20, [180, 96, 8], [96, 46, 0]);
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = 7;
    write(ctx, char, 0, 0, "strokeText");
    ctx.drawImage(face(char, [
      [0, "#fffbe0"], [0.22, "#ffe566"], [0.46, "#f7b500"], [0.52, "#b56a00"],
      [0.6, "#ffd23a"], [0.8, "#fff2a8"], [1, "#d48a06"]
    ]), 0, 0);
    ctx.drawImage(rim(char, "rgba(255,255,255,0.95)", 4, 5), 0, 0);
    ctx.drawImage(rim(char, "rgba(120,55,0,0.8)", -4, -5), 0, 0);
    return canvas;
  };

  /* ぎざぎざのひびを、進む向きを少しずつ変えながら伸ばす */
  const crackPath = (random, x, y, angle, length) => {
    const points = [[x, y]];
    for (let gone = 0; gone < length;) {
      const step = 14 + random() * 22;
      angle += (random() - 0.5) * 1.3;
      x += Math.cos(angle) * step;
      y += Math.sin(angle) * step;
      gone += step;
      points.push([x, y]);
    }
    return points;
  };

  /* ひびを描く。先へ行くほど細くする */
  const strokeCrack = (ctx, points, width, color, dx = 0, dy = 0) => {
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    for (let i = 1; i < points.length; i++) {
      ctx.lineWidth = Math.max(width * (1 - (i - 1) / points.length), 1);
      ctx.beginPath();
      ctx.moveTo(points[i - 1][0] + dx, points[i - 1][1] + dy);
      ctx.lineTo(points[i][0] + dx, points[i][1] + dy);
      ctx.stroke();
    }
  };

  const stone = (char, seed = 1) => {
    const random = seeded(seed * 7919 + 13);
    const between = (min, max) => min + random() * (max - min);

    /* 大きいひびは、上・左・右のふちから中へ向かって入れる */
    const big = [
      crackPath(random, between(190, 330), 40, between(1.3, 1.85), 330),
      crackPath(random, 40, between(190, 330), between(-0.35, 0.35), 250),
      crackPath(random, 470, between(150, 400), between(2.8, 3.5), 260)
    ];
    const small = [];
    big.forEach((path) => {
      for (let i = 2; i < path.length - 1; i += 3) {
        small.push(crackPath(random, path[i][0], path[i][1], between(0, 6.28), between(40, 100)));
      }
    });

    const texture = (ctx) => {
      /* 色むら */
      for (let i = 0; i < 70; i++) {
        const x = between(0, SIZE);
        const y = between(0, SIZE);
        const r = between(20, 75);
        const spot = ctx.createRadialGradient(x, y, 0, x, y, r);
        const tone = random() < 0.5 ? "40,36,32" : "225,222,212";
        spot.addColorStop(0, `rgba(${tone},0.3)`);
        spot.addColorStop(1, `rgba(${tone},0)`);
        ctx.fillStyle = spot;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      /* ざらざら */
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = random() < 0.55 ? `rgba(30,27,24,${between(0.15, 0.6)})` : `rgba(240,238,228,${between(0.1, 0.45)})`;
        const s = between(1, 4);
        ctx.fillRect(between(0, SIZE), between(0, SIZE), s, s);
      }
      /* ひび（下側に明るい線を添えて、溝に見せる） */
      big.forEach((path) => {
        strokeCrack(ctx, path, 11, "rgba(235,232,220,0.7)", 3, 4);
        strokeCrack(ctx, path, 10, "#17130f");
      });
      small.forEach((path) => {
        strokeCrack(ctx, path, 5, "rgba(235,232,220,0.55)", 2, 3);
        strokeCrack(ctx, path, 4.5, "#26211c");
      });
    };

    const [canvas, ctx] = makeCanvas();
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#14110e";
    ctx.lineWidth = 16;
    write(ctx, char, 0, 0, "strokeText");
    write(ctx, char, 7, 28, "strokeText");
    extrude(ctx, char, 30, [92, 87, 80], [44, 40, 36]);
    ctx.drawImage(face(char, [[0, "#c9c6bc"], [0.5, "#96928a"], [1, "#68645e"]], texture), 0, 0);
    ctx.drawImage(rim(char, "rgba(245,243,235,0.85)", 4, 5), 0, 0);
    ctx.drawImage(rim(char, "rgba(30,26,22,0.75)", -4, -5), 0, 0);

    /* 石が欠けて、割れ目が抜けている所を作る */
    ctx.globalCompositeOperation = "destination-out";
    big.forEach((path) => strokeCrack(ctx, path.slice(0, Math.ceil(path.length * 0.55)), 6, "#000"));
    for (let i = 0; i < 60; i++) {
      const x = between(50, 460);
      const y = between(50, 470);
      const r = between(4, 12);
      /* 文字のふちに重なった所だけを欠けさせる（中に穴は開けない） */
      const around = [[r * 1.6, 0], [-r * 1.6, 0], [0, r * 1.6], [0, -r * 1.6]];
      if (around.every(([ax, ay]) => ctx.getImageData(x + ax, y + ay, 1, 1).data[3] > 0)) continue;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * 6.28 + between(-0.4, 0.4);
        const d = r * between(0.6, 1.3);
        ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    return canvas;
  };

  /* 文字の形（フォント）を、先に読み込んでおく */
  if (document.fonts && document.fonts.load) document.fonts.load(FONT, "勝利敗北").catch(() => {});

  window.WeboraLetters = { gold, stone };
})();
