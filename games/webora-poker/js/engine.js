/*
 * 2人対戦テキサスホールデム（ノーリミット）の進行（画面に依存しない）
 * players[0] = プレイヤー、players[1] = 対戦キャラクター
 */
(function (root) {
  const Poker = typeof require === "function" ? require("./poker.js") : root.WeboraPoker;

  /* ゲームの設定（金額を変えるときはここ） */
  const CONFIG = { startChips: 1000, smallBlind: 10, bigBlind: 20 };
  const STREETS = ["preflop", "flop", "turn", "river", "showdown"];

  const createGame = (options = {}) => {
    const config = Object.assign({}, CONFIG, options);
    const rng = options.rng || Math.random;
    return {
      config,
      rng,
      players: [0, 1].map(() => ({ chips: config.startChips, cards: [], bet: 0, total: 0, folded: false })),
      /* 最初の startHand で交代するので、ここで決めた逆側が最初のディーラーになる */
      dealer: rng() < 0.5 ? 0 : 1,
      handCount: 0,
      deck: [],
      board: [],
      street: "preflop",
      turn: null,          /* 次に行動する人（いないときは null） */
      pending: false,      /* true なら advance() で次の段階へ進む */
      handOver: true,
      currentBet: 0,
      lastRaise: config.bigBlind,
      acted: [false, false],
      result: null
    };
  };

  /* チップを場に出す（持っている分まで） */
  const pay = (player, amount) => {
    const paid = Math.min(amount, player.chips);
    player.chips -= paid;
    player.bet += paid;
    player.total += paid;
    return paid;
  };

  const isGameOver = (game) => game.handOver && game.players.some((p) => p.chips === 0);

  const startHand = (game) => {
    if (!game.handOver || isGameOver(game)) return false;
    /* ゲームが終わるごとにディーラーボタンを移動する */
    game.dealer = 1 - game.dealer;
    game.handCount++;
    game.deck = Poker.shuffle(Poker.createDeck(), game.rng);
    game.board = [];
    game.street = "preflop";
    game.pending = false;
    game.handOver = false;
    game.result = null;
    game.acted = [false, false];
    game.players.forEach((player) => {
      player.cards = [game.deck.pop(), game.deck.pop()];
      player.bet = 0;
      player.total = 0;
      player.folded = false;
    });
    /* 2人対戦ではディーラーがSB */
    pay(game.players[game.dealer], game.config.smallBlind);
    pay(game.players[1 - game.dealer], game.config.bigBlind);
    game.currentBet = Math.max(game.players[0].bet, game.players[1].bet);
    game.lastRaise = game.config.bigBlind;
    /* プリフロップはディーラー（SB）から */
    settle(game, game.dealer);
    return true;
  };

  /* いま行動する人が選べるアクション */
  const legalActions = (game) => {
    if (game.handOver || game.turn === null) return null;
    const me = game.players[game.turn];
    const other = game.players[1 - game.turn];
    const toCall = Math.max(game.currentBet - me.bet, 0);
    /* 相手が受けられる金額を超えるレイズはできない */
    const maxRaiseTo = Math.min(me.bet + me.chips, other.bet + other.chips);
    const canRaise = other.chips > 0 && me.chips > toCall && maxRaiseTo > game.currentBet;
    const fullRaiseTo = game.currentBet === 0 ? game.config.bigBlind : game.currentBet + game.lastRaise;
    return {
      toCall,
      canFold: toCall > 0,
      canCheck: toCall === 0,
      canCall: toCall > 0,
      callAmount: Math.min(toCall, me.chips),
      canRaise,
      isBet: game.currentBet === 0,
      minRaiseTo: canRaise ? Math.min(fullRaiseTo, maxRaiseTo) : 0,
      maxRaiseTo: canRaise ? maxRaiseTo : 0,
      canAllIn: me.chips > 0 && (canRaise || (toCall > 0 && me.chips <= toCall))
    };
  };

  /* action: "fold" | "check" | "call" | "raise" | "allin"。raise の amount は「合計いくらにするか」 */
  const act = (game, action, amount) => {
    const legal = legalActions(game);
    if (!legal) return false;
    const actor = game.turn;
    const me = game.players[actor];

    if (action === "fold" && legal.canFold) {
      me.folded = true;
    } else if (action === "check" && legal.canCheck) {
      /* 何も出さない */
    } else if (action === "call" && legal.canCall) {
      pay(me, legal.toCall);
    } else if (action === "raise" && legal.canRaise) {
      const target = Math.round(Math.min(Math.max(Number(amount) || 0, legal.minRaiseTo), legal.maxRaiseTo));
      pay(me, target - me.bet);
    } else if (action === "allin" && legal.canAllIn) {
      pay(me, me.chips);
    } else {
      return false;
    }

    if (me.bet > game.currentBet) {
      const size = me.bet - game.currentBet;
      if (size >= game.lastRaise) game.lastRaise = size;
      game.currentBet = me.bet;
      game.acted[1 - actor] = false;
    }
    game.acted[actor] = true;
    settle(game, 1 - actor);
    return true;
  };

  /* 受けられなかった分は、出した人に戻す */
  const refundUncalled = (game) => {
    const [a, b] = game.players;
    const high = a.bet > b.bet ? a : b;
    const diff = Math.abs(a.bet - b.bet);
    high.chips += diff;
    high.bet -= diff;
    high.total -= diff;
  };

  /* 賭けが終わったかを調べて、次の手番を決める */
  const settle = (game, next) => {
    const players = game.players;
    const folded = players.findIndex((p) => p.folded);
    if (folded >= 0) {
      refundUncalled(game);
      finish(game, 1 - folded, null);
      return;
    }

    const allIn = players.map((p) => p.chips === 0);
    let done;
    if (allIn[0] && allIn[1]) done = true;
    else if (allIn[0]) done = players[1].bet >= players[0].bet;
    else if (allIn[1]) done = players[0].bet >= players[1].bet;
    else done = game.acted[0] && game.acted[1] && players[0].bet === players[1].bet;

    if (done) {
      refundUncalled(game);
      game.turn = null;
      game.pending = true;
    } else {
      game.turn = allIn[next] ? 1 - next : next;
      game.pending = false;
    }
  };

  /* 次の段階（フロップ→ターン→リバー→ショーダウン）へ進む */
  const advance = (game) => {
    if (game.handOver || !game.pending) return false;
    game.players.forEach((p) => { p.bet = 0; });
    game.currentBet = 0;
    game.lastRaise = game.config.bigBlind;
    game.acted = [false, false];
    game.street = STREETS[STREETS.indexOf(game.street) + 1];

    if (game.street === "showdown") {
      showdown(game);
      return true;
    }
    const count = game.street === "flop" ? 3 : 1;
    for (let i = 0; i < count; i++) game.board.push(game.deck.pop());

    /* どちらかがオールインなら、賭けはせずに最後まで配る */
    if (game.players.some((p) => p.chips === 0)) {
      game.turn = null;
      game.pending = true;
    } else {
      game.turn = 1 - game.dealer; /* フロップ以降はディーラーでない方から */
      game.pending = false;
    }
    return true;
  };

  const showdown = (game) => {
    const hands = game.players.map((p) => Poker.evaluate(p.cards.concat(game.board)));
    let winner = null;
    if (hands[0].score > hands[1].score) winner = 0;
    else if (hands[1].score > hands[0].score) winner = 1;
    finish(game, winner, hands);
  };

  /* winner が null なら引き分け。hands が null ならフォールドで決着 */
  const finish = (game, winner, hands) => {
    const players = game.players;
    const pot = players[0].total + players[1].total;
    if (winner === null) {
      const half = Math.floor(pot / 2);
      players[0].chips += half;
      players[1].chips += half;
      players[1 - game.dealer].chips += pot - half * 2; /* 端数はディーラーでない方へ */
    } else {
      players[winner].chips += pot;
    }
    game.turn = null;
    game.pending = false;
    game.handOver = true;
    game.result = { winner, hands, pot, byFold: !hands };
  };

  const api = { CONFIG, createGame, startHand, legalActions, act, advance, isGameOver };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WeboraEngine = api;
})(this);
