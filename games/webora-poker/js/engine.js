/*
 * テキサスホールデム（ノーリミット）の進行（画面に依存しない）。2人以上で遊べる。
 * players[0] = プレイヤー、players[1] 以降 = 対戦キャラクター（座っている順番。ディーラーボタンは次の番号へ移る）
 */
(function (root) {
  const Poker = typeof require === "function" ? require("./poker.js") : root.WeboraPoker;

  /*
   * ゲームの設定（金額やブラインドの上がり方を変えるときはここ）
   * トーナメント形式：handsPerLevel ゲームごとに、blinds の次の段階 [SB, BB] へ上がる
   * 1対戦が約1時間になるように決めた値（短くするには handsPerLevel を小さくする）
   */
  const CONFIG = {
    startChips: 3000,
    handsPerLevel: 20,
    blinds: [
      [10, 20], [15, 30], [20, 40], [30, 60], [40, 80], [50, 100], [70, 140],
      [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000]
    ]
  };
  const STREETS = ["preflop", "flop", "turn", "river", "showdown"];

  /* handCount ゲーム目のブラインド。表の最後まで上がったら、そのまま */
  const blindLevel = (config, handCount) => {
    const index = Math.min(Math.floor(Math.max(handCount - 1, 0) / config.handsPerLevel), config.blinds.length - 1);
    const [small, big] = config.blinds[index];
    const isLast = index === config.blinds.length - 1;
    return {
      level: index + 1,
      smallBlind: small,
      bigBlind: big,
      /* 次の段階に上がるまでの残りゲーム数（このゲームを含む）。最後の段階では null */
      handsLeft: isLast ? null : config.handsPerLevel - (Math.max(handCount - 1, 0) % config.handsPerLevel)
    };
  };

  /* options.playerCount: 人数（プレイヤー + 対戦キャラクター。省略時は2人） */
  const createGame = (options = {}) => {
    const config = Object.assign({}, CONFIG, options);
    const rng = options.rng || Math.random;
    const count = Math.max(2, options.playerCount || 2);
    return Object.assign(blindLevel(config, 0), {
      config,
      rng,
      players: Array.from({ length: count }, () => ({
        chips: config.startChips, cards: [], bet: 0, total: 0, folded: false, out: false
      })),
      /* 最初の startHand で次の人に移るので、ランダムに決めた人の次がディーラーになる（結局ランダム） */
      dealer: Math.floor(rng() * count),
      handCount: 0,
      deck: [],
      board: [],
      street: "preflop",
      turn: null,          /* 次に行動する人（いないときは null） */
      pending: false,      /* true なら advance() で次の段階へ進む */
      handOver: true,
      currentBet: 0,
      lastRaise: config.blinds[0][1],
      acted: Array(count).fill(false),
      /* その段階で最後に行動したときの賭け額（まだ行動していなければ null）。レイズし直せるかの判定に使う */
      actedBet: Array(count).fill(null),
      result: null
    });
  };

  /* チップを場に出す（持っている分まで） */
  const pay = (player, amount) => {
    const paid = Math.min(amount, player.chips);
    player.chips -= paid;
    player.bet += paid;
    player.total += paid;
    return paid;
  };

  /* from の次から順に探して、条件に合う最初の人（いなければ null） */
  const nextWhere = (game, from, test) => {
    const count = game.players.length;
    for (let step = 1; step <= count; step++) {
      const i = (from + step) % count;
      if (test(game.players[i])) return i;
    }
    return null;
  };
  const inHand = (p) => !p.folded;
  const canBet = (p) => !p.folded && p.chips > 0;

  /* 対戦が終わったか：プレイヤーのチップがなくなる、または対戦キャラクター全員のチップがなくなる */
  const isGameOver = (game) =>
    game.handOver && (game.players[0].chips === 0 || game.players.slice(1).every((p) => p.chips === 0));

  const startHand = (game) => {
    if (!game.handOver || isGameOver(game)) return false;
    const players = game.players;
    players.forEach((p) => { p.out = p.chips === 0; });
    /* ゲームが終わるごとにディーラーボタンを移動する（チップがなくなった人は飛ばす） */
    game.dealer = nextWhere(game, game.dealer, (p) => !p.out);
    game.handCount++;
    Object.assign(game, blindLevel(game.config, game.handCount));
    game.deck = Poker.shuffle(Poker.createDeck(), game.rng);
    game.board = [];
    game.street = "preflop";
    game.pending = false;
    game.handOver = false;
    game.result = null;
    game.acted = Array(players.length).fill(false);
    game.actedBet = Array(players.length).fill(null);
    players.forEach((player) => {
      player.cards = player.out ? [] : [game.deck.pop(), game.deck.pop()];
      player.bet = 0;
      player.total = 0;
      player.folded = player.out;
    });

    const playing = players.filter((p) => !p.out).length;
    let small;
    let big;
    let first;
    if (playing === 2) {
      /* 2人のときは、ディーラーがSBで、プリフロップも最初に行動する */
      small = game.dealer;
      big = nextWhere(game, small, (p) => !p.out);
      first = small;
    } else {
      small = nextWhere(game, game.dealer, (p) => !p.out);
      big = nextWhere(game, small, (p) => !p.out);
      first = nextWhere(game, big, (p) => !p.out);
    }
    pay(players[small], game.smallBlind);
    pay(players[big], game.bigBlind);
    /* BBのチップが足りなくても、ほかの人がコールする額は、BBの額 */
    game.currentBet = game.bigBlind;
    game.lastRaise = game.bigBlind;
    /* 手番の人がオールインなら、次の人に回る */
    settle(game, first - 1 < 0 ? players.length - 1 : first - 1);
    return true;
  };

  /* いま行動する人が選べるアクション */
  const legalActions = (game) => {
    if (game.handOver || game.turn === null) return null;
    const me = game.players[game.turn];
    const others = game.players.filter((p, i) => i !== game.turn && inHand(p));
    /* コールもレイズも、受けられる人がいる金額まで */
    const reachable = Math.max(...others.map((p) => p.bet + p.chips));
    const toCall = Math.max(Math.min(game.currentBet, reachable) - me.bet, 0);
    const maxRaiseTo = Math.min(me.bet + me.chips, reachable);
    /*
     * 最低レイズに満たないオールインは、行動済みの人のレイズを再開しない
     * （行動したあとに上がった分の合計が、最低レイズ以上なら、もう一度レイズできる）
     */
    const faced = game.actedBet[game.turn];
    const reopened = faced === null || game.currentBet - faced >= game.lastRaise;
    const canRaise = reopened && others.some((p) => p.chips > 0) && me.chips > toCall && maxRaiseTo > game.currentBet;
    const fullRaiseTo = game.currentBet === 0 ? game.bigBlind : game.currentBet + game.lastRaise;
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
      game.acted = game.acted.map(() => false);
    }
    game.acted[actor] = true;
    game.actedBet[actor] = game.currentBet;
    settle(game, actor);
    return true;
  };

  /* 受けた人がいない分は、出した人に戻す */
  const refundUncalled = (game) => {
    const bets = game.players.map((p) => p.bet);
    const top = Math.max(...bets);
    const index = bets.indexOf(top);
    const second = Math.max(...bets.filter((_, i) => i !== index));
    if (top > second) {
      const diff = top - second;
      const player = game.players[index];
      player.chips += diff;
      player.bet -= diff;
      player.total -= diff;
    }
  };

  /* 賭けが終わったかを調べて、次の手番（after の次の人）を決める */
  const settle = (game, after) => {
    const players = game.players;
    const alive = players.filter(inHand);
    if (alive.length === 1) {
      refundUncalled(game);
      finish(game, null);
      return;
    }

    const maxBet = Math.max(...alive.map((p) => p.bet));
    const live = players.map((p, i) => i).filter((i) => canBet(players[i]));
    let done;
    if (live.length === 0) done = true;
    else if (live.length === 1) done = players[live[0]].bet >= maxBet;
    else done = live.every((i) => game.acted[i] && players[i].bet === maxBet);

    if (done) {
      refundUncalled(game);
      game.turn = null;
      game.pending = true;
    } else {
      game.turn = nextWhere(game, after, canBet);
      game.pending = false;
    }
  };

  /* 次の段階（フロップ→ターン→リバー→ショーダウン）へ進む */
  const advance = (game) => {
    if (game.handOver || !game.pending) return false;
    game.players.forEach((p) => { p.bet = 0; });
    game.currentBet = 0;
    game.lastRaise = game.bigBlind;
    game.acted = game.acted.map(() => false);
    game.actedBet = game.acted.map(() => null);
    game.street = STREETS[STREETS.indexOf(game.street) + 1];

    if (game.street === "showdown") {
      showdown(game);
      return true;
    }
    const count = game.street === "flop" ? 3 : 1;
    for (let i = 0; i < count; i++) game.board.push(game.deck.pop());

    /* 賭けられる人が1人以下なら、賭けはせずに最後まで配る */
    if (game.players.filter(canBet).length <= 1) {
      game.turn = null;
      game.pending = true;
    } else {
      game.turn = nextWhere(game, game.dealer, canBet); /* フロップ以降はディーラーの次の人から */
      game.pending = false;
    }
    return true;
  };

  /*
   * 出したチップの合計から、ポットを分ける（オールインした人がいると、複数のポットになる）。
   * 戻り値は [{ amount, eligible: [受け取れる人の番号] }]
   */
  const buildPots = (players) => {
    const levels = [...new Set(players.filter((p) => !p.folded && p.total > 0).map((p) => p.total))].sort((a, b) => a - b);
    const pots = [];
    let prev = 0;
    levels.forEach((level) => {
      const amount = players.reduce((sum, p) => sum + Math.max(0, Math.min(p.total, level) - prev), 0);
      const eligible = players.map((p, i) => i).filter((i) => !players[i].folded && players[i].total >= level);
      pots.push({ amount, eligible });
      prev = level;
    });
    /* 残っている全員より多く出した人がいた場合は、最後のポットに入れる */
    const rest = players.reduce((sum, p) => sum + Math.max(0, p.total - prev), 0);
    if (rest > 0 && pots.length) pots[pots.length - 1].amount += rest;
    return pots;
  };

  const showdown = (game) => {
    const players = game.players;
    const hands = players.map((p) => (p.folded ? null : Poker.evaluate(p.cards.concat(game.board))));
    finish(game, hands);
  };

  /* hands が null なら、1人を残して全員フォールドで決着 */
  const finish = (game, hands) => {
    const players = game.players;
    const payouts = players.map(() => 0);
    const total = players.reduce((sum, p) => sum + p.total, 0);
    let pots;

    if (!hands) {
      const winner = players.findIndex(inHand);
      payouts[winner] = total;
      pots = [{ amount: total, eligible: [winner], winners: [winner] }];
    } else {
      pots = buildPots(players).map((pot) => {
        const best = Math.max(...pot.eligible.map((i) => hands[i].score));
        const winners = pot.eligible.filter((i) => hands[i].score === best);
        const share = Math.floor(pot.amount / winners.length);
        winners.forEach((i) => { payouts[i] += share; });
        /* 割り切れない分は、ディーラーの次に近い人へ */
        let extra = pot.amount - share * winners.length;
        for (let step = 1; extra > 0; step++) {
          const i = (game.dealer + step) % players.length;
          if (winners.includes(i)) { payouts[i] += 1; extra -= 1; }
        }
        return Object.assign({}, pot, { winners });
      });
    }

    players.forEach((p, i) => { p.chips += payouts[i]; });
    /*
     * 各自の結果：win = 出した分より多く受け取った、draw = 同じ、または同じ強さの役で分け合っただけ、
     * lose = 少ない・フォールドした（out = このゲームに参加していない）
     */
    const outcomes = players.map((p, i) => {
      if (p.out) return "out";
      if (p.folded) return "lose";
      if (payouts[i] > p.total) {
        return pots.filter((pot) => pot.winners.includes(i)).every((pot) => pot.winners.length > 1) ? "draw" : "win";
      }
      return payouts[i] === p.total ? "draw" : "lose";
    });
    game.turn = null;
    game.pending = false;
    game.handOver = true;
    game.result = { pots, payouts, outcomes, hands, pot: total, byFold: !hands };
  };

  const api = { CONFIG, blindLevel, createGame, startHand, legalActions, act, advance, isGameOver };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WeboraEngine = api;
})(this);
