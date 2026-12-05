/* タイトル画面 */
(() => {
  const notice = document.getElementById("notice");

  /* ルール確認 */
  document.getElementById("ruleLink").addEventListener("click", () => WeboraRules.open());

  /* 対戦モード → 対戦キャラクター選択画面 */
  document.getElementById("battleButton").addEventListener("click", () => {
    location.href = "html/select.html";
  });

  /* ストーリーモードの遷移先はまだないため、準備中の表示だけを行う */
  let noticeTimer;
  document.getElementById("storyButton").addEventListener("click", () => {
    notice.textContent = "ストーリーモードは準備中です。";
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2500);
  });
})();
