/* タイトル画面 */
(() => {
  const notice = document.getElementById("notice");

  /* ルール確認 */
  document.getElementById("ruleLink").addEventListener("click", () => WeboraRules.open());

  /* 対戦モード → 対戦人数選択 → 対戦キャラクター選択画面 */
  const countModal = document.getElementById("countModal");
  const choices = document.getElementById("countChoices");
  let opponents = 1;  /* 対戦するキャラクターの人数（最大はキャラクターの数） */

  const showCount = () => {
    document.getElementById("countTotal").textContent = String(opponents + 1);
    choices.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-checked", String(Number(button.dataset.count) === opponents));
    });
  };
  /* 戦えるキャラクター数分まで選べる */
  for (let n = 1; n <= Math.min(CHARACTERS.length, 5); n++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "count-choice";
    button.dataset.count = String(n);
    button.setAttribute("role", "radio");
    button.innerHTML = "<b>" + n + "</b>人";
    button.addEventListener("click", () => {
      opponents = n;
      showCount();
    });
    choices.append(button);
  }
  document.getElementById("battleButton").addEventListener("click", () => {
    showCount();
    countModal.showModal();
  });
  document.getElementById("countClose").addEventListener("click", () => countModal.close());
  countModal.addEventListener("click", (event) => {
    if (event.target === countModal) countModal.close();
  });
  document.getElementById("countDecide").addEventListener("click", () => {
    location.href = "html/select.html#n=" + opponents;
  });

  /* ストーリーモードの遷移先はまだないため、準備中の表示だけを行う */
  let noticeTimer;
  document.getElementById("storyButton").addEventListener("click", () => {
    notice.textContent = "ストーリーモードは準備中です。";
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2500);
  });
})();
