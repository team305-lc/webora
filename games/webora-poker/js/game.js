/* ゲーム画面（表示と操作）。ルールの進行は engine.js、相手の考え方は ai.js */
(() => {
  const PLAYER = 0;
  const OPPONENT = 1;
  /* 進行の間合い（ミリ秒） */
  const WAIT = { think: 1100, deal: 900, runout: 1500 };

  const $ = (id) => document.getElementById(id);
  const fromHash = Number((location.hash.match(/c=(\d+)/) || [])[1]);
  const characterIndex = CHARACTERS[fromHash] ? fromHash : 0;
  const character = CHARACTERS[characterIndex];

  const actionButtons = $("actionButtons");
  const raisePanel = $("raisePanel");
  const raiseRange = $("raiseRange");
  const resultPanel = $("resultPanel");
  const buttons = {};
  actionButtons.querySelectorAll("[data-action]").forEach((button) => {
    buttons[button.dataset.action] = button;
  });

  let game;
  let timer;
  let shownScene = "";
  let labels = ["", ""];  /* 直前のアクション名 */

  /* ---- カードの表示 ---- */
  const cardElement = (card, faceDown) => {
    const element = document.createElement("div");
    if (!card) {
      element.className = "card slot";
      return element;
    }
    if (faceDown) {
      element.className = "card back";
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", "伏せたカード");
      return element;
    }
    const suit = WeboraPoker.SUITS[card.s];
    const rank = WeboraPoker.rankLabel(card.r);
    element.className = suit.red ? "card face red" : "card face";
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", `${suit.name}の${rank}`);
    element.innerHTML = `<span class="rank">${rank}</span><span class="suit">${suit.mark}</span>`;
    return element;
  };

  /* 中身が変わったときだけ作り直す（配るアニメーションを繰り返さないため） */
  const renderCards = (container, cards, faceDown = false) => {
    cards.forEach((card, i) => {
      const key = !card ? "slot" : faceDown ? "back" : `${card.r}-${card.s}`;
      const old = container.children[i];
      if (old && old.dataset.key === key) return;
      const element = cardElement(card, faceDown);
      element.dataset.key = key;
      if (old) old.replaceWith(element);
      else container.append(element);
    });
  };

  /* ---- キャラクターの画像とメッセージ（場面が変わったときに切り替える） ---- */
  const setScene = (scene) => {
    const key = `${game.handCount}:${scene}`;
    if (key === shownScene) return;
    shownScene = key;
    const lines = character.gameMessages[scene];
    $("opponentImage").src = character.gameImages[scene];
    $("opponentMessage").textContent = lines[Math.floor(Math.random() * lines.length)];
  };

  const currentScene = () => {
    if (!game.handOver) return game.street;
    const { winner } = game.result;
    if (winner === null) return "draw";
    return winner === OPPONENT ? "win" : "lose";
  };

  /* ---- 画面全体の表示 ---- */
  const render = () => {
    const [player, opponent] = game.players;
    const result = game.result;

    setScene(currentScene());

    $("opponentStack").textContent = opponent.chips;
    $("playerStack").textContent = player.chips;

    /* 賭けたチップ（このゲームで場に出した合計） */
    [[$("playerBet"), player], [$("opponentBet"), opponent]].forEach(([element, who]) => {
      element.querySelector("b").textContent = who.total;
      element.classList.toggle("is-empty", who.total === 0);
    });
    $("playerAction").textContent = labels[PLAYER];
    $("opponentAction").textContent = labels[OPPONENT];

    /* 相手の手札は、ショーダウンとオールインのときだけ表にする */
    const allInRunout = !game.handOver && game.pending && game.players.some((p) => p.chips === 0);
    const reveal = allInRunout || Boolean(result && !result.byFold);
    renderCards($("opponentCards"), opponent.cards, !reveal);
    renderCards($("playerCards"), player.cards);
    renderCards($("board"), [0, 1, 2, 3, 4].map((i) => game.board[i] || null));

    $("handName").textContent = WeboraPoker.evaluate(player.cards.concat(game.board)).name;

    $("dealerPlayer").classList.toggle("is-hidden", game.dealer !== PLAYER);
    $("dealerOpponent").classList.toggle("is-hidden", game.dealer !== OPPONENT);
    $("tableInfo").textContent = `第${game.handCount}ゲーム　ブラインド ${game.config.smallBlind}/${game.config.bigBlind}`;

    renderControls();
  };

  const renderControls = () => {
    raisePanel.hidden = true;
    resultPanel.hidden = !game.handOver;
    actionButtons.hidden = game.handOver;
    if (game.handOver) {
      renderResult();
      return;
    }

    const myTurn = game.turn === PLAYER;
    const legal = myTurn ? WeboraEngine.legalActions(game) : null;
    buttons.fold.disabled = !(legal && legal.canFold);
    buttons.check.disabled = !(legal && legal.canCheck);
    buttons.call.disabled = !(legal && legal.canCall);
    buttons.raise.disabled = !(legal && legal.canRaise);
    buttons.allin.disabled = !(legal && legal.canAllIn);
    buttons.call.textContent = legal && legal.canCall ? `コール ${legal.callAmount}` : "コール";
    buttons.raise.textContent = legal && legal.isBet ? "ベット" : "レイズ";
  };

  const renderResult = () => {
    const { winner, hands, byFold } = game.result;
    const player = game.players[PLAYER];
    const gameOver = WeboraEngine.isGameOver(game);

    let title;
    if (gameOver) title = player.chips > 0 ? "対戦終了：あなたの勝利！" : `対戦終了：${character.name}の勝利`;
    else if (winner === null) title = "引き分け";
    else title = winner === PLAYER ? "あなたの勝ち！" : `${character.name}の勝ち`;

    let detail;
    if (byFold) detail = winner === PLAYER ? `${character.name}がフォールドしました` : "フォールドしました";
    else detail = `あなた：${hands[PLAYER].name}／${character.name}：${hands[OPPONENT].name}`;

    $("resultTitle").textContent = title;
    $("resultTitle").classList.toggle("is-win", winner === PLAYER);
    $("resultDetail").textContent = detail;
    $("nextButton").textContent = gameOver ? "もう一度対戦" : "次のゲームへ";
    $("backLink").hidden = !gameOver;
  };

  /* ---- 進行 ---- */
  const later = (callback, wait) => {
    clearTimeout(timer);
    timer = setTimeout(callback, wait);
  };

  /* いまの状態を表示して、自動で進む部分があれば予約する */
  const proceed = () => {
    render();
    if (game.handOver) return;
    if (game.pending) {
      const allIn = game.players.some((p) => p.chips === 0);
      later(() => {
        WeboraEngine.advance(game);
        labels = ["", ""];
        proceed();
      }, allIn ? WAIT.runout : WAIT.deal);
    } else if (game.turn === OPPONENT) {
      later(opponentTurn, WAIT.think);
    }
  };

  const actionLabel = (action, legal) => ({
    fold: "フォールド",
    check: "チェック",
    call: "コール",
    raise: legal.isBet ? "ベット" : "レイズ",
    allin: "オールイン"
  })[action];

  const doAction = (action, amount) => {
    const actor = game.turn;
    const legal = WeboraEngine.legalActions(game);
    if (!legal || !WeboraEngine.act(game, action, amount)) return;
    labels[actor] = game.players[actor].chips === 0 && action !== "fold" ? "オールイン" : actionLabel(action, legal);
    labels[1 - actor] = "";
    proceed();
  };

  const opponentTurn = () => {
    const me = game.players[OPPONENT];
    const legal = WeboraEngine.legalActions(game);
    const decision = WeboraAI.decide({
      hole: me.cards,
      board: game.board,
      pot: me.total + game.players[PLAYER].total,
      chips: me.chips,
      bet: me.bet,
      legal,
      bigBlind: game.config.bigBlind
    });
    doAction(decision.action, decision.amount);
  };

  const nextHand = () => {
    if (WeboraEngine.isGameOver(game)) {
      newMatch();
      return;
    }
    labels = ["", ""];
    $("board").replaceChildren();
    WeboraEngine.startHand(game);
    proceed();
  };

  const newMatch = () => {
    clearTimeout(timer);
    game = WeboraEngine.createGame();
    shownScene = "";
    nextHand();
  };

  /* ---- 操作 ---- */
  ["fold", "check", "call", "allin"].forEach((action) => {
    buttons[action].addEventListener("click", () => {
      if (game.turn === PLAYER) doAction(action);
    });
  });

  /* レイズ（ベット）は、金額を選んでから決定する */
  const showRaiseValue = () => {
    $("raiseValue").textContent = raiseRange.value;
  };
  buttons.raise.addEventListener("click", () => {
    const legal = WeboraEngine.legalActions(game);
    if (game.turn !== PLAYER || !legal.canRaise) return;
    /* 最小額と最大額が10の倍数でなくても選べるようにする */
    raiseRange.step = 1;
    raiseRange.min = legal.minRaiseTo;
    raiseRange.max = legal.maxRaiseTo;
    raiseRange.value = legal.minRaiseTo;
    $("raiseLabel").textContent = legal.isBet ? "ベット額" : "レイズ後の賭け額";
    showRaiseValue();
    actionButtons.hidden = true;
    raisePanel.hidden = false;
  });

  raiseRange.addEventListener("input", () => {
    const { min, max } = raiseRange;
    let value = Number(raiseRange.value);
    if (value > Number(min) && value < Number(max)) value = Math.round(value / 10) * 10;
    raiseRange.value = value;
    showRaiseValue();
  });

  raisePanel.querySelectorAll("[data-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const legal = WeboraEngine.legalActions(game);
      const me = game.players[PLAYER];
      const pot = me.total + game.players[OPPONENT].total + legal.toCall;
      const ratio = { half: 0.5, pot: 1 }[button.dataset.preset];
      const target = ratio ? me.bet + legal.toCall + Math.round(pot * ratio / 10) * 10 : legal.minRaiseTo;
      raiseRange.value = Math.min(Math.max(target, legal.minRaiseTo), legal.maxRaiseTo);
      showRaiseValue();
    });
  });

  $("raiseCancel").addEventListener("click", renderControls);
  $("raiseConfirm").addEventListener("click", () => {
    if (game.turn === PLAYER) doAction("raise", Number(raiseRange.value));
  });
  $("nextButton").addEventListener("click", () => {
    if (game.handOver) nextHand();
  });

  /* ---- メニュー ---- */
  const drawer = $("drawer");
  $("menuOpen").addEventListener("click", () => drawer.showModal());
  $("drawerClose").addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });
  $("drawerRules").addEventListener("click", () => {
    drawer.close();
    WeboraRules.open();
  });

  /* ---- 開始 ---- */
  $("opponentName").textContent = character.name;
  $("opponentImage").alt = character.name;
  window.addEventListener("load", () => {
    Object.values(character.gameImages).forEach((src) => { new Image().src = src; });
  });
  newMatch();
})();
