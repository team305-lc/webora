/*
 * 対戦キャラクターの考え方。
 * 自分の手札と共通カードだけを使う（相手の手札は見ない）。
 */
(function (root) {
  const Poker = typeof require === "function" ? require("./poker.js") : root.WeboraPoker;

  /* 残りのカードを何度も配ってみて、勝てる割合（0〜1）を見積もる */
  const estimateWinRate = (hole, board, rng = Math.random, trials = 600) => {
    const known = hole.concat(board);
    const rest = Poker.createDeck().filter((c) => !known.some((k) => k.r === c.r && k.s === c.s));
    const need = 2 + (5 - board.length);
    let won = 0;
    for (let t = 0; t < trials; t++) {
      for (let i = 0; i < need; i++) {
        const j = i + Math.floor(rng() * (rest.length - i));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      const fullBoard = board.concat(rest.slice(2, need));
      const mine = Poker.evaluate(hole.concat(fullBoard)).score;
      const theirs = Poker.evaluate([rest[0], rest[1]].concat(fullBoard)).score;
      if (mine > theirs) won += 1;
      else if (mine === theirs) won += 0.5;
    }
    return won / trials;
  };

  /*
   * view: { hole, board, pot, chips, bet, legal, bigBlind }
   * 戻り値: { action, amount }
   */
  const decide = (view, rng = Math.random) => {
    const { hole, board, pot, chips, bet, legal, bigBlind } = view;
    const winRate = estimateWinRate(hole, board, rng);
    const feel = winRate + (rng() - 0.5) * 0.12; /* いつも同じ判断にならないようにする */

    /* ポットの何割かを賭ける */
    const raise = (ratio) => {
      const base = bet + legal.toCall;
      const target = base + Math.max(Math.round((pot + legal.toCall) * ratio / 10) * 10, bigBlind);
      if (target >= bet + chips) return legal.canAllIn ? { action: "allin" } : { action: "call" };
      return { action: "raise", amount: Math.min(Math.max(target, legal.minRaiseTo), legal.maxRaiseTo) };
    };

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

    /* 大きく賭けられたときほど、慎重にコールする */
    const potOdds = legal.toCall / (pot + legal.toCall);
    const pressure = Math.min(legal.toCall / Math.max(chips, 1), 1);
    const needed = Math.max(potOdds, 0.3) + (legal.toCall > bigBlind * 2 ? pressure * 0.12 : 0);
    if (feel >= needed) return { action: "call" };
    if (legal.canRaise && legal.toCall <= pot * 0.5 && rng() < 0.04) return raise(0.8);
    return { action: "fold" };
  };

  const api = { estimateWinRate, decide };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WeboraAI = api;
})(this);
