/*
 * 対戦キャラクターの考え方。
 * 自分の手札と共通カードだけを使う（相手の手札は見ない）。
 */
(function (root) {
  const Poker = typeof require === "function" ? require("./poker.js") : root.WeboraPoker;

  /* 残りのカードを何度も配ってみて、勝てる割合（0〜1）を見積もる。opponents は、まだ降りていない相手の人数 */
  const estimateWinRate = (hole, board, rng = Math.random, trials = 600, opponents = 1) => {
    const known = hole.concat(board);
    const rest = Poker.createDeck().filter((c) => !known.some((k) => k.r === c.r && k.s === c.s));
    const need = 2 * opponents + (5 - board.length);
    let won = 0;
    for (let t = 0; t < trials; t++) {
      for (let i = 0; i < need; i++) {
        const j = i + Math.floor(rng() * (rest.length - i));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      const fullBoard = board.concat(rest.slice(2 * opponents, need));
      const mine = Poker.evaluate(hole.concat(fullBoard)).score;
      let best = 0;
      for (let k = 0; k < opponents; k++) {
        best = Math.max(best, Poker.evaluate([rest[2 * k], rest[2 * k + 1]].concat(fullBoard)).score);
      }
      if (mine > best) won += 1;
      else if (mine === best) won += 0.5;
    }
    return won / trials;
  };

  /* ポットの何割かを賭ける（minimum は上乗せする最低額） */
  const raiseBy = (view, ratio, minimum) => {
    const { pot, chips, bet, legal } = view;
    const base = bet + legal.toCall;
    const target = base + Math.max(Math.round((pot + legal.toCall) * ratio / 10) * 10, minimum);
    if (target >= bet + chips) return legal.canAllIn ? { action: "allin" } : { action: "call" };
    return { action: "raise", amount: Math.min(Math.max(target, legal.minRaiseTo), legal.maxRaiseTo) };
  };

  /*
   * 人数に応じた「平均の勝率」（残っている人が全員同じ強さなら、1 / 人数）。
   * 相手が多いほど勝率は下がるので、人数が多い卓でも降りすぎないように、コールに必要な強さをこれに合わせて下げる
   */
  const fairShare = (view) => 1 / (Math.max(view.opponents || 1, 1) + 1);

  /* コールに必要な手の強さ。大きく賭けられたときほど、慎重になる。安く入れるとき（BBの3倍まで）は、人数分の平均勝率に近い強さで受ける */
  const neededToCall = (view) => {
    const { pot, chips, legal, bigBlind } = view;
    const fair = fairShare(view);
    const potOdds = legal.toCall / (pot + legal.toCall);
    const pressure = Math.min(legal.toCall / Math.max(chips, 1), 1);
    let needed = Math.max(potOdds, Math.min(0.3, fair * 0.8));
    if (legal.toCall <= bigBlind * 3) needed = Math.min(needed, fair * 0.95);
    return needed + (legal.toCall > bigBlind * 2 ? pressure * 0.12 : 0);
  };

  /* 標準の考え方。feel は手の強さ（0〜1） */
  const normal = (view, feel, rng, callFeel = feel) => {
    const { pot, legal, bigBlind } = view;
    const raise = (ratio) => raiseBy(view, ratio, bigBlind);

    if (legal.canCheck) {
      if (legal.canRaise) {
        if (feel > 0.82) return raise(0.8);
        if (feel > 0.64 && rng() < 0.7) return raise(0.5);
        if (rng() < 0.08) return raise(0.5); /* たまにブラフ */
      }
      return { action: "check" };
    }

    if (legal.canRaise && feel > 0.8 && rng() < 0.6) return raise(0.75);
    if (legal.canRaise && feel > 0.68 && legal.toCall <= pot * 0.5 && rng() < 0.3) return raise(0.5);

    if (callFeel >= neededToCall(view)) return { action: "call" };
    if (legal.canRaise && legal.toCall <= pot * 0.5 && rng() < 0.04) return raise(0.8);
    return { action: "fold" };
  };

  /* 強気な考え方。レイズは大きく（ポットの1〜1.5倍）、強いときや持ち点が少ないときはオールインする */
  const aggressive = (view, feel, rng, callFeel = feel) => {
    const { pot, chips, bet, legal, bigBlind } = view;
    const raise = (ratio) => raiseBy(view, ratio, bigBlind * 3);
    const allIn = { action: "allin" };

    if (legal.canRaise) {
      const short = bet + chips <= bigBlind * 15; /* 持ち点がBBの15倍以下 */
      if (feel > 0.83 && rng() < 0.4) return allIn;
      if (short && feel > 0.58) return allIn;
      /* たまに勝負をかける（ハッタリを含む） */
      if (pot >= bigBlind * 6 && feel > 0.45 && rng() < 0.015) return allIn;

      /* すでに大きく賭けられているときは、かなり強い手でないと上乗せしない */
      const bigBet = legal.toCall > bigBlind * 6;
      if (feel > (bigBet ? 0.8 : 0.7)) return raise(rng() < 0.5 ? 1.5 : 1);
      if (legal.canCheck) {
        if (feel > 0.55 && rng() < 0.75) return raise(1);
        if (rng() < 0.14) return raise(1); /* ハッタリ */
      } else if (!bigBet && feel > 0.58 && legal.toCall <= pot * 0.5 && rng() < 0.45) {
        return raise(1);
      }
    }

    if (legal.canCheck) return { action: "check" };
    /* 強気なので、少し弱くても受ける */
    if (callFeel >= neededToCall(view) - 0.02) return { action: "call" };
    if (legal.canRaise && legal.toCall <= pot * 0.5 && rng() < 0.07) return raise(1.2);
    return { action: "fold" };
  };

  /* おっとりした考え方。めったにレイズせず、強い手のときだけ勝負する。弱い手で大きく賭けられたら降りる */
  const gentle = (view, feel, rng, callFeel = feel) => {
    const { legal } = view;
    const raise = (ratio) => raiseBy(view, ratio, view.bigBlind);

    if (legal.canCheck) {
      if (legal.canRaise) {
        if (feel > 0.88 && rng() < 0.6) return raise(0.6);
        if (feel > 0.74 && rng() < 0.2) return raise(0.4);
      }
      return { action: "check" };
    }

    if (legal.canRaise && feel > 0.92 && rng() < 0.35) return raise(0.6);
    /* 慎重なので、normal より少し強くないと受けない */
    if (callFeel >= neededToCall(view) + 0.02) return { action: "call" };
    return { action: "fold" };
  };

  /* 堅実な考え方。ハッタリはかけず、強い手のときだけ賭ける。コールは慎重で、勝負するときは大きめに賭ける */
  const steady = (view, feel, rng, callFeel = feel) => {
    const { legal } = view;
    const raise = (ratio) => raiseBy(view, ratio, view.bigBlind * 2);

    if (legal.canCheck) {
      if (legal.canRaise) {
        if (feel > 0.8) return raise(0.75);
        if (feel > 0.68 && rng() < 0.45) return raise(0.5);
      }
      return { action: "check" };
    }

    if (legal.canRaise && feel > 0.86 && rng() < 0.5) return raise(0.8);
    if (callFeel >= neededToCall(view) + 0.02) return { action: "call" };
    return { action: "fold" };
  };

  /*
   * 相手の傾向（記憶）。stats は、直近の数ゲームでの相手の動きの回数 { raises, calls, checks, folds }
   * 動きが少ないうちは、決めつけない（kind は "unknown"）
   */
  const profileOf = (stats) => {
    const s = stats || {};
    const raises = s.raises || 0, calls = s.calls || 0, checks = s.checks || 0, folds = s.folds || 0;
    const n = raises + calls + checks + folds;
    const p = { n, raiseRate: n ? raises / n : 0, foldRate: n ? folds / n : 0, kind: "unknown" };
    if (n < 4) return p;
    if (p.raiseRate >= 0.4) p.kind = "aggressive";      /* よく賭けてくる：賭けの重みは軽い */
    else if (p.foldRate >= 0.45) p.kind = "folder";     /* すぐ降りる：強気に出れば降りやすい */
    else if (p.raiseRate <= 0.12) p.kind = "passive";   /* めったに賭けない：賭けてきたら本物 */
    else p.kind = "normal";
    return p;
  };

  /*
   * 論理的な考え方。勝率とポットオッズ（払う額 ÷ 勝ったときに得られる額）を比べて、割に合うときだけ受ける。
   * 感情やハッタリではなく、確率で決める。相手の傾向（view.lastRaiser：いま賭けている相手、view.rivals：残っている相手）を覚えていて、
   * よく賭ける相手には少し軽く、めったに賭けない相手が賭けてきたときは慎重に受ける。すぐ降りる相手には、強気に出る
   */
  const analyst = (view, feel, rng, callFeel = feel) => {
    const { pot, chips, legal, bigBlind } = view;
    const raise = (ratio) => raiseBy(view, ratio, bigBlind * 2);
    const rivals = (view.rivals || []).map(profileOf);
    const raiser = view.lastRaiser ? profileOf(view.lastRaiser) : null;
    const folders = rivals.length > 0 && rivals.every((p) => p.kind === "folder");
    /* 強さに合わせて賭ける額を決める（強いほど大きく） */
    const size = (value) => Math.min(Math.max((value - 0.5) * 1.6, 0.4), 1);

    if (legal.canCheck) {
      if (legal.canRaise) {
        if (feel > 0.78 && rng() < 0.9) return raise(size(feel));
        if (feel > 0.66 && rng() < 0.55) return raise(0.45);
        /* 相手がすぐ降りる傾向なら、ときどき賭けて取りにいく */
        if (folders && feel > 0.35 && rng() < 0.35) return raise(0.5);
      }
      return { action: "check" };
    }

    const potOdds = legal.toCall / (pot + legal.toCall);
    let adjust = 0;
    if (raiser && raiser.n >= 4) {
      if (raiser.kind === "aggressive") adjust = -0.06;
      else if (raiser.kind === "passive") adjust = 0.06;
    }
    /* 持ち点の大半を賭けることになるときは、少し慎重にする */
    const risk = legal.toCall >= chips * 0.5 ? 0.04 : 0;
    let need = potOdds + 0.03 + adjust + risk;
    /* 安く入れるとき（BBの3倍まで）は、人数が多いほど降りすぎないよう、平均勝率に近い強さで受ける */
    if (legal.toCall <= bigBlind * 3) need = Math.min(need, fairShare(view) * 0.95 + adjust);

    if (legal.canRaise && feel > 0.88 && rng() < 0.6) return raise(size(feel));
    if (callFeel >= need) return { action: "call" };
    return { action: "fold" };
  };

  const STYLES = { normal, aggressive, gentle, steady, analyst };

  /*
   * view: { hole, board, pot, chips, bet, legal, bigBlind, style, opponents }
   * style は "normal"（省略時）、"aggressive"、"gentle"、"steady"、"analyst"。opponents は、まだ降りていない相手の人数（省略時は1）。
   * readBluff と rivalWeak は、ブラフを見抜く力（下の decide を参照）
   * 戻り値: { action, amount }
   */
  const decide = (view, rng = Math.random) => {
    const opponents = Math.max(view.opponents || 1, 1);
    const logical = view.style === "analyst";   /* 論理的な考え方は、多めに試して、ぶれを小さくする */
    const winRate = estimateWinRate(view.hole, view.board, rng, logical ? 1200 : 600, opponents);
    const noise = (rng() - 0.5) * (logical ? 0.03 : 0.12); /* いつも同じ判断にならないようにする */
    /* 相手が多いほど勝率は下がるので、レイズの判断は「1対1ならどれくらいの強さか」に直して使う。コールの判断は、そのままの勝率を使う */
    const feel = (opponents === 1 ? winRate : Math.pow(winRate, 1 / opponents)) + noise;
    const decided = (STYLES[view.style] || normal)(view, feel, rng, winRate + noise);

    /*
     * ブラフを見抜く力（view.readBluff：見抜く確率）。ハイカードのプレイヤーが賭けてきたとき、その確率で「ブラフだ」と気づいて、
     * 降りずに受ける（手がそこそこなら、逆にレイズすることもある）。確実には見抜けない
     */
    if (view.readBluff && view.rivalWeak && view.legal.toCall > 0 && rng() < view.readBluff) {
      if (decided.action !== "fold") return decided;
      if (view.legal.canRaise && winRate > 0.55 && rng() < 0.3) return raiseBy(view, 0.7, view.bigBlind);
      return { action: "call" };
    }
    return decided;
  };

  const api = { estimateWinRate, decide, profileOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WeboraAI = api;
})(this);
