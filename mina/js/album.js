document.addEventListener("DOMContentLoaded", () => {
  const ALBUM = {
    travel: {
      label: "旅行",
      sections: [
        {
          label: "北海道",
          items: [
            {
              src: "../img/album/travel/hokkaido/1.jpg",
              alt: "北海道旅行の一枚",
              caption:
                "北海道・富良野のラベンダー畑に行ってきました。見渡す限りの紫色と甘い香りに包まれて、時間を忘れて写真を撮りまくっちゃいました。丘の上から見る景色が本当に絶景で、また絶対に<span class=\"nb\">来たい場所になりました。</span>",
            },
            {
              src: "../img/album/travel/hokkaido/2.jpg",
              alt: "北海道旅行の一枚",
              caption:
                "羊ヶ丘展望台で「Boys, be ambitious」のクラーク像を発見。青空に向かって腕を伸ばすポーズを真似して、友だちと一緒に大きくガッツポーズ。広大な牧草地の景色も気持ちよかったです。",
            },
            {
              src: "../img/album/travel/hokkaido/3.jpg",
              alt: "北海道旅行の一枚",
              caption:
                "札幌の街中にある時計台にも立ち寄りました。ビルに囲まれた中にひっそり佇む姿がなんだか可愛くて、友だちと並んで記念撮影。北海道開拓の歴史を感じるスポットでした。",
            },
          ],
        },
        {
          label: "石川",
          items: [
            {
              src: "../img/album/travel/ishikawa/1.jpg",
              alt: "石川旅行の一枚",
              caption:
                "近江町市場で新鮮な魚介類にテンションが上がりました。ずわいがにや甘えび、のどぐろがずらりと並ぶ光景は圧巻で、金沢に来たら絶対に外せないスポットだと実感しました。",
            },
            {
              src: "../img/album/travel/ishikawa/2.jpg",
              alt: "石川旅行の一枚",
              caption:
                "石川旅行の夜は、みんなでお揃いの浴衣に着替えて温泉宿へ。地元の名酒「加賀鳶」で乾杯しながら味わう海鮮づくしに大満足で、旅の思い出がまたひとつ増えました。",
            },
            {
              src: "../img/album/travel/ishikawa/3.jpg",
              alt: "石川旅行の一枚",
              caption:
                "金沢城の石垣と白壁の<span class=\"nb\">コントラスト</span>が美しくて、しばらく見とれてしまいました。夕方の柔らかい光に照らされたお城は、昼間とはまた違った表情を見せてくれました。",
            },
            {
              src: "../img/album/travel/ishikawa/4.jpg",
              alt: "石川旅行の一枚",
              caption:
                "石川・金沢城を友だちと観光しました。立派な白壁と石垣に圧倒されっぱなしで、歴史を感じるお散歩コースでした。晴天にお城が映えて、写真映え<span class=\"nb\">スポットとしても</span><span class=\"nb\">大満足でした。</span>",
            },
            {
              src: "../img/album/travel/ishikawa/5.jpg",
              alt: "石川旅行の一枚",
              caption:
                "日本三名園のひとつ、兼六園にも足を延ばしました。池に映る緑と、手入れの行き届いた庭園の美しさにうっとり。友だちとのセルフィーも良い記念になりました。",
            },
            {
              src: "../img/album/travel/ishikawa/6.jpg",
              alt: "石川旅行の一枚",
              caption:
                "兼六園のシンボル、徽軫灯籠（ことじとうろう）を独り占め。静かな水面に緑が映り込んで、時間がゆっくり流れているような感覚になりました。何度でも<span class=\"nb\">見に来たい景色です。</span>",
            },
            {
              src: "../img/album/travel/ishikawa/7.jpg",
              alt: "旅行の一枚",
              caption:
                "近江町市場のアーケードをぶらぶら散策。にぎやかな声とお店の活気に、歩いているだけで<span class=\"nb\">わくわくしました。</span>",
            },
            {
              src: "../img/album/travel/ishikawa/8.jpg",
              alt: "旅行の一枚",
              caption:
                "金沢のお土産を並べてみました。加賀棒茶にあんころ餅、金箔の小物まで、どれも旅を思い出させてくれます。",
            },
          ],
        },
        {
          label: "滋賀",
          items: [
            {
              src: "../img/album/travel/shiga/1.jpg",
              alt: "滋賀旅行の一枚",
              caption:
                "滋賀・琵琶湖のほとりまでドライブ。まるで海みたいに広い湖に、友だちと思わずはしゃいでしまいました。山々に囲まれた景色がとにかく開放的でした。",
            },
            {
              src: "../img/album/travel/shiga/2.jpg",
              alt: "滋賀旅行の一枚",
              caption:
                "透き通った琵琶湖の水と山並みの<span class=\"nb\">コントラスト</span>に見とれてしまいました。波の音を聞きながらのんびり過ごせて、リフレッシュできた旅でした。",
            },
            {
              src: "../img/album/travel/shiga/3.jpg",
              alt: "滋賀旅行の一枚",
              caption:
                "琵琶湖畔で友だちと両手を広げて記念撮影。空も湖も真っ青で、思いっきり深呼吸したくなるような開放感でした。この一枚は3人のお気に入りです。",
            },
          ],
        },
        {
          label: "三重",
          items: [
            {
              src: "../img/album/travel/mie/1.jpg",
              alt: "伊勢神宮・五十鈴川の一枚",
              caption:
                "伊勢神宮の五十鈴川でひと休み。参拝前に手を清める御手洗場としても知られる場所で、透明度抜群の清らかな流れに思わずしゃがみ込んで水に触れてみました。<span class=\"nb\">日頃の疲れが</span>すっと<span class=\"nb\">抜けていくようでした。</span>",
            },
            {
              src: "../img/album/travel/mie/2.jpg",
              alt: "伊勢神宮参拝の一枚",
              caption:
                "五十鈴川で身を清めたあとは、友だちと一緒に大きな鳥居をくぐって参道の奥へ。凛とした空気の中で手を合わせる瞬間は<span class=\"nb\">身が引き締まる思いでした。</span>今年一年の感謝と、これからのことをそっと祈りました。",
            },
            {
              src: "../img/album/travel/mie/3.jpg",
              alt: "おはらい町の一枚",
              caption:
                "参拝のあとは、おはらい町をぶらぶら食べ歩き。名物の串グルメを頬張りながら、昔ながらの街並みを友だちとのんびり散策しました。伊勢うどんの<span class=\"nb\">のぼりを見つけると</span>、つい足が<span class=\"nb\">止まってしまいます。</span>",
            },
          ],
        },
        {
          label: "岡山",
          items: [
            {
              src: "../img/album/travel/okayama/1.jpg",
              alt: "岡山旅行の一枚",
              caption:
                "岡山の鬼ノ城まで足を延ばしました。山頂から見渡す景色は圧巻で、古代の城壁と山並みのコントラストに友だち<span class=\"nb\">3人で</span>感動しっぱなしでした。",
            },
          ],
        },
        {
          label: "旅の準備",
          items: [
            {
              src: "../img/album/travel/plan/1.jpg",
              alt: "旅行の一枚",
              caption:
                "行きたい場所を書き出して、次の旅行の作戦会議。写真を並べて眺めているだけで、もう旅が始まったような気分になりました。",
            },
            {
              src: "../img/album/travel/plan/2.jpg",
              alt: "旅行の一枚",
              caption:
                "旅の必需品、自撮り棒とスマホホルダー。これがあれば、みんなが入った写真もばっちり撮れます。",
            },
          ],
        },
      ],
    },

    friend: {
      label: "友達",
      sections: [
        {
          label: null,
          items: [
            {
              src: "../img/album/friend/1.jpg",
              alt: "友だちとの一枚",
              caption:
                "仕事終わりに友だちと近所の居酒屋に集合！枝豆とだし巻き玉子をつまみながら、最近の恋バナから将来の話まで気づけば3時間ノンストップ。乾杯の瞬間が一番楽しい、いつものメンバーでの女子会でした。",
            },
            {
              src: "../img/album/friend/2.jpg",
              alt: "友だちとの一枚",
              caption:
                "4人揃っての飲み会は特別感が違います！全員分のグラスで乾杯した瞬間が一番テンション上がる瞬間。唐揚げも枝豆もあっという間になくなって、やっぱりこの4人で集まると賑やかで楽しいです。",
            },
            {
              src: "../img/album/friend/3.jpg",
              alt: "友だちとの一枚",
              caption:
                "友だちとパスタ屋さんでランチ会。写真映えするピザとパスタを注文して、お互いの一皿をシェアしながらワイワイ。次の旅行の計画で盛り上がって、気づけばお店で一番長居している組でした。",
            },
            {
              src: "../img/album/friend/4.jpg",
              alt: "友だちとの一枚",
              caption:
                "日本酒好きの友だちと、日本酒メニューが豊富なお店を新規開拓。飲み比べしながら「これ好みかも」「私はこっちが好き」なんて言い合って、気づけばグラスが何杯も並んでいました。",
            },
            {
              src: "../img/album/friend/5.jpg",
              alt: "友だちとの一枚",
              caption:
                "提灯が並ぶ夜の飲み屋街で、友だちと軽く一杯。仕事の愚痴から恋バナまで話題は尽きなくて、気づけば終電ギリギリまで盛り上がっていました。",
            },
            {
              src: "../img/album/friend/6.jpg",
              alt: "友だちとの一枚",
              caption:
                "いつもの居酒屋での一枚。ハイボール片手に近況報告会、なんでもない話で笑い合える友だちの存在がやっぱり<span class=\"nb\">一番の癒しです。</span>",
            },
            {
              src: "../img/album/friend/7.jpg",
              alt: "友だちとの一枚",
              caption:
                "ファミレスでハンバーグとパスタを分け合いながらのランチ会。何を頼むか迷っている時間も含めて楽しくて、気づけばまた<span class=\"nb\">長居してしまいました。</span>",
            },
            {
              src: "../img/album/friend/8.jpg",
              alt: "友だちとの一枚",
              caption:
                "夕暮れ時のカフェで友だちとまったり。モンブランとショートケーキ、2種類のケーキを分け合って、贅沢な時間を過ごしました。窓の外が茜色に染まっていくのを眺めながらのおしゃべりは格別です。",
            },
            {
              src: "../img/album/friend/9.jpg",
              alt: "友だちとの一枚",
              caption:
                "友だち5人で集まってカフェタイム。誰かが話し始めるとみんなが引き込まれて、気づけば何時間も<span class=\"nb\">話し込んでしまう、</span>いつものメンバーです。",
            },
            {
              src: "../img/album/friend/10.jpg",
              alt: "友だちとの一枚",
              caption:
                "夜景の見えるお店で友だちと乾杯。レモンサワー片手に街の灯りを眺めながら、特別な夜を過ごしました。",
            },
            {
              src: "../img/album/friend/11.jpg",
              alt: "友だちとの一枚",
              caption:
                "友だちとのドライブ中、お菓子をつまみながらワイワイ。窓の外に広がる景色を眺めつつ、たわいもない話で盛り上がりました。",
            },
            {
              src: "../img/album/friend/12.jpg",
              alt: "友だちとの一枚",
              caption:
                "友だちととんかつ定食ランチ。サクサクの衣にお互い大満足で、おしゃべりも箸も止まりませんでした。",
            },
            {
              src: "../img/album/friend/13.jpg",
              alt: "友だちとの一枚",
              caption:
                "居酒屋で女子会の乾杯セルフィー。ハイボール片手に、今日も笑いっぱなしの夜でした。",
            },
            {
              src: "../img/album/friend/14.jpg",
              alt: "友だちとの一枚",
              caption:
                "日差しの下で食べるソフトクリームは格別！友だちと並んでぱくっと一枚。",
            },
            {
              src: "../img/album/friend/15.jpg",
              alt: "友だちとの一枚",
              caption:
                "旅先で撮った写真をプリントして、デスクに飾る準備。見返すたびに、あの日の海の青さを思い出します。",
            },
            {
              src: "../img/album/friend/16.jpg",
              alt: "友だちとの一枚",
              caption:
                "紅葉の箕面の滝で、友だちと記念セルフィー。赤と滝の白のコントラストがとてもきれいでした。",
            },
            {
              src: "../img/album/friend/17.jpg",
              alt: "友だちとの一枚",
              caption:
                "柳が揺れる運河沿いを、友だちと3人でお散歩。古い町並みに癒されながらピースの一枚です。",
            },
            {
              src: "../img/album/friend/18.jpg",
              alt: "友だちとの一枚",
              caption:
                "青空の下、女子旅の思い出セルフィー。全員テンション高めで、何枚も撮り直しちゃいました。",
            },
          ],
        },
      ],
    },

    food: {
      label: "グルメ",
      sections: [
        {
          label: "カフェ",
          items: [
            {
              src: "../img/album/food/cafe/1.jpg",
              alt: "カフェの一枚",
              caption:
                "落ち着いたカフェでひと休み。<span class=\"nb\">アイスティー</span>の渋みと香りがすっきりしていて、木の温もりのある店内の雰囲気と合わさって、心までほぐれるひとときでした。",
            },
            {
              src: "../img/album/food/cafe/2.jpg",
              alt: "カフェの一枚",
              caption:
                "お気に入りのカフェがオープンする時間に合わせて訪問。香り高い茶葉を使ったアイスティーはすっきりとした後味で、目が覚めるような美味しさでした。お花が飾られた店内も可愛くて、また来たくなるお店です。",
            },
            {
              src: "../img/album/food/cafe/3.jpg",
              alt: "カフェの一枚",
              caption:
                "クレープリーでいちごたっぷりのパフェをオーダー。生クリームの甘さといちごの酸味のバランスが絶妙で、見た目のかわいさに写真を撮る手が止まりませんでした。",
            },
            {
              src: "../img/album/food/cafe/4.jpg",
              alt: "カフェの一枚",
              caption:
                "暑い日にぴったりの自家製レモネード。爽やかな酸味とミントの香りで一気に<span class=\"nb\">リフレッシュ</span>できました。氷がたっぷりで最後までひんやり楽しめたのも<span class=\"nb\">嬉しいポイントです。</span>",
            },
            {
              src: "../img/album/food/cafe/5.jpg",
              alt: "カフェの一枚",
              caption:
                "見た目も可愛いモンブラン風のムースケーキと、爽やかなアイスレモンティーでひと休み。甘さと酸味のバランスが絶妙で、写真を撮る手が止まりませんでした。",
            },
            {
              src: "../img/album/food/cafe/6.jpg",
              alt: "カフェの一枚",
              caption:
                "素敵な外観に惹かれて入ってみたカフェ。本日のおすすめは特製スパイスカレーとのことで、次回は絶対に食べに来ようと心に決めました。",
            },
            {
              src: "../img/album/food/cafe/7.jpg",
              alt: "カフェの一枚",
              caption:
                "ショッピング中にひと休み。抹茶がたっぷり効いた<span class=\"nb\">フラペチーノ風の</span>ドリンクで、歩き疲れた足も一気に元気になりました。",
            },
            {
              src: "../img/album/food/cafe/8.jpg",
              alt: "カフェの一枚",
              caption:
                "仕事帰りに見つけたオレンジ色の爽やかな<span class=\"nb\">フラペチーノ。</span>ビル街の夜景を眺めながら飲む一杯は、一日の終わりの<span class=\"nb\">ご褒美みたいな時間でした。</span>",
            },
            {
              src: "../img/album/food/cafe/9.jpg",
              alt: "カフェの一枚",
              caption:
                "窓際の席でゆったりアイスラテタイム。緑がよく見える特等席で、何も予定のない午後をのんびり過ごしました。",
            },
            {
              src: "../img/album/food/cafe/10.jpg",
              alt: "カフェの一枚",
              caption:
                "チョコパフェとコーヒーの組み合わせ。甘いものとほろ苦さの往復が幸せでした。",
            },
            {
              src: "../img/album/food/cafe/11.jpg",
              alt: "カフェの一枚",
              caption:
                "抹茶パフェでほっとひと息。アイスも白玉も抹茶づくしで、大満足のカフェ時間でした。",
            },
            {
              src: "../img/album/food/cafe/12.jpg",
              alt: "カフェの一枚",
              caption:
                "いちごのクリームドリンクを注文。見た目のかわいさに、飲む前に何枚も写真を撮りました。",
            },
          ],
        },
        {
          label: "ファーストフード",
          items: [
            {
              src: "../img/album/food/firstfood/1.jpg",
              alt: "ファーストフード",
              caption:
                "気になっていた<span class=\"nb\">モスバーガー</span>の新メニューに初挑戦。ジューシーなパティとレタスのシャキシャキ感が絶妙で、ポテトとコーヒーも合わせて大満足の一食でした。",
            },
          ],
        },
        {
          label: "おうちごはん",
          items: [
            {
              src: "../img/album/food/house/1.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "バターがじゅわっと染み込む焼きたて<span class=\"nb\">トースト</span>と、バナナ入り<span class=\"nb\">ヨーグルト</span>、<span class=\"nb\">アイスコーヒー</span>のモーニングセット。シンプルだけど、この組み合わせが<span class=\"nb\">一番好きな朝ごはんです。</span>",
            },
            {
              src: "../img/album/food/house/2.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "今日食べる用に気合を入れて作ったお弁当。唐揚げと卵焼き、ポテトサラダの鉄板メンバーに、梅干しごはんでさっぱりと。自分で作ったお弁当を開ける瞬間はいつもちょっと嬉しくなります。",
            },
            {
              src: "../img/album/food/house/3.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "体調がいまいちな日は、卵と長ねぎたっぷりの雑炊でほっとひと息。優しい出汁の味が染みわたって、食べ終わる頃には身体がぽかぽかになりました。",
            },
            {
              src: "../img/album/food/house/4.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "お気に入りのカップでいただく淹れたて<span class=\"nb\">コーヒー</span>と、トースト＆スクランブルエッグの朝ごはん。カーテン越しの光が気持ちよくて、慌ただしい日でも朝だけはゆっくり過ごすようにしています。",
            },
            {
              src: "../img/album/food/house/5.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "夏の朝ごはんは冷やしておいたスイカと<span class=\"nb\">ヨーグルト</span>で決まり。甘くてみずみずしいスイカと、ブラックコーヒーの苦みの組み合わせがちょうど良くて、爽やかな一日の<span class=\"nb\">スタートになりました。</span>",
            },
            {
              src: "../img/album/food/house/6.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "今日のお弁当はふりかけごはんに卵焼き、ウインナー、豚肉の炒め物、ポテトサラダを詰め込みました。彩りも良くできて、開けた瞬間にちょっと自分を褒めたくなる出来栄えです。",
            },
            {
              src: "../img/album/food/house/7.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "おうち飲みの定番、唐揚げとビールの組み合わせ。揚げたての<span class=\"nb\">サクサク感が</span>たまらなくて、気づけば一気に食べきってしまいました。",
            },
            {
              src: "../img/album/food/house/8.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "お花を飾ったテーブルで、朝からちょっと丁寧な朝食タイム。フルーツとサンドイッチ、温かい紅茶で気持ちの良い一日の<span class=\"nb\">スタートになりました。</span>",
            },
            {
              src: "../img/album/food/house/9.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "おうちで晩酌セットを用意。お刺身と煮物、焼きなすを肴に日本酒をゆっくり味わう、贅沢なひとり時間でした。",
            },
            {
              src: "../img/album/food/house/10.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "お気に入りの日本酒を見つけて、キャンドルを灯しながらまったり晩酌。枝豆をつまみながら飲むお酒は、一日の疲れを<span class=\"nb\">忘れさせてくれます。</span>",
            },
            {
              src: "../img/album/food/house/11.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "休日の朝は気合を入れてフレンチトースト作り。メープルシロップとフルーツをたっぷりのせて、カフェ気分のブランチが完成しました。",
            },
            {
              src: "../img/album/food/house/12.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "またまた唐揚げとビールの組み合わせ。何度食べても飽きないこの黄金コンビ、今日も美味しくいただきました。",
            },
            {
              src: "../img/album/food/house/13.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "夜のおうち時間に、淡雪スパークリングをグラスで。ナッツをつまみながらのんびり過ごしました。",
            },
            {
              src: "../img/album/food/house/14.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "こたつで唐揚げと枝豆、そして冷えたビール。あたたかい部屋で飲む一杯は最高です。",
            },
            {
              src: "../img/album/food/house/15.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "コーンスープとトーストの朝ごはん。小さなサンタさんも一緒で、ちょっと冬気分です。",
            },
            {
              src: "../img/album/food/house/16.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "陽だまりの中でティータイム。紅茶の香りとクッキーで、心がゆるみました。",
            },
            {
              src: "../img/album/food/house/17.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "手作りの彩り弁当をデスクでいただきます。ふたを開けた瞬間が、お昼のいちばんの楽しみです。",
            },
            {
              src: "../img/album/food/house/18.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "旅の思い出と一緒に、嘉美心を持ち帰りました。味わいながら旅を振り返るのが楽しみです。",
            },
            {
              src: "../img/album/food/house/19.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "夕焼けを眺めながらの一杯。今週もお疲れさまでした、と自分に乾杯。",
            },
            {
              src: "../img/album/food/house/20.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "彩りよく仕上がった和風弁当。梅干しごはんと卵焼きは、やっぱり安定の美味しさです。",
            },
            {
              src: "../img/album/food/house/21.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "つるんと優しい味の茶碗蒸し。海老やしいたけが入っていて、ちょっと贅沢な気分になりました。",
            },
            {
              src: "../img/album/food/house/22.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "春鹿と枝豆でゆったり晩酌。小さなグラスで少しずつ楽しむのが好きです。",
            },
            {
              src: "../img/album/food/house/23.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "たまごサンドとコーヒーで朝の作業をスタート。ふわふわの卵に元気をもらいました。",
            },
            {
              src: "../img/album/food/house/24.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "お気に入りのマグでレモンティー。朝の光の中で飲む一杯は、すっきり爽やかです。",
            },
            {
              src: "../img/album/food/house/25.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "焼き鮭とお味噌汁の和朝食。しっかり食べると、一日がんばれる気がします。",
            },
            {
              src: "../img/album/food/house/26.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "生姜の香る牛肉のしぐれ煮。ごはんがどんどん進む、ほっとする味です。",
            },
            {
              src: "../img/album/food/house/27.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "湯気がたっぷりのお鍋で、体の中からぽかぽかに。野菜もたくさん食べられて大満足でした。",
            },
            {
              src: "../img/album/food/house/28.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "ほくほくの焼きいもと温かい飲み物。割った瞬間の黄金色に、思わずにっこりしました。",
            },
            {
              src: "../img/album/food/house/29.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "焼き鳥とハイボールでおうち居酒屋。気取らない晩酌がいちばん落ち着きます。",
            },
            {
              src: "../img/album/food/house/30.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "ぴかぴかの秋刀魚を手に入れました。塩焼きにするのが今から楽しみです。",
            },
            {
              src: "../img/album/food/house/31.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "日本酒を2本並べて、ゆっくり飲み比べ。それぞれの香りの違いを楽しみました。",
            },
            {
              src: "../img/album/food/house/32.jpg",
              alt: "おうちごはんの一枚",
              caption:
                "まろやかなコーンスープでほっとひと息。お気に入りのカップだと、いつもより美味しく感じます。",
            },
          ],
        },
        {
          label: "レストラン",
          items: [
            {
              src: "../img/album/food/restaurant/1.jpg",
              alt: "レストランの一枚",
              caption:
                "贅沢に海鮮丼を注文。ウニとイクラがどっさり乗った豪華な一杯に、食べる前から<span class=\"nb\">テンション</span>が上がりました。どれから食べようか迷うくらい、ネタが<span class=\"nb\">どれも新鮮でした。</span>",
            },
            {
              src: "../img/album/food/restaurant/2.jpg",
              alt: "レストランの一枚",
              caption:
                "焼き鳥屋さんでジョッキ生ビールとねぎま串を堪能。炭火の香ばしい匂いと、キンキンに冷えたビールの組み合わせは反則級に美味しいです。",
            },
            {
              src: "../img/album/food/restaurant/3.jpg",
              alt: "レストランの一枚",
              caption:
                "市場直送のネタが並ぶお寿司屋さんで<span class=\"nb\">ランチ。</span>大トロから金箔がのったお寿司まで、一貫ごとに違う美味しさで、あっという間に完食してしまいました。",
            },
            {
              src: "../img/album/food/restaurant/4.jpg",
              alt: "レストランの一枚",
              caption:
                "友だちとオムライスランチ。とろとろ卵とデミグラスソースの組み合わせが最高で、2人でシェアするサラダも良い<span class=\"nb\">アクセントになりました。</span>",
            },
            {
              src: "../img/album/food/restaurant/5.jpg",
              alt: "レストランの一枚",
              caption:
                "友だちとビストロランチ。海老とほうれん草のパスタに焼きたてパン、ハンバーグプレートまで注文して、お腹も気持ちも<span class=\"nb\">大満足でした。</span>",
            },
            {
              src: "../img/album/food/restaurant/6.jpg",
              alt: "レストランの一枚",
              caption:
                "友だちとワインを片手にイタリアンディナー。もちもちの窯焼きピザと生ハムサラダを、赤ワインと一緒にゆっくり味わいました。",
            },
            {
              src: "../img/album/food/restaurant/7.jpg",
              alt: "レストランの一枚",
              caption:
                "友だちとうどんランチ。コシのある麺とかき揚げの組み合わせが最高で、「うどんでほっとする」の看板通り、心まで<span class=\"nb\">ほっとする時間でした。</span>",
            },
            {
              src: "../img/album/food/restaurant/8.jpg",
              alt: "レストランの一枚",
              caption:
                "見た目もインパクト抜群のナポリタンに目玉焼きをオン。ケチャップの酸味と黄身のまろやかさが混ざり合って、やみつきになる美味しさでした。",
            },
            {
              src: "../img/album/food/restaurant/9.jpg",
              alt: "レストランの一枚",
              caption:
                "ハンバーグ定食で贅沢ランチ。とろける半熟卵とポテトサラダを絡めて食べると、いつもより一段と<span class=\"nb\">美味しく感じました。</span>",
            },
            {
              src: "../img/album/food/restaurant/10.jpg",
              alt: "レストランの一枚",
              caption:
                "きれいな霜降りのお肉で焼肉。網にのせる瞬間から、わくわくが止まりませんでした。",
            },
            {
              src: "../img/album/food/restaurant/11.jpg",
              alt: "レストランの一枚",
              caption:
                "デミグラスソースたっぷりの<span class=\"nb\">オムライス。</span>とろとろの卵がたまらない美味しさでした。",
            },
            {
              src: "../img/album/food/restaurant/12.jpg",
              alt: "レストランの一枚",
              caption:
                "チャーハンと海鮮あんかけの中華ランチ。ボリューム満点で、午後の元気をチャージしました。",
            },
            {
              src: "../img/album/food/restaurant/13.jpg",
              alt: "レストランの一枚",
              caption:
                "半熟の目玉焼きがのった<span class=\"nb\">ナポリタン。</span>黄身をくずして絡めるのがお気に入りです。",
            },
            {
              src: "../img/album/food/restaurant/14.jpg",
              alt: "レストランの一枚",
              caption:
                "ジョッキで乾杯して、お刺身や唐揚げをみんなでシェア。にぎやかな夜でした。",
            },
            {
              src: "../img/album/food/restaurant/15.jpg",
              alt: "レストランの一枚",
              caption:
                "居酒屋のカウンターで、レモンサワーと小鉢料理。少しずついろいろ味わえるのが嬉しいです。",
            },
            {
              src: "../img/album/food/restaurant/16.jpg",
              alt: "レストランの一枚",
              caption:
                "ちょっと贅沢に懐石料理。一品ずつ丁寧に作られていて、目でも楽しめました。",
            },
            {
              src: "../img/album/food/restaurant/17.jpg",
              alt: "レストランの一枚",
              caption:
                "温かな雰囲気のカフェでハンバーグランチ。サラダもついて彩りもばっちりです。",
            },
            {
              src: "../img/album/food/restaurant/18.jpg",
              alt: "レストランの一枚",
              caption:
                "目の前で炙ってもらうヒレ酒。香ばしい香りが広がって、特別な一杯になりました。",
            },
            {
              src: "../img/album/food/restaurant/19.jpg",
              alt: "レストランの一枚",
              caption:
                "鉄板を囲んでお好み焼き。焼けるのを待つ時間も楽しいひとときでした。",
            },
            {
              src: "../img/album/food/restaurant/20.jpg",
              alt: "レストランの一枚",
              caption:
                "サクサクのカツがのったカツカレー。食欲のままに、ぺろりと完食しました。",
            },
          ],
        },
        {
          label: "屋台",
          items: [
            {
              src: "../img/album/food/stand/1.jpg",
              alt: "屋台グルメの一枚",
              caption:
                "お祭りの屋台でかき氷をゲット。いちごとメロンの2色がけで、見た目もテンション上がる可愛さでした。暑い中歩き回った後の一杯は、格別の美味しさでした。",
            },
            {
              src: "../img/album/food/stand/2.jpg",
              alt: "屋台グルメの一枚",
              caption:
                "今度は抹茶に白玉と粒あんをのせたかき氷に挑戦。ほろ苦い抹茶シロップと優しい甘さのあんこの組み合わせがたまらなくて、あっという間に完食してしまいました。",
            },
          ],
        },
      ],
    },

    cosplay: {
      label: "コスプレ",
      sections: [
        {
          label: "メイド",
          items: [
            {
              src: "../img/album/cosplay/maid/1.jpg",
              alt: "メイドコスプレ",
              caption:
                "お帰りなさいませ、ご主人様♡ 今日もお仕事お疲れさまでした。紅茶とお菓子を用意していますので、ゆっくり休んでいってくださいね。",
            },
            {
              src: "../img/album/cosplay/maid/2.jpg",
              alt: "メイドコスプレ",
              caption:
                "あら、そんなに見つめられると照れちゃいます…♡ ご主人様のために目一杯おもてなしさせていただきますね。今日は何をして遊びましょうか？",
            },
            {
              src: "../img/album/cosplay/maid/3.jpg",
              alt: "メイドコスプレ",
              caption:
                "ふふっ、気になりますか？ このリボン、ご主人様のために選んだんですよ。今日はずっとおそばにいますから、安心してくださいね。",
            },
          ],
        },
        {
          label: "七夕",
          items: [
            {
              src: "../img/album/cosplay/miko/1.jpg",
              alt: "七夕衣装コスプレ",
              caption:
                "星空の下、短冊にそっと願いを込めました。「webora」で最初のお仕事を任せてもらえますように…。もしよかったら、あなたの夢もひとつ、星に<span class=\"nb\">届けてみませんか？</span>",
            },
          ],
        },
        {
          label: "看護師",
          items: [
            {
              src: "../img/album/cosplay/nurse/1.jpg",
              alt: "看護師コスプレ",
              caption:
                "具合はいかがですか？ちょっとチクッとしますけど、我慢してくださいね。注射が終わったら、頑張った<span class=\"nb\">ご褒美に飴をあげます♡</span>",
            },
            {
              src: "../img/album/cosplay/nurse/2.jpg",
              alt: "看護師コスプレ",
              caption:
                "深呼吸してくださいね、胸の音を聞かせてもらいます。緊張しなくて大丈夫ですよ、私がちゃんとそばに<span class=\"nb\">ついていますから。</span>",
            },
            {
              src: "../img/album/cosplay/nurse/3.jpg",
              alt: "看護師コスプレ",
              caption:
                "はい、お布団しっかりかけますね。今夜はゆっくり眠れるように、私がそばで<span class=\"nb\">見ていますから。</span>何かあったら、いつでも呼んでくださいね。",
            },
          ],
        },
        {
          label: "CA",
          items: [
            {
              src: "../img/album/cosplay/ca/1.jpg",
              alt: "CAコスプレ",
              caption:
                "本日はご搭乗いただき誠にありがとうございます。ただいまお飲み物をお持ちいたしますので、フライトの間どうぞごゆっくりお寛ぎくださいませ。",
            },
            {
              src: "../img/album/cosplay/ca/2.jpg",
              alt: "CAコスプレ",
              caption:
                "揺れることもございますので、お座席にいる間はシートベルトをお締めください。何かございましたら、いつでもお呼びくださいね。",
            },
            {
              src: "../img/album/cosplay/ca/3.jpg",
              alt: "CAコスプレ",
              caption:
                "お飲み物はいかがですか？コーヒー、紅茶、お茶をご用意しております。<span class=\"nb\">ごゆっくり</span>フライトをお楽しみいただけるよう、私が責任を持って<span class=\"nb\">お世話させていただきますね。</span>",
            },
          ],
        },
        {
          label: "ウェディング",
          items: [
            {
              src: "../img/album/cosplay/weding/1.jpg",
              alt: "ウェディングコスプレ",
              caption:
                "今日という日をずっと夢見ていました。真っ白なドレスを纏った私を、しっかり見ていてくださいね。これから先の人生、あなたとずっと<span class=\"nb\">歩んでいきたいです。</span>",
            },
            {
              src: "../img/album/cosplay/weding/2.jpg",
              alt: "ウェディングコスプレ",
              caption:
                "指輪を受け取ってくれて、ありがとう。少し手が震えちゃいましたが、これで私たちは夫婦ですね。これからもずっと、<span class=\"nb\">よろしくお願いします。</span>",
            },
            {
              src: "../img/album/cosplay/weding/3.jpg",
              alt: "ウェディングコスプレ",
              caption:
                "誓いのキス、緊張しました…♡ でもあなたと交わす初めてのキスは、これまでで一番幸せな瞬間でした。この気持ち、<span class=\"nb\">一生忘れません。</span>",
            },
          ],
        },
        {
          label: "チア",
          items: [
            {
              src: "../img/album/cosplay/cheer/1.jpg",
              alt: "チアガールコスプレ",
              caption:
                "見て見て、精一杯応援してるよ！ポンポンを振る手にも力が入っちゃいます。今日はあなたの活躍、しっかり<span class=\"nb\">見届けるからね。</span>頑張れー！",
            },
            {
              src: "../img/album/cosplay/cheer/2.jpg",
              alt: "チアガールコスプレ",
              caption:
                "ひざをついて気合を入れ直し中。緊張してる？大丈夫、私が全力で応援してるから、思いっきり<span class=\"nb\">実力を出し切ってきてね！</span>",
            },
            {
              src: "../img/album/cosplay/cheer/3.jpg",
              alt: "チアガールコスプレ",
              caption:
                "声が枯れるまで応援するのが私の役目。あなたが勝った瞬間は、真っ先に駆け寄ってお祝いさせてください。最後まで<span class=\"nb\">一緒に戦うよ！</span>",
            },
            {
              src: "../img/album/cosplay/cheer/4.jpg",
              alt: "チアガールコスプレ",
              caption:
                "青空の球場で全力応援！ポンポンを高く掲げて、勝利を信じています。",
            },
          ],
        },
        {
          label: "アニメ",
          items: [
            {
              src: "../img/album/cosplay/anime/spy_family/1.jpg",
              alt: "アニメキャラクターコスプレ",
              caption:
                "その視線、意外と鋭いですね。でも安心してください、私は味方ですから。今日はゆっくりしていってください…油断は禁物ですけど。",
            },
            {
              src: "../img/album/cosplay/anime/spy_family/2.jpg",
              alt: "アニメキャラクターコスプレ",
              caption:
                "隙あり、なんて言わせません。伊達に得物を握っているわけじゃないので。さ、次はあなたの番ですよ？",
            },
          ],
        },
        {
          label: "アイドル",
          items: [
            {
              src: "../img/album/cosplay/aidle/01.jpg",
              alt: "アイドルコスプレ",
              caption:
                "こっちに手を伸ばして、あなたに届くように精一杯パフォーマンスしています。今日は最前列まで来てくれてありがとう。ずっと目、<span class=\"nb\">逸らさないでくださいね？</span>",
            },
            {
              src: "../img/album/cosplay/aidle/02.jpg",
              alt: "アイドルコスプレ",
              caption:
                "せーの、ハート！今日のステージ、楽しんでもらえていますか？あなたに向けてめいっぱいハートを送ります♡",
            },
            {
              src: "../img/album/cosplay/aidle/03.jpg",
              alt: "アイドルコスプレ",
              caption:
                "見つけてくれてありがとう。今日のこの一瞬のために、たくさん練習してきたんです。もう少しだけ、私のこと<span class=\"nb\">見ていてくださいね。</span>",
            },
          ],
        },
        {
          label: "ハロウィン",
          items: [
            {
              src: "../img/album/cosplay/halloween/1.jpg",
              alt: "ハロウィンコスプレ",
              caption:
                "小悪魔になってみました♡ いたずらされたくなければ、お菓子をくださいね。",
            },
            {
              src: "../img/album/cosplay/halloween/2.jpg",
              alt: "ハロウィンコスプレ",
              caption:
                "今日は黒猫です。にゃんと手招きしたら、こっちに来てくれますか？",
            },
            {
              src: "../img/album/cosplay/halloween/3.jpg",
              alt: "ハロウィンコスプレ",
              caption:
                "紫の魔女に変身しました。あなたにだけ、とっておきの魔法をかけちゃいます。",
            },
          ],
        },
      ],
    },

    view: {
      label: "景色",
      sections: [
        {
          label: null,
          items: [
            {
              src: "../img/album/view/1.jpg",
              alt: "景色の一枚",
              caption:
                "山頂で迎えた御来光。雲海の向こうから昇る太陽があまりにも綺麗で、早起きした疲れも一瞬で吹き飛びました。人生でも指折りの絶景でした。",
            },
            {
              src: "../img/album/view/2.jpg",
              alt: "景色の一枚",
              caption:
                "どこまでも透き通った海の色に、しばらく言葉を忘れて見入ってしまいました。波の音だけが聞こえる時間は、日々の忙しさをすっかり忘れさせてくれます。",
            },
            {
              src: "../img/album/view/3.jpg",
              alt: "景色の一枚",
              caption:
                "川沿いから眺めた花火大会。水面に映る色とりどりの光がとても幻想的で、夏の夜を締めくくるのにぴったりの景色でした。",
            },
            {
              src: "../img/album/view/4.jpg",
              alt: "景色の一枚",
              caption:
                "どこまでも続くひまわり畑を、友だちと手を繋いで散策。夏らしい青空と黄色いひまわりのコントラストが眩しくて、思わず何枚も写真を撮ってしまいました。",
            },
            {
              src: "../img/album/view/5.jpg",
              alt: "景色の一枚",
              caption:
                "仕事帰りにふと見上げた空が、オレンジ色に染まっていました。ビル街の合間に沈んでいく夕日を眺めていると、忙しかった一日の疲れもちょっと癒される気がします。",
            },
            {
              src: "../img/album/view/6.jpg",
              alt: "景色の一枚",
              caption:
                "夏らしい入道雲と刷毛で描いたような筋雲が広がる空を見上げて、しばらく足を止めてしまいました。木々の緑と空の青のコントラストが気持ちよかったです。",
            },
            {
              src: "../img/album/view/7.jpg",
              alt: "景色の一枚",
              caption:
                "軒先に吊るした桜柄の風鈴が、風に揺れてチリンと涼しい音を響かせています。夏の暑さの中にも、こういう小さな癒しがあるとほっとします。",
            },
            {
              src: "../img/album/view/8.jpg",
              alt: "景色の一枚",
              caption:
                "木々の隙間から見上げた花火。葉っぱのシルエットと打ち上げ花火のコントラストが綺麗で、いつもと違う角度から見る花火も新鮮でした。",
            },
            {
              src: "../img/album/view/9.jpg",
              alt: "景色の一枚",
              caption:
                "近所の塀からこぼれるように咲いていたブーゲンビリア。ピンクと白の<span class=\"nb\">コントラスト</span>が綺麗で、夕方の散歩道がぱっと華やかになりました。",
            },
            {
              src: "../img/album/view/10.jpg",
              alt: "景色の一枚",
              caption:
                "雲の隙間から差し込む光のカーテンに思わず足を止めました。川沿いを染める夕焼けが幻想的で、しばらくその場から動けませんでした。",
            },
            {
              src: "../img/album/view/11.jpg",
              alt: "景色の一枚",
              caption:
                "葉を落とした木の向こうに、冬の夕暮れ。静かな住宅街の空の色が印象的でした。",
            },
            {
              src: "../img/album/view/12.jpg",
              alt: "景色の一枚",
              caption:
                "冬の朝、窓辺に温かい飲み物を置いて日の出を眺めました。ぜいたくな時間です。",
            },
            {
              src: "../img/album/view/13.jpg",
              alt: "景色の一枚",
              caption:
                "山の上でひと休み。車の向こうに広がる夕暮れの景色が、どこまでも続いていました。",
            },
            {
              src: "../img/album/view/14.jpg",
              alt: "景色の一枚",
              caption:
                "川面がオレンジ色に染まる夕暮れ。ビルの灯りと夕日が重なる瞬間がきれいでした。",
            },
            {
              src: "../img/album/view/15.jpg",
              alt: "景色の一枚",
              caption:
                "ライトアップされた夜の紅葉庭園。水面に映る赤が幻想的で、見入ってしまいました。",
            },
            {
              src: "../img/album/view/16.jpg",
              alt: "景色の一枚",
              caption:
                "街灯が照らす帰り道。静かな夜の空気を感じながら、ゆっくり歩きました。",
            },
            {
              src: "../img/album/view/17.jpg",
              alt: "景色の一枚",
              caption:
                "木陰が気持ちいい街路の風景。緑がまぶしくて、遠回りしたくなりました。",
            },
            {
              src: "../img/album/view/18.jpg",
              alt: "景色の一枚",
              caption:
                "まんまるのお月さまを眺めながら、きびだんごとお茶。静かなお月見の夜です。",
            },
            {
              src: "../img/album/view/19.jpg",
              alt: "景色の一枚",
              caption:
                "ベッドから眺めた朝日。やわらかな光に包まれて、気持ちよく目が覚めました。",
            },
            {
              src: "../img/album/view/20.jpg",
              alt: "景色の一枚",
              caption:
                "朝焼けに輝く田んぼと山並み。澄んだ空気を思いっきり吸い込みました。",
            },
            {
              src: "../img/album/view/21.jpg",
              alt: "景色の一枚",
              caption:
                "朝の川辺をお散歩。朝日を浴びながら歩くと、一日が気持ちよく始まります。",
            },
            {
              src: "../img/album/view/22.jpg",
              alt: "景色の一枚",
              caption:
                "朝露をまとった秋色の葉っぱ。きらきら光る雫がとてもきれいでした。",
            },
            {
              src: "../img/album/view/23.jpg",
              alt: "景色の一枚",
              caption:
                "草の先に光る朝露。足元にも、こんなにすてきな景色がありました。",
            },
            {
              src: "../img/album/view/24.jpg",
              alt: "景色の一枚",
              caption:
                "木漏れ日が差し込む秋の遊歩道。少しずつ色づく木々に季節を感じました。",
            },
            {
              src: "../img/album/view/25.jpg",
              alt: "景色の一枚",
              caption:
                "緑の中を流れ落ちる滝。水の音とひんやりした空気に癒されました。",
            },
            {
              src: "../img/album/view/26.jpg",
              alt: "景色の一枚",
              caption:
                "湖のほとりで、しばらく山と水面を眺めていました。何も考えない時間もいいものです。",
            },
            {
              src: "../img/album/view/27.jpg",
              alt: "景色の一枚",
              caption:
                "秋晴れの公園。色づいた木とカラフルな遊具に、なんだか懐かしい気持ちになりました。",
            },
            {
              src: "../img/album/view/28.jpg",
              alt: "景色の一枚",
              caption:
                "里山を染める秋の夕暮れ。赤い葉と夕日の組み合わせにうっとりしました。",
            },
            {
              src: "../img/album/view/29.jpg",
              alt: "景色の一枚",
              caption:
                "朝霧に包まれる里山を望む小道。秋の朝らしい、しっとりした景色でした。",
            },
            {
              src: "../img/album/view/30.jpg",
              alt: "景色の一枚",
              caption:
                "真っ赤な紅葉の間から朝日がきらり。通り道がいつもより特別に見えました。",
            },
            {
              src: "../img/album/view/31.jpg",
              alt: "景色の一枚",
              caption:
                "窓から見えるいつもの景色。変わらない日常に、ほっとします。",
            },
            {
              src: "../img/album/view/32.jpg",
              alt: "景色の一枚",
              caption:
                "窓いっぱいに広がる青空。見上げるだけで気分が晴れました。",
            },
            {
              src: "../img/album/view/33.jpg",
              alt: "景色の一枚",
              caption:
                "日が沈んだあとの静かな町。深い青の空をしばらく眺めていました。",
            },
            {
              src: "../img/album/view/34.jpg",
              alt: "景色の一枚",
              caption:
                "窓辺から黄金色の朝日。今日もいいことがありそうな気がしました。",
            },
            {
              src: "../img/album/view/35.jpg",
              alt: "景色の一枚",
              caption:
                "窓の外に浮かぶ十三夜の月。満月の少し手前の形も、味わいがあります。",
            },
            {
              src: "../img/album/view/36.jpg",
              alt: "景色の一枚",
              caption:
                "黄色く色づいた大きな木のある公園。落ち葉を踏みながらのんびり過ごしました。",
            },
            {
              src: "../img/album/view/37.jpg",
              alt: "景色の一枚",
              caption:
                "紅葉に包まれた五重塔。縁側から眺める鮮やかな景色に、言葉を忘れました。",
            },
            {
              src: "../img/album/view/38.jpg",
              alt: "景色の一枚",
              caption:
                "清水の舞台を望む絶景。色づきはじめた木々と青空がきれいでした。",
            },
            {
              src: "../img/album/view/39.jpg",
              alt: "景色の一枚",
              caption:
                "紅葉に彩られた渓谷の滝。迫力と美しさに圧倒されました。",
            },
            {
              src: "../img/album/view/40.jpg",
              alt: "景色の一枚",
              caption:
                "緑のトンネルが続く静かな道。曇り空の下の落ち着いた雰囲気も好きです。",
            },
            {
              src: "../img/album/view/41.jpg",
              alt: "景色の一枚",
              caption:
                "街角で見つけた、木の温もりを感じるカフェ。次はゆっくり立ち寄りたいです。",
            },
            {
              src: "../img/album/view/42.jpg",
              alt: "景色の一枚",
              caption:
                "甘い香りに誘われて見上げると、キンモクセイが満開でした。秋の訪れです。",
            },
            {
              src: "../img/album/view/43.jpg",
              alt: "景色の一枚",
              caption:
                "陽の光を浴びてつやつやの柑橘の実。青空に映える鮮やかなオレンジ色でした。",
            },
            {
              src: "../img/album/view/44.jpg",
              alt: "景色の一枚",
              caption:
                "雨粒のついた窓越しの町並み。雨の日の静けさも、たまにはいいものです。",
            },
            {
              src: "../img/album/view/45.jpg",
              alt: "景色の一枚",
              caption:
                "空一面の雨雲。こんな日は、おうちでゆっくり過ごしたくなります。",
            },
            {
              src: "../img/album/view/46.jpg",
              alt: "景色の一枚",
              caption:
                "雪化粧の町並みと灯りが映る運河。寒さを忘れるほど幻想的な景色でした。",
            },
            {
              src: "../img/album/view/47.jpg",
              alt: "景色の一枚",
              caption:
                "青空の下に広がる秋色の町並み。山の色づきがきれいでした。",
            },
            {
              src: "../img/album/view/48.jpg",
              alt: "景色の一枚",
              caption:
                "青空にそびえる五重塔と古いお寺。長い歴史を感じて、背筋が伸びました。",
            },
            {
              src: "../img/album/view/49.jpg",
              alt: "景色の一枚",
              caption:
                "青空の下で見つけた、おしゃれな歯医者さん。歯の看板がかわいくて思わず一枚。",
            },
            {
              src: "../img/album/view/50.jpg",
              alt: "景色の一枚",
              caption:
                "青空を一直線に横切る飛行機雲。見つけた瞬間、思わず声が出ました。",
            },
            {
              src: "../img/album/view/51.jpg",
              alt: "景色の一枚",
              caption:
                "朝の空を渡っていく鳥の群れ。それぞれの一日の始まりを感じました。",
            },
            {
              src: "../img/album/view/52.jpg",
              alt: "景色の一枚",
              caption:
                "青空の下の田舎道。どこまでも歩いていけそうな気持ちになりました。",
            },
            {
              src: "../img/album/view/53.jpg",
              alt: "景色の一枚",
              caption:
                "小川に沿って続く道。緑と水の音が心地よい散歩コースです。",
            },
            {
              src: "../img/album/view/54.jpg",
              alt: "景色の一枚",
              caption:
                "道ばたに花が咲く田舎道。夏の雲と緑がまぶしい一日でした。",
            },
            {
              src: "../img/album/view/55.jpg",
              alt: "景色の一枚",
              caption:
                "公園のベンチから眺める黄昏の街。街灯がともる時間が好きです。",
            },
            {
              src: "../img/album/view/56.jpg",
              alt: "景色の一枚",
              caption:
                "窓の向こうに細いお月さま。夕焼けの名残と一緒に楽しみました。",
            },
            {
              src: "../img/album/view/57.jpg",
              alt: "景色の一枚",
              caption:
                "黄金色のいちょう並木。足元まで黄色に染まって、まるで絵の中のようでした。",
            },
            {
              src: "../img/album/view/58.jpg",
              alt: "景色の一枚",
              caption:
                "うろこ雲が広がる朝空。里山が朝日に照らされる、すてきな景色でした。",
            },
          ],
        },
      ],
    },
  };

  const CATEGORY_ORDER = ["travel", "friend", "food", "cosplay", "view"];

  const sectionsContainer = document.getElementById("albumSections");
  const emptyState = document.getElementById("albumEmpty");
  const filterButtons = document.querySelectorAll(".filter-btn");

  if (!sectionsContainer) return;

  const createThumb = (item, categoryKey, categoryLabel, sectionLabel) => {
    const figure = document.createElement("figure");
    figure.className = "album-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "album-thumb";
    btn.dataset.full = item.src;
    btn.dataset.alt = item.alt;
    btn.dataset.caption = item.caption;
    btn.dataset.tag = sectionLabel ? `${categoryLabel}・${sectionLabel}` : categoryLabel;

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.loading = "lazy";

    btn.appendChild(img);
    figure.appendChild(btn);
    return figure;
  };

  const render = (filter) => {
    sectionsContainer.innerHTML = "";

    if (filter === "all") {
      const grid = document.createElement("div");
      grid.className = "album-grid";
      CATEGORY_ORDER.forEach((key) => {
        const category = ALBUM[key];
        category.sections.forEach((section) => {
          section.items.forEach((item) => {
            grid.appendChild(createThumb(item, key, category.label, section.label));
          });
        });
      });
      sectionsContainer.appendChild(grid);
      emptyState.classList.remove("show");
      return;
    }

    const category = ALBUM[filter];
    if (!category) {
      emptyState.classList.add("show");
      return;
    }

    if (filter === "cosplay") {
      const notice = document.createElement("p");
      notice.className = "album-notice";
      notice.textContent = "※コスプレ写真はすべてAIで生成した画像です。";
      sectionsContainer.appendChild(notice);
    }

    let itemCount = 0;
    category.sections.forEach((section) => {
      if (!section.items.length) return;
      itemCount += section.items.length;

      const block = document.createElement("div");
      block.className = "album-section";

      if (section.label) {
        const heading = document.createElement("h3");
        heading.className = "album-section-title";
        heading.textContent = section.label;
        block.appendChild(heading);
      }

      const grid = document.createElement("div");
      grid.className = "album-grid";
      section.items.forEach((item) => {
        grid.appendChild(createThumb(item, filter, category.label, section.label));
      });
      block.appendChild(grid);

      sectionsContainer.appendChild(block);
    });

    emptyState.classList.toggle("show", itemCount === 0);
  };

  const modal = document.getElementById("albumModal");
  const modalImage = document.getElementById("albumModalImage");
  const modalCaption = document.getElementById("albumModalCaption");
  const modalTag = document.getElementById("albumModalTag");
  const modalImageWrap = document.getElementById("albumModalImageWrap");
  const modalPrev = modal ? modal.querySelector(".album-modal-prev") : null;
  const modalNext = modal ? modal.querySelector(".album-modal-next") : null;

  let currentList = [];
  let currentIndex = -1;

  const showThumb = (thumb) => {
    modalImage.src = thumb.dataset.full;
    modalImage.alt = thumb.dataset.alt || "";
    modalTag.textContent = thumb.dataset.tag || "";
    modalCaption.innerHTML = thumb.dataset.caption || "";
  };

  const openModal = (thumb) => {
    const grid = thumb.closest(".album-grid");
    currentList = grid ? Array.from(grid.querySelectorAll(".album-thumb")) : [thumb];
    currentIndex = currentList.indexOf(thumb);

    showThumb(thumb);
    modal.classList.toggle("has-nav", currentList.length > 1);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  };

  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    modalImage.src = "";
    currentList = [];
    currentIndex = -1;
  };

  const goTo = (direction) => {
    if (currentList.length <= 1) return;
    currentIndex = (currentIndex + direction + currentList.length) % currentList.length;
    showThumb(currentList[currentIndex]);
  };

  sectionsContainer.addEventListener("click", (e) => {
    const thumb = e.target.closest(".album-thumb");
    if (thumb) openModal(thumb);
  });

  if (modal) {
    modal.querySelectorAll("[data-close]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    if (modalPrev) modalPrev.addEventListener("click", () => goTo(-1));
    if (modalNext) modalNext.addEventListener("click", () => goTo(1));

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") goTo(-1);
      if (e.key === "ArrowRight") goTo(1);
    });

    if (modalImageWrap) {
      let touchStartX = null;

      modalImageWrap.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );

      modalImageWrap.addEventListener(
        "touchend",
        (e) => {
          if (touchStartX === null) return;
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          const SWIPE_THRESHOLD = 40;
          if (deltaX > SWIPE_THRESHOLD) goTo(-1);
          else if (deltaX < -SWIPE_THRESHOLD) goTo(1);
        },
        { passive: true }
      );
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      render(btn.dataset.filter);
    });
  });

  render("all");
});
