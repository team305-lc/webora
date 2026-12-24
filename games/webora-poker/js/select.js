/* 対戦キャラクター選択画面 */
(() => {
  /* 新しく対戦を始めるときは、前に途中だった対戦の保存を消す（保存は、画面の読み込み直し用） */
  const forgetSavedMatches = () => {
    try {
      Object.keys(localStorage).filter((key) => key.startsWith("webora-poker:match:")).forEach((key) => localStorage.removeItem(key));
    } catch (error) { /* 保存できない環境では、消すものもない */ }
  };
  const list = document.getElementById("characterList");
  const selectedView = document.getElementById("selectedView");
  const modal = document.getElementById("characterModal");
  const modalImage = document.getElementById("modalImage");
  const modalName = document.getElementById("modalName");
  const modalMessage = document.getElementById("modalMessage");
  const startButton = document.getElementById("startButton");
  const backButton = document.getElementById("backButton");
  const goButton = document.getElementById("goButton");
  const drawer = document.getElementById("drawer");

  /* 対戦するキャラクターの人数（タイトル画面で選んだもの。戦えるキャラクターの数まで） */
  const total = Math.min(Math.max(Number((location.hash.match(/n=(\d+)/) || [])[1]) || 1, 1), Math.min(CHARACTERS.length, 5));
  const decided = [];    /* 決定したキャラクターの番号（選んだ順） */
  let selected = null;   /* いまモーダルウィンドウで確認している（まだ決定していない）キャラクター番号。未選択は null */
  const buttons = [];
  const slots = [];

  const makeImage = (src, className) => {
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.className = className;
    image.draggable = false;
    return image;
  };

  /* 1. 選択しているキャラクター画像の枠（人数分） */
  /* 1段に最大3個、残りは次の段に中央揃えで並べる（5人なら3個+2個）。4人は2個+2個。何列・何段かを CSS に伝える */
  const columns = total <= 3 ? total : total === 4 ? 2 : 3;
  selectedView.style.setProperty("--cols", String(columns));
  selectedView.style.setProperty("--rows", String(Math.ceil(total / columns)));
  let selectedRow = null;
  for (let i = 0; i < total; i++) {
    if (i % columns === 0) {
      selectedRow = document.createElement("div");
      selectedRow.className = "selected-row";
      selectedView.append(selectedRow);
    }
    const image = document.createElement("img");
    image.className = "selected-image";
    image.width = 640;
    image.height = 640;
    selectedRow.append(image);
    slots.push(image);
  }

  /* 2. キャラクター画像の枠を作る */
  for (let i = 0; i < SLOT_COUNT; i++) {
    const character = CHARACTERS[i];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "character-card";
    if (character) {
      button.setAttribute("aria-label", character.name);
      button.setAttribute("aria-pressed", "false");
      if (character.back) button.style.backgroundImage = `url("${character.back}")`;
      button.append(makeImage(character.image, "img-normal"), makeImage(character.hover, "img-hover"));
      /* シングルクリック（タップ）で、モーダルウィンドウを表示する。決定したキャラクターは、押すと決定を取り消す */
      button.addEventListener("click", () => {
        if (decided.includes(i)) {
          decided.splice(decided.indexOf(i), 1);
          selected = null;
          render();
        } else {
          selected = i;
          render();
          openModal();
        }
      });
    } else {
      button.disabled = true;
      button.setAttribute("aria-label", "準備中のキャラクター");
      button.append(makeImage(NO_PHOTO, "img-normal"));
    }
    const item = document.createElement("li");
    item.append(button);
    list.append(item);
    buttons.push(button);
  }

  function render() {
    const full = decided.length === total;
    /* 確認中のキャラクターを出す枠。全員決まったあとは、最後の枠（決定すると、最後の1人が入れ替わる） */
    const previewAt = full ? total - 1 : decided.length;
    slots.forEach((image, i) => {
      const preview = i === previewAt && selected !== null;
      const index = preview ? selected : i < decided.length ? decided[i] : null;
      const character = index === null ? null : CHARACTERS[index];
      image.src = character ? character.main : NO_PHOTO;
      image.alt = character ? character.name : `${i + 1}人目：未選択`;
      /* 決定していない（選んでいる途中の）キャラクターは、枠の色を変える */
      image.classList.toggle("is-preview", preview);
    });
    /* 全員決まったら、タイトルへ戻るボタンを、決定（1人のときは対戦開始）ボタンに変える */
    backButton.hidden = full;
    goButton.hidden = !full;
    buttons.forEach((button, i) => {
      if (button.disabled) return;
      const order = decided.indexOf(i);
      button.setAttribute("aria-pressed", String(i === selected));
      button.classList.toggle("is-decided", order >= 0);
      if (order >= 0) button.dataset.order = String(order + 1);
      else delete button.dataset.order;
    });
  }

  /* 2. キャラクター画像のクリック → モーダルウィンドウ */
  function openModal() {
    if (selected === null) return;
    const character = CHARACTERS[selected];
    modalImage.src = character.main;
    modalImage.alt = character.name;
    modalName.textContent = character.name;
    modalMessage.replaceChildren(...character.message.map((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = protectWords(line);
      return paragraph;
    }));
    modal.showModal();
    modal.scrollTop = 0;
  }

  /* 7. 閉じるボタン（決定せずに閉じたときは、選んでいる状態も戻す） */
  document.getElementById("modalClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener("close", () => {
    if (selected === null) return;
    selected = null;
    render();
  });

  /* 8. 決定ボタン：キャラクターを決める。全員決まっているときは、最後の1人を入れ替える */
  startButton.addEventListener("click", () => {
    if (selected === null) return;
    if (decided.length < total) decided.push(selected);
    else decided[total - 1] = selected;
    selected = null;
    modal.close();
    render();
  });

  /* 全員決まったあとのボタン：テーブル選択（1人のときは、選んだキャラクターのテーブルで対戦）へ進む */
  goButton.textContent = total === 1 ? "対戦開始" : "決定";
  goButton.addEventListener("click", () => {
    if (decided.length < total) return;
    if (total === 1) {
      forgetSavedMatches();
      location.href = `game.html#c=${decided[0]}&t=${decided[0]}`;
    } else {
      location.href = `table.html#n=${total}&c=${decided.join(",")}`;
    }
  });

  /* 4. メニューボタン */
  document.getElementById("menuOpen").addEventListener("click", () => drawer.showModal());
  document.getElementById("drawerClose").addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });
  document.getElementById("drawerRules").addEventListener("click", () => {
    drawer.close();
    WeboraRules.open();
  });
  const showSoundState = () => {
    document.getElementById("drawerSound").textContent = `効果音：${WeboraSound.isEnabled() ? "オン" : "オフ"}`;
  };
  document.getElementById("drawerSound").addEventListener("click", () => {
    WeboraSound.setEnabled(!WeboraSound.isEnabled());
    showSoundState();
    WeboraSound.play("flip");  /* オンにしたときは、音を確かめられる */
  });
  showSoundState();

  /* 戻る・進むで、決定した状態が残らないようにする */
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });

  render();

  /* 大きい画像を先読みする */
  window.addEventListener("load", () => {
    CHARACTERS.forEach((character) => { new Image().src = character.main; });
  });
})();
