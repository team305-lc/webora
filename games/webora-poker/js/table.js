/* テーブルセレクト画面 */
(() => {
  /* 新しく対戦を始めるときは、前に途中だった対戦の保存を消す（保存は、画面の読み込み直し用） */
  const forgetSavedMatches = () => {
    try {
      Object.keys(localStorage).filter((key) => key.startsWith("webora-poker:match:")).forEach((key) => localStorage.removeItem(key));
    } catch (error) { /* 保存できない環境では、消すものもない */ }
  };
  const $ = (id) => document.getElementById(id);
  const hash = location.hash;
  const indexes = [...new Set((((hash.match(/c=([\d,]+)/) || [])[1]) || "").split(",").map(Number).filter((n) => CHARACTERS[n]))];
  const selectPage = `select.html#n=${indexes.length || 1}`;

  /* キャラクターが決まっていないときは、キャラクター選択画面に戻す */
  if (!indexes.length) {
    location.replace(selectPage);
    return;
  }

  const list = $("tableList");
  const bg = $("tableBg");
  const cards = [];
  let selected = null;  /* 選んでいるテーブルのキャラクター番号 */
  let hovered = null;   /* マウスを重ねているテーブルのキャラクター番号 */

  document.querySelector(".table-screen").style.setProperty("--n", String(indexes.length));
  list.style.setProperty("--n", String(indexes.length));

  /* 1. 背景：標準の背景と、選んだキャラクターのテーブルごとの背景を重ねておき、見せるものだけ表示する */
  const layers = new Map();
  const addLayer = (key, theme) => {
    if (layers.has(key)) return;
    const layer = document.createElement("div");
    layer.className = "bg-layer";
    if (theme) layer.dataset.theme = theme;
    bg.append(layer);
    layers.set(key, layer);
  };
  addLayer("default", null);
  indexes.forEach((i) => addLayer(CHARACTERS[i].theme, CHARACTERS[i].theme));

  const showBackground = () => {
    const current = hovered !== null ? hovered : selected;
    const key = current === null ? "default" : CHARACTERS[current].theme || "default";
    layers.forEach((layer, name) => layer.classList.toggle("is-active", name === key));
  };

  /* 2. テーブル画像：クリックで選択、もう一度で解除 */
  indexes.forEach((index) => {
    const character = CHARACTERS[index];
    const item = document.createElement("li");
    item.className = "table-item";
    if (character.theme) item.dataset.theme = character.theme;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "table-card";
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", character.tableName);
    card.addEventListener("click", () => {
      selected = selected === index ? null : index;
      cards.forEach((entry) => entry.card.setAttribute("aria-pressed", String(entry.index === selected)));
      $("decideButton").disabled = selected === null;
      $("tableHint").hidden = selected !== null;
      showBackground();
    });
    card.addEventListener("mouseenter", () => { hovered = index; showBackground(); });
    card.addEventListener("mouseleave", () => { hovered = null; showBackground(); });

    const name = document.createElement("span");
    name.className = "table-name";
    name.textContent = character.tableName;
    item.append(card, name);
    list.append(item);
    cards.push({ index, card });
  });
  showBackground();

  /* 3. 対戦キャラクター選択ボタン（選んだキャラクターは、選び直す） */
  $("backButton").href = selectPage;
  $("drawerBack").href = selectPage;

  /* 4. 決定ボタン → 対戦開始の確認 */
  const modal = $("startModal");
  $("decideButton").addEventListener("click", () => {
    if (selected === null) return;
    /* 6. 対戦キャラクター画像 */
    $("startMembers").replaceChildren(...indexes.map((index) => {
      const item = document.createElement("li");
      const image = document.createElement("img");
      image.src = CHARACTERS[index].main;
      image.alt = "";
      item.append(image, CHARACTERS[index].name);
      return item;
    }));
    /* 7. ルール（プレイ人数は、あなたを入れた人数） */
    $("startCount").textContent = String(indexes.length + 1);
    modal.showModal();
    modal.scrollTop = 0;
  });

  /* 8. 閉じるボタン */
  $("startClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  /* 9. 対戦開始ボタン → ゲーム画面（選んだテーブルのキャラクターの背景とテーブルを使う） */
  $("startButton").addEventListener("click", () => {
    if (selected === null) return;
    forgetSavedMatches();
    location.href = `game.html#c=${indexes.join(",")}&t=${selected}`;
  });

  /* 5. メニュー */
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

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
})();
