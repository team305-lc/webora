/* ルール説明モーダル（タイトル画面と対戦キャラクター選択画面で共通） */
const WeboraRules = (() => {
  /* 画像の場所はこのファイルを基準にする（どの階層のページからでも読める） */
  const IMAGE_BASE = new URL("../img/rules/", document.currentScript.src).href;

  /* 1ページ = 見出し・説明画像・説明文 */
  const RULES = [
    {
      title: "テキサスホールデムとは",
      text: "自分だけが使える「手札」2枚と、全員で使う「共通カード」5枚を組み合わせます。合計7枚の中から5枚を選び、いちばん強い役を作った人が勝ちです。"
    },
    {
      title: "ゲームの準備",
      text: "ディーラーの左隣がSB（スモールブラインド）、その次がBB（ビッグブラインド）として、カードが配られる前に決まった額を賭けます。ディーラーの位置はゲームごとに左へ移ります。2人対戦では、ディーラーがSBになります。対戦モードはトーナメント形式で、20ゲームごとにSBとBBの額が上がります。"
    },
    {
      title: "プリフロップ",
      text: "各プレイヤーに手札が2枚ずつ伏せて配られます。手札を確認したら、BBの左隣の人から順にアクションを選びます。"
    },
    {
      title: "フロップ・ターン・リバー",
      text: "共通カードを、フロップで3枚、ターンで1枚、リバーで1枚の順に公開します。公開するたびに、アクションの時間があります。"
    },
    {
      title: "アクションの種類",
      text: "降りるならフォールド。まだ誰も賭けていなければチェックかベット、誰かが賭けていればコールかレイズを選びます。持っているチップをすべて賭けるのがオールインです。"
    },
    {
      title: "ショーダウン",
      text: "リバーのアクション後に2人以上残っていれば、手札を公開して役の強さを比べます。途中で自分以外の全員が降りた場合は、残った人がポット（賭けられたチップ）を獲得します。"
    },
    {
      title: "役の強さ",
      text: "上にある役ほど強くなります（1がいちばん強い役です）。同じ役の場合は、数字の大きさで勝敗を決めます。数字はAがいちばん強く、2がいちばん弱くなります（A・2・3・4・5のストレートでは、Aを1として扱います）。"
    }
  ];

  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="rule-modal" id="ruleModal" aria-labelledby="ruleTitle">
      <div class="rule-body">
        <div class="rule-head">
          <h2 class="rule-title" id="ruleTitle"></h2>
          <button type="button" class="rule-close" id="ruleClose" aria-label="閉じる">×</button>
        </div>
        <!-- 説明画像 -->
        <img class="rule-image" id="ruleImage" alt="" width="640" height="400">
        <!-- 説明文 -->
        <p class="rule-text" id="ruleText" aria-live="polite"></p>
        <!-- ページリンク -->
        <nav class="pager" id="pager" aria-label="ルール説明のページ"></nav>
      </div>
    </dialog>`);

  const modal = document.getElementById("ruleModal");
  const title = document.getElementById("ruleTitle");
  const image = document.getElementById("ruleImage");
  const text = document.getElementById("ruleText");
  const pager = document.getElementById("pager");
  let current = 0;

  const makeButton = (label, ariaLabel, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-label", ariaLabel);
    button.addEventListener("click", onClick);
    pager.appendChild(button);
    return button;
  };

  const prev = makeButton("<", "前のページ", () => show(current - 1));
  const numbers = RULES.map((_, i) => makeButton(String(i + 1), `${i + 1}ページ目`, () => show(i)));
  const next = makeButton(">", "次のページ", () => show(current + 1));

  function show(index) {
    current = Math.min(Math.max(index, 0), RULES.length - 1);
    const rule = RULES[current];
    title.textContent = rule.title;
    image.src = `${IMAGE_BASE}${current + 1}.svg`;
    image.alt = `${rule.title}の説明図`;
    text.textContent = rule.text;

    numbers.forEach((button, i) => {
      if (i === current) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    /* 1ページ目は「<」、最後のページは「>」を表示しない */
    prev.classList.toggle("is-hidden", current === 0);
    next.classList.toggle("is-hidden", current === RULES.length - 1);

    /* 消えたボタンにフォーカスが残らないようにする */
    const focused = document.activeElement;
    if (focused === document.body || (focused && focused.classList.contains("is-hidden"))) {
      numbers[current].focus();
    }
  }

  document.getElementById("ruleClose").addEventListener("click", () => modal.close());
  /* 背景（モーダルの外側）をクリックしたら閉じる */
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });

  /* ルール画像を先読みして、ページ切り替えを速くする */
  window.addEventListener("load", () => {
    RULES.forEach((_, i) => { new Image().src = `${IMAGE_BASE}${i + 1}.svg`; });
  });

  return {
    open() {
      modal.showModal();
      show(0);
      modal.scrollTop = 0;
    }
  };
})();
