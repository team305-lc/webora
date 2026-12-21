/* ゲーム画面（表示と操作）。ルールの進行は engine.js、相手の考え方は ai.js */
(() => {
  const PLAYER = 0;  /* players[0] = プレイヤー、players[1] 以降 = 対戦キャラクター（席 0, 1, …） */
  /* 進行の間合い（ミリ秒） */
  const WAIT = { think: 1100, fast: 450, deal: 900, runout: 1100 };
  /* カードの演出（ミリ秒）。move と flip は game.css のアニメーションの長さに合わせる */
  const DEAL = {
    gap: 140,      /* 次の1枚を配るまで */
    move: 250,     /* 1枚が配られる時間 */
    pause: 250,    /* 配り終えてから、めくり始めるまで */
    flipGap: 350,  /* 次の1枚をめくるまで */
    flip: 300      /* 1枚がめくれる時間 */
  };
  const MAX_OPPONENTS = 5;

  const $ = (id) => document.getElementById(id);

  /* ---- 対戦相手とテーブル（選択画面から #c=1,2&t=2 の形で受け取る） ---- */
  const characterIndexes = (() => {
    const list = ((location.hash.match(/c=([\d,]+)/) || [])[1] || "").split(",").map(Number);
    const valid = [...new Set(list.filter((n) => CHARACTERS[n]))].slice(0, MAX_OPPONENTS);
    return valid.length ? valid : [0];
  })();
  const count = characterIndexes.length;
  /* 座る順番（キャラクター番号）。対戦を始めるたびにランダムに決める。席は players[1] 以降の順で、時計回り */
  let seatOrder = characterIndexes.slice();
  let opponents = seatOrder.map((i) => CHARACTERS[i]);
  const tableIndex = (() => {
    const n = Number((location.hash.match(/t=(\d+)/) || [])[1]);
    return characterIndexes.includes(n) ? n : characterIndexes[0];
  })();

  const gameScreen = $("gameScreen");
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
  let labels = [];        /* 直前のアクション名（プレイヤーごと） */
  let aggressor = null;   /* この段階で、最後に賭け金を上げた人（ベット・レイズ）。段階が変わると消える */
  /*
   * 相手の動きの記憶（あいーん2号のように、相手の傾向を読むキャラクターが使う）。
   * memory[席番号] = ゲームごとの { raises, calls, checks, folds }。いまのゲームと、2ゲーム前までの分だけ覚える
   */
  const MEMORY_HANDS = 3;
  let memory = [];
  const resetMemory = () => { memory = Array.from({ length: count + 1 }, () => []); };
  const startMemory = () => {
    if (memory.length !== count + 1) resetMemory();
    memory.forEach((hands) => {
      hands.push({ raises: 0, calls: 0, checks: 0, folds: 0 });
      while (hands.length > MEMORY_HANDS) hands.shift();
    });
  };
  const remember = (actor, action) => {
    const hand = memory[actor] && memory[actor][memory[actor].length - 1];
    if (!hand) return;
    const key = action === "fold" ? "folds" : action === "check" ? "checks" : action === "call" ? "calls" : "raises";
    hand[key] += 1;
  };
  const statsOf = (index) => (memory[index] || []).reduce((sum, hand) => ({
    raises: sum.raises + hand.raises, calls: sum.calls + hand.calls, checks: sum.checks + hand.checks, folds: sum.folds + hand.folds
  }), { raises: 0, calls: 0, checks: 0, folds: 0 });
  let decision = null;    /* 次に行動するキャラクターのアクション（手番が来た時点で決める） */
  const seats = [];       /* 対戦キャラクターの席の要素 */

  const emptyLabels = () => Array(count + 1).fill("");

  /* ---- 途中経過の保存 ----
   * 画面を更新してもカードや相手の判断が変わらないように、状態が変わるたびに保存する。
   * 「ゲームをやめる」か、対戦終了後にキャラクター選択へ戻ると消える。
   */
  const SAVE_KEY = `webora-poker:match:${characterIndexes.slice().sort((a, b) => a - b).join("-")}`;
  const save = () => {
    const { config, rng, ...state } = game;  /* 設定と乱数は、読み込み時に今のものを使う */
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ game: state, labels, decision, order: seatOrder, memory }));
    } catch (error) { /* 保存できない環境でも、そのまま遊べるようにする */ }
  };
  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      const sameOrder = saved && Array.isArray(saved.order) && saved.order.length === count
        && saved.order.every((n) => characterIndexes.includes(n)) && new Set(saved.order).size === count;
      return sameOrder && saved.game.handCount > 0 && saved.game.players.length === count + 1 ? saved : null;
    } catch (error) {
      return null;
    }
  };
  const forget = () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) { /* 保存できない環境では、消すものもない */ }
  };

  /* ---- 席（対戦キャラクターごとの画像・名前・残り・カード・チップ） ---- */
  const buildSeats = () => {
    gameScreen.dataset.opponents = String(count);
    const tableOpp = $("tableOpp");
    opponents.forEach((character, i) => {
      const root = document.createElement("div");
      root.className = "seat";
      root.dataset.i = String(i);

      const info = document.createElement("div");
      info.className = "seat-info";
      const name = document.createElement("p");
      name.className = "opp-name";
      name.textContent = character.name;
      const stackLine = document.createElement("p");
      stackLine.className = "opp-stack";
      stackLine.append("残り ");
      const stack = document.createElement("b");
      stackLine.append(stack);
      info.append(name, stackLine);

      const pic = document.createElement("div");
      pic.className = "seat-pic";
      const image = document.createElement("img");
      image.className = "seat-image";
      image.src = "../img/no-photo.svg";
      image.alt = character.name;
      image.width = 360;
      image.height = 360;
      pic.append(image);

      const cards = document.createElement("div");
      cards.className = "opp-cards cards";
      cards.setAttribute("aria-label", `${character.name}の手札`);

      const bet = document.createElement("div");
      bet.className = "bet-row";
      const chips = document.createElement("span");
      chips.className = "chips";
      chips.innerHTML = '<i class="chip chip-opp" aria-hidden="true"></i><b>0</b>';
      const action = document.createElement("span");
      action.className = "action-tag";
      action.setAttribute("aria-live", "polite");
      bet.append(chips);

      /* ディーラーボタンは、1対1のときだけ席ごとに持つ（複数のときは、1つのボタンがテーブルを回る） */
      let dealer = null;
      if (count === 1) {
        dealer = document.createElement("span");
        dealer.className = "dealer dealer-opp";
        dealer.title = "ディーラーボタン";
        dealer.textContent = "D";
      }

      root.append(info, pic);
      let hand = null;
      let bubble = null;
      if (count === 1) {
        /* 1対1は、カード・チップ・アクション・ディーラーボタンをテーブルの上に置く */
        bet.append(action);
        tableOpp.append(dealer, cards, bet);
      } else {
        /* 複数のときは、キャラクター（画像・名前・残り）はテーブルの外、カードとチップはテーブルの上に置く。
           アクションは、キャラクター画像に重ねる */
        pic.append(action);
        /* キャラクターの吹き出し（話しているときだけ表示）。両はしの席は、画面からはみ出さないよう端をそろえる */
        bubble = document.createElement("div");
        bubble.className = "seat-bubble";
        bubble.dataset.align = i === 0 ? "left" : i === count - 1 ? "right" : "center";
        bubble.append(document.createElement("p"));
        /* 名前（吹き出しをキャラクターから離して出すとき、だれの言葉かわかるように使う。css/game.css） */
        const bubbleName = document.createElement("span");
        bubbleName.className = "seat-bubble-name";
        bubbleName.textContent = character.name;
        bubble.append(bubbleName);
        hand = document.createElement("div");
        hand.className = "seat-hand";
        hand.dataset.i = String(i);
        hand.append(cards, bet);
        /* 真ん中の席の吹き出しは、広い画面では横（data-side の側）、そのほかはキャラクターの真上に出す（css/game.css） */
        if (bubble.dataset.align === "center") bubble.dataset.side = i < (count - 1) / 2 ? "left" : "right";
        root.append(bubble);
        $("seats").append(hand);
      }
      $("seats").append(root);
      seats.push({ root, hand: hand || root, bubble, image, stack, cards, betValue: chips.querySelector("b"), bet: chips, action, dealer });
    });
  };

  /* キャラクターを、order の順に席へ座らせる（画面の席を作り直す） */
  const seatCharacters = (order) => {
    seatOrder = order.slice();
    opponents = seatOrder.map((i) => CHARACTERS[i]);
    $("seats").replaceChildren();
    $("tableOpp").replaceChildren();
    seats.length = 0;
    buildSeats();
    buildDealerToken();
  };
  const shuffled = (list) => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  /* ---- ディーラーボタン（複数人のとき）：ディーラーの席のそばへ、テーブルの上を移動する ---- */
  let dealerToken = null;
  const buildDealerToken = () => {
    if (count === 1) return;
    dealerToken = document.createElement("span");
    dealerToken.className = "dealer dealer-token is-hidden";
    dealerToken.title = "ディーラーボタン";
    dealerToken.textContent = "D";
    $("seats").append(dealerToken);
  };

  /*
   * ディーラーボタンの置き場所は、ディーラーの席のカードとチップの下。ほかのカードや名前・共通カードにかかるときは、
   * カードの横（外側 → 内側の順）に置く。どこも空いていなければ、いちばんかぶりの少ない場所に置く
   */
  const placeDealerToken = () => {
    if (!dealerToken || !game) return;
    const area = $("seats").getBoundingClientRect();
    if (!area.width) return;
    const size = dealerToken.offsetWidth || 24;
    const half = size / 2;
    const rectOf = (element) => element.getBoundingClientRect();
    const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
      * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const at = (x, y) => ({ left: area.left + x - half, right: area.left + x + half, top: area.top + y - half, bottom: area.top + y + half });
    /* ボタンをおいてはいけない場所：共通カード、ブラインドの表示、プレイヤーのチップ、全員の名前・画像、すべての手札とチップ */
    const blocks = [rectOf($("board")), rectOf(document.querySelector(".table > .bet-row"))];
    /* ブラインドの表示は、枠いっぱいではなく、文字のある部分だけを避ける */
    document.querySelectorAll(".table-info > *").forEach((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      blocks.push(range.getBoundingClientRect());
    });
    seats.forEach((seat) => {
      blocks.push(rectOf(seat.root.querySelector(".seat-info")), rectOf(seat.root.querySelector(".seat-pic")));
    });
    const cost = (rect, own) => {
      let total = 0;
      blocks.forEach((block) => { total += overlap(rect, block); });
      seats.forEach((seat) => { if (seat.hand !== own) total += overlap(rect, rectOf(seat.hand)); });
      /* 画面の外にはみ出すのも避ける */
      total += (size * size - overlap(rect, area)) * 2;
      return total;
    };
    let candidates;
    let own = null;
    if (game.dealer === PLAYER) {
      /* プレイヤーの席は、テーブルの手前（下） */
      candidates = [[0.7, 0.88], [0.86, 0.88], [0.14, 0.88], [0.88, 0.7], [0.5, 0.95]].map(([fx, fy]) => [area.width * fx, area.height * fy]);
    } else {
      own = seats[game.dealer - 1].hand;
      const rect = rectOf(own);
      const cx = rect.left + rect.width / 2 - area.left;
      const outer = cx < area.width / 2 ? -1 : 1;
      const midY = rect.top + (rect.bottom - rect.top) / 2 - area.top;
      const below = rect.bottom - area.top + half + 2;
      candidates = [
        [cx, below],
        [cx + outer * (rect.width / 2 + half + 2), midY],
        [cx - outer * (rect.width / 2 + half + 2), midY],
        [cx + outer * (rect.width / 2 + half + 2), below]
      ];
    }
    let best = candidates[0];
    let bestCost = Infinity;
    for (const candidate of candidates) {
      const value = cost(at(candidate[0], candidate[1]), own);
      if (value < bestCost) {
        bestCost = value;
        best = candidate;
      }
      if (value === 0) break;
    }
    if (bestCost > 0) {
      /* どの候補もだめなら、近くのあいている場所をさがす */
      const ox = best[0];
      const oy = best[1];
      let nearest = Infinity;
      for (let y = half; y <= area.height - half; y += 6) {
        for (let x = half; x <= area.width - half; x += 6) {
          if (cost(at(x, y), own) > 0) continue;
          const distance = Math.hypot(x - ox, y - oy);
          if (distance < nearest) {
            nearest = distance;
            best = [x, y];
          }
        }
      }
    }
    const first = dealerToken.classList.contains("is-hidden");
    dealerToken.classList.toggle("no-move", first);
    dealerToken.style.left = `${best[0]}px`;
    dealerToken.style.top = `${best[1]}px`;
    dealerToken.classList.remove("is-hidden");
    if (first) {
      void dealerToken.offsetWidth;  /* 最初の配置は、移動の演出をしない */
      dealerToken.classList.remove("no-move");
    }
  };
  window.addEventListener("resize", placeDealerToken);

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

  /*
   * 中身が変わったときだけ作り直す（配る演出を繰り返さないため）。
   * 戻り値は、新しく出たカード。turned は、伏せてあったカードが表になったもの
   */
  const renderCards = (container, cards, faceDown = false) => {
    const changed = [];
    cards.forEach((card, i) => {
      const key = !card ? "slot" : faceDown ? "back" : `${card.r}-${card.s}`;
      const old = container.children[i];
      if (old && old.dataset.key === key) return;
      const turned = Boolean(old) && old.dataset.key === "back";
      const element = cardElement(card, faceDown);
      element.dataset.key = key;
      if (old) old.replaceWith(element);
      else container.append(element);
      if (card) changed.push({ element, turned });
    });
    while (container.children.length > cards.length) container.lastElementChild.remove();
    return changed;
  };

  /* すべての場所のカードを表示して、新しく出た分を返す */
  const renderAllCards = () => {
    /* 相手の手札は、ショーダウンとオールインのときだけ表にする（フォールドした人のカードは片付ける） */
    const allInRunout = !game.handOver && game.pending && game.players.filter((p) => !p.folded && p.chips > 0).length <= 1;
    const reveal = allInRunout || Boolean(game.result && !game.result.byFold);
    return {
      theirs: seats.map((seat, i) => {
        const p = game.players[i + 1];
        return renderCards(seat.cards, p.folded ? [] : p.cards, !reveal);
      }),
      mine: renderCards($("playerCards"), game.players[PLAYER].cards),
      board: renderCards($("board"), [0, 1, 2, 3, 4].map((i) => game.board[i] || null))
    };
  };

  /*
   * カードを配る・めくる演出を付ける。戻り値は、演出が終わるまでの時間（出るカードがなければ0）。
   * 手札はディーラーの次の人から1枚ずつ配り、共通カードは伏せて配ってから1枚ずつめくる
   */
  const dealCards = () => {
    const { theirs, mine, board } = renderAllCards();
    const total = game.players.length;
    const order = Array.from({ length: total }, (_, k) => (game.dealer + 1 + k) % total);
    const hands = order.map((index) => (index === PLAYER ? mine : theirs[index - 1].filter((card) => !card.turned)));
    const dealt = [0, 1].flatMap((n) => hands.map((hand) => hand[n])).filter(Boolean).concat(board);
    const flipped = theirs.flatMap((list) => list.filter((card) => card.turned)).concat(board);
    const flipStart = dealt.length ? (dealt.length - 1) * DEAL.gap + DEAL.move + DEAL.pause : 0;
    let end = 0;

    dealt.forEach(({ element }, i) => {
      const delay = i * DEAL.gap;
      element.classList.add("deal");
      element.style.setProperty("--deal-delay", `${delay}ms`);
      WeboraSound.play("deal", delay);
      end = Math.max(end, delay + DEAL.move);
    });
    flipped.forEach(({ element }, i) => {
      const delay = flipStart + i * DEAL.flipGap;
      element.classList.add("reveal");
      element.style.setProperty("--flip-delay", `${delay}ms`);
      WeboraSound.play("flip", delay + DEAL.flip / 2);
      end = Math.max(end, delay + DEAL.flip);
    });
    return end;
  };

  /* ---- キャラクターの画像とメッセージ（場面が変わったときに切り替える） ---- */
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  /* 話す人を決める。ディーラーがいればディーラーが優先、いなければ（プレイヤーがディーラーのときなど）ランダム */
  const pickSpeaker = (candidates) => {
    const dealer = candidates.find((i) => i + 1 === game.dealer);
    return dealer !== undefined ? dealer : pick(candidates);
  };

  /*
   * メッセージを出す（index が null なら、何も出さない）。
   * 1対1は、上の吹き出しに出す。複数人のときは、話しているキャラクターの吹き出しに出す
   * （アクションのメッセージは少し経つと消える。結果のメッセージは、次のゲームまで出したままにする）
   */
  /* 真ん中の席の吹き出しが、画面の外や右上のメニューボタンにかからないよう、ずらしたり幅を狭めたりする */
  /*
   * 高さの低い横向きの画面は、キャラクターのまわりに吹き出しを出す余白がない。
   * そこで、吹き出しは、テーブルの下の左右の角（テーブルの外側で、キャラクターもカードもない場所）にまとめて出す。
   * 左半分のキャラクターは左の角（役・残チップの上）、右半分のキャラクターは右の角（ボタンや結果の上）
   */
  const compactScreen = window.matchMedia("(max-height: 520px) and (min-width: 600px)");
  const dockBubble = (bubble) => {
    const docked = count > 1 && compactScreen.matches;
    bubble.classList.toggle("is-docked", docked);
    ["left", "top", "maxWidth", "maxHeight", "fontSize"].forEach((property) => { bubble.style[property] = ""; });
    if (!docked) return false;
    bubble.style.removeProperty("--dx");
    /* 右の角に結果やレイズの選択が出ているときは、右の席の吹き出しも、左の角に出す（右の角は空いていない） */
    const panelOpen = ["resultPanel", "raisePanel"].some((id) => !$(id).hidden);
    const right = !panelOpen && (bubble.dataset.align === "right" || (bubble.dataset.align === "center" && bubble.dataset.side === "right"));
    const gap = 6;
    const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
    const table = rect(".table");
    const board = rect('[aria-label="共通カード"]');
    const hand = rect(".player-hand");
    const screen = document.documentElement.clientWidth;
    const reach = Math.min(table.width * 0.36, 210);
    let zone;
    if (right) {
      const bottom = rect(".actions").top;
      zone = { left: Math.max(table.right - reach, board.right + gap), right: Math.min(screen - 8, table.right + 8), bottom: bottom - gap };
    } else {
      zone = { left: Math.max(8, table.left - 8), right: Math.min(table.left + reach, board.left - gap, hand.left - gap), bottom: rect(".hand-info").top - gap };
    }
    zone.top = zone.bottom - 70;
    const seat = bubble.parentElement.getBoundingClientRect();
    bubble.style.maxWidth = Math.max(Math.floor(zone.right - zone.left), 80) + "px";
    bubble.style.maxHeight = Math.max(Math.floor(zone.bottom - zone.top), 40) + "px";
    /* 入りきらないときは、文字を小さくする */
    for (const size of ["0.62rem", "0.56rem", "0.5rem"]) {
      if (bubble.scrollHeight <= bubble.clientHeight + 1) break;
      bubble.style.fontSize = size;
    }
    const box = bubble.getBoundingClientRect();
    /* 角にそろえる（下は、役・ボタンの上にそろえる） */
    const left = right ? zone.right - box.width : zone.left;
    const top = zone.bottom - box.height;
    bubble.style.left = Math.round(left - seat.left) + "px";
    bubble.style.top = Math.round(top - seat.top) + "px";
    return true;
  };
  const fitBubble = (bubble) => {
    if (dockBubble(bubble)) return;
    if (bubble.dataset.align !== "center") return;
    bubble.style.removeProperty("--dx");
    bubble.style.maxWidth = "";
    const margin = 8;
    const viewW = document.documentElement.clientWidth;
    const menu = $("menuOpen").getBoundingClientRect();
    let r = bubble.getBoundingClientRect();
    const hitsMenu = (rect) => rect.top < menu.bottom + 4 && rect.bottom > menu.top - 4;
    if (getComputedStyle(bubble).translate === "none") {
      /* 広い画面や横向き：キャラクターの横に出る。入りきらないときは、幅を狭める */
      const right = bubble.dataset.side !== "left";
      const limit = right ? (hitsMenu(r) ? menu.left - 6 : viewW - margin) : null;
      const room = right ? limit - r.left : r.right - margin;
      if (r.width > room) bubble.style.maxWidth = Math.max(Math.floor(room), 110) + "px";
      return;
    }
    /* 縦長の画面など：キャラクターの真上に出る。左右にずらして収める */
    let dx = 0;
    if (r.left < margin) dx = margin - r.left;
    else if (r.right > viewW - margin) dx = viewW - margin - r.right;
    if (hitsMenu(r) && r.right + dx > menu.left - 6) dx = Math.min(dx, menu.left - 6 - r.right);
    if (r.left + dx < margin) dx = margin - r.left;
    if (dx) bubble.style.setProperty("--dx", Math.round(dx) + "px");
  };
  window.addEventListener("resize", () => {
    if (count > 1) seats.forEach((seat) => { if (seat.bubble.classList.contains("is-on")) fitBubble(seat.bubble); else dockBubble(seat.bubble); });
  });

  let speaker = null;
  let speechTimer;
  const speak = (index, key, stay = false) => {
    clearTimeout(speechTimer);
    speaker = index;
    seats.forEach((seat, i) => seat.root.classList.toggle("is-speaking", i === index));
    if (count > 1) {
      seats.forEach((seat, i) => seat.bubble.classList.toggle("is-on", i === index));
      if (index === null) return;
      seats[index].bubble.firstChild.textContent = protectWords(pick(opponents[index].gameMessages[key]));
      fitBubble(seats[index].bubble);
      if (!stay) {
        speechTimer = setTimeout(() => {
          seats[index].bubble.classList.remove("is-on");
          seats[index].root.classList.remove("is-speaking");
        }, 3200);
      }
      return;
    }
    const bubble = $("opponentMessage").parentElement;
    bubble.classList.toggle("is-silent", index === null);
    if (index === null) return;
    $("bubbleName").textContent = opponents[index].name;
    $("opponentMessage").textContent = protectWords(pick(opponents[index].gameMessages[key]));
  };

  /* 話している人の吹き出しの位置を決め直す（結果やレイズの選択が出たあと） */
  const refitSpeaker = () => {
    if (count > 1 && speaker !== null && seats[speaker] && seats[speaker].bubble.classList.contains("is-on")) fitBubble(seats[speaker].bubble);
  };

  /* 場面が変わったら、全員の画像を切り替える。1対1は、そのまま相手がメッセージを話す。
     複数人のときは、アクションしたときに話す（下の doAction）。結果は、残った人から1人が話す */
  const setScene = () => {
    const over = game.handOver;
    const scene = over ? "result" : game.street;
    const key = `${game.handCount}:${scene}`;
    if (key === shownScene) return;
    shownScene = key;

    const indexes = seats.map((seat, i) => i);
    if (!over) {
      indexes.forEach((i) => { seats[i].image.src = opponents[i].gameImages[game.street]; });
      if (count === 1) speak(0, game.street);
      return;
    }
    const { outcomes } = game.result;
    indexes.forEach((i) => {
      seats[i].image.src = opponents[i].gameImages[outcomes[i + 1] === "out" ? "lose" : outcomes[i + 1]];
    });
    if (count === 1) {
      speak(0, outcomes[1]);
      return;
    }
    /* 最後まで残った（フォールドしていない）キャラクターから話す。フォールドした人は話さない */
    const remaining = indexes.filter((i) => !game.players[i + 1].folded);
    if (!remaining.length) {
      speak(null);
      return;
    }
    const who = pickSpeaker(remaining);
    speak(who, outcomes[who + 1], true);
  };

  /* ---- 画面全体の表示 ---- */
  const totalPot = () => game.players.reduce((sum, p) => sum + p.total, 0);

  const renderStacks = () => {
    $("playerStack").textContent = game.players[PLAYER].chips;
    seats.forEach((seat, i) => { seat.stack.textContent = game.players[i + 1].chips; });
  };

  /* カードと結果のほかの表示（演出中にも更新する） */
  const renderTable = () => {
    const { players } = game;

    /* 賭けたチップ（このゲームで場に出した合計） */
    const player = players[PLAYER];
    $("playerBet").querySelector("b").textContent = player.total;
    $("playerBet").classList.toggle("is-empty", player.total === 0);
    $("playerAction").textContent = labels[PLAYER];
    seats.forEach((seat, i) => {
      const p = players[i + 1];
      seat.betValue.textContent = p.total;
      seat.bet.classList.toggle("is-empty", p.total === 0);
      seat.action.textContent = p.out ? "" : labels[i + 1];
      if (seat.dealer) seat.dealer.classList.toggle("is-hidden", game.dealer !== i + 1);
      [seat.root, seat.hand].forEach((element) => {
        element.classList.toggle("is-folded", p.folded && !p.out);
        element.classList.toggle("is-out", p.out);
      });
      seat.root.classList.toggle("is-turn", !game.handOver && game.turn === i + 1);
    });
    $("dealerPlayer").classList.toggle("is-hidden", game.dealer !== PLAYER);
    $("playerCards").classList.toggle("is-folded", player.folded);
    renderBlinds();
    placeDealerToken();   /* ブラインドの文字を入れたあとに置く（文字を避けるため） */
  };

  const render = () => {
    setScene();
    renderStacks();
    renderTable();
    renderAllCards();
    $("handName").textContent = WeboraPoker.evaluate(game.players[PLAYER].cards.concat(game.board)).name;
    renderControls();
    refitSpeaker();   /* 結果の表示が出たあとに、吹き出しの場所を決め直す（下の角の取り合いを避ける） */
  };

  /*
   * 演出中の表示。めくる前に分からないように、役・キャラクターの反応・結果は変えない。
   * ボタンは押せないようにする
   */
  const renderDealing = () => {
    if (!game.handOver) renderStacks();
    renderTable();
    if (!game.handOver && game.street === "preflop") {
      setScene();
      $("handName").textContent = "-";
    }
    raisePanel.hidden = true;
    resultPanel.hidden = true;
    actionButtons.hidden = false;
    Object.values(buttons).forEach((button) => { button.disabled = true; });
    buttons.call.textContent = "コール";
  };

  /* いまのブラインドと、次に上がるまでのゲーム数 */
  const renderBlinds = () => {
    const { handsPerLevel, blinds } = game.config;
    const next = blinds[game.level];  /* 最後の段階では undefined */
    const justRaised = game.level > 1 && game.handsLeft === handsPerLevel;
    const isNewLast = !next && game.handCount === (blinds.length - 1) * handsPerLevel + 1;
    const raised = justRaised || isNewLast;

    $("blindNow").textContent = `${raised ? "ブラインドアップ！" : "ブラインド"} ${game.smallBlind}/${game.bigBlind}`;
    $("blindNow").classList.toggle("is-up", raised);
    $("blindNext").textContent = next
      ? `第${game.handCount}ゲーム　あと${game.handsLeft}ゲームで ${next[0]}/${next[1]}`
      : `第${game.handCount}ゲーム　最終レベル`;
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
    const { outcomes, hands, byFold } = game.result;
    const me = game.players[PLAYER];
    const gameOver = WeboraEngine.isGameOver(game);
    const names = (list) => list.map((i) => opponents[i - 1].name).join("・");
    const winners = outcomes.map((o, i) => i).filter((i) => outcomes[i] === "win");

    let title;
    if (gameOver) {
      if (me.chips > 0) title = "対戦終了：あなたの勝利！";
      else title = count === 1 ? `対戦終了：${opponents[0].name}の勝利` : "対戦終了：あなたの負け";
    } else if (!winners.length) title = "引き分け";
    else if (winners.includes(PLAYER)) title = "あなたの勝ち！";
    else title = `${names(winners)}の勝ち`;

    let detail;
    if (byFold) {
      if (winners.includes(PLAYER)) detail = count === 1 ? `${opponents[0].name}がフォールドしました` : "みんながフォールドしました";
      else detail = me.folded ? "フォールドしました" : "ほかの人がフォールドしました";
    } else {
      detail = game.players.map((p, i) => {
        if (p.out) return null;
        /* フォールドしたキャラクターは載せない（あなたがフォールドしたときだけ載せる） */
        if (i !== PLAYER && !hands[i]) return null;
        const who = i === PLAYER ? "あなた" : opponents[i - 1].name;
        return `${who}：${hands[i] ? hands[i].name : "フォールド"}`;
      }).filter(Boolean).join("／");
    }

    $("resultTitle").textContent = title;
    $("resultTitle").classList.toggle("is-win", winners.includes(PLAYER));
    $("resultDetail").textContent = detail;
    $("nextButton").textContent = gameOver ? "もう一度対戦" : "次のゲームへ";
    $("backLink").hidden = !gameOver;
  };

  /* ---- 進行 ---- */
  const later = (callback, wait) => {
    clearTimeout(timer);
    timer = setTimeout(callback, wait);
  };

  /* いまの状態を保存して表示する。新しいカードがあれば、演出が終わってから先へ進む */
  const proceed = () => {
    /* キャラクターの判断は、待ち時間の前に決めて保存する（更新で選び直せないようにする） */
    if (!game.handOver && !game.pending && game.turn !== PLAYER && (!decision || decision.actor !== game.turn)) {
      decision = decideFor(game.turn);
    }
    save();
    const duration = dealCards();
    if (!duration) {
      show();
      return;
    }
    renderDealing();
    later(show, duration);
  };

  /* 表示して、自動で進む部分があれば予約する */
  /*
   * スリーカード以上の役でプレイヤーが勝ったら、役の演出を出す（ゲームごとに1回。フォールドで決着したときは、役を見せないので出さない）。
   * 役ごとの演出の強さは js/effects.js
   */
  let celebrated = 0;  /* 演出を出したゲーム（handCount） */
  const celebrate = () => {
    if (celebrated === game.handCount) return;
    celebrated = game.handCount;
    const { outcomes, hands, byFold } = game.result;
    const mine = hands && hands[PLAYER];
    if (byFold || !mine || outcomes[PLAYER] !== "win" || mine.category < 3) return;
    WeboraEffects.play(mine.category === 8 && mine.name.startsWith("ロイヤル") ? 9 : mine.category, mine.name);
  };

  const show = () => {
    render();
    if (game.handOver) {
      celebrate();
      return;
    }
    if (game.pending) {
      const runout = game.players.filter((p) => !p.folded && p.chips > 0).length <= 1;
      later(() => {
        WeboraEngine.advance(game);
        aggressor = null;
        /* 次の段階では、アクション名を消す（フォールドは残す） */
        labels = game.players.map((p) => (p.folded && !p.out ? "フォールド" : ""));
        proceed();
      }, runout ? WAIT.runout : WAIT.deal);
    } else if (game.turn !== PLAYER) {
      /* プレイヤーが降りたあとは、少し速く進める */
      later(opponentTurn, game.players[PLAYER].folded ? WAIT.fast : WAIT.think);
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
    const street = game.street;
    const legal = WeboraEngine.legalActions(game);
    const before = game.currentBet;
    if (!legal || !WeboraEngine.act(game, action, amount)) return;
    remember(actor, action);
    /* 賭け金が上がったら、ほかの人のチェック・コールの表示は消す（フォールドとオールインは残す） */
    if (game.currentBet > before) {
      aggressor = actor;
      labels = labels.map((label) => (label === "フォールド" || label === "オールイン" ? label : ""));
    }
    labels[actor] = game.players[actor].chips === 0 && action !== "fold" ? "オールイン" : actionLabel(action, legal);
    /* 複数人のときは、キャラクターがアクションするたびに、その人がメッセージを話す。フォールドした人は話さない */
    if (count > 1 && actor !== PLAYER) {
      if (action === "fold") {
        if (speaker === actor - 1) speak(null);
      } else {
        speak(actor - 1, street);
      }
    }
    proceed();
  };

  const decideFor = (index) => {
    const me = game.players[index];
    const decided = WeboraAI.decide({
      hole: me.cards,
      board: game.board,
      pot: totalPot(),
      chips: me.chips,
      bet: me.bet,
      legal: WeboraEngine.legalActions(game),
      bigBlind: game.bigBlind,
      style: opponents[index - 1].style,
      opponents: game.players.filter((p, i) => i !== index && !p.folded).length,
      /* 相手の動きの記憶：まだ降りていない相手と、いま賭けている相手（自分以外） */
      rivals: game.players.map((p, i) => i).filter((i) => i !== index && !game.players[i].folded).map(statsOf),
      lastRaiser: aggressor !== null && aggressor !== index && !game.players[aggressor].folded ? statsOf(aggressor) : null,
      /* ブラフを見抜く力を持つキャラクターは、フロップ以降にハイカードのプレイヤーが賭けてきたとき、一定の確率で見抜く */
      readBluff: opponents[index - 1].bluffRead || 0,
      rivalWeak: aggressor === PLAYER && game.board.length >= 3 && !game.players[PLAYER].folded
        && WeboraPoker.evaluate(game.players[PLAYER].cards.concat(game.board)).category === 0
    });
    return Object.assign({ actor: index }, decided);
  };

  const opponentTurn = () => {
    const { action, amount } = decision;
    decision = null;
    doAction(action, amount);
  };

  const nextHand = () => {
    if (WeboraEngine.isGameOver(game)) {
      newMatch();
      return;
    }
    WeboraEffects.stop();
    labels = emptyLabels();
    aggressor = null;
    if (count > 1) speak(null);
    $("board").replaceChildren();
    $("playerCards").replaceChildren();
    seats.forEach((seat) => seat.cards.replaceChildren());
    startMemory();
    WeboraEngine.startHand(game);
    proceed();
  };

  const newMatch = () => {
    clearTimeout(timer);
    celebrated = 0;
    resetMemory();
    seatCharacters(shuffled(characterIndexes));  /* 席は、対戦ごとにランダム */
    if (count > 1) speak(null);
    game = WeboraEngine.createGame({ playerCount: count + 1 });
    shownScene = "";
    decision = null;
    nextHand();
  };

  /* 保存してある対戦の続きから始める */
  const resume = (saved) => {
    game = Object.assign(WeboraEngine.createGame({ playerCount: count + 1 }), saved.game);
    if (game.handOver) celebrated = game.handCount;  /* 続きから始めたときは、終わったゲームの演出は出さない */
    labels = saved.labels;
    decision = saved.decision;
    memory = Array.isArray(saved.memory) && saved.memory.length === count + 1 ? saved.memory : [];
    /* 配り終えた状態から表示する（演出と音は出さない） */
    renderAllCards();
    proceed();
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
    refitSpeaker();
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
      const pot = totalPot() + legal.toCall;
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
  const showSoundState = () => {
    $("drawerSound").textContent = `効果音：${WeboraSound.isEnabled() ? "オン" : "オフ"}`;
  };
  $("drawerSound").addEventListener("click", () => {
    WeboraSound.setEnabled(!WeboraSound.isEnabled());
    showSoundState();
    WeboraSound.play("flip");  /* オンにしたときは、音を確かめられる */
  });
  showSoundState();

  /* ---- ゲームをやめる（確認してから、対戦キャラクター選択画面へ戻る。人数は引き継ぐ） ---- */
  const selectPage = `select.html#n=${count}`;
  const quitModal = $("quitModal");
  $("drawerQuit").addEventListener("click", () => {
    drawer.close();
    quitModal.showModal();
  });
  $("quitCancel").addEventListener("click", () => quitModal.close());
  quitModal.addEventListener("click", (event) => {
    if (event.target === quitModal) quitModal.close();
  });
  $("quitConfirm").addEventListener("click", () => {
    clearTimeout(timer);
    forget();
    location.href = selectPage;
  });
  /* 対戦終了後の「キャラクター選択へ」 */
  $("backLink").href = selectPage;
  $("backLink").addEventListener("click", forget);

  /* 古い状態の画面で操作して巻き戻らないように、読み込み直す（戻る・進む、別のタブ） */
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === SAVE_KEY) location.reload();
  });

  /* ---- 開始 ---- */
  /* 背景とテーブルは、選んだテーブルのキャラクターのもの（css/themes.css） */
  const theme = CHARACTERS[tableIndex].theme;
  if (theme) document.body.dataset.theme = theme;
  labels = emptyLabels();
  window.addEventListener("load", () => {
    characterIndexes.forEach((index) => {
      Object.values(CHARACTERS[index].gameImages).forEach((src) => { new Image().src = src; });
    });
  });
  const saved = load();
  if (saved) {
    seatCharacters(saved.order);
    if (count > 1) speak(null);
    resume(saved);
  } else {
    newMatch();
  }
})();
