/* トランプと役の判定（画面に依存しない） */
(function (root) {
  const SUITS = [
    { mark: "♠", name: "スペード", red: false },
    { mark: "♥", name: "ハート", red: true },
    { mark: "♦", name: "ダイヤ", red: true },
    { mark: "♣", name: "クラブ", red: false }
  ];
  const HAND_NAMES = [
    "ハイカード", "ワンペア", "ツーペア", "スリーカード", "ストレート",
    "フラッシュ", "フルハウス", "フォーカード", "ストレートフラッシュ"
  ];

  /* カード = { r: 2〜14（11=J, 12=Q, 13=K, 14=A）, s: 0〜3 } */
  const rankLabel = (r) => ({ 11: "J", 12: "Q", 13: "K", 14: "A" })[r] || String(r);

  const createDeck = () => {
    const deck = [];
    for (let s = 0; s < 4; s++) {
      for (let r = 2; r <= 14; r++) deck.push({ r, s });
    }
    return deck;
  };

  const shuffle = (cards, rng = Math.random) => {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  };

  /* 降順に並んだ重複なしの数字から、ストレートの一番上の数字を返す（なければ 0） */
  const straightHigh = (ranks) => {
    const list = ranks[0] === 14 ? ranks.concat(1) : ranks; /* A は 1 としても使える */
    let run = 1;
    for (let i = 1; i < list.length; i++) {
      run = list[i] === list[i - 1] - 1 ? run + 1 : 1;
      if (run === 5) return list[i] + 4;
    }
    return 0;
  };

  /*
   * 2〜7枚のカードから、いちばん強い役を判定する。
   * score が大きいほど強い（同じ score は引き分け）。
   */
  const evaluate = (cards) => {
    const count = new Array(15).fill(0);
    const bySuit = [[], [], [], []];
    for (const card of cards) {
      count[card.r]++;
      bySuit[card.s].push(card.r);
    }
    const ranks = [];
    const groups = [];
    for (let r = 14; r >= 2; r--) {
      if (!count[r]) continue;
      ranks.push(r);
      groups.push([count[r], r]);
    }
    groups.sort((a, b) => b[0] - a[0] || b[1] - a[1]);

    const flush = bySuit.find((list) => list.length >= 5);
    if (flush) flush.sort((a, b) => b - a);
    const kickers = (exclude, n) => ranks.filter((r) => !exclude.includes(r)).slice(0, n);

    let category;
    let values;
    const straightFlush = flush ? straightHigh(flush) : 0;
    const straight = straightHigh(ranks);
    const [first, second] = groups;

    if (straightFlush) {
      category = 8;
      values = [straightFlush];
    } else if (first[0] === 4) {
      category = 7;
      values = [first[1], ...kickers([first[1]], 1)];
    } else if (first[0] === 3 && second && second[0] >= 2) {
      category = 6;
      values = [first[1], second[1]];
    } else if (flush) {
      category = 5;
      values = flush.slice(0, 5);
    } else if (straight) {
      category = 4;
      values = [straight];
    } else if (first[0] === 3) {
      category = 3;
      values = [first[1], ...kickers([first[1]], 2)];
    } else if (first[0] === 2 && second && second[0] === 2) {
      category = 2;
      values = [first[1], second[1], ...kickers([first[1], second[1]], 1)];
    } else if (first[0] === 2) {
      category = 1;
      values = [first[1], ...kickers([first[1]], 3)];
    } else {
      category = 0;
      values = ranks.slice(0, 5);
    }

    let score = category;
    for (let i = 0; i < 5; i++) score = score * 15 + (values[i] || 0);
    const name = category === 8 && values[0] === 14 ? "ロイヤルストレートフラッシュ" : HAND_NAMES[category];
    return { category, name, score };
  };

  const api = { SUITS, rankLabel, createDeck, shuffle, evaluate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WeboraPoker = api;
})(this);
