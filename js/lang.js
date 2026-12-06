'use strict';
// =====================================================================
//  翻訳の定義（日本語 / English）
//   ・キー「接頭語＋3桁の番号」：C 共通 / G ガレージ / B 戦闘 / R レポート。
//     番号は接頭語ごとに順に振り、使わなくなった番号は欠番にする（使い回さない）
//   ・キー「名前空間.id.項目」：パーツやエネミーなど data.js のデータ（id はデータの id）
//   ・呼び出し：T('B015' /* ボス出現：{name} */, { name: e.def.name })
//     コメントは ja の写し（tools/check-lang.js が確かめる。--fix で書き直す）
//   ・{name} の所に値が入る。英語の単数・複数などは en に関数を書ける（値を受け取り文字列を返す）
//   ・HTML は data-i18n="G001"（中身）/ data-i18n-title="G011"（title 属性）。
//     index.html の中身は ja の写し（同じく tools/check-lang.js が確かめる）
// =====================================================================

const TEXT = {

  // ---------------------------------------------------------------- C：タイトル・共通（画面をまたいで使う文）
  C001: { ja: '荒 野 機 兵 戦 記', en: 'WASTELAND MECH CHRONICLES' },
  C002: {
    ja: `<p class="log">― 恒星間探査局　記録 第0号 ―</p>
<p>人類は航路の果てで<br>ひとつの惑星を見つけた。</p>
<p>赤錆色の大地。乾いた風。<br>大気の組成は、地球とほぼ同じ。</p>
<p>――あまりにも、似すぎていた。</p>
<p>先遣調査隊 十二名、降下。<br>七日目の交信を最後に、記録は途絶えている。</p>
<p>回収された音声には<br>砂の下から響く、規則正しい音と<br>隊員の最後の言葉だけが残されていた。</p>
<p class="warn">『……地面が、息をしている』</p>
<p>以来、この星への有人降下は禁じられた。</p>
<p>探索は、遠隔の機兵に委ねられる。<br>恐れを知らず、命令だけに従う鋼の体。<br>その頭脳に刻まれるのは<br>あなたが組んだ回路だけだ。</p>
<p>任務は、未知の惑星の探索。<br>荒野を進み、地の底を暴き<br>この星が隠しているものを持ち帰ること。</p>
<p>鉱石は、そこかしこに眠っている。<br>まるで<span class="warn">――誰かが撒いた餌のように。</span></p>
<p>なお、先遣隊の最後の座標からは<br>今も、救難信号が届き続けている。</p>
<p class="warn glitch">送信者は、確認されていない。</p>
<p class="log">― 降下準備、完了 ―</p>`,
    en: `<p class="log">― Interstellar Survey Bureau — Record No. 0 ―</p>
<p>At the far end of the star lanes,<br>humanity found a single planet.</p>
<p>Rust-red earth. Dry wind.<br>An atmosphere almost identical to Earth's.</p>
<p>——It was far too similar.</p>
<p>An advance survey team of twelve made the descent.<br>The record ends with their transmission on the seventh day.</p>
<p>The recovered audio held only<br>a steady, rhythmic sound from beneath the sand<br>and the team's last words.</p>
<p class="warn">"...The ground is breathing."</p>
<p>Since then, crewed descents to this world have been forbidden.</p>
<p>Exploration is left to remote mechs.<br>Bodies of steel that know no fear and obey only orders.<br>Etched into their minds<br>is nothing but the circuit you build.</p>
<p>Your mission: explore the unknown planet.<br>Cross the wasteland, lay bare the depths,<br>and bring back whatever this world is hiding.</p>
<p>Ore lies dormant everywhere.<br>Almost<span class="warn">——like bait someone scattered.</span></p>
<p>And from the advance team's last coordinates,<br>a distress signal is still coming in.</p>
<p class="warn glitch">The sender has not been identified.</p>
<p class="log">― Descent preparations complete ―</p>`,
  },
  C003: { ja: 'クリック または キーを押してスタート', en: 'CLICK OR PRESS ANY KEY TO START' },
  C004: { ja: '荒野機兵戦記', en: 'Wasteland Mech Chronicles' },
  C005: { ja: '{name}用ブースター +{bonus}', en: '{name} Booster +{bonus}' },
  C006: { ja: '用', en: ' ' },
  C007: { ja: 'ブースター', en: 'Booster' },
  C008: { ja: 'BGMのオン／オフ', en: 'BGM on/off' },
  C009: { ja: '効果音のオン／オフ', en: 'Sound effects on/off' },
  C010: { ja: 'BGMの音量', en: 'BGM volume' },
  C011: { ja: '効果音の音量', en: 'Sound effects volume' },
  C012: { ja: '<span class="ore none">なし</span>', en: '<span class="ore none">None</span>' },
  C013: { ja: '第{f}層', en: 'Floor {f}' },
  C014: { ja: '{name}「{sub}」', en: '{name} "{sub}"' },
  C015: { ja: 'はい', en: 'Yes' },
  C016: { ja: 'キャンセル', en: 'Cancel' },
  C017: { ja: 'OK', en: 'OK' },
  C018: { ja: 'セーブを書き出す', en: 'Export Save' },
  C019: { ja: 'セーブを読み込む', en: 'Import Save' },
  C020: {
    ja: '進み具合（パーツ・回路・鉱石・強化・対戦相手など）をファイルに保存します。音量・言語・表示の設定は含みません',
    en: 'Saves your progress (parts, circuits, ores, upgrades, rivals, etc.) to a file. Volume, language and display settings are not included',
  },
  C021: { ja: 'ファイルに保存した進み具合を読み込みます。今の進み具合は置き換わります', en: 'Loads progress from a save file. Your current progress will be replaced' },
  C022: {
    ja: 'この環境ではセーブファイルを使えません。\nhttps で開いたページか、新しいブラウザでお試しください。',
    en: 'Save files are not available in this environment.\nPlease try a page opened over https, or a newer browser.',
  },
  C023: { ja: 'セーブファイルを書き出せませんでした。', en: 'Could not export the save file.' },
  C024: {
    ja: '「{name}」はセーブファイルとして読み込めませんでした。\nファイルが壊れているか、書き換えられています。',
    en: '"{name}" could not be loaded as a save file.\nThe file is damaged or has been modified.',
  },
  C025: {
    ja: '「{name}」は新しい版のゲームで書き出されたセーブファイルです。\nページを読み込み直してから、もう一度お試しください。',
    en: '"{name}" was exported from a newer version of the game.\nPlease reload the page and try again.',
  },
  C026: {
    ja: '{date} に書き出したセーブを読み込みます。\n今の進み具合はすべて置き換わります。よろしいですか？',
    en: 'Load the save exported on {date}?\nAll of your current progress will be replaced.',
  },
  C027: { ja: 'セーブを読み込みました。', en: 'Save loaded.' },
  C028: { ja: 'セーブを保存できませんでした。（ブラウザの保存領域が使えません）', en: 'Could not store the save. (Browser storage is unavailable.)' },
  C029: { ja: 'レベル{n}', en: 'Level {n}' },
  // エンディング（ending.js）：エピローグ（段落 <p> を1つずつ出す）とスタッフロール
  C030: {
    ja: `<p class="log">― 恒星間探査局　記録 第1号 ―</p>
<p>守門機アルケス。祭祀機ヴェスペリア。<br>そして、王機ゼノ＝オルディア。</p>
<p>聖域を守る三機の地底のマシンが<br>すべて、機能を停止した。</p>
<p>最後の一機が倒れた瞬間<br>地表の全観測点で、大地の脈動が止まった。</p>
<p class="warn">――星が、息をやめた。</p>
<p>三機の中枢には、同じ紋様が刻まれていた。<br>門を守り、祈りを捧げ、王として束ねる――<br>三機は、ひとつの鼓動を分け合う<br>ひとつの機構だったのだ。</p>
<p>王の心臓と呼ばれた最奥の広間で<br>機兵はひとつの通信装置を回収した。</p>
<p>救難信号の発信源は、そこだった。</p>
<p>装置には、先遣調査隊 十二名の声と<br>見知らぬ言葉で語る<br>数えきれない声が記録されていた。</p>
<p>解析の結果、その言葉は<br>人類の古い言語と、同じ根を持っていた。</p>
<p>地底文明――<br>それは遠い昔にこの星へ渡り<br>大地の鼓動に呑まれた<br>もうひとつの人類だったのかもしれない。</p>
<p>三機は、侵入者を拒んでいたのではない。<br>鼓動に縛られたまま<br>ずっと、助けを呼び続けていたのだ。</p>
<p>鉱石は、餌ではなかった。<br><span class="warn">――ここまで辿り着く者への、道しるべだった。</span></p>
<p>救難信号は、途絶えた。</p>
<p>探査局は、有人降下の再開を検討している。</p>
<p>ただ、最後に回収した記録の末尾には<br>誰のものでもない音が、ひとつだけ残されていた。</p>
<p class="warn"><span class="glitch">規則正しい、小さな鼓動が。</span></p>
<p class="log">― 記録 終了 ―</p>`,
    en: `<p class="log">― Interstellar Survey Bureau — Record No. 1 ―</p>
<p>Gatekeeper Arkes. Ritualist Vesperia.<br>And Sovereign Xeno-Ordia.</p>
<p>All three subterranean machines guarding the sanctum<br>have ceased to function.</p>
<p>The moment the last of them fell,<br>every surface station saw the pulse of the earth come to a stop.</p>
<p class="warn">——The planet had stopped breathing.</p>
<p>The same crest was etched into the core of all three.<br>One guarded the gate, one offered prayers, one ruled as king——<br>they were a single mechanism<br>sharing a single heartbeat.</p>
<p>In the innermost hall, known as the Heart of the King,<br>the mech recovered a single communication device.</p>
<p>It was the source of the distress signal.</p>
<p>On it were the voices of the twelve-member advance team,<br>and countless other voices<br>speaking an unknown tongue.</p>
<p>Analysis showed that the tongue<br>shared its roots with an ancient human language.</p>
<p>The subterranean civilization——<br>perhaps it was another humanity<br>that crossed to this world long ago<br>and was swallowed by the pulse of the earth.</p>
<p>The three had not been turning intruders away.<br>Bound by the pulse,<br>they had been calling for help all along.</p>
<p>The ore was never bait.<br><span class="warn">——It was a trail, left for whoever made it this far.</span></p>
<p>The distress signal has fallen silent.</p>
<p>The Bureau is now considering a return to crewed descents.</p>
<p>But at the very end of the last recovered record,<br>a single sound remained, belonging to no one.</p>
<p class="warn"><span class="glitch">A small, steady heartbeat.</span></p>
<p class="log">― End of record ―</p>`,
  },
  C031: { ja: 'スキップ ▶▶', en: 'Skip ▶▶' },
  C032: { ja: 'クリック または キーを押して続ける', en: 'CLICK OR PRESS ANY KEY TO CONTINUE' },
  C033: { ja: '押し続けると早送り', en: 'Hold to fast-forward' },
  C034: { ja: 'あなたの機兵', en: 'Your Mech' },
  C035: { ja: '地上の生体', en: 'Surface Lifeforms' },
  C036: { ja: '地底のマシン', en: 'Subterranean Machines' },
  C037: { ja: 'スタッフ', en: 'Staff' },
  C038: { ja: 'ゲームデザイン', en: 'Game Design' },
  C039: { ja: 'プログラム', en: 'Programming' },
  C040: { ja: 'グラフィック', en: 'Graphics' },
  C041: { ja: 'サウンド', en: 'Sound' },
  C042: { ja: '開発協力', en: 'Development Assistance' },
  C043: { ja: '使用ライブラリ', en: 'Library' },
  C044: { ja: 'スペシャルサンクス', en: 'Special Thanks' },
  C045: { ja: 'この星に降り立った<br>すべての機兵と、そのパイロット', en: 'Every mech that set foot on this world,<br>and every pilot behind it' },
  C046: { ja: 'そして――回路を組んだ、あなたへ。', en: 'And to you——who built the circuit.' },
  C047: { ja: '― 探査任務、完了 ―', en: '― Survey mission complete ―' },
  // タイトル画面のゲーム紹介ページ（lp/）へのリンク
  C048: { ja: 'ゲーム紹介ページ', en: 'About this game' },

  // ---------------------------------------------------------------- G：ガレージ
  G001: { ja: '① 組立', en: '① Assembly' },
  G002: { ja: '② ブースター', en: '② Boosters' },
  G003: { ja: '③ 強化', en: '③ Upgrade' },
  G004: { ja: '④ 回路プログラム', en: '④ Circuit' },
  G005: { ja: '⑤ 出力配分', en: '⑤ Output' },
  G006: { ja: '⑥ 出撃', en: '⑥ Sortie' },
  G007: { ja: '新しいバージョンがあります', en: 'A new version is available' },
  G008: { ja: '再読み込み', en: 'Reload' },
  G009: { ja: 'スケルトンジョイント <small>背面図・スロットをクリック</small>', en: 'Skeleton Joints <small>Rear view · click a slot</small>' },
  G010: { ja: '骨格（スケルトンジョイント）を透過表示', en: 'See-through skeleton (joints)' },
  G011: { ja: '直前の編集を取り消す（Ctrl+Z）', en: 'Undo the last edit (Ctrl+Z)' },
  G012: { ja: 'STARTからつながっていないタイルをすべて消去', en: 'Delete every tile not connected to START' },
  G013: { ja: '初期プログラムに戻す', en: 'Reset to default program' },
  G014: { ja: '全消去', en: 'Clear all' },
  G015: { ja: '頭部B：出力レギュレーター', en: 'Head B: Output Regulator' },
  G016: { ja: '腕（攻撃）', en: 'Arms (Attack)' },
  G017: { ja: '脚（機動）', en: 'Legs (Mobility)' },
  G018: {
    ja: `<p>胴体のジェネレーター出力を、腕と脚に配分します。腕に回すほど威力・連射・装填が向上し、脚に回すほど速度・旋回が向上します。（括弧内は 50% 配分との差）</p>
<p>戦闘中も <kbd>Q</kbd> / <kbd>E</kbd> キー、または回路の「⚡出力」タイルで配分を切り替えられます。</p>`,
    en: `<p>Splits the torso generator's output between arms and legs. More to the arms raises damage, fire rate and reload speed; more to the legs raises speed and turning. (Values in parentheses are the difference from a 50% split.)</p>
<p>In battle you can also switch the split with the <kbd>Q</kbd> / <kbd>E</kbd> keys, or with the "⚡Output" circuit tile.</p>`,
  },
  G019: { ja: '1地区あたりのエネミー数', en: 'Enemies per district' },
  G020: { ja: '出 撃', en: 'SORTIE' },
  G021: {
    ja: `<h4>戦闘中の操作</h4>
<p>ロボットは<b>回路プログラム</b>に従って自律戦闘します。<kbd>Space</kbd> 一時停止（表示の切り替えもここで） / <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> 速度 ×1・×2・×4 / <kbd>Q</kbd><kbd>E</kbd> 出力配分 / ホイール ズーム / <kbd>BackSpace</kbd> 撤退</p>
<p><kbd>M</kbd> で回路を切り替え（回路1→2→3→1）：ガレージで組んだ回路1〜3を戦闘中に入れ替えられます。回路ごとに続きから動きます（対戦では切り替えられません）</p>`,
    en: `<h4>Battle Controls</h4>
<p>The robot fights on its own, following its <b>circuit program</b>. <kbd>Space</kbd> pause (view settings here too) / <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> speed ×1·×2·×4 / <kbd>Q</kbd><kbd>E</kbd> output split / Wheel zoom / <kbd>Backspace</kbd> retreat</p>
<p><kbd>M</kbd> switches circuits (1→2→3→1): swap between the circuits 1–3 you built in the garage mid-battle. Each circuit resumes where it left off (not available in versus matches)</p>`,
  },
  G022: { ja: '未接続のタイルがあります', en: 'There are unconnected tiles' },
  G023: { ja: '回路に戻る（N）', en: 'Back to circuit (N)' },
  G024: { ja: '残して移動', en: 'Keep and leave' },
  G025: { ja: '消去して移動', en: 'Delete and leave' },
  G026: { ja: '回路盤', en: 'Board' },
  G027: { ja: '処理', en: 'Clock' },
  G028: { ja: 'センサー', en: 'Sensor' },
  G029: { ja: '耐久', en: 'HP' },
  G030: { ja: '重量', en: 'Weight' },
  G031: { ja: '配分範囲', en: 'Split range' },
  G032: { ja: '腕{min}〜{max}%', en: 'Arms {min}–{max}%' },
  G033: { ja: '出力効率', en: 'Efficiency' },
  G034: { ja: '防御', en: 'Defense' },
  G035: { ja: '出力', en: 'Output' },
  G036: { ja: '威力', en: 'Damage' },
  G037: { ja: ' ×{shots}発', en: ' ×{shots} shots' },
  G038: { ja: '振り', en: 'Swings' },
  G039: { ja: '連射', en: 'Rate' },
  G040: { ja: '射程', en: 'Range' },
  G041: { ja: '弾数', en: 'Mag' },
  G042: { ja: '装填', en: 'Reload' },
  G043: { ja: '爆風', en: 'Blast' },
  G044: { ja: '速度', en: 'Speed' },
  G045: { ja: '旋回', en: 'Turn' },
  G046: { ja: '横移動', en: 'Strafe' },
  G047: { ja: '積載', en: 'Load' },
  G048: { ja: '防御+', en: 'Defense+' },
  G049: { ja: 'ジャンプ', en: 'Jump' },
  G050: { ja: '{dist}m / 待ち{cd}s', en: '{dist}m / cd {cd}s' },
  G051: { ja: '回路を初期プログラムに戻しますか？（元に戻す で取り消せます）', en: 'Reset the circuit to the default program? (You can revert with Undo.)' },
  G052: { ja: '回路をすべて消去しますか？（STARTは残ります。元に戻す で取り消せます）', en: 'Clear the whole circuit? (START stays. You can revert with Undo.)' },
  G053: { ja: '{label}（{sub}）のパーツ', en: '{label} ({sub}) parts' },
  G054: { ja: 'クリックで外す', en: 'Click to remove' },
  G055: { ja: 'クリックで差し込む', en: 'Click to insert' },
  G056: { ja: '差し込み中', en: 'Inserted' },
  G057: { ja: '{label}に差し込み中', en: 'In {label}' },
  G058: { ja: '強化', en: 'Upg.' },
  G059: { ja: '装着中', en: 'Equipped' },
  G060: { ja: 'ブースター', en: 'Boosters' },
  G061: { ja: 'ブースター（1つ差し込める。クリックで差し込む / 外す）', en: 'Boosters (one can be inserted; click to insert / remove)' },
  G062: { ja: '② ブースター', en: '② Boosters' },
  G063: { ja: 'すべて', en: 'All' },
  G064: { ja: '腕', en: 'Arms' },
  G065: { ja: '同じパーツ用', en: 'Same part' },
  G066: { ja: '分解', en: 'Salvage' },
  G067: { ja: '{n}個', en: '{n}' },
  G068: {
    ja: `レアエネミー（金色に輝く<b>輝晶個体</b>）が落とす、<b>特定のパーツ専用</b>の強化モジュールです。効果アップは <b>+{min}〜+{max}</b>（+N で主な性能が最大 N% 上がる）で、同じものを何個でも持てます。
      「組立」タブで対象パーツに1つ差し込めて、いつでも付け替えられます（パーツの強化レベルとは別に効きます）。不要なブースターは分解すると鉱石になります（+値が高いほど多く取れる）。`,
    en: `Upgrade modules <b>dedicated to a specific part</b>, dropped by rare enemies (the gold-glowing <b>Glimmering</b> ones). Each gives <b>+{min} to +{max}</b> (+N raises the part's main stats by up to N%), and you can hold any number of the same one.
      Insert one into its part on the Assembly tab and swap it any time (it stacks on top of the part's upgrade level). Salvage unwanted boosters for ore (higher + values yield more).`,
  },
  G069: { ja: '並び順', en: 'Sort' },
  G070: { ja: 'ボーナス順', en: 'Bonus' },
  G071: { ja: '新しい順', en: 'Newest' },
  G072: { ja: '種類順', en: 'Type' },
  G073: { ja: 'ブースター', en: 'Booster' },
  G074: { ja: '効果', en: 'Effect' },
  G075: { ja: '分解で得る鉱石', en: 'Ore from salvage' },
  G076: { ja: 'この部位のブースターはありません。', en: 'No boosters for this part type.' },
  G077: { ja: 'まだブースターを持っていません。出撃してレアエネミーを倒しましょう。', en: 'You don\'t have any boosters yet. Sortie and defeat rare enemies.' },
  G078: { ja: '選択を解除', en: 'Clear selection' },
  G079: { ja: '選択 {n}個', en: 'Selected {n}' },
  G080: { ja: '選択したブースターを分解', en: 'Salvage selected boosters' },
  G081: { ja: 'ブースター {n}個', en: '{n} boosters' },
  G082: {
    ja: `

※ +{best} の高い+値のものが含まれています。`,
    en: `

Note: this includes a high-value +{best} booster.`,
  },
  G083: {
    ja: `{what} を分解しますか？
得られる鉱石：{txt}{warn}
（元に戻せません）`,
    en: `Salvage {what}?
Ore gained: {txt}{warn}
(This cannot be undone.)`,
  },
  G084: { ja: '全高', en: 'Height' },
  G085: { ja: '総耐久 HP', en: 'Total HP' },
  G086: { ja: '総出力', en: 'Total output' },
  G087: { ja: '重量 / 積載', en: 'Weight / Load' },
  G088: { ja: '  過積載！', en: '  OVERLOADED!' },
  G089: { ja: '最高速度', en: 'Top speed' },
  G090: { ja: '旋回速度', en: 'Turn rate' },
  G091: { ja: '{dist} m / 再使用 {cd} s', en: '{dist} m / cooldown {cd} s' },
  G092: { ja: '左腕 DPS', en: 'Left arm DPS' },
  G093: { ja: '右腕 DPS', en: 'Right arm DPS' },
  G094: { ja: '上面図（見下ろし）  1マス ≒ 0.4m', en: 'Top-down view   1 square ≈ 0.4m' },
  G095: { ja: '所持鉱石', en: 'Ore' },
  G096: { ja: '最大強化', en: 'Maxed' },
  G097: { ja: '強化', en: 'Upgrade' },
  G098: { ja: 'パーツ強化', en: 'Part Upgrades' },
  G099: {
    ja: 'エネミーが落とす鉱石でパーツを強化します（各パーツ最大 Lv{max}）。強化はパーツの種類ごとで、付け替えても強化はそのパーツに残ります（ブースターの効果は強化とは別に上乗せされます）。',
    en: 'Upgrade parts with the ore enemies drop (up to Lv{max} per part). Upgrades belong to each part model and stay with it when you swap parts (booster effects stack on top).',
  },
  G100: { ja: '　', en: ' &nbsp; ' },
  G101: { ja: 'ツール', en: 'Tools' },
  G102: { ja: '選択・編集', en: 'Select / Edit' },
  G103: { ja: '消しゴム', en: 'Eraser' },
  G104: { ja: '選択モード：タイルをクリックで編集', en: 'Select mode: click a tile to edit it' },
  G105: { ja: '消しゴム：クリックでタイルを削除', en: 'Eraser: click a tile to delete it' },
  G106: { ja: '配置モード：「{name}」をクリックで配置', en: 'Place mode: click to place "{name}"' },
  G107: {
    ja: '頭部A <b>{name}</b>：使用可能 {grid}×{grid} マス / 処理速度 {clock} タイル毎秒 / センサー {sensor}m',
    en: 'Head A <b>{name}</b>: {grid}×{grid} usable cells / {clock} tiles per second / sensor {sensor}m',
  },
  G108: { ja: '未接続：STARTからつながっていないため実行されません', en: 'Unconnected: not reachable from START, so it never runs' },
  G109: { ja: '↶ 元に戻す（{n}）', en: '↶ Undo ({n})' },
  G110: { ja: '未接続タイルを消去（{n}）', en: 'Clear unconnected ({n})' },
  G111: {
    ja: `<p>STARTからつながっていないタイルが <b>{n}個</b> あります（回路盤で薄く表示されているタイル）。<br>これらは戦闘中に一度も実行されません。</p>
       <p class="muted">消去しても「元に戻す」で取り消せます。</p>`,
    en: ({ n }) => `<p>There ${n === 1 ? 'is' : 'are'} <b>${n}</b> tile${n === 1 ? '' : 's'} not connected to START (shown faded on the board).<br>${n === 1 ? 'It' : 'They'} will never run in battle.</p>
       <p class="muted">Deleting can be reverted with Undo.</p>`,
  },
  G112: {
    ja: `<h3>タイル設定</h3><p class="muted">タイルを選択すると、ここでパラメータや矢印の向きを設定できます。</p>
        <h4>回路のルール</h4><ul class="rules">
        <li>STARTから矢印の方向へ1タイルずつ実行します。</li>
        <li><b class="c-move">移動</b>タイルは動作が終わるまで次へ進みません。</li>
        <li><b class="c-atk">攻撃</b>タイルは引き金を引いて（約0.6秒）すぐ次へ進みます。</li>
        <li><b class="c-cond">判定</b>タイルは条件を満たすと<b class="yes">緑▲</b>へ、満たさないと<b class="no">赤▲</b>へ進みます。</li>
        <li>空きマス・回路盤の外へ進むとSTARTに戻ります。</li>
        <li>右クリック：矢印を回転 / Shift+右クリック：NO側の矢印を回転</li>
        <li>ドラッグ：タイルを移動（移動先のタイルとは入れ替え）/ パレットからドラッグして配置</li>
        <li>薄く表示されたタイルはSTARTからつながっておらず実行されません。「未接続タイルを消去」でまとめて消せます。</li>
        <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> または「元に戻す」：直前の編集を取り消す</li>
        </ul>`,
    en: `<h3>Tile Settings</h3><p class="muted">Select a tile to set its parameter and arrow directions here.</p>
        <h4>Circuit Rules</h4><ul class="rules">
        <li>Execution starts at START and follows the arrows one tile at a time.</li>
        <li><b class="c-move">Move</b> tiles don't advance until the action finishes.</li>
        <li><b class="c-atk">Attack</b> tiles pull the trigger (about 0.6 s) and move straight on.</li>
        <li><b class="c-cond">Condition</b> tiles go to the <b class="yes">green ▲</b> if true, otherwise the <b class="no">red ▲</b>.</li>
        <li>Stepping onto an empty cell or off the board returns to START.</li>
        <li>Right-click: rotate the arrow / Shift+right-click: rotate the NO arrow</li>
        <li>Drag: move a tile (swaps with any tile already there) / drag from the palette to place</li>
        <li>Faded tiles aren't connected to START and never run. "Clear unconnected" removes them all.</li>
        <li><kbd>Ctrl</kbd>+<kbd>Z</kbd> or "Undo": revert the last edit</li>
        </ul>`,
  },
  G113: { ja: 'タイル設定', en: 'Tile Settings' },
  G114: { ja: '実行開始位置', en: 'Execution start' },
  G115: { ja: 'コマンド（出口1つ）', en: 'Command (one exit)' },
  G116: { ja: '判定（YES / NO の2出口）', en: 'Condition (two exits: YES / NO)' },
  G117: { ja: 'パラメータ', en: 'Parameter' },
  G118: { ja: '次へ →', en: 'Next →' },
  G119: { ja: '※頭部B「{name}」の配分範囲（腕{min}〜{max}%）に制限されます。', en: 'Note: limited to the split range of Head B "{name}" (arms {min}–{max}%).' },
  G120: { ja: 'このタイルを削除', en: 'Delete this tile' },
  G121: { ja: '{name}（配分範囲：腕 {min}〜{max}%  / 出力効率 ×{eff}）', en: '{name} (split range: arms {min}–{max}% / efficiency ×{eff})' },
  G122: { ja: '総出力（胴体×頭部B）', en: 'Total output (torso × Head B)' },
  G123: { ja: '攻撃倍率（腕）', en: 'Attack multiplier (arms)' },
  G124: { ja: '機動倍率（脚）', en: 'Mobility multiplier (legs)' },
  G125: { ja: '出撃準備 — {name} {floor}（全{count}地区）', en: 'Sortie Prep — {name} {floor} ({count} districts)' },
  G126: { ja: '全{floors}層 × {districts}地区（到達 {reached}）', en: '{floors} floors × {districts} districts (reached {reached})' },
  G127: { ja: '一つ上の層のボスを倒すと解放', en: 'Defeat the boss of the floor above to unlock' },
  G128: { ja: '耐久 {hp} / 攻撃力 {dmg}', en: 'HP {hp} / Attack {dmg}' },
  G129: {
    ja: `{floor}のエネミー（ボス含む）：耐久 <b>{hp}</b> / 攻撃力 <b>{dmg}</b> / 鉱石ドロップ <b>{ore}</b>
      <small>下の層ほど手強い。ボスを倒すと次の層が解放されます。</small>`,
    en: `{floor} enemies (incl. boss): HP <b>{hp}</b> / Attack <b>{dmg}</b> / Ore drops <b>{ore}</b>
      <small>Deeper floors are tougher. Defeat the boss to unlock the next floor.</small>`,
  },
  G130: { ja: '<b>{name}</b>「{sub}」', en: '<b>{name}</b> "{sub}"' },
  G131: { ja: '地区', en: 'District' },
  G132: { ja: '戦闘フィールド', en: 'Battlefield' },
  G133: { ja: '3地区の後に出現', en: 'Appears after the 3 districts' },
  G134: { ja: '全地区', en: 'All districts' },
  G135: {
    ja: `<b>活動限界は{limit}分</b>。3地区とボス戦を{seg}分ずつで区切ります（第1地区 〜1:00 / 第2地区 〜2:00 / 第3地区 〜3:00 / ボス 〜4:00）。地区を掃討するか区切りの時間になるたびに「次に進みますか？」と確認されます。敵が残っていても次の地区は解放され、残敵はそのままに新しい地区の敵が加わります。早く掃討すれば余った時間は次に回ります。帰還すればそこまでの戦果で任務終了。HP・弾薬は地区をまたいで持ち越します。<br>
      スカラベ：小型・高速の近接群体 / スピッター：距離を取って酸を吐く / トロール：鈍重だが高耐久・高打撃<br>
      <b style="color:#ffd84a">レア個体</b>：一般エネミーが {chance}% の確率で金色に輝く「{prefix}個体」として現れる（大地の脈動中は {surge}倍）。耐久 {hp}倍と手強いが、倒すと効果 +{min}〜+{max} のブースター（特定のパーツ専用の強化モジュール）を落とす。`,
    en: ({ chance, prefix, surge, hp, min, max, limit, seg }) => `<b>Activity limit: ${limit} min.</b> The 3 districts and the boss fight get ${seg} min each (District 1 until 1:00 / District 2 until 2:00 / District 3 until 3:00 / Boss until 4:00). Each time you clear a district or reach a checkpoint, you'll be asked whether to continue. The next district opens even if enemies remain: they stay, and the new district's enemies join them. Clear early and the leftover time carries forward. Returning to base ends the mission with what you've earned so far. HP and ammo carry over between districts.<br>
      Scarab: small, fast melee swarmers / Spitter: keeps its distance and spits acid / Troll: slow, but tough and hits hard<br>
      <b style="color:#ffd84a">Rare enemies</b>: any regular enemy has a ${chance}% chance to appear as a gold-glowing "${prefix.trim()}" variant (×${surge} during an Earth Pulse). They have ${hp}× HP, but drop a +${min} to +${max} booster (an upgrade module for one specific part).`,
  },
  G136: { ja: '過積載です（{weight} / {cap}）。速度と旋回が大きく低下します。', en: 'Overloaded ({weight} / {cap}). Speed and turning are heavily reduced.' },
  G137: { ja: '両腕とも武装がありません。', en: 'Neither arm has a weapon.' },
  G138: { ja: '回路に攻撃タイルがありません（回路制御では攻撃できません）。', en: 'The circuit has no attack tiles (the robot cannot attack under circuit control).' },
  G139: {
    ja: '回路盤の外に {n} 個のタイルがあります（現在の頭部Aでは実行されません）。',
    en: ({ n }) => `${n} tile${n === 1 ? ' is' : 's are'} outside the circuit board (they won't run with the current Head A).`,
  },
  G140: { ja: '<p>回路{n}：{used} タイル使用 / {grid}×{grid}</p>', en: '<p>Circuit {n}: {used} tiles used / {grid}×{grid}</p>' },
  G141: { ja: '出撃準備完了', en: 'Ready for sortie' },
  G142: { ja: '{name}以下', en: '{name} & below' },
  G143: { ja: '{what}（+{max}以下）を選択', en: 'Select {what} (+{max} or less)' },
  G144: { ja: '+{min}〜', en: ({ lo, hi }) => (lo === hi ? `+${lo}` : `+${lo}–${hi}`) },
  G145: { ja: '{n} 体', en: '{n}' },
  G146: { ja: '第1〜{n}地区', en: ({ n }) => (n > 1 ? `Districts 1–${n}` : 'District 1') },
  G147: { ja: '回路{n}', en: 'Circuit {n}' },
  G148: { ja: '出撃では選んでいる回路を使います', en: 'The selected circuit is used for sorties' },
  G149: { ja: 'ファイルに書き出す', en: 'Export to file' },
  G150: { ja: 'ファイルから読み込む', en: 'Import from file' },
  G151: { ja: '選んでいる回路をファイルに保存します', en: 'Save the selected circuit to a file' },
  G152: { ja: '「{name}」を回路{n}に読み込みますか？ 今の回路は上書きされます（元に戻す で取り消せます）', en: 'Load "{name}" into Circuit {n}? The current circuit will be overwritten. (You can revert with Undo.)' },
  G153: { ja: '「{name}」は回路のファイルとして読み込めませんでした。', en: '"{name}" could not be loaded as a circuit file.' },
  G154: { ja: '読み込めないタイルが {n} 個あったため、空きマスにしました。', en: ({ n }) => `${n} tile${n === 1 ? '' : 's'} could not be loaded and ${n === 1 ? 'was' : 'were'} left empty.` },
  G155: { ja: 'ファイルの回路を、選んでいる回路に読み込みます', en: 'Load a circuit from a file into the selected circuit' },
  G156: { ja: '⑦ 対戦', en: '⑦ Versus' },
  G157: { ja: '対戦', en: 'Versus' },
  G158: {
    ja: 'ほかの人と機体データ（パーツ・強化・ブースター・回路）をファイルで交換し、回路どうしで1対1で戦わせます。自分の機体の回路1〜3とも練習できます。対戦では鉱石やブースターは手に入りません。',
    en: 'Trade machine data (parts, upgrades, boosters, and circuit) with other players as files and pit circuit against circuit, one on one. You can also spar against your own machine running Circuits 1–3. Versus matches yield no ore or boosters.',
  },
  G159: { ja: '自分の対戦用データ', en: 'Your versus data' },
  G160: { ja: '機体名', en: 'Machine name' },
  G161: { ja: '名無しの機兵', en: 'Nameless Mech' },
  G162: {
    ja: '書き出す内容：今のパーツ・出力配分・強化レベル・差し込んだブースターと、回路{n}（{used}タイル）',
    en: 'Exports: current parts, output split, upgrade levels, inserted boosters, and Circuit {n} ({used} tiles)',
  },
  G163: { ja: '対戦用データを書き出す', en: 'Export versus data' },
  G164: { ja: '対戦相手', en: 'Opponents' },
  G165: { ja: '対戦相手を読み込む', en: 'Load opponent' },
  G166: {
    ja: 'まだ対戦相手がいません。友だちから受け取った対戦用データ（.json）を「対戦相手を読み込む」で読み込みましょう。',
    en: 'No opponents yet. Use "Load opponent" to load versus data (.json) you received from a friend.',
  },
  G167: { ja: '練習相手（自分の機体）', en: 'Sparring partners (your own machine)' },
  G168: { ja: '{name}（回路{n}）', en: '{name} (Circuit {n})' },
  G169: { ja: '戦績 {w}勝 {l}敗 {d}分', en: 'Record {w}W {l}L {d}D' },
  G170: { ja: '削除', en: 'Delete' },
  G171: { ja: '強化とブースターを無効にする（パーツと回路だけで勝負）', en: 'Disable upgrades and boosters (parts and circuits only)' },
  G172: { ja: '対 戦 開 始', en: 'F I G H T' },
  G173: { ja: '「{name}」を対戦相手から削除しますか？（戦績も消えます）', en: 'Remove "{name}" from your opponents? (Its record will also be deleted.)' },
  G174: { ja: '「{name}」は対戦用データとして読み込めませんでした。', en: '"{name}" could not be loaded as versus data.' },
  G175: {
    ja: '「{name}」はすでに対戦相手にいます。新しいデータで置き換えますか？（戦績はそのまま残ります）',
    en: '"{name}" is already one of your opponents. Replace it with the new data? (Its record is kept.)',
  },
  G176: {
    ja: '対戦相手は {max} 機まで登録できます。いらない相手を削除してから読み込んでください。',
    en: 'You can register up to {max} opponents. Delete one you no longer need, then load again.',
  },
  G177: {
    ja: '「{name}」の回路に読み込めないタイルが {n} 個あったため、空きマスにしました。',
    en: ({ name, n }) => `${n} tile${n === 1 ? '' : 's'} in the circuit of "${name}" could not be loaded and ${n === 1 ? 'was' : 'were'} left empty.`,
  },
  G178: { ja: 'HP {hp} / 速度 {speed}m/s / 火力 {dps}', en: 'HP {hp} / Speed {speed}m/s / Firepower {dps}' },
  G179: { ja: '出撃準備 — {name} {floor}「{sub}」', en: 'Sortie Prep — {name} {floor} "{sub}"' },
  G180: { ja: '全{floors}層 × 地底のマシンと1対1（到達 {reached}）', en: '{floors} floors × 1-on-1 vs. a subterranean machine (reached {reached})' },
  G181: { ja: 'ひとつ上の層の地底のマシンを倒すと解放', en: 'Defeat the subterranean machine of the floor above to unlock' },
  G182: {
    ja: '{floor}「{sub}」の相手：<b>{name}</b> <small>層はレベルごとに第1層から順に解放されます。倒すと同じレベルの次の層へ進めます。</small>',
    en: 'Opponent on {floor} "{sub}": <b>{name}</b> <small>At each level, floors unlock in order from Floor 1. Defeat it to move on to the next floor at the same level.</small>',
  },
  G183: { ja: '耐久', en: 'HP' },
  G184: { ja: '回路', en: 'Circuit' },
  G185: { ja: '勝利報酬：{ore} ＋ ブースター1個', en: 'Victory reward: {ore} + 1 booster' },
  G187: { ja: 'マシンのレベル', en: 'Machine level' },
  G188: { ja: 'パーツ強化 Lv{lv} / 勝利報酬 ×{mul}', en: 'Parts upgraded to Lv{lv} / Victory reward ×{mul}' },
  G189: {
    ja: '{level}：強化できるパーツがすべて Lv{lv}。レベルが高いほど勝利報酬の鉱石が多く、ブースターの +値も出やすい。',
    en: '{level}: every upgradable part is Lv{lv}. Higher levels give more ore and better odds of high-bonus boosters.',
  },
  G190: { ja: 'レベル{n}をクリアすると解放', en: 'Clear level {n} to unlock' },
  G191: { ja: '{floor}を{level}でクリアすると解放', en: 'Clear {floor} at {level} to unlock' },

  G186: {
    ja: `聖域の半径は{r}m。{at}秒から結界が狭まり、{end}秒で半径{min}mになる。{time}秒で決着がつかなければ残りHPの割合で勝敗を決める。<br>
      <b style="color:#ff7a5a">大地の脈動</b>が起きると、地底のマシンは脈動に共鳴して<b>回路の処理速度が×{k}</b>になり、判断と反応が速くなる。脈動の間はしのぎ、鎮まってから攻めるのが定石。`,
    en: `The sanctum is {r}m in radius. From {at}s the barrier closes in, reaching a {min}m radius at {end}s. If there is no winner by {time}s, the remaining HP percentage decides.<br>
      When an <b style="color:#ff7a5a">earth pulse</b> occurs, the subterranean machine resonates with it: <b>its circuit runs ×{k} faster</b>, so it decides and reacts faster. Hold out while it pulses and strike once it subsides.`,
  },

  // ---------------------------------------------------------------- B：戦闘（ログ・HUD・地区掃討後の確認）
  B001: { ja: '基地に帰還（N）', en: 'Return to base (N)' },
  B002: { ja: '出力配分：腕 {arm}% / 脚 {leg}%', en: 'Output split: arms {arm}% / legs {leg}%' },
  B003: { ja: '戦闘モード起動。{name} {floor}へ降下完了。', en: 'Combat mode online. Landed in {name}, {floor}.' },
  B004: { ja: '深層の敵性生体：耐久 {hp} / 攻撃力 {dmg}', en: 'Deep-floor hostiles: HP {hp} / Attack {dmg}' },
  B005: { ja: '敵性生体反応 {perDistrict}体', en: 'Hostile life signs: {perDistrict}' },
  B006: { ja: '{district}：敵性生体反応 {perDistrict}体 を確認。', en: '{district}: {perDistrict} hostile life signs detected.' },
  B007: { ja: '封鎖線を解除。{name}へ進攻する。', en: 'Blockade lifted. Advancing into {name}.' },
  B008: { ja: '全地区 掃討完了。{bossWarn}', en: 'All districts cleared. {bossWarn}' },
  B009: { ja: '警告：地中から鼓動のような振動を検知……', en: 'Warning: heartbeat-like tremors detected underground...' },
  B010: { ja: '大地脈動', en: 'EARTH PULSE' },
  B011: { ja: '赤く脈打つ大地に呼応し、敵性生体が活性化！', en: 'Hostiles are energized by the red, pulsing ground!' },
  B012: { ja: '大地が脈動している。敵性生体の活性化を確認！', en: 'The ground is pulsing. Hostiles are energized!' },
  B013: { ja: '大地の脈動が鎮まった。', en: 'The earth pulse has subsided.' },
  B014: { ja: 'レア個体を検知：{name}', en: 'Rare enemy detected: {name}' },
  B015: { ja: 'ボス出現：{name}', en: 'Boss appeared: {name}' },
  B016: { ja: '増援接近：後続 {n}体', en: 'Reinforcements incoming: {n} more' },
  B017: { ja: '{district} 掃討完了。', en: '{district} cleared.' },
  B018: { ja: 'ボス撃破を確認。任務完了。', en: 'Boss destroyed. Mission complete.' },
  B019: { ja: '機体大破。通信途絶……', en: 'Machine destroyed. Signal lost...' },
  B020: { ja: '撤退信号を受信。戦域を離脱する。', en: 'Retreat signal received. Leaving the combat zone.' },
  B021: { ja: '{n}地区を掃討。基地への帰還を開始する。', en: ({ n }) => `${n} district${n === 1 ? '' : 's'} cleared. Returning to base.` },
  B022: { ja: '撃破 {killed} / 残敵 {remain}体', en: 'Kills {killed} / {remain} left' },
  B023: { ja: '警告：機体損傷 HP {th}% 以下', en: 'Warning: hull damage, HP ≤ {th}%' },
  B024: { ja: '{name} 激昂', en: '{name} — ENRAGED' },
  B027: { ja: 'ボスが眷属を呼び出した（+{n}体）', en: 'The boss summoned its brood (+{n})' },
  B028: { ja: 'ボスが地中に潜った！', en: 'The boss burrowed underground!' },
  B029: { ja: '{name} 撃破 ― ブースターを落とした', en: '{name} destroyed — dropped a booster' },
  B030: { ja: 'ブースターを回収（{tier}）', en: 'Booster recovered ({tier})' },
  B031: { ja: '回収ドローン：残りのブースター {n}個を回収', en: ({ n }) => `Recovery drone: collected ${n} remaining booster${n === 1 ? '' : 's'}` },
  B032: { ja: '回収ドローン：残りの鉱石を回収（{oreTxt}）', en: 'Recovery drone: collected the remaining ore ({oreTxt})' },
  B033: { ja: '機体ステータス  [頭部A/B テレメトリ]', en: 'MACHINE STATUS  [Head A/B telemetry]' },
  B034: { ja: '出力配分  腕 {arm}%  /  脚 {leg}%    総出力 {power}', en: 'Output  arms {arm}%  /  legs {leg}%    total {power}' },
  B035: { ja: 'リロード中', en: 'Reloading' },
  B036: { ja: 'ジャンプ：跳躍中（無敵）', en: 'Jump: airborne (invincible)' },
  B037: { ja: 'ジャンプ：再使用まで {cd}s', en: 'Jump: cooldown {cd}s' },
  B038: { ja: 'ジャンプ：準備完了', en: 'Jump: ready' },
  B039: { ja: '残敵 {remain} / {perDistrict}', en: 'Hostiles {remain} / {perDistrict}' },
  B040: { ja: '掃討完了', en: 'CLEARED' },
  B041: { ja: '眷属 {remain}', en: 'Brood {remain}' },
  B043: { ja: '（{phase2Name}）', en: ' ({phase2Name})' },
  B044: { ja: '巨大生体反応 接近中', en: 'MASSIVE LIFE SIGN APPROACHING' },
  B045: { ja: '回路モニター {grid}×{grid} @{clock}Hz', en: 'CIRCUIT MONITOR {grid}×{grid} @{clock}Hz' },
  B047: {
    ja: '[Space]一時停止  [1/2/3]速度  [M]回路切替  [Q/E]出力配分  [ホイール]ズーム  [X]骨格透過  [BackSpace]撤退',
    en: '[Space] Pause  [1/2/3] Speed  [M] Switch circuit  [Q/E] Output split  [Wheel] Zoom  [X] X-ray  [Backspace] Retreat',
  },
  B048: { ja: 'リロード中', en: 'reloading' },
  B049: {
    ja: '<p class="next boss">次：<b>ボス戦 — {boss}</b><br>全地区（第1〜第{count}地区）が戦闘フィールドになります。</p>',
    en: '<p class="next boss">Next: <b>Boss fight — {boss}</b><br>All districts (1–{count}) become the battlefield.</p>',
  },
  B050: {
    ja: '<p class="next">次：<b>{district}</b> 敵 {perDistrict}体<br>第1〜第{n}地区が戦闘フィールドになります。</p>',
    en: '<p class="next">Next: <b>{district}</b> {perDistrict} enemies<br>Districts 1–{n} become the battlefield.</p>',
  },
  B051: { ja: '{district} 掃討完了', en: '{district} cleared' },
  B052: { ja: '機体HP {hp} / {max}（{hpPct}%）', en: 'Hull HP {hp} / {max} ({hpPct}%)' },
  B053: { ja: '　※HP・弾薬は持ち越し（補給なし）', en: ' &nbsp; Note: HP and ammo carry over (no resupply)' },
  B054: { ja: '回収鉱石：', en: 'Ore collected: ' },
  B055: { ja: '回収ブースター：', en: 'Boosters collected: ' },
  B056: { ja: 'ボス戦に進みますか？', en: 'Proceed to the boss fight?' },
  B057: { ja: '次に進みますか？', en: 'Proceed to the next district?' },
  B058: { ja: 'ボス戦へ（Enter）', en: 'Fight the boss (Enter)' },
  B059: { ja: '次の地区へ（Enter）', en: 'Next district (Enter)' },
  B062: { ja: '{name} 晶化暴走', en: '{name} — CRYSTAL FRENZY' },
  B065: { ja: '天井の結晶が崩れ落ちてくる！', en: 'Crystals are falling from the ceiling!' },
  B066: { ja: 'ボスが眷属を孵化させた（+6体）', en: 'The boss hatched its brood (+6)' },
  B067: { ja: '封鎖中', en: 'SEALED' },
  B068: { ja: '（封鎖）', en: ' (sealed)' },
  B069: { ja: '（掃討済）', en: ' (cleared)' },
  B070: { ja: '左腕 弾切れ → リロード {sec}秒', en: 'Left arm empty → reloading {sec}s' },
  B071: { ja: '右腕 弾切れ → リロード {sec}秒', en: 'Right arm empty → reloading {sec}s' },
  B072: { ja: '左腕：{name}', en: 'L arm: {name}' },
  B073: { ja: '右腕：{name}', en: 'R arm: {name}' },
  B074: { ja: '速度 {speed} m/s   制御：{mode}', en: 'Speed {speed} m/s   Control: {mode}' },
  B076: { ja: '回路プログラム', en: 'circuit program' },
  B077: { ja: '回収鉱石', en: 'ORE COLLECTED' },
  B078: { ja: '回収鉱石   （フィールドに {n}個）', en: 'ORE COLLECTED   ({n} on the field)' },
  B079: { ja: 'ブースター {n}', en: 'Boosters {n}' },
  B080: { ja: 'ブースター {n}（+{loot}）', en: 'Boosters {n} (+{loot})' },
  B083: { ja: '左腕 {st}', en: 'L arm {st}' },
  B084: { ja: '右腕 {st}', en: 'R arm {st}' },
  B085: { ja: '残敵 {n}体はボス戦に持ち越し。', en: ({ n }) => `${n} remaining ${n === 1 ? 'enemy carries' : 'enemies carry'} over into the boss fight.` },
  B086: { ja: '活動限界まで 残り10秒！', en: '10 seconds until the activity limit!' },
  B088: { ja: '{district} 活動時間の区切り。残敵 {n}体。', en: '{district}: checkpoint reached. {n} enemies remain.' },
  B089: { ja: '活動限界に到達。機体を回収する。', en: 'Activity limit reached. Recovering the machine.' },
  B090: { ja: '活動限界まで {total}', en: 'Activity limit in {total}' },
  B092: { ja: '{district} 活動時間の区切り', en: '{district}: checkpoint' },
  B093: { ja: '活動限界まで 残り {total}', en: 'Activity limit: {total} left' },
  B094: {
    ja: '残敵 {n}体を倒しきれていません。進むとそのまま残り、次の敵が加わります。',
    en: ({ n }) => `${n} ${n === 1 ? 'enemy remains' : 'enemies remain'}. If you proceed, they stay and the next wave joins them.`,
  },
  B095: { ja: '全地区の封鎖を解除。{bossWarn}', en: 'All district barriers lifted. {bossWarn}' },
  B096: { ja: '対戦開始：{me} VS {foe}', en: 'Match start: {me} VS {foe}' },
  B097: { ja: '外周の電磁柵が収縮を開始！', en: 'The perimeter fence is closing in!' },
  B098: { ja: '{name} を撃破！', en: '{name} destroyed!' },
  B099: { ja: '機体大破……{name} の勝利。', en: 'Machine destroyed... {name} wins.' },
  B100: { ja: '時間切れ。残りHPの割合で判定する。', en: 'Time up. Judging by remaining HP.' },
  B101: { ja: '降参した。', en: 'You surrendered.' },
  B102: { ja: '引き分け。{me} と {foe} は互角だった。', en: 'Draw. {me} and {foe} were evenly matched.' },
  B103: { ja: '対戦相手：{name}', en: 'OPPONENT: {name}' },
  B104: { ja: '自機：{name}', en: 'YOU: {name}' },
  B105: { ja: '相手の回路 {grid}×{grid} @{clock}Hz', en: 'OPPONENT CIRCUIT {grid}×{grid} @{clock}Hz' },
  B106: {
    ja: '[Space]一時停止  [1/2/3]速度  [Q/E]出力配分  [ホイール]ズーム  [X]骨格透過  [BackSpace]降参',
    en: '[Space] Pause  [1/2/3] Speed  [Q/E] Output split  [Wheel] Zoom  [X] X-ray  [Backspace] Surrender',
  },
  B107: { ja: '電磁柵の収縮まで {t}', en: 'Fence closes in {t}' },
  B108: { ja: '電磁柵 収縮中（半径 {r}m）', en: 'Fence closing (radius {r}m)' },
  B109: { ja: 'ルール：強化・ブースター無効', en: 'Rule: upgrades & boosters disabled' },
  B110: { ja: '腕{arm}% 脚{leg}%', en: 'ARM {arm}% LEG {leg}%' },
  B111: { ja: '脚＋', en: 'LEG+' },
  B112: { ja: '撤退', en: 'Retreat' },
  B113: { ja: '降参', en: 'Surrender' },
  B114: {
    ja: '撤退しますか？\nフィールドに残っている鉱石とブースターは持ち帰れません。',
    en: 'Retreat?\nOre and boosters still lying on the field will be left behind.',
  },
  B115: { ja: '降参しますか？', en: 'Surrender?' },
  B116: { ja: '腕＋', en: 'ARM+' },
  B119: { ja: '3D 表示を始められませんでした。2D で表示します', en: 'Could not start the 3D view. Showing 2D instead' },
  B130: { ja: '再開（Space）', en: 'Resume (Space)' },
  B131: { ja: '{field} {floor}「{sub}」へ降下。', en: 'Descended to {field} {floor} "{sub}".' },
  B132: { ja: '地底文明のマシン {name} が起動した。', en: 'The subterranean machine {name} has awakened.' },
  B133: { ja: '聖域の結界が収縮を開始！', en: 'The sanctum barrier is closing in!' },
  B134: { ja: '地底のマシン：{name}', en: 'SUBTERRANEAN: {name}' },
  B135: { ja: '結界の収縮まで {t}', en: 'Barrier closes in {t}' },
  B136: { ja: '結界 収縮中（半径 {r}m）', en: 'Barrier closing (radius {r}m)' },
  B137: { ja: '脈動共鳴：{name} 回路の処理速度×{k}', en: 'Pulse resonance: {name} circuit speed ×{k}' },
  B138: {
    ja: '[Space]一時停止  [1/2/3]速度  [M]回路切替  [Q/E]出力配分  [ホイール]ズーム  [X]骨格透過  [BackSpace]撤退',
    en: '[Space] Pause  [1/2/3] Speed  [M] Switch circuit  [Q/E] Output split  [Wheel] Zoom  [X] X-ray  [Backspace] Retreat',
  },
  B139: { ja: '{name} が脈動に共鳴！ 回路の処理速度×{k}', en: '{name} resonates with the pulse! Circuit speed ×{k}' },
  B140: { ja: '大地が脈動している。{name} の回路が加速した！', en: 'The ground is pulsing. The circuit of {name} has sped up!' },
  B141: { ja: '撤退しますか？ この層の戦いは負けになります。', en: 'Retreat? This floor\'s battle will count as a loss.' },
  B142: { ja: '{name} のレベル：{level}（パーツ強化 Lv{lv}）', en: '{name} level: {level} (parts upgraded to Lv{lv})' },
  B143: { ja: '回路切替：回路{n}', en: 'Switched to circuit {n}' },
  B144: { ja: '回路{n} モニター {grid}×{grid} @{clock}Hz', en: 'CIRCUIT {n} MONITOR {grid}×{grid} @{clock}Hz' },
  B145: { ja: '回路{n}', en: 'CIRC {n}' },

  // ---------------------------------------------------------------- R：戦闘レポート
  R001: { ja: '任務完了 — {floor} 制圧・ボス撃破', en: 'Mission Complete — {floor} secured, boss destroyed' },
  R002: { ja: '機体大破 — 任務失敗', en: 'Machine Destroyed — Mission Failed' },
  R003: { ja: '撤退 — 任務中断', en: 'Retreat — Mission Aborted' },
  R004: { ja: '基地へ帰還 — {n}地区 掃討完了', en: ({ n }) => `Returned to Base — ${n} district${n === 1 ? '' : 's'} cleared` },
  R005: {
    ja: '一度も実行されなかったタイルが {n} 個あります。矢印のつながりを確認してください。',
    en: ({ n }) => `${n} tile${n === 1 ? ' was' : 's were'} never executed. Check how the arrows connect.`,
  },
  R006: {
    ja: '被弾が多く撃破されました。胴体の防御強化、「HP残量」「敵弾接近」判定での回避行動が有効です。',
    en: 'Destroyed after taking heavy fire. Try upgrading torso defense, or evading with the "HP" and "Enemy shot" condition tiles.',
  },
  R007: { ja: '過積載状態で出撃しています。脚部の積載量を見直してください。', en: 'You sortied overloaded. Review your legs\' load capacity.' },
  R008: {
    ja: '{name}の{floor}が解放されました。次の出撃は{floor}になります（出撃タブで層を選び直せます）。エネミーは耐久 {hp} / 攻撃力 {dmg} に強化されています。',
    en: '{floor} of {name} is now unlocked and will be your next sortie (you can pick a different floor on the Sortie tab). Enemies there have HP {hp} / Attack {dmg}.',
  },
  R009: { ja: '{name}の最深部 {floor}を制圧しました。', en: 'You secured {floor}, the deepest level of {name}.' },
  R010: { ja: '迅速な任務遂行です。敵数を増やして挑戦してみましょう。', en: 'A swift mission. Try raising the enemy count.' },
  R011: { ja: '機体大破により、回収した鉱石の半分を失いました。', en: 'Lost half the collected ore when the machine was destroyed.' },
  R012: {
    ja: 'フィールドに残した鉱石 {n}個は回収できませんでした（地区を掃討すると回収ドローンが残りを回収します）。',
    en: '{n} ore left on the field could not be recovered (clearing a district sends a drone to collect the rest).',
  },
  R013: {
    ja: 'レア個体を {n}体 撃破しました。落としたブースターはガレージの「ブースター」タブで確認・分解でき、「組立」タブで対象パーツに差し込めます。',
    en: ({ n }) => `You destroyed ${n} rare enem${n === 1 ? 'y' : 'ies'}. View or salvage the dropped boosters on the garage's Boosters tab, and insert them into their parts on the Assembly tab.`,
  },
  R014: { ja: 'レア個体を検知しましたが、撃破できませんでした。', en: 'A rare enemy was detected, but you did not destroy it.' },
  R015: { ja: '機体大破により、回収したブースター {n}個を失いました。', en: ({ n }) => `Lost ${n} collected booster${n === 1 ? '' : 's'} when the machine was destroyed.` },
  R016: { ja: 'フィールドに残したブースター {n}個は回収できませんでした。', en: ({ n }) => `${n} booster${n === 1 ? '' : 's'} left on the field could not be recovered.` },
  R017: { ja: '持ち帰った鉱石は、ガレージの「強化」タブでパーツの強化に使えます。', en: 'Use the ore you brought back to upgrade parts on the garage\'s Upgrade tab.' },
  R018: { ja: '特記事項なし。良好な戦闘データです。', en: 'Nothing to report. Good combat data.' },
  R019: { ja: '掃討 {n} / {count} 地区 / 活動時間 {time} / 交戦した敵 {total}体', en: 'Cleared {n} / {count} districts / Activity time {time} / Enemies engaged {total}' },
  R020: { ja: '撃破記録', en: 'Kills' },
  R021: { ja: '撃破', en: 'Destroyed' },
  R022: { ja: '未撃破', en: 'Survived' },
  R023: { ja: '未出現', en: 'Not encountered' },
  R024: { ja: '合計（一般）', en: 'Total (regular)' },
  R025: { ja: '回収鉱石', en: 'Ore Collected' },
  R026: { ja: '回収', en: 'Collected' },
  R027: { ja: '大破で喪失', en: 'Lost' },
  R028: { ja: '持ち帰り', en: 'Brought back' },
  R029: { ja: '所持数', en: 'Owned' },
  R030: { ja: '回収ブースター', en: 'Boosters Collected' },
  R031: { ja: 'レア個体 {n} / {rareSeen}体 撃破', en: 'Rare enemies destroyed {n} / {rareSeen}' },
  R032: { ja: '戦闘データ', en: 'Battle Data' },
  R033: { ja: '与ダメージ', en: 'Damage dealt' },
  R034: { ja: '被ダメージ', en: 'Damage taken' },
  R035: { ja: '残りHP', en: 'HP left' },
  R036: { ja: '移動距離', en: 'Distance moved' },
  R037: { ja: '回路 実行ステップ数', en: 'Circuit steps executed' },
  R038: { ja: '武装別', en: 'By Weapon' },
  R039: { ja: '攻撃回数', en: 'Attacks' },
  R040: { ja: '命中率', en: 'Accuracy' },
  R041: { ja: '与ダメージ', en: 'Damage' },
  R042: { ja: '左腕', en: 'L arm' },
  R043: { ja: '右腕', en: 'R arm' },
  R044: { ja: '回路 実行ヒートマップ', en: 'Circuit Execution Heatmap' },
  R045: { ja: '明るいほど多く実行されたタイル', en: 'Brighter tiles ran more often' },
  R046: { ja: '頭部ユニット所見', en: 'Head Unit Notes' },
  R047: { ja: 'ガレージへ戻る', en: 'Back to Garage' },
  R048: { ja: '同じ条件で再出撃', en: 'Sortie Again (same settings)' },
  R049: { ja: '左腕は一度も攻撃していません。攻撃タイルの配置を確認してください。', en: 'The left arm never attacked. Check where the attack tiles are placed.' },
  R050: { ja: '右腕は一度も攻撃していません。攻撃タイルの配置を確認してください。', en: 'The right arm never attacked. Check where the attack tiles are placed.' },
  R051: {
    ja: '左腕の命中率が低め（{acc}）。「前方に敵」の角度を狭める・距離判定を加えると改善します。',
    en: 'The left arm\'s accuracy is low ({acc}). Narrowing the "Enemy ahead" angle or adding a distance check will help.',
  },
  R052: {
    ja: '右腕の命中率が低め（{acc}）。「前方に敵」の角度を狭める・距離判定を加えると改善します。',
    en: 'The right arm\'s accuracy is low ({acc}). Narrowing the "Enemy ahead" angle or adding a distance check will help.',
  },
  R053: { ja: '機体HP {pct}% で帰還しました。次は{name}以降が待っています。', en: 'Returned with {pct}% hull HP. {name} and beyond still await.' },
  R054: { ja: '機体HP {pct}% で帰還しました。ボス戦に挑むには、さらに損傷を抑える必要があります。', en: 'Returned with {pct}% hull HP. To take on the boss, you need to keep damage lower.' },
  R055: { ja: '活動限界 — ボス未撃破のまま機体を回収', en: 'Activity Limit — Machine recovered, boss not destroyed' },
  R056: {
    ja: '活動限界（{min}分）に達しました。地区を早く掃討するほど、余った時間をボス戦に回せます。',
    en: 'You hit the activity limit ({min} min). The faster you clear districts, the more time is left for the boss.',
  },
  R057: {
    ja: '{n}地区は活動時間の区切りまでに掃討しきれませんでした。火力か索敵の回路を見直してみましょう。',
    en: ({ n }) => `${n} district${n === 1 ? ' was' : 's were'} not cleared before the checkpoint. Review your firepower or targeting circuit.`,
  },
  R058: { ja: '勝利 — {name} を撃破', en: 'Victory — {name} destroyed' },
  R059: { ja: '敗北 — {name} に撃破された', en: 'Defeat — destroyed by {name}' },
  R060: { ja: '判定勝ち — {name} より多くHPが残った', en: 'Win on decision — more HP left than {name}' },
  R061: { ja: '判定負け — {name} のほうがHPが多く残った', en: 'Loss on decision — {name} had more HP left' },
  R062: { ja: '引き分け — {name} と互角', en: 'Draw — evenly matched with {name}' },
  R063: { ja: '降参 — {name} との対戦を中断', en: 'Surrender — match with {name} abandoned' },
  R064: { ja: '{field} / 対戦時間 {time}{rule}', en: '{field} / Match time {time}{rule}' },
  R065: { ja: '（強化・ブースター無効）', en: ' (upgrades & boosters disabled)' },
  R066: { ja: '自機', en: 'You' },
  R067: { ja: '相手', en: 'Opponent' },
  R068: { ja: '{name} との戦績：{w}勝 {l}敗 {d}分', en: 'Record vs {name}: {w}W {l}L {d}D' },
  R069: { ja: '再戦', en: 'Rematch' },
  R070: {
    ja: '相手をセンサーで捉えられない時間が長めでした（{t}秒）。センサー内に敵がいないときに前進・旋回して相手を探す流れを回路に入れてみましょう。',
    en: 'Your sensors lost track of the opponent for a while ({t}s). Try adding a branch that moves forward or turns to search when no enemy is in sensor range.',
  },
  R071: { ja: '練習相手との対戦は戦績に残りません。', en: 'Matches against sparring partners are not recorded.' },
  R072: { ja: '対戦データ', en: 'Match Data' },
  R073: { ja: '撤退 — {name} との戦いを中断', en: 'Retreat — battle with {name} abandoned' },
  R074: { ja: '{field} {floor}「{sub}」 {level} / 戦闘時間 {time}', en: '{field} {floor} "{sub}" {level} / Battle time {time}' },
  R075: { ja: '地底のマシン', en: 'Subterranean' },
  R076: { ja: '持ち帰り', en: 'Brought Back' },
  R078: {
    ja: '{field}の最深部を制圧しました。{name} とともに止まったはずの鼓動が、地の底でまた、かすかに鳴りはじめている……',
    en: 'You secured the deepest level of {field}. The heartbeat that should have died with {name} has begun, faintly, to beat again beneath the earth...',
  },
  R079: {
    ja: '脈動中の{name}は回路の処理速度が×{k}になり、回避や攻撃の判断が速くなります。脈動の間は「敵弾」「HP残量」の判定で距離を取ってしのぎ、鎮まってから攻めると有利です。',
    en: 'While the earth pulses, the circuit of {name} runs ×{k} faster, so it dodges and attacks more quickly. Use "Enemy shot" and "HP" checks to keep your distance until it subsides, then go on the offensive.',
  },
  R080: { ja: '次の層へ出撃', en: 'Sortie to Next Floor' },
  R082: { ja: '次のレベルへ出撃', en: 'Sortie at Next Level' },
  R083: {
    ja: '荒野と洞窟の最深部を制圧した。地の底への道が開く……出撃タブに「{name}」が現れました。',
    en: 'You have conquered the depths of both the wasteland and the cave. A path into the earth opens... "{name}" has appeared on the Sortie tab.',
  },
  R084: {
    ja: '{floor}「{sub}」の{level}が解放されました。次の相手は {name}。出撃タブで層とレベルを選び直せます。',
    en: '{level} of {floor} "{sub}" is now unlocked. Your next opponent is {name}. You can pick a different floor and level on the Sortie tab.',
  },
  R085: {
    ja: '{level}が解放されました。{floor}「{sub}」の {name} から、ふたたび順に挑みます。',
    en: '{level} is now unlocked. You start again from {floor} "{sub}" against {name} and work your way down.',
  },
  R086: {
    ja: '回路{c}：一度も実行されなかったタイルが {n} 個あります。矢印のつながりを確認してください。',
    en: ({ c, n }) => `Circuit ${c}: ${n} tile${n === 1 ? ' was' : 's were'} never executed. Check how the arrows connect.`,
  },

  // ---------------------------------------------------------------- データ：スロット（スケルトンジョイント）
  'slot.headCpu.label': { ja: '頭部A', en: 'Head A' },
  'slot.headCpu.sub': { ja: '回路ユニット', en: 'Circuit Unit' },
  'slot.headReg.label': { ja: '頭部B', en: 'Head B' },
  'slot.headReg.sub': { ja: '出力レギュレーター', en: 'Output Regulator' },
  'slot.torso.label': { ja: '胴体', en: 'Torso' },
  'slot.torso.sub': { ja: '防御', en: 'Defense' },
  'slot.armL.label': { ja: '左腕', en: 'Left Arm' },
  'slot.armL.sub': { ja: '攻撃', en: 'Attack' },
  'slot.armR.label': { ja: '右腕', en: 'Right Arm' },
  'slot.armR.sub': { ja: '攻撃', en: 'Attack' },
  'slot.legs.label': { ja: '脚部', en: 'Legs' },
  'slot.legs.sub': { ja: '機動', en: 'Mobility' },

  // ---------------------------------------------------------------- データ：パーツ
  'part.cpu_s.name': { ja: 'HC-S ロビン', en: 'HC-S Robin' },
  'part.cpu_s.desc': { ja: '小型の回路ユニット。6×6の回路盤、処理速度は控えめ。', en: 'Compact circuit unit. 6×6 circuit board; modest processing speed.' },
  'part.cpu_m.name': { ja: 'HC-M オウル', en: 'HC-M Owl' },
  'part.cpu_m.desc': { ja: '標準的な回路ユニット。8×8の回路盤と広めのセンサー。', en: 'Standard circuit unit. 8×8 circuit board and a wider sensor.' },
  'part.cpu_x.name': { ja: 'HC-X ファルコン', en: 'HC-X Falcon' },
  'part.cpu_x.desc': { ja: '高性能回路ユニット。10×10の回路盤、高速処理、遠距離センサー。', en: 'High-end circuit unit. 10×10 circuit board, fast processing, long-range sensor.' },
  'part.reg_b.name': { ja: 'OR-1 ベーシック', en: 'OR-1 Basic' },
  'part.reg_b.desc': { ja: '基本型。配分は腕30〜70%の範囲でのみ調整可能。', en: 'Basic model. The split can only be set between 30–70% to the arms.' },
  'part.reg_p.name': { ja: 'OR-3 プレシジョン', en: 'OR-3 Precision' },
  'part.reg_p.desc': { ja: '精密制御型。配分範囲が広く、出力効率も少し高い。', en: 'Precision model. Wider split range and slightly higher output efficiency.' },
  'part.reg_o.name': { ja: 'OR-X オーバードライブ', en: 'OR-X Overdrive' },
  'part.reg_o.desc': { ja: 'リミッター解除型。0〜100%の極端な配分が可能で、出力効率も高い。', en: 'Limiter removed. Allows extreme 0–100% splits, with high output efficiency.' },
  'part.t_light.name': { ja: 'TL-1 軽量フレーム', en: 'TL-1 Light Frame' },
  'part.t_light.desc': { ja: '軽量な骨組み胴体。装甲は薄いが脚への負担が小さい。', en: 'Lightweight skeletal torso. Thin armor, but easy on the legs.' },
  'part.t_std.name': { ja: 'TS-3 汎用ボディ', en: 'TS-3 Utility Body' },
  'part.t_std.desc': { ja: 'バランスの取れた標準胴体。', en: 'A well-balanced standard torso.' },
  'part.t_heavy.name': { ja: 'TH-9 重装甲ボディ', en: 'TH-9 Heavy Armor Body' },
  'part.t_heavy.desc': { ja: '厚い装甲板で覆われた重胴体。積載量の多い脚が必要。', en: 'Heavy torso clad in thick armor plates. Needs legs with a high load capacity.' },
  'part.t_gen.name': { ja: 'TG-5 ジェネレーター搭載', en: 'TG-5 Generator Body' },
  'part.t_gen.desc': { ja: '大型ジェネレーターを内蔵。総出力が非常に高い。', en: 'Built-in large generator. Very high total output.' },
  'part.gatling.name': { ja: 'GA-10 ガトリング', en: 'GA-10 Gatling' },
  'part.gatling.desc': { ja: '高速連射の機関砲。群れの掃討向き。', en: 'Rapid-fire autocannon. Good for clearing swarms.' },
  'part.cannon.name': { ja: 'HC-3 ヘビーキャノン', en: 'HC-3 Heavy Cannon' },
  'part.cannon.desc': { ja: '榴弾砲。着弾地点で爆発し範囲ダメージ。', en: 'Howitzer. Shells explode on impact for area damage.' },
  'part.missile.name': { ja: 'MP-4 ミサイルポッド', en: 'MP-4 Missile Pod' },
  'part.missile.desc': {
    ja: '誘導ミサイル。敵の群れを狙って飛び、近接信管で起爆して爆風で周囲をまとめて攻撃する。',
    en: 'Guided missiles. They home in on enemy swarms and detonate by proximity fuse, blasting everything nearby.',
  },
  'part.flamer.name': { ja: 'FL-2 フレイムスロワー', en: 'FL-2 Flamethrower' },
  'part.flamer.desc': { ja: '火炎放射。貫通する炎で密集した敵を焼き払う。', en: 'Flamethrower. Piercing flames burn through packed enemies.' },
  'part.blade.name': { ja: 'BL-7 ヒートブレード', en: 'BL-7 Heat Blade' },
  'part.blade.desc': { ja: '近接用の赤熱刃。前方の扇状範囲を薙ぎ払う。', en: 'Red-hot melee blade. Sweeps a fan-shaped area in front.' },
  'part.none.name': { ja: '(未装着)', en: '(None)' },
  'part.none.desc': { ja: 'ジョイントのみ。武装なしで軽量化。', en: 'Joint only. No weapon, saves weight.' },
  'part.biped.name': { ja: 'LG-2 標準二脚', en: 'LG-2 Standard Biped' },
  'part.biped.desc': { ja: '扱いやすい二脚。速度・積載ともに標準。', en: 'Easy-to-handle biped. Standard speed and load.' },
  'part.rjoint.name': { ja: 'RJ-5 逆関節', en: 'RJ-5 Reverse Joint' },
  'part.rjoint.desc': { ja: '跳ねるように走る逆関節脚。高速だが積載は少なめ。', en: 'Reverse-jointed legs that run in bounds. Fast, but low load capacity.' },
  'part.tank.name': { ja: 'TR-8 キャタピラ', en: 'TR-8 Crawler' },
  'part.tank.desc': { ja: '無限軌道。鈍足で横移動不可だが、重積載と追加防御。', en: 'Crawler tracks. Slow and cannot strafe, but carry heavy loads and add defense.' },
  'part.hover.name': { ja: 'HV-1 ホバー', en: 'HV-1 Hover' },
  'part.hover.desc': { ja: '浮上走行。最速だが慣性で滑る。', en: 'Hover drive. The fastest, but slides with inertia.' },
  'part.spider.name': { ja: 'SP-6 多脚', en: 'SP-6 Multi-Leg' },
  'part.spider.desc': { ja: '六本脚。全方向に同じ速さで動ける安定した脚。', en: 'Six legs. Stable, and equally fast in every direction.' },

  // ---------------------------------------------------------------- データ：エネミー
  'enemy.scarab.name': { ja: 'サンドスカラベ', en: 'Sand Scarab' },
  'enemy.spitter.name': { ja: 'アシッドスピッター', en: 'Acid Spitter' },
  'enemy.troll.name': { ja: 'ロックトロール', en: 'Rock Troll' },
  'enemy.boss.name': { ja: '砂礫王グラヴォルム', en: 'Gravorm, the Gravel King' },
  'enemy.boss.phase2Name': { ja: '赤熱形態', en: 'Red-Hot Form' },
  'enemy.spider.name': { ja: '蒼晶蜘蛛ノクタラクネ', en: 'Noctarachne, the Azure Spider' },
  'enemy.spider.phase2Name': { ja: '晶化暴走', en: 'Crystal Frenzy' },

  // ---------------------------------------------------------------- データ：鉱石
  'ore.iron.name': { ja: '鉄鉱石', en: 'Iron Ore' },
  'ore.iron.short': { ja: '鉄鉱石', en: 'Iron' },
  'ore.iron.desc': { ja: 'あらゆる強化の基本素材。どのエネミーも落とす。', en: 'The basic material for every upgrade. Dropped by all enemies.' },
  'ore.crystal.name': { ja: '酸晶石', en: 'Acid Crystal' },
  'ore.crystal.short': { ja: '酸晶石', en: 'Crystal' },
  'ore.crystal.desc': { ja: 'スピッターの酸腺が結晶化したもの。弾頭と回路に使う。', en: 'A spitter\'s acid gland, crystallized. Used for warheads and circuits.' },
  'ore.core.name': { ja: '岩核', en: 'Rock Core' },
  'ore.core.short': { ja: '岩核', en: 'Core' },
  'ore.core.desc': { ja: 'トロールの体内で圧縮された鉱核。装甲材になる。', en: 'An ore core compressed inside a troll. Used for armor.' },

  // ---------------------------------------------------------------- データ：パーツ強化
  'upgrade.arm.label': { ja: '攻撃力', en: 'Attack' },
  'upgrade.arm.where': { ja: '腕パーツ', en: 'Arm parts' },
  'upgrade.arm.per': {
    ja: 'Lv1〜5：威力 +12%/段　Lv{lv}〜：弾数+1（2発同時。1発の威力はいったん下がり、Lv10で未強化の1.5倍）。さらにヘビーキャノンは貫通（当たった敵ごとに爆発）、フレイムスロワーは射程×2、ヒートブレードは威力×3',
    en: 'Lv1–5: damage +12% per level   Lv{lv}+: +1 shot (2 at once; per-shot damage dips at first, reaching 1.5× the base at Lv10). Also: Heavy Cannon shells pierce (exploding on every enemy hit), Flamethrower range ×2, Heat Blade damage ×3',
  },
  'upgrade.arm.stat': { ja: '威力', en: 'Damage' },
  'upgrade.arm.shots': { ja: ' ×{shots}発', en: ' ×{shots} shots' },
  'upgrade.arm.next': { ja: '次の強化で弾数+1', en: 'Next upgrade: +1 shot' },
  'upgrade.arm.nextSp': { ja: '次の強化で弾数+1・{sp}', en: 'Next upgrade: +1 shot, {sp}' },
  'upgrade.arm.hasSp': { ja: '特性：{sp}', en: 'Trait: {sp}' },
  'upgrade.arm.special': { ja: '特性', en: 'Trait' },
  'upgrade.arm.sp.cannon': { ja: '貫通', en: 'Piercing' },
  'upgrade.arm.sp.flamer': { ja: '射程×2', en: 'Range ×2' },
  'upgrade.arm.sp.blade': { ja: '威力×3', en: 'Damage ×3' },
  'upgrade.torso.label': { ja: '防御力', en: 'Defense' },
  'upgrade.torso.where': { ja: '胴体', en: 'Torso' },
  'upgrade.torso.per': { ja: '1段階ごとに 防御 +2（被ダメージ軽減）', en: 'Defense +2 per level (reduces damage taken)' },
  'upgrade.torso.stat': { ja: '防御', en: 'Defense' },
  'upgrade.legs.label': { ja: '機動性', en: 'Mobility' },
  'upgrade.legs.where': { ja: '脚部', en: 'Legs' },
  'upgrade.legs.per': {
    ja: '1段階ごとに 速度・旋回・加速 +6%　Lv{lv}〜：ジャンプ解放（跳躍中は無敵。レベルが上がるほど遠くへ・短い間隔で跳べる）',
    en: 'Speed, turning and acceleration +6% per level   Lv{lv}+: unlocks Jump (invincible mid-air; higher levels jump farther and more often)',
  },
  'upgrade.legs.stat': { ja: '速度', en: 'Speed' },
  'upgrade.legs.next': { ja: '次の強化でジャンプ解放', en: 'Next upgrade: unlocks Jump' },
  'upgrade.legs.jumpSpec': { ja: '{dist}m / 待ち{cd}s', en: '{dist}m / cooldown {cd}s' },
  'upgrade.legs.jump': { ja: 'ジャンプ', en: 'Jump' },
  'upgrade.headCpu.label': { ja: '実行速度', en: 'Exec Speed' },
  'upgrade.headCpu.where': { ja: '頭部A（回路ユニット）', en: 'Head A (circuit unit)' },
  'upgrade.headCpu.per': { ja: '1段階ごとに 回路の処理速度 +20%', en: 'Circuit processing speed +20% per level' },
  'upgrade.headCpu.stat': { ja: '処理', en: 'Clock' },

  // ---------------------------------------------------------------- データ：レアエネミー
  'rare.prefix': { ja: '輝晶', en: 'Glimmering ' },

  // ---------------------------------------------------------------- データ：ブースターの等級
  'tier.10.name': { ja: '極', en: 'Legendary' },
  'tier.8.name': { ja: '秀', en: 'Epic' },
  'tier.5.name': { ja: '優', en: 'Superior' },
  'tier.3.name': { ja: '良', en: 'Fine' },
  'tier.0.name': { ja: '並', en: 'Common' },

  // ---------------------------------------------------------------- データ：ブースターが上げる性能
  'stat.clock': { ja: '処理', en: 'Clock' },
  'stat.sensor': { ja: 'センサー', en: 'Sensor' },
  'stat.eff': { ja: '出力効率', en: 'Efficiency' },
  'stat.hp': { ja: '耐久', en: 'HP' },
  'stat.def': { ja: '防御', en: 'Defense' },
  'stat.power': { ja: '出力', en: 'Output' },
  'stat.dmg': { ja: '威力', en: 'Damage' },
  'stat.speed': { ja: '速度', en: 'Speed' },
  'stat.turn': { ja: '旋回', en: 'Turning' },
  'stat.accel': { ja: '加速', en: 'Accel' },
  'stat.cap': { ja: '積載', en: 'Load' },

  // ---------------------------------------------------------------- データ：地区
  'district.wasteland.1.name': { ja: '第1地区', en: 'District 1' },
  'district.wasteland.1.sub': { ja: '赤錆の平原', en: 'Rust Plains' },
  'district.wasteland.2.name': { ja: '第2地区', en: 'District 2' },
  'district.wasteland.2.sub': { ja: '骨の渓谷', en: 'Bone Canyon' },
  'district.wasteland.3.name': { ja: '第3地区', en: 'District 3' },
  'district.wasteland.3.sub': { ja: '灼砂の窪地', en: 'Scorched Hollow' },
  'district.cave.1.name': { ja: '第1地区', en: 'District 1' },
  'district.cave.1.sub': { ja: '崩落の底', en: 'Rubble Floor' },
  'district.cave.2.name': { ja: '第2地区', en: 'District 2' },
  'district.cave.2.sub': { ja: '蒼晶の坑道', en: 'Azure Shafts' },
  'district.cave.3.name': { ja: '第3地区', en: 'District 3' },
  'district.cave.3.sub': { ja: '骨喰いの外縁', en: 'Bone-Eater Rim' },

  // ---------------------------------------------------------------- データ：フィールド
  'field.wasteland.name': { ja: '荒野 第7区画', en: 'Wasteland Sector 7' },
  'field.wasteland.desc': {
    ja: '見通しの良い荒野。横に並ぶ地区を順に制圧していく。ボス戦は全地区が戦場になる。',
    en: 'Open wasteland with clear sightlines. Take the side-by-side districts one at a time. The boss fight spans every district.',
  },
  'field.wasteland.bossWarn': { ja: '大型の生体反応が地中を接近中！', en: 'A massive life sign is closing in underground!' },
  'field.cave.name': { ja: '円形洞窟「奈落の大空洞」', en: 'Circular Cave "Abyssal Hollow"' },
  'field.cave.bossWarn': { ja: '天井の暗闇から巨大な生体反応が降りてくる！', en: 'A giant life sign is descending from the darkness above!' },
  'field.cave.desc': {
    ja: '巨大な円形の地下空洞。中心に降下し、地区を掃討するたびに外側の輪へ戦場が広がる。全地区を掃討すると空洞全体でボス戦になる。',
    en: 'A huge circular cavern. You drop into the center, and each district you clear widens the battlefield to the next outer ring. Clear them all to fight the boss across the whole cavern.',
  },
  'field.arena.name': { ja: '闘技場「鉄の円環」', en: 'Arena "Iron Ring"' },
  'field.arena.desc': {
    ja: '半径{r}mの円形闘技場。岩は中心に対して点対称に置かれ、どちらの開始位置からも同じ地形になる。{at}秒から外周の電磁柵が半径{min}mまで狭まり、{time}秒で決着がつかなければ残りHPの割合で勝敗を決める。',
    en: 'A circular arena {r}m in radius. Rocks are placed point-symmetrically, so both starting positions see the same terrain. From {at}s the perimeter fence closes in to a {min}m radius; if there is no winner by {time}s, the remaining HP percentage decides.',
  },
  'field.abyss.name': { ja: '地底神殿「鼓動の聖域」', en: 'Underground Temple "Sanctum of the Pulse"' },
  'field.abyss.desc': {
    ja: '地底文明が遺した円形の聖域。各層で地底のマシン1機と回路どうしで戦う。時間とともに結界が狭まり、大地の脈動中は相手が脈動に共鳴して回路の処理速度が{k}倍になる。勝てば次の層が解放され、鉱石とブースターを持ち帰れる。',
    en: 'A circular sanctum left by a subterranean civilization. On each floor you face one subterranean machine, circuit against circuit. The barrier closes in over time, and during an earth pulse your opponent resonates with it and its circuit runs {k}× faster. Win to unlock the next floor and bring back ore and a booster.',
  },

  // ---------------------------------------------------------------- データ：地底エリアのマシン（abyss.js の ABYSS_MECHS。sub = 層の名前）
  'abyss.arkes.name': { ja: '守門機アルケス', en: 'Gatekeeper Arkes' },
  'abyss.arkes.sub': { ja: '門の回廊', en: 'Corridor of Gates' },
  'abyss.arkes.desc': {
    ja: '聖域の門を守る番兵。ガトリングで間合いを詰め、光の刃で斬り伏せる。弾が迫れば前へ跳んでかわし、そのまま斬りかかる。',
    en: 'The sentinel of the sanctum gates. It closes in under gatling fire and cuts you down with a blade of light. When shots come in, it leaps forward over them and strikes as it lands.',
  },
  'abyss.vesperia.name': { ja: '祭祀機ヴェスペリア', en: 'Ritualist Vesperia' },
  'abyss.vesperia.sub': { ja: '祭儀の円庭', en: 'Ritual Court' },
  'abyss.vesperia.desc': {
    ja: '脈動を祀る祭祀の機体。距離を保ってミサイルと貫通榴弾を浴びせ、近づかれると跳んで逃れる。',
    en: 'A ritual machine that worships the pulse. It keeps its distance, raining missiles and piercing shells, and leaps away when you get close.',
  },
  'abyss.zenordia.name': { ja: '王機ゼノ＝オルディア', en: 'Sovereign Xeno-Ordia' },
  'abyss.zenordia.sub': { ja: '王の心臓', en: 'Heart of the King' },
  'abyss.zenordia.desc': {
    ja: '地底文明の王の機体。六本の脚で滑るように回り込み、出力を自在に切り替えて貫通榴弾とガトリングを撃ち込む。',
    en: 'The machine of the subterranean king. It glides around you on six legs, shifting its output at will as it pours in piercing shells and gatling fire.',
  },

  // ---------------------------------------------------------------- データ：回路タイルの分類
  'tilegroup.move.name': { ja: '移動', en: 'Move' },
  'tilegroup.atk.name': { ja: '攻撃', en: 'Attack' },
  'tilegroup.sys.name': { ja: '制御', en: 'Control' },
  'tilegroup.cond.name': { ja: '判定', en: 'Condition' },

  // ---------------------------------------------------------------- データ：回路タイル
  'tile.start.name': { ja: 'START（実行開始位置）', en: 'START (where execution begins)' },
  'tile.move_f.name': { ja: '前進', en: 'Forward' },
  'tile.move_f.short': { ja: '前進', en: 'Forward' },
  'tile.move_b.name': { ja: '後退', en: 'Back' },
  'tile.move_b.short': { ja: '後退', en: 'Back' },
  'tile.strafe_l.name': { ja: '左へ平行移動', en: 'Strafe left' },
  'tile.strafe_l.short': { ja: '左移動', en: 'Strafe L' },
  'tile.strafe_r.name': { ja: '右へ平行移動', en: 'Strafe right' },
  'tile.strafe_r.short': { ja: '右移動', en: 'Strafe R' },
  'tile.turn_l.name': { ja: '左旋回', en: 'Turn left' },
  'tile.turn_l.short': { ja: '左旋回', en: 'Turn left' },
  'tile.turn_r.name': { ja: '右旋回', en: 'Turn right' },
  'tile.turn_r.short': { ja: '右旋回', en: 'Turn right' },
  'tile.face.name': { ja: '最寄りの敵へ向く', en: 'Face the nearest enemy' },
  'tile.face.short': { ja: '敵へ向く', en: 'Face foe' },
  'tile.jump.name': { ja: 'ジャンプ（脚部 強化Lv{lv}以上。跳躍中は無敵）', en: 'Jump (legs upgrade Lv{lv}+; invincible mid-air)' },
  'tile.jump.short': { ja: 'ジャンプ', en: 'Jump' },
  'tile.jump.param.0': { ja: '前', en: 'Fwd' },
  'tile.jump.param.1': { ja: '後', en: 'Back' },
  'tile.jump.param.2': { ja: '左', en: 'Left' },
  'tile.jump.param.3': { ja: '右', en: 'Right' },
  'tile.jump.param.4': { ja: '敵から離脱', en: 'Evade' },
  'tile.fire_l.name': { ja: '左腕で攻撃', en: 'Attack with left arm' },
  'tile.fire_l.short': { ja: '左腕攻撃', en: 'Fire L' },
  'tile.fire_r.name': { ja: '右腕で攻撃', en: 'Attack with right arm' },
  'tile.fire_r.short': { ja: '右腕攻撃', en: 'Fire R' },
  'tile.fire_both.name': { ja: '両腕で攻撃', en: 'Attack with both arms' },
  'tile.fire_both.short': { ja: '両腕攻撃', en: 'Fire LR' },
  'tile.power.name': { ja: '出力配分を変更（腕への割合）', en: 'Change output split (share to arms)' },
  'tile.power.short': { ja: '出力', en: 'Output' },
  'tile.wait.name': { ja: '待機', en: 'Wait' },
  'tile.wait.short': { ja: '待機', en: 'Wait' },
  'tile.c_near.name': { ja: '敵が○m以内にいるか', en: 'Enemy within ○m?' },
  'tile.c_near.short': { ja: '敵≦', en: 'Foe≦' },
  'tile.c_near.mini': { ja: '敵≦', en: 'E≦' },
  'tile.c_front.name': { ja: '前方±○°に敵がいるか', en: 'Enemy within ±○° ahead?' },
  'tile.c_front.short': { ja: '前方敵', en: 'Ahead?' },
  'tile.c_front.mini': { ja: '前方敵', en: 'Fr?' },
  'tile.c_left.name': { ja: '最寄りの敵は左側か', en: 'Is the nearest enemy to the left?' },
  'tile.c_left.short': { ja: '敵は左', en: 'Foe L?' },
  'tile.c_left.mini': { ja: '敵は左', en: 'L?' },
  'tile.c_count.name': { ja: 'センサー内の敵が○体以上か', en: '○ or more enemies in sensor range?' },
  'tile.c_count.short': { ja: '敵数≧', en: 'Foes≧' },
  'tile.c_count.mini': { ja: '敵数≧', en: 'N≧' },
  'tile.c_count.unit': { ja: '体', en: '' },
  'tile.c_hp.name': { ja: 'HP残量が○%以下か', en: 'HP at or below ○%?' },
  'tile.c_hp.mini': { ja: 'HP≦', en: 'HP≦' },
  'tile.c_ready_l.name': { ja: '左腕が攻撃可能か（リロード中でない）', en: 'Left arm ready? (not reloading)' },
  'tile.c_ready_l.short': { ja: '左腕OK', en: 'L ready' },
  'tile.c_ready_l.mini': { ja: '左腕O', en: 'LOK' },
  'tile.c_ready_r.name': { ja: '右腕が攻撃可能か（リロード中でない）', en: 'Right arm ready? (not reloading)' },
  'tile.c_ready_r.short': { ja: '右腕OK', en: 'R ready' },
  'tile.c_ready_r.mini': { ja: '右腕O', en: 'ROK' },
  'tile.c_proj.name': { ja: '敵弾が○m以内に接近しているか', en: 'Enemy shot within ○m?' },
  'tile.c_proj.short': { ja: '敵弾≦', en: 'Shot≦' },
  'tile.c_proj.mini': { ja: '敵弾≦', en: 'S≦' },
  'tile.c_jump.name': { ja: 'ジャンプ可能か（脚部 強化Lv6以上・再使用待ちでない）', en: 'Can jump? (legs upgrade Lv6+, not on cooldown)' },
  'tile.c_jump.short': { ja: '跳躍OK', en: 'Jump ok' },
  'tile.c_jump.mini': { ja: '跳躍O', en: 'J?' },
  'tile.c_boss.name': { ja: 'ボスが出現しているか', en: 'Has the boss appeared?' },
  'tile.c_boss.short': { ja: 'ボス?', en: 'Boss?' },
  'tile.c_boss.mini': { ja: 'ボス?', en: 'B?' },
  'tile.c_rand.name': { ja: 'ランダム（○%の確率でYES）', en: 'Random (YES with ○% chance)' },
  'tile.c_rand.short': { ja: '確率', en: 'Chance' },
  'tile.c_rand.mini': { ja: '確率', en: '%?' },
};
