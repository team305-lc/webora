/* 対戦キャラクター選択画面 */
(() => {
  const list = document.getElementById("characterList");
  const selectedImage = document.getElementById("selectedImage");
  const decideButton = document.getElementById("decideButton");
  const modal = document.getElementById("characterModal");
  const modalImage = document.getElementById("modalImage");
  const modalName = document.getElementById("modalName");
  const modalMessage = document.getElementById("modalMessage");
  const drawer = document.getElementById("drawer");
  let selected = null; /* 選択中のキャラクター番号（未選択は null） */
  const buttons = [];

  const makeImage = (src, className) => {
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.className = className;
    image.draggable = false;
    return image;
  };

  /* 2. キャラクター画像の枠を作る */
  for (let i = 0; i < SLOT_COUNT; i++) {
    const character = CHARACTERS[i];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "character-card";
    if (character) {
      button.setAttribute("aria-label", character.name);
      button.setAttribute("aria-pressed", "false");
      button.append(makeImage(character.image, "img-normal"), makeImage(character.hover, "img-hover"));
      /* クリック（タップ）で選択、もう一度で解除 */
      button.addEventListener("click", () => select(selected === i ? null : i));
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

  function select(index) {
    selected = index;
    const character = index === null ? null : CHARACTERS[index];
    /* 1. 選択しているキャラクター画像 */
    selectedImage.src = character ? character.main : NO_PHOTO;
    selectedImage.alt = character ? character.name : "キャラクター未選択";
    /* 3. 決定ボタンは選択中だけ押せる */
    decideButton.disabled = !character;
    buttons.forEach((button, i) => {
      if (!button.disabled) button.setAttribute("aria-pressed", String(i === index));
    });
  }

  /* 3. 決定ボタン → モーダルウィンドウ */
  decideButton.addEventListener("click", () => {
    if (selected === null) return;
    const character = CHARACTERS[selected];
    modalImage.src = character.main;
    modalImage.alt = character.name;
    modalName.textContent = character.name;
    modalMessage.replaceChildren(...character.message.map((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      return paragraph;
    }));
    modal.showModal();
    modal.scrollTop = 0;
  });

  /* 7. 閉じるボタン */
  document.getElementById("modalClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  /* 8. 対戦開始ボタン → ゲーム画面 */
  document.getElementById("startButton").addEventListener("click", () => {
    location.href = `game.html#c=${selected}`;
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

  /* 大きい画像を先読みする */
  window.addEventListener("load", () => {
    CHARACTERS.forEach((character) => { new Image().src = character.main; });
  });
})();
