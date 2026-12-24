'use strict';
// ===== ものがたり（セリフ・イベント・ボス）=====
// 1ぎょうは 20もじ、1ページは 4ぎょうまで。

// ものがたりの すすみぐあい。うしろに あるほど さき（stage は 1 はじまり）
const STAGES = [
  { flag: 'king' },    //  1 王さまの たのみを うけた
  { flag: 'golem' },   //  2 いしの きょじんを たおした
  { chest: 3 },        //  3 ひかりのかぎを とった
  { flag: 'quest' },   //  4 ちょうろうに ほこらの ことを きいた
  { flag: 'drop' },    //  5 かぎが ひかりを とりもどした
  { flag: 'gate' },    //  6 ふういんの もんを ひらいた
  { flag: 'rio2' },    //  7 くろい きしを たおした
  { flag: 'clear' },   //  8 ザルバを たおした
  { flag: 'dark' },    //  9 セレナが さらわれた（だい2ぶ）
  { flag: 'sailed' },  // 10 ほくほうの たいりくへ
  { flag: 'izel' },    // 11 こおりの しるし
  { flag: 'pharaoh' }, // 12 すなの しるし
  { flag: 'dragon' },  // 13 ほのおの しるし・にじの はし
  { flag: 'shadow' },  // 14 かげの ゆうしゃを たおした
  { flag: 'final' },   // 15 ノクスを たおした
  { flag: 'star' },    // 16 アレクを すくった
];

// メニュー「もくてき」の ぶんしょう（STAGES と おなじ ならび。0 は はじまり）
const OBJECTIVES = [
  'ルミナの おしろで\nおうさまに はなしを きこう。',
  'きたの どうくつへ いき\nセレナひめと リオを さがそう。\n（めやす LV10）',
  'きょじんが まもっていた おくの へやで\nひかりのかぎを さがそう。',
  'かぎは ひかりを うしなっている。\nミナトのむらの ちょうろうに\nそうだんしよう。',
  'ミナトのむらの にしの もりにある\nさざなみの ほこらで\nかぎの ひかりを とりもどそう。\n（めやす LV13）',
  'ミナトのむらの きた、\nふういんの もんを ひらこう。',
  'まおうの とうを のぼろう。\n（めやす LV17～20）',
  'とうの さいじょうかいへ。\nまおう ザルバを たおそう。',
  'ルミナの おうさまに\nザルバを たおしたと つたえよう。',
  'ミナトのむらの ふなのりに たのみ\nほくほうの たいりくへ わたろう。',
  'ノルデンの にし、こおりの どうくつへ。\nこおりの まじょを とめよう。\n（めやす LV27）',
  'みなみの さばくの まち サンドラと\nすなの いせきを めざそう。\n（めやす LV34）',
  'たいりくの なんせい、ほのおの かざんへ。\nりゅうの しるしを てにいれよう。\n（めやす LV41）',
  'ノルデンの ひがしに にじの はしが かかった。\nやみの しろへ のりこもう。\n（めやす LV47）',
  'やみの しろの さいおうで\nノクスを たおし セレナを すくおう。\n（めやす LV50）',
  'にじの はしの てまえに じげんの うずが。\nつよさに じしんが あれば\nのぞいてみよう。（めやす LV80）',
  'すべての たたかいは おわった。\nせかいを のんびり たびしよう。',
];

