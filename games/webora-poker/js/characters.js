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
    image: "../img/characters/uebotan/normal.png",  /* 一覧の通常画像 */
    hover: "../img/characters/uebotan/hover.png",   /* マウスオーバー・選択中の画像 */
    back: "../img/characters/uebotan/back.svg",       /* 一覧の画像の背景 */
    main: "../img/characters/uebotan/main.jpg",     /* 上の大きい画像・モーダルの画像 */
    message: [
      "今日は一緒にポーカーで遊ぼうね！",
      "うぇぼたん、ふわふわしてるけど、勝負は意外と真剣うぇぼよ〜！",
      "それじゃあ、オーロラのようにキラキラした勝負を始めるうぇぼ♪"
    ],
    /* ゲーム画面の画像（win はキャラクターの勝ち、lose はキャラクターの負け） */
    gameImages: {
      preflop: "../img/characters/uebotan/preflop.png",
      flop: "../img/characters/uebotan/flop.png",
      turn: "../img/characters/uebotan/turn.png",
      river: "../img/characters/uebotan/river.png",
      win: "../img/characters/uebotan/win.png",
      lose: "../img/characters/uebotan/lose.png",
      draw: "../img/characters/uebotan/draw.png"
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
        "ふふっ、いい勝負だったね！また遊ぼうね♪",
        "うぇぼたんの方が強かったみたいうぇぼ♪"
      ],
      lose: [
        "あちゃ〜！負けちゃったうぇぼ……でも楽しかったよ♪",
        "くぅ〜！あとちょっとだったのに〜！悔しいうぇぼ〜！",
        "うぇぼ～…"
      ],
      draw: [
        "引き分けうぇぼ！もう一回勝負しようね♪"
      ]
    },
    /* ゲーム画面の背景とテーブル（css/game.css の data-theme） */
    theme: "uebotan",
    tableName: "オーロラウェーブ"
  },
  {
    name: "がるる",
    image: "../img/characters/garuru/normal.png",
    hover: "../img/characters/garuru/hover.png",
    back: "../img/characters/garuru/back.svg",
    main: "../img/characters/garuru/main.jpg",
    message: [
      "がるる、オレの出番だな！",
      "オレの炎はそう簡単には消せないぜ！",
      "どんな相手だろうと、オレがまとめてぶっ倒してやるぜ！"
    ],
    gameImages: {
      preflop: "../img/characters/garuru/preflop.png",
      flop: "../img/characters/garuru/flop.png",
      turn: "../img/characters/garuru/turn.png",
      river: "../img/characters/garuru/river.png",
      win: "../img/characters/garuru/win.png",
      lose: "../img/characters/garuru/lose.png",
      draw: "../img/characters/garuru/draw.png"
    },
    gameMessages: {
      preflop: [
        "がるる、どんなカードでもオレなら勝てるぜ！",
        "さあ、面白くなってきたな。勝負といこうぜ！",
        "この手札、悪くねえな。オレの出番だぜ！"
      ],
      flop: [
        "おっ、いいカードが出てきたじゃねえか！",
        "がるる、流れはオレに来てるみたいだな！",
        "まだまだこれからだぜ。簡単には負けねえよ！"
      ],
      turn: [
        "さあ、勝負はここからだぜ！",
        "がるる、なかなか手強い展開になってきたな……。",
        "オレの炎はまだ消えちゃいねえぜ！"
      ],
      river: [
        "最後の1枚か……ここで決めてやるぜ！",
        "がるる、運命のカードってやつだな！",
        "これで決まりだ！オレの力を見せてやるぜ！"
      ],
      win: [
        "がるるるる！見たか！これがオレの実力だぜ！",
        "がるる、オレに勝とうなんざ100年早いぜ！",
        "よっしゃ！この勝負、オレの完全勝利だな！"
      ],
      lose: [
        "がるるる……！ちくしょう、今回は負けを認めてやるぜ……。",
        "へっ、なかなかやるじゃねえか！次は負けねえぞ！",
        "くそっ！オレの炎が消えちまったか……次こそ勝つぜ！"
      ],
      draw: [
        "引き分けか！次こそ決着をつけようぜ！"
      ]
    },
    /* 相手の考え方（ai.js）。"aggressive" は大きくレイズし、オールインも使う。"gentle" はあまりレイズしない */
    style: "aggressive",
    theme: "garuru",
    tableName: "炎の荒野"
  },
  {
    name: "ドリアンヌ",
    image: "../img/characters/dorianne/normal.png",
    hover: "../img/characters/dorianne/hover.png",
    back: "../img/characters/dorianne/back.svg",
    main: "../img/characters/dorianne/main.jpg",
    message: [
      "わたしと…一緒に遊んでくれるの…？",
      "森の草花たちも…今日はなんだか嬉しそう…",
      "それじゃあ…素敵な時間を過ごしましょう…"
    ],
    gameImages: {
      preflop: "../img/characters/dorianne/preflop.png",
      flop: "../img/characters/dorianne/flop.png",
      turn: "../img/characters/dorianne/turn.png",
      river: "../img/characters/dorianne/river.png",
      win: "../img/characters/dorianne/win.png",
      lose: "../img/characters/dorianne/lose.png",
      draw: "../img/characters/dorianne/draw.png"
    },
    gameMessages: {
      preflop: [
        "どんなカードが来るのかな…ちょっと楽しみ…",
        "わたしのカード…いい組み合わせだといいな…",
        "ふふ…今日はいい風が吹いている気がするの…"
      ],
      flop: [
        "あら…思っていたよりいいカードが出たみたい…",
        "うーん…もう少し様子を見てみようかな…",
        "まだまだ分からないよね…ゆっくり考えましょう…"
      ],
      turn: [
        "もう少しで届きそう…お願いね…",
        "ふふ…なんだかいい予感がしてきたの…",
        "まだ諦めるには早いよね…大丈夫…"
      ],
      river: [
        "最後のカードまで…運命は分からないものね…",
        "どうか…わたしに微笑んでくれますように…",
        "さあ…どんな結果になるのかしら…楽しみね…"
      ],
      win: [
        "やったぁ…！今日は運が味方してくれたみたい…",
        "ふふ…最後まで信じていてよかった…",
        "ありがとう…素敵な勝負になったね…また遊びましょう…"
      ],
      lose: [
        "そんなこともあるよね…次は頑張ってみるね…",
        "ふふ…今回はあなたの勝ちね…おめでとう…",
        "ちょっぴり悔しいけれど…また挑戦するね…"
      ],
      draw: [
        "引き分けね…ふふ…もう一度、ゆっくり遊びましょう…"
      ]
    },
    /* おっとりした性格なので、あまりレイズせず、強い手のときだけ勝負する */
    style: "gentle",
    /* ハイカードのプレイヤーがレイズしてきたときに、ブラフだと見抜く確率（確実ではない） */
    bluffRead: 0.6,
    theme: "dorianne",
    tableName: "神秘のヴェール"
  },
  {
    name: "ブラキッチョ",
    image: "../img/characters/brakiccho/normal.png",
    hover: "../img/characters/brakiccho/hover.png",
    back: "../img/characters/brakiccho/back.svg",
    main: "../img/characters/brakiccho/main.jpg",
    message: [
      "おう。いい顔をしているな。",
      "簡単には終わらせてくれるなよ。",
      "さあ、遠慮はいらん。存分に楽しもうじゃないか。"
    ],
    gameImages: {
      preflop: "../img/characters/brakiccho/preflop.png",
      flop: "../img/characters/brakiccho/flop.png",
      turn: "../img/characters/brakiccho/turn.png",
      river: "../img/characters/brakiccho/river.png",
      win: "../img/characters/brakiccho/win.png",
      lose: "../img/characters/brakiccho/lose.png",
      draw: "../img/characters/brakiccho/draw.png"
    },
    gameMessages: {
      preflop: [
        "無駄な勝負はしない。それが俺のやり方だ。",
        "いいカードが来るかどうか…運も実力のうちだ。",
        "俺の出番だな。さて、どんな勝負になるか…"
      ],
      flop: [
        "なるほど…悪くない展開だな。",
        "まだ判断するには早い。慎重にいくんだ。",
        "いい流れが来ているな。このまま進めるぜ。"
      ],
      turn: [
        "ここで来たか…流れは俺にあるな。",
        "いい判断が必要だな。慎重にいくぞ。",
        "ここまで来たなら…簡単には引けないな。"
      ],
      river: [
        "最後のカードか…これで決まりだな。",
        "あとは結果を待つだけだ。覚悟はできている。",
        "ふむ…悪くない結果になりそうだ。"
      ],
      win: [
        "当然の結果だ。俺の勝ちだな。",
        "俺の読みどおりだ。無駄な勝負はしない。",
        "ふっ…悪くない勝負だった。だが俺の勝ちだ。"
      ],
      lose: [
        "ちっ…今回は俺の負けだ。次は譲らない。",
        "想定外だったな…次は必ず勝つ。",
        "無駄な負けにはしない。この経験も糧にする。"
      ],
      draw: [
        "引き分けか…まあいい。決着は次だ。"
      ]
    },
    /* 堅実でハードボイルド。強い手でしか勝負しないが、勝負するときは確実に取りにいく */
    style: "steady",
    theme: "brakiccho",
    tableName: "ローラシアの化石"
  },
  {
    name: "あいーん2号",
    image: "../img/characters/aiin/normal.png",
    hover: "../img/characters/aiin/hover.png",
    back: "../img/characters/aiin/back.svg",
    main: "../img/characters/aiin/main.jpg",
    message: [
      "Pi！あいーん2号、キドウシマシタ。",
      "ポーカーの勝率、確率、戦略……すべてAIが分析シマス。",
      "ご主人様、AIの性能を存分にご覧クダサイ！"
    ],
    gameImages: {
      preflop: "../img/characters/aiin/preflop.png",
      flop: "../img/characters/aiin/flop.png",
      turn: "../img/characters/aiin/turn.png",
      river: "../img/characters/aiin/river.png",
      win: "../img/characters/aiin/win.png",
      lose: "../img/characters/aiin/lose.png",
      draw: "../img/characters/aiin/draw.png"
    },
    gameMessages: {
      preflop: [
        "Pi！カード情報ヲ確認シマス。勝利ノ確率ヲ計算中デス！",
        "現在ノ状況ヲ分析中…。最適ナ判断ヲ導キ出シマス！",
        "GaGa！勝利ニ向ケテ準備完了デス！"
      ],
      flop: [
        "カード情報ヲ更新シマシタ。勝利ノ可能性ガ上昇中デス！",
        "Pi…マダマダ分析ガ必要デスネ。",
        "GaGa…コレハ興味深イ展開デス！"
      ],
      turn: [
        "GaGa！勝利ノ確率ガ上昇シテイマス！",
        "Pi…コノ展開ハ予測ノ範囲内デス！",
        "Pi！ワタシノ計算ニヨレバ、マダ勝機ハアリマス！"
      ],
      river: [
        "全テノ情報ガ揃イマシタ。最終判定ニ移行シマス！",
        "Pi…予測ト結果ガ一致スルコトヲ期待シマス！",
        "最終カード確認完了！コレデ勝負ガ決マリマス！"
      ],
      win: [
        "Pi！勝利確認！ワタシノ計算ドオリデス！",
        "ヤリマシタ！勝率100％…ト言イタイ所デスネ！",
        "勝利デス！今回ノ判断ハ完璧ダッタヨウデス！"
      ],
      lose: [
        "Pi…敗北確認。原因ヲ分析シマス…。",
        "GaGa…悔シイデス！次回ノ勝率ヲ上ゲマス！",
        "今回ノ敗北ハ学習データトシテ保存シマス！"
      ],
      draw: [
        "Pi…引キ分ケヲ確認。結果ヲ再計算シマス！"
      ]
    },
    /* 論理的。勝率とポットオッズを計算して判断する。直前までの相手の動き（2ゲーム前まで）を覚えていて、相手の傾向に合わせて判断を変える */
    style: "analyst",
    theme: "aiin",
    tableName: "AI Lab."
  }
];

/*
 * メッセージの途中で、名前や擬音（ふわふわ・えへへ など）の真ん中で折り返されないよう、
 * それらの文字の間に、見えない「結合禁止」の文字（U+2060）を入れる。吹き出しに文字を入れる前に通す。
 * ブラウザの文節の判定が間違いやすい言葉を、ここに足していく。
 */
const protectWords = (() => {
  const words = CHARACTERS.map((c) => c.name).concat([
    "うぇぼ", "えへへ", "えっへん", "なかなか", "ちょっと", "ちょっぴり", "ゆっくり",
    "ちくしょう", "よっしゃ", "やったぁ", "やった", "くそっ", "ふふっ", "おっと"
  ]).sort((a, b) => b.length - a.length);
  /* 同じ音のくり返し（ふわふわ・ドキドキ・まだまだ…）も、ひとかたまりにする */
  const pattern = new RegExp("(" + words.join("|") + ")|([ぁ-んァ-ヶ]{1,3})\\2+", "g");
  return (text) => text.replace(pattern, (match) => [...match].join("\u2060"));
})();
