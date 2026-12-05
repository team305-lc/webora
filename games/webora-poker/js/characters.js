/*
 * 対戦キャラクターの定義（対戦キャラクター選択画面とゲーム画面で使う）。
 * 画像を差し替えたり、キャラクターを追加するときは、このファイルを書き換える。
 * 画像のパスは html/ 内のページから見た場所。
 */
const SLOT_COUNT = 5;
const NO_PHOTO = "../img/no-photo.svg";

const CHARACTERS = [
  {
    name: "うぇぼたん",
    image: "../img/characters/uebotan/normal.jpg",  /* 一覧の通常画像 */
    hover: "../img/characters/uebotan/hover.jpg",   /* マウスオーバー・選択中の画像 */
    main: "../img/characters/uebotan/main.jpg",     /* 上の大きい画像・モーダルの画像 */
    message: [
      "今日は一緒にポーカーで遊ぼうね！",
      "うぇぼたん、ふわふわしてるけど、勝負は意外と真剣うぇぼよ〜！",
      "それじゃあ、オーロラのようにキラキラした勝負を始めるうぇぼ♪"
    ],
    /* ゲーム画面の画像（win はキャラクターの勝ち、lose はキャラクターの負け） */
    gameImages: {
      preflop: "../img/characters/uebotan/preflop.jpg",
      flop: "../img/characters/uebotan/flop.jpg",
      turn: "../img/characters/uebotan/turn.jpg",
      river: "../img/characters/uebotan/river.jpg",
      win: "../img/characters/uebotan/win.jpg",
      lose: "../img/characters/uebotan/lose.jpg",
      draw: "../img/characters/uebotan/draw.jpg"
    },
    /* ゲーム画面のメッセージ（場面ごとに、どれか1つを表示する） */
    gameMessages: {
      preflop: [
        "どんなカードが来るかな〜？わくわくするうぇぼ♪",
        "ふふっ、今日はいい予感がするうぇぼ〜！",
        "このカードたち、なんだかキラキラして見えるうぇぼ！"
      ],
      flop: [
        "ふわふわ〜っと、いい流れが来てるかも！",
        "う〜ん、この展開はちょっとドキドキするうぇぼ。",
        "えっへん！うぇぼたん、ちょっと自信が出てきたうぇぼ♪"
      ],
      turn: [
        "あと1枚でどうなるかな？ドキドキするうぇぼ〜！",
        "う〜ん、ちょっと難しくなってきたかも……。",
        "えへへ、うぇぼたんの作戦は秘密うぇぼ！"
      ],
      river: [
        "わぁ〜！最後のカードが出たよ！どうなるかな♪",
        "う〜ん……これは運命の1枚かもしれないうぇぼね。",
        "オーロラみたいに、最後にキラキラ輝いちゃううぇぼ♪"
      ],
      win: [
        "やった〜！うぇぼたんの勝ちだよ♪ えへへ！",
        "ふふっ、いい勝負だったね！また遊ぼうね♪"
      ],
      lose: [
        "すご〜い！きみの勝ちだね！おめでとううぇぼ〜♪",
        "あちゃ〜！負けちゃったうぇぼ……でも楽しかったよ♪",
        "くぅ〜！あとちょっとだったのに〜！悔しいうぇぼ〜！",
        "うぇぼ～…"
      ],
      draw: [
        "引き分けうぇぼ！もう一回勝負しようね♪"
      ]
    }
  }
];