const Story = {
  // ---------- どうぐ ----------
  stage() {
    const H = Game.H;
    for (let i = STAGES.length; i > 0; i--) {
      const s = STAGES[i - 1];
      if (s.flag ? H.flags[s.flag] : H.chests[s.chest]) return i;
    }
    return 0;
  },
  // who「…」 を ページごとに はなす。who が null なら ナレーション
  async say(who, ...pages) {
    for (const p of pages) await UI.say(who ? `${who}「${p}」` : p);
  },
  set(flag) { Game.H.flags[flag] = true; Game.buildNpcs(); },
  heal() { const H = Game.H, s = heroStats(H); H.hp = s.mhp; H.mp = s.mmp; },
  async quake() {
    for (let i = 0; i < 4; i++) { Sfx.play('hurt'); Game.fade = 0.7; await UI.wait(90); Game.fade = 0; await UI.wait(90); }
  },
  // 画面の まんなかに 文字を だし、ボタンを まつ
  async card(html) {
    UI.msgClose();
    await Game.fadeTo(1);
    const el = UI.box(30, 110, 420, null, 'ending');
    el.innerHTML = html;
    await UI.waitKey(el);
    el.remove();
    await Game.fadeTo(0);
  },
  async chapter(no, title) {
    Sfx.play('win');
    await this.card(`<p class="dim">${no}</p><div class="big chap">${title}</div>`);
  },
  async objective() { await UI.say(OBJECTIVES[this.stage()]); },
  // ボスせん。かったら true
  async boss(mon, intro, winMsg) {
    UI.msgClose();
    return (await Game.encounter([mon], { boss: true, intro, winMsg })) === 'win';
  },
  // まほうじん（マップの circles）が あらわれたことを つたえる
  async circle() {
    Sfx.play('spell');
    await this.say(null, 'ゆかに まほうじんが\nうかびあがった！\nのると ダンジョンの そとへ\nでられるようだ。');
  },
  async crystal() {
    await this.say(null, 'すいしょうが やさしく ひかっている。');
    this.heal(); Sfx.play('heal');
    await this.say(null, 'HPと MPが ぜんかいした！\nぼうけんの きろくを のこしますか？');
    if (await UI.yesno()) await UI.say(Save.store(Game.H) ? 'きろくを のこしました。' : 'きろくに しっぱいしました…');
  },

  // ================= だい1ぶ =================
  async prologue(name) {
    await this.say(null,
      '……300ねんまえ。\nひかりの ゆうしゃ アレクは\nふたりの なかまと ちからを あわせ\nおおいなる やみを ふうじた。',
      'だが いま、くろい きりが\nせかいを おおいはじめた。\nひとびとは まおう ザルバの\nしわざだと うわさした。',
      `ゆうしゃの ちを ひく わかもの\n${name}は あるあさ\nルミナの おしろに よばれた――`);
  },

  async king() {
    const H = Game.H, st = this.stage(), s = heroStats(H);
    if (!H.flags.king) {
      await this.say('おう', `おお、${H.name}よ！\nよくぞ きてくれた。`,
        'わが むすめ セレナが\nゆうべから もどらぬのじゃ。',
        'きたの とうに すむ まおう\nザルバが くろい きりを\nうみだしておる。',
        'とうへの みちを ひらくには\n「ひかりのかぎ」が いる。\nセレナは それを もとめて ひとり\nきたの どうくつへ むかった。',
        'そなたの おさななじみの\nへいし リオも あとを おった。\nだが かれも もどらぬ……',
        `${H.name}よ。\nどうか ふたりを たのむ！\nこれは たびの しきんじゃ。`);
      Sfx.play('chest');
      Game.addGold(60);
      await UI.say(`${H.name}は 60ゴールドを うけとった！`);
      await this.say('おう', 'つかれたら やどやで やすみ\nまよったら メニューの\n「もくてき」を みるのじゃ。');
      H.flags.king = true;
      await this.chapter('だい1しょう', 'きえた ひめ');
      return;
    }
    if (st === 8) return this.darkness();
    await this.say('おう', {
      1: 'セレナと リオは きたの\nどうくつに いるはずじゃ。\nどうか ぶじで いてくれ……',
      2: 'きょじんを たおしたか！\nかぎは おくの へやに\nあるはずじゃ。',
      3: 'それが ひかりのかぎか。\nだが かがやきが ないのう。\nひがしの ミナトのむらの\nちょうろうに きいてみよ。',
      4: 'さざなみの ほこらは\nミナトの にしの もりじゃ。\nきを つけて ゆくのじゃぞ。',
      5: 'かぎに ひかりが もどったか！\nミナトの きたの もんから\nとうへ わたれるぞ。',
      6: 'いよいよ とうじゃな。\nリオの すがたが みえぬ。\nむちゃを しておらねば よいが。',
      7: 'リオを すくってくれたか……\nのこるは ザルバ ただひとり！',
      9: 'セレナ……\nミナトの ふなのりなら\nほくほうの たいりくへ\nわたして くれるじゃろう。',
      10: 'ほくほうには 3つの しるしが\nあると きく。それを あつめれば\nやみの しろへの みちが\nひらけるそうじゃ。',
      11: 'こおりの まじょを すくったか。\nそなたの つるぎは\nひとを たすける つるぎじゃな。',
      12: 'ザルバは ゆうしゃの なかま\nだったのか……。わしらは\nなにも しらなんだ。',
      13: 'にじの はしが かかったか！\nむすめを……セレナを たのむ！',
      14: 'もう すこしじゃ。\nくにじゅうが そなたの\nぶじを いのっておる。',
      15: 'そなたは この くにの ほこりじゃ。\nところで ほくほうに きみょうな\nうずが でたと きいたぞ。',
      16: 'アレクも ザルバも\nやっと ねむれたのじゃな。\nありがとう、ゆうしゃよ。',
    }[st]);
    if (s.lv < MAX_LV) await this.say('おう', `つぎの レベルまで あと\n${expForLevel(s.lv + 1) - H.exp}ポイントの けいけんが\nひつようじゃ。`);
    await UI.say('おう「これまでの ぼうけんを\nきろくして おくか？」', { wait: false });
    if (await UI.yesno()) {
      const ok = Save.store(H);
      await UI.say(ok ? 'おう「しかと きろくしたぞ！」' : 'きろくに しっぱいしました…');
    }
    await this.say('おう', `では ゆけ、\n${H.name}よ！`);
  },

  // --- どうくつ ---
  async rioCave() {
    const H = Game.H;
    if (!H.flags.rio1) {
      await this.say('リオ', `よう、${H.name}……\nみっともない ところを\nみられちまったな。`,
        'セレナさまは このおくだ。\nだが いしの きょじんが\nみちを ふさいでる。\nおれじゃ はが たたなかった。',
        'おまえは いいよな。\nゆうしゃの ちを ひいてて。\n……いや、なんでもない。');
      if (Game.addItem('herb2', 2)) { Sfx.play('chest'); await UI.say('リオから じょうやくそうを 2つ\nもらった！'); }
      H.flags.rio1 = true;
      return;
    }
    await this.say('リオ', 'あしの けがが なおったら\nおれも すぐに おいかける。\nセレナさまを たのんだぞ。');
  },
  async golem() {
    await this.say(null, 'いしの きょじんが みちを\nふさいでいる！');
    await this.say(null, '「ゴゴゴ……\nわれは かぎの ばんにん。\nゆうしゃの ちからを\nしめしてみよ……！」');
    if (!await this.boss('golem', 'ストーンゴーレムが\nおそいかかってきた！', 'ストーンゴーレムを たおした！')) return;
    this.set('golem');
    await this.say(null, '「ゴゴ……みごと……\nかぎを……たくす……\nかなしき きしを……すくえ……」',
      'いしの きょじんは くずれおちた。\nおくへの みちが ひらけた！');
    await this.circle();
  },
  async serenaCave() {
    const H = Game.H;
    await this.say('セレナ', `${H.name}！\nたすけに きてくれたのね。`,
      'わたしは むきずよ。\nあの きょじんは わたしを\nまものから まもってくれて\nいたの。わるい こじゃ なかった。',
      '「かなしき きしを すくえ」……\nいったい だれの\nことなのかしら。');
    if (H.chests[3]) await this.say('セレナ', 'その かぎ……\nひかりが きえているわ。\nミナトのむらの ちょうろうなら\nなにか しっているはず。');
    else await this.say('セレナ', 'ひかりのかぎは その\nたからばこの なかよ。\nあなたが もっていって。');
    await this.say('セレナ', 'リオには わたしが かたを\nかすわ。おしろで あいましょう！');
    UI.msgClose();
    await Game.fadeTo(1); this.set('princess'); await Game.fadeTo(0);
  },

  // --- ルミナの まちの ふたり ---
  async serenaTown() {
    const st = this.stage();
    if (st >= 15) return this.say('セレナ', st >= 16 ? 'ゆめを みたの。ザルバさんと\nアレクさまと ルーナさまが\n3にんで わらっている ゆめ。' : 'また いっしょに たびを\nしましょう。こんどは\nわたしも つれていってね。');
    await this.say('セレナ', st <= 3 ? 'かぎの ひかりを とりもどすには\nミナトのむらの ちょうろうに\nきくのが いちばんよ。'
      : st === 4 ? 'さざなみの ほこらには\nむかし けんじゃさまが\nひかりを のこしたそうよ。'
      : 'ザルバの ことを しらべたの。\n300ねんまえの きろくに\n「きし ザルバ」という なが\nあったわ。……ぐうぜん かしら。');
  },
  async rioTown() {
    const st = this.stage();
    if (st >= 15) return this.say('リオ', st >= 16 ? 'おまえに かてるやつなんて\nもう どこにも いないな。\n……だから しゅぎょうだ！' : 'へいしちょうに なったぜ。\nいつか おまえと\nしょうぶ してみたいもんだ。');
    if (st >= 9) return this.say('リオ', st >= 13 ? 'にじの はしが かかった？\nよし、おれも すぐに いく！\nやみの しろで まってろ。' : 'おしろと まちは おれが まもる。\nこんどは まよわない。\nおまえは まえだけ みてろ！');
    if (st >= 7) return this.say('リオ', 'すまなかった……。\nザルバを たのむ。あいつの めは\nなぜか かなしそうだった。');
    await this.say('リオ', 'おれだって へいしだ。\nちからさえ あれば\nセレナさまを まもれるのに……');
  },

  // --- ミナト ---
  async elder() {
    const H = Game.H, st = this.stage();
    H.flags.elder = true;
    if (st < 3) return this.say('ちょうろう', 'きたの まおうの とうには\nいにしえの ひかりの ぶぐが\nねむっておるという。',
      'とうへの はしは もんで\nとざされておる。きたの\nどうくつの ひかりのかぎが\nなければ とおれぬのじゃ。');
    if (st === 3) {
      await this.say('ちょうろう', 'それは ひかりのかぎ！\n……じゃが ひかりが\nかれておるのう。',
        'この にしの もりの なかに\n「さざなみの ほこら」がある。\nけんじゃ ルーナさまの\nいずみが わいておる。',
        'だが ちかごろ うみの ぬしが\nすみついて だれも ちかよれん。',
        'ふういんを といておこう。\nいずみに かぎを ひたすのじゃ。');
      this.set('quest');
      return this.chapter('だい2しょう', 'さざなみの ほこら');
    }
    await this.say('ちょうろう', st === 4 ? 'ほこらは むらの にしの\nもりの なかじゃ。\nうみの ぬしに きを つけよ。'
      : st <= 7 ? 'かぎが かがやいておる！\nきたの もんを ひらき\nまおうの とうへ ゆくのじゃ。'
      : st <= 14 ? 'ザルバが たおれても\nやみは こくなるばかり……\nふなのりに たのみ\nほくほうへ わたるのじゃ。'
      : 'やみの けはいが きえた……。\nおぬしこそ まことの\nひかりの ゆうしゃじゃ。');
  },
  async sailor() {
    const st = this.stage();
    if (st < 9) return this.say('ふなのり', 'うみの むこうに みえる\nむらさきの しまが\nまおうの すみかさ。',
      'もっと きたには ゆきの\nたいりくが あるんだが\nいまは うみが あれてて\nふねが だせねえ。');
    await this.say('ふなのり', st === 9 ? 'ザルバが たおれて\nうみの あれが おさまった。\nひめさまの ためなら\nどこへでも いくぜ！' : 'よう、ゆうしゃの だんな！\nほくほうへ わたるかい？');
    if (!await UI.yesno()) return this.say('ふなのり', 'きが かわったら よんでくれ。');
    UI.msgClose();
    Sfx.play('stairs');
    await Game.gotoMap('norden', 15, 10, 'up');
    if (st === 9) {
      this.set('sailed');
      await this.say(null, 'いくつもの よるを こえ\nふねは ゆきの たいりくに\nたどりついた……');
      await this.chapter('だい4しょう', 'こおりの なみだ');
      await this.say('ふなのり', 'ここが ノルデンの まちだ。\nまずは ちょうちょうに\nはなしを きくと いい。');
    }
  },
  async sailBack() {
    await this.say('ふなのり', 'ミナトのむらへ もどるかい？');
    if (!await UI.yesno()) return;
    UI.msgClose();
    Sfx.play('stairs');
    await Game.gotoMap('minato', 9, 9, 'down');
  },

  // --- さざなみの ほこら ---
  async kraken() {
    await this.say(null, 'いずみの まえに きょだいな\nかげが うごめいている！');
    if (!await this.boss('kraken', 'うみの ぬし クラーゴが\nおそいかかってきた！', 'うみの ぬし クラーゴを\nたおした！')) return;
    const early = this.stage() < 5;
    this.set('drop');
    await this.say(null, 'うみの ぬしの からだから\nくろい かけらが こぼれおち\nきえていった……');
    if (!early) return this.circle();
    Sfx.play('spell');
    await this.say(null, 'かぎを いずみに ひたすと\nまばゆい ひかりが あふれた！\nひかりのかぎが かがやきを\nとりもどした！',
      'どこからか こえが きこえる……\n「わたしは ルーナ……\nどうか ザルバを……\nかれを ひとりに しないで……」');
    await this.circle();
  },

  // --- とう ---
  async gate() {
    const H = Game.H;
    if (H.flags.gate) return;
    await this.say(null, 'ふういんの もんが ゆくてを\nふさいでいる。');
    if (!Game.count('key')) return this.say(null, 'かぎが かかっていて\nびくとも しない。');
    if (!H.flags.drop) return this.say(null, 'ひかりのかぎを さしこんだ。\nしかし なにも おこらない。\nかぎが ひかりを うしなって\nいるからだろうか……');
    Sfx.play('spell');
    await this.say(null, `${H.name}は ひかりのかぎを\nかかげた！\nもんが しずかに\nひらいていく……`);
    H.flags.gate = true;
    Sfx.play('door');
    await this.chapter('だい3しょう', 'まおうの とう');
  },
  async rioDark() {
    const H = Game.H;
    await this.say(null, 'くろい よろいの きしが\nたちはだかった。\n……その かおは！');
    await this.say('リオ', `きたか、${H.name}。\nおれは ちからを もらった。\nこの くろい かけらから な！`,
      'いつも えらばれるのは おまえだ。\nけんも、しょうさんも、\nセレナさまの ほほえみも！',
      'きょう ここで\nおれが ゆうしゃに なる！');
    if (!await this.boss('drio', 'くろきし リオが\nきりかかってきた！', 'くろきし リオを うちやぶった！')) return;
    await this.say(null, 'リオの むねから くろい かけらが\nくだけちった。');
    await this.say('リオ', 'う……おれは なにを……\nすまない、おれは……\nおまえが うらやましかったんだ。',
      'きを つけろ。あの かけらは\nザルバの ものじゃない。\nもっと ふかい ところから\nきている……');
    await this.say(null, 'リオは よろめきながら\nとうを おりていった。');
    UI.msgClose();
    await Game.fadeTo(1); this.set('rio2'); await Game.fadeTo(0);
  },
  async zarba() {
    const H = Game.H;
    await this.say('ザルバ', `きたか、ゆうしゃの まつえい\n${H.name}よ。`,
      'かえれ。わしを たおせば\nおまえは かならず\nこうかいする。',
      '……ことばでは とまらぬか。\nアレクも そうであったな。\nならば ちからで しめすがよい！');
    if (!await this.boss('zarba', 'まおう ザルバが たちはだかった！', 'まおう ザルバを たおした！')) return;
    this.set('clear');
    await this.say('ザルバ', 'みごと……だ……\nおまえの つるぎ……\nアレクに よく にている……',
      'わしは……300ねん……\nこの とうで やみの もんを\nおさえて きた……',
      'こころを やみに くわれながら\nそれでも……ともとの\nやくそくを まもって……');
    await this.quake();
    await this.say('ザルバ', 'もう おさえる ものは いない……\nやつが……ノクスが くる……\nせかいを……たのむ……');
    await this.say(null, 'ザルバは ひかりの つぶになり\nきえていった……');
    UI.msgClose();
    await this.darkness();
  },

  // ================= おりかえし =================
  // ザルバを たおしたあと。まえの バージョンの クリアデータも おうさまに はなすと ここから
  async darkness() {
    const H = Game.H;
    if (H.flags.dark) return;
    await Game.fadeTo(1);
    Game.setMap('lumina'); H.x = 11; H.y = 4; H.dir = 'up';
    this.heal();
    await UI.wait(500);
    await Game.fadeTo(0);
    await this.say('おう', `おお、${H.name}よ！\nザルバを たおしたのだな！\nこれで せかいに ひかりが……`);
    await this.quake();
    await this.say(null, 'とつぜん そらが よるのように\nくらくなった！');
    await this.say('？？？', 'ククク……ながかった……\nいまいましい きしめ。300ねんも\nわれを とじこめおって。',
      'われは とこやみの ノクス。\nれいを いうぞ、ゆうしゃよ。\nおまえが もんを ひらいたのだ！');
    await this.say('セレナ', 'ちがうわ！\nこの ひとは みんなの ために\nたたかったのよ！');
    await this.say('ノクス', 'けんじゃ ルーナの ちを ひく\nむすめか。……ちょうどよい。\nおまえの ひかりを くらい\nせかいを とわの よるに かえよう。');
    await this.say('セレナ', `きゃあっ……！\n${H.name}、\nわたしは しんじてる……！`);
    UI.msgClose();
    await Game.fadeTo(1); Sfx.play('defeat'); this.set('dark'); await UI.wait(400); await Game.fadeTo(0);
    await this.say(null, 'セレナは やみに のまれ\nつれさられて しまった……');
    await this.say('リオ', 'くそっ……！\nおれは この まちを まもる。\nおまえは セレナさまを おえ！');
    await this.say('おう', 'ノクスの しろは ほくほうの\nたいりくの はてに あるという。\nミナトの ふなのりを\nたずねるのじゃ！');
    await this.chapter('だい2ぶ', 'とこやみの ノクス');
    Save.store(H);
    await this.say(null, '（ぼうけんの きろくを\nのこしました）');
  },

  // ================= だい2ぶ =================
  // --- ノルデン ---
  async bruno() {
    const st = this.stage();
    if (st < 11) return this.say('ちょうちょう', 'ようこそ ノルデンへ。\nこの まちは はるが こない。\nこおりの まじょ イゼルが\nふぶきを よんでいるのじゃ。',
      'イゼルは もとは まちの\nこころやさしい くすしじゃった。\nそれが くろい かけらを\nひろってから……',
      'まじょは こおりの しるしを\nもっている。3つの しるしが\nそろえば やみの しろへ\nにじの はしが かかるという。',
      'まじょは にしの\nこおりの どうくつに おる。\nどうか あのこを\nとめてやって くれぬか。');
    await this.say('ちょうちょう', st === 11 ? 'まちに はるが もどった！\nつぎは みなみの さばくの\nサンドラの まちじゃ。\nすなの しるしが あるという。'
      : st === 12 ? 'さいごは ほのおの しるし！\nなんせいの かざんに\nりゅうが すんでおる。'
      : st < 15 ? 'ひがしに にじの はしが！\nあの さきが やみの しろじゃ。'
      : 'やみは さった。この まちの\nはなを みていって くだされ。');
  },
  async nico() {
    if (this.stage() < 11) return this.say('ニコ', 'イゼルおねえちゃんは まじょ\nなんかじゃ ない！\nぼくの びょうきを なおそうと\nむりを したんだ……');
    await this.say('ニコ', 'おねえちゃんが かえってきた！\nありがとう、ゆうしゃさま！');
  },
  async nordenGuard() {
    await this.say('へいし', this.stage() < 13 ? 'ひがしの うみの むこうに\nくろい しろが みえるだろう。\nはしも ふねも とどかないんだ。' : 'なんて きれいな にじだ……\nこの うえを あるけるなんて！');
  },
  async nordenWoman() {
    await this.say('おんな', this.stage() < 11 ? 'まじょの ふぶきは\nまもりを かためて いても\nからだに こたえるわよ。' : 'ゆきが とけて ひさしぶりに\nせんたくものを ほせるわ。');
  },
  async izel() {
    await this.say('イゼル', 'こないで……！\nわたしは みんなを\nこおらせて しまう……',
      'この かけらが ささやくの。\nこおらせれば だれも\nびょうきに ならないって……\nだれも しなないって……！');
    if (!await this.boss('izel', 'こおりの まじょ イゼルの\nこころが ぼうそうした！', 'イゼルの やみを うちはらった！')) return;
    this.set('izel');
    await this.say(null, 'くろい かけらが くだけ\nイゼルの めに ひかりが もどった。');
    await this.say('イゼル', 'わたし……ニコを たすけたくて\nでも まちがって いたのね。\nとめてくれて ありがとう。',
      'これを もっていって。\nあなたの たびを\nこおりが まもるように。');
    Sfx.play('chest');
    await this.say(null, 'こおりの しるしを\nてにいれた！\nさばくの すなあらしを\nしずめる ちからを かんじる。');
    await this.circle();
    await this.chapter('だい5しょう', 'すなに ねむる しんじつ');
  },
  async izelTown() {
    await this.say('イゼル', 'おかえりなさい。\nきずを みせて。\n……はい、もう だいじょうぶ。');
    this.heal(); Sfx.play('heal');
    await this.say(null, 'HPと MPが ぜんかいした！');
  },

  // --- サンドラ ---
  async karna() {
    const st = this.stage();
    if (st < 11) return this.say('カルナ', 'わたしは おさの カルナ。\nいせきへ いきたい？\nいまは すなあらしで むりだ。',
      'こおりの しるしが あれば\nあらしを しずめられる。\nきたの ノルデンを たずねよ。');
    if (st === 11) return this.say('カルナ', 'こおりの しるし……！\nならば いせきへ はいれよう。',
      'いせきには いにしえの おう\nセトが ねむる。ちかごろ\nよなよな うめきごえが\nきこえるのだ。',
      'いりぐちの せきぞうは\nなぞを かけてくる。むかしの\nことを しっていれば\nこたえられるはずだ。');
    await this.say('カルナ', st === 12 ? 'いしぶみを よんだか。\nザルバは うらぎりものでは\nなかったのだな……。\nせいの かざんへ いそげ。'
      : st < 15 ? 'さばくの たみも\nおまえの かちを しんじている。' : 'ザルバの いしぶみを たてた。\nもう だれも かれを\nまおうとは よばぬ。');
  },
  async sandraMan() {
    await this.say('おとこ', this.stage() < 12 ? 'いずみの みずが へってきた。\nいせきの おうの のろい\nかもしれねえ……' : 'いずみの みずが もどった！\nこれで らくだも おおよろこびだ。');
  },
  async sandraChild() {
    await this.say('こども', 'せきぞうの なぞなぞ しってる？\nあさは 4ほんあし、\nひるは 2ほんあし、\nよるは 3ぼんあし、なーんだ！');
  },
  async sandraOld() {
    await this.say('おじいさん', 'むかし せかいを すくったのは\nゆうしゃ アレク、けんじゃ ルーナ、\nそして もうひとり……\nはて、だれじゃったか。');
  },
  async quiz() {
    await this.say('せきぞう', 'われは いせきの ばんにん。\n3つの といに こたえよ。');
    const Q = [
      ['300ねんまえ やみを ふうじた\nゆうしゃの なは？', ['ザルバ', 'アレク', 'リオ'], 1],
      ['あさは 4ほん ひるは 2ほん\nよるは 3ぼん。\nこの いきものは なんぞ？', ['にんげん', 'らくだ', 'スライム'], 0],
      ['まことの ゆうしゃに\nひつような ものは？', ['つよい けん', 'おうごん', 'ひとを おもう こころ'], 2],
    ];
    for (const [q, items, a] of Q) {
      await UI.say(`せきぞう「${q}」`, { wait: false });
      const i = await UI.pick({ x: 170, y: 130, w: 298, items });
      if (i !== a) {
        await this.say('せきぞう', 'おろかものめ！\nでなおして まいれ！');
        UI.msgClose();
        await Game.encounter(['sentinel']);
        return;
      }
      Sfx.play('ok');
    }
    await this.say('せきぞう', 'みごと。とおるが よい。\nそして しんじつを みよ。');
    UI.msgClose();
    Sfx.play('door');
    await Game.fadeTo(1); this.set('quiz'); await Game.fadeTo(0);
  },
  async pharaoh() {
    await this.say('セト', 'わが ねむりを さますのは\nだれだ……。むねの かけらが\nうずく……やみが よんでいる……');
    if (!await this.boss('pharaoh', 'いにしえの おう セトが\nめを さました！', 'いにしえの おう セトを\nしずめた！')) return;
    this.set('pharaoh');
    await this.say('セト', 'れいを いうぞ、ゆうしゃよ。\nこれで しずかに ねむれる。\nしるしを もってゆけ。');
    Sfx.play('chest');
    await this.say(null, 'すなの しるしを てにいれた！\nかざんの ねっきから\nみを まもる ちからを かんじる。');
    await this.say('セト', 'おくの いしぶみを よむがよい。\nわすれられた きしの\nものがたりを……');
    await this.circle();
    await this.chapter('だい6しょう', 'なげきの りゅう');
  },
  async mural() {
    await this.say(null, 'ふるい いしぶみが ある。',
      '「ゆうしゃ アレク\n　けんじゃ ルーナ\n　きし ザルバ\n　3にんは ノクスを ふうじた」',
      '「だが もんを とじつづけるには\n　だれかが のこらねばならぬ。\n　きしは わらって いった。\n　『おれが のころう』と」',
      '「アレクは ちかった。\n　『かならず むかえに いく』と。\n　その やくそくは\n　ついに はたされなかった」');
    if (this.stage() < 15) await this.say(null, 'ザルバは まおうでは なく\nせかいを まもりつづけた\nひとりの きしだったのだ……');
  },

  // --- かざん ---
  async dragon() {
    await this.say(null, 'もえさかる りゅうが\nくるしそうに もがいている！');
    await this.say('イグニス', 'グオオ……ちかよるな……\nわが こを うばわれた いかりが\nやみに かわって とまらぬ……！\nわれを……とめてくれ！');
    if (!await this.boss('dragon', 'ほのおの りゅう イグニスが\nほえた！', 'イグニスの いかりを しずめた！')) return;
    await this.say('イグニス', 'ああ……こころが はれていく。\nちいさき ゆうしゃよ\nよくぞ とめてくれた。',
      'ひかりの しるしを さずけよう。\nわれら 3つの こころが\nおまえの みちを ひらく！');
    Sfx.play('chest');
    await this.say(null, 'ほのおの しるしを てにいれた！');
    await this.quake();
    await this.say(null, '3つの しるしが かがやき\nそらへ まいあがった！\nきたの うみに にじの はしが\nかかっていく……');
    this.set('dragon');
    await this.circle();
    await this.chapter('だい7しょう', 'やみの しろ');
  },

  // --- やみの しろ ---
  async rioCastle() {
    const H = Game.H;
    if (!H.flags.rioGift) {
      await this.say('リオ', `まってたぜ、${H.name}！\nおうさまから これを\nあずかってきた。`);
      if (!Game.addItem('herosword')) return this.say('リオ', 'おっと、もちものが いっぱいだな。\nなにか へらしてから\nまた きてくれ。');
      H.flags.rioGift = true;
      Sfx.play('chest');
      await this.say(null, 'ゆうしゃのつるぎを てにいれた！');
      await this.say('リオ', 'アレクが つかった けんだ。\nむかしの おれなら\nうらやんだだろうな。\nでも いまは ほこらしいよ。',
        'うしろは おれに まかせろ。\nセレナさまを たのむ！\n……なかなおり、だからな。');
      return;
    }
    await this.say('リオ', 'まものは おれが くいとめる！\nすこし やすんでいけ。');
    this.heal(); Sfx.play('heal');
    await this.say(null, 'HPと MPが ぜんかいした！');
  },
  async shadow() {
    const H = Game.H;
    await this.say(null, `${H.name}と おなじ すがたの\nかげが たっている……`);
    await this.say('かげ', 'おれは おまえだ。\nザルバを ころし せかいに\nやみを まねいた おまえだ。',
      'ほんとうは こわいんだろう？\nにげたいんだろう？\nおれと いっしょに ねむろう……');
    if (!await this.boss('shadow', 'かげの ゆうしゃが\nけんを ぬいた！', 'かげの ゆうしゃに うちかった！')) return;
    await this.say('かげ', '……それでも すすむのか。\nなら おれも つれていけ。\nこわさを しっている ものが\nいちばん つよいんだ。');
    this.set('shadow');
    await this.say(null, `かげは ${H.name}の\nなかへ きえていった。`);
    await this.circle();
  },
  async serenaCaught() {
    await this.say(null, 'セレナは やみの くさりに\nとらわれている！');
    await this.say('セレナ', 'きを つけて……！\nノクスは ひとの かなしみから\nうまれた やみよ……');
  },
  async nox() {
    const H = Game.H;
    await this.say('ノクス', 'よくぞ きた、ちいさき ひかりよ。\nわれは とこやみの ノクス。',
      'ねたみ、かなしみ、いかり……\nひとの こころが ある かぎり\nわれは なんどでも よみがえる。',
      'さあ、えいえんの よるに\nだかれて ねむるが よい！');
    if (!await this.boss('nox', 'とこやみの ノクスが\nおそいかかってきた！', 'ノクスの からだが くずれていく！')) return;
    await this.quake();
    await this.say('ノクス', 'おのれ……！\nならば この せかいの やみを\nすべて くらって くれるわ！');
    await this.say(null, `ノクスの やみが ふくれあがり\n${H.name}は ひざを ついた……`,
      'そのとき――');
    await this.say('セレナ', `まけないで、${H.name}！\nみんな あなたと いっしょよ！`);
    await this.say('イゼル', 'あなたが くれた はるを\nこんどは わたしたちが まもる！');
    await this.say('イグニス', 'われらの ほのおを うけとれ！');
    await this.say('リオ', 'たてよ、しんゆう！');
    await this.say('？？？', 'ゆうしゃよ……\nわしは もう ひとりでは ない。\nこの けん、おまえに あずけよう。');
    await this.say(null, 'それは きし ザルバの\nこえだった！');
    this.heal(); Sfx.play('lvup');
    await this.say(null, `みんなの ひかりが あつまり\n${H.name}の HPと MPが\nぜんかいした！`);
    if (!await this.boss('nox2', 'しんの すがたの ノクスが\nせかいを おおいつくす！', 'とこやみの ノクスを\nうちやぶった！')) return;
    await this.say('ノクス', 'バカな……この われが……\nひとの……こころに……',
      'わすれるな……ひとが かなしむ\nかぎり……われは また……');
    await this.say('セレナ', 'ええ。でも そのたびに\nわたしたちは てを とりあうわ。\nだから もう おやすみなさい。');
    await this.say(null, 'ノクスは やさしい ひかりに\nつつまれ きえていった……');
    this.set('final');
    await this.ending();
  },

  playTime() {
    const t = Math.floor(Game.H.time);
    return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
  },
  async ending() {
    const H = Game.H;
    UI.msgClose();
    await Game.fadeTo(1);
    Game.setMap('lumina'); H.x = 11; H.y = 4; H.dir = 'up';
    this.heal();
    await UI.wait(800);
    await Game.fadeTo(0);
    await this.say('おう', `セレナ！ ${H.name}！\nよくぞ……よくぞ ぶじで\nかえってきた！`);
    await this.say('セレナ', 'ただいま、おとうさま。\nそらを みて。よるが\nあけていくわ。');
    await this.say('リオ', 'おかえり、ゆうしゃどの！\n……なんてな。\nはらが へったろ、めしに しよう！');
    await this.say('おう', 'きし ザルバの なを\nおうこくの えいゆうとして\nのちの よまで かたりつごう。');
    const pages = [
      'ノルデンには はるが おとずれ<br>イゼルと ニコの やくそうえんに<br>はなが さきみだれた。',
      'サンドラの いずみは みちあふれ<br>りゅうの すには あたらしい<br>たまごが ひとつ うまれた。',
      'リオは へいしちょうとなり<br>セレナは けんじゃ ルーナの<br>こころざしを ついだ。',
      `そして ${esc(H.name)}は――<br>きょうも だれかの ために<br>みちを あるいている。`,
    ];
    for (const p of pages) await this.card(`<p>${p}</p>`);
    await this.card(`<div class="big">～ おわり ～</div>
      <p>レベル ${heroStats(H).lv}　プレイじかん ${this.playTime()}</p>
      <p class="dim">あそんでくれて ありがとう！</p>`);
    await UI.say('（クリアデータを きろくしますか？）', { wait: false });
    if (await UI.yesno()) { Save.store(H); await UI.say('きろくしました。'); }
    await this.say(null, 'ほくほうの たいりくの\nにじの はしの てまえに\nじげんの うずが あらわれた……');
  },

  // --- クリアご: じげんの はざま ---
  async alec() {
    const H = Game.H;
    await this.say(null, 'ひかりの つるぎを もつ\nおとこの おもかげが\nたたずんでいる。');
    await this.say('アレク', 'おれは アレク。300ねんまえ\nゆうしゃと よばれた おとこだ。',
      'ともを むかえに いくと ちかい\nはたせぬまま としおいた。\nその くいが おれを ここに\nしばりつけている。',
      'たのむ。おまえの ちからで\nこの みれんを たちきってくれ。\n……てかげんは できんぞ！');
    if (!await this.boss('alec', 'はじまりの ゆうしゃ アレクが\nけんを かまえた！', 'はじまりの ゆうしゃ アレクに\nうちかった！')) return;
    this.set('star');
    await this.say('アレク', 'つよいな……おれよりも ずっと。\nああ、ひかりが みえる。\nだれかが たっている……');
    await this.say('ザルバ', 'おそいぞ、アレク。\n300ねんも またせおって。');
    await this.say('アレク', '……すまない、ザルバ。\nむかえに きたよ。');
    await this.say('ルーナ', 'ふふ。ふたりとも\nあいかわらずね。\nさあ、かえりましょう。');
    await this.say(null, '3つの ひかりは よりそいながら\nそらの たかみへ のぼっていった……');
    await this.card(`<div class="big">～ しんの おわり ～</div>
      <p>${esc(H.name)}は<br>すべての ゆうしゃを こえた。</p>
      <p>レベル ${heroStats(H).lv}　プレイじかん ${this.playTime()}</p>`);
    await this.circle();
  },
};
