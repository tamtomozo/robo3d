# IRON WASTELAND — 荒野機兵戦記

![IRON WASTELAND](lp/img/ogp.jpg)

**パーツを組み、回路を刻め。百の群れの先に、王が待つ。**

機兵をパーツから組み立て、タイルを並べて戦い方をプログラムし、押し寄せる魔物の群れとボスに挑むブラウザゲームです。無料・インストール不要で、PC とスマホのブラウザで遊べます。

- ▶ **遊ぶ**：https://tamtomozo.github.io/robo3d/
- 📖 **ゲーム紹介ページ**：https://tamtomozo.github.io/robo3d/lp/

## 特徴

- **組む**：頭部A（回路ユニット）・頭部B（出力レギュレーター）・胴体・左右の腕・脚部の6か所にパーツを装着
- **刻む**：移動・攻撃・制御・判定のタイルを回路盤に並べ、戦闘中の行動をプログラム。戦闘中に回路1〜3を切り替えられる
- **配る**：ジェネレーターの出力を腕（火力）と脚（機動力）に配分
- **鍛える**：エネミーが落とす鉱石でパーツを強化し、レアエネミーのブースターでさらに性能を上げる
- **戦う**：1地区あたり最大100体の群れ、各フィールド8層、その先のボス
- **対戦**：機体データをファイルで交換し、回路どうしで1対1

---

## English

**Build your mech. Wire its mind. Beyond the swarm, the king awaits.**

A free browser game: assemble a mech from parts, program how it fights by laying out circuit tiles, and send it against swarms of up to 100 creatures and the bosses beyond. No install — runs in PC and mobile browsers.

- ▶ **Play**: https://tamtomozo.github.io/robo3d/
- 📖 **About this game**: https://tamtomozo.github.io/robo3d/lp/?lang=en

---

## 開発メモ

- ビルド不要。`index.html` をブラウザで直接開けば動く（素の HTML5 Canvas + JavaScript）
- クローンしたら一度だけ `git config core.hooksPath .githooks` を実行する（コミット時に翻訳の確認と、キャッシュ対策の版番号の書き換えを行う）
- 文章は `js/lang.js` に日本語・英語をまとめて定義している。確認は `node tools/check-lang.js`
- 3D 表示の機体はパーツの 3D モデルで描く（`js/mech3d.js`）。モデルは Blender で作り、`js/mech-models.js` に書き出す（手で書き換えない）
  - 作り方は `tools/blender/build_mech_parts.py`、書き出しは `tools/blender/export_mech_models.py`。どちらも Blender の Python で `exec(open(ファイル).read())` として実行する（Blender のシーン「Robo3D_Mech」に作る）
  - エネミーとボスのモデルは `tools/blender/build_enemies.py` で同じシーンに作る。書き出しは機体と同じ `export_mech_models.py` で、シーンにある機体パーツとエネミーがまとめて `js/mech-models.js` に入る（書き出す前に両方を作っておく）
  - 描き方：エネミーは `js/enemy3d.js`（雑魚は歩きの形を数コマ焼き込み、種類×コマごとにまとめて描く。ボスは脚を毎フレーム組み立てる）、弾は `js/shot3d.js`、爆発・煙・土煙・火花・破片・衝撃波・斬撃は `js/fx3d.js`。地底のマシンは機体のモデルを、その色で塗り替えて使う
  - ガレージなどの画面は 2D のまま
  - 軽くするため、球・円柱の分割数は `build_mech_parts.py` の `DETAIL`（今は 0.6）倍に減らして作る（エネミーも同じ）。1.0 にすると書いてある分割数のまま作る
  - 小さいエネミー（スカラベ）は数が多いので本当の影を落とさず、丸い影を描く（`js/enemy3d.js` の `SHADOW_R`）
  - 地面の絵（2D の絵を貼った板）は重いので、2 フレームに1回だけ描き直す（`js/view3d.js` の `GROUND_EVERY`）。動くもの（丸い影・センサーの輪）は立体で毎フレーム描く
  - 地面の絵の画素数の上限は `GROUND_PX`（200 万画素。画面の小さい端末は `GROUND_PX_LOW` の 90 万画素）。上げるとくっきりするが重くなる
  - モデルのそろっていないパーツを付けた機体は、今までどおり 2D の絵を貼った板で描く
- `lp/` はゲーム紹介ページ。画像は `node tools/make-lp-shots.js [名前...]` で作り直せる（戦闘の写真はゲームを開いて 3D の場面をそのまま撮る。ガレージの写真は録画 `dist/rec-*.mp4` から、メイン画像・SNS 用画像はカバー絵から）
- `tools/` のほかのスクリプト：`make-zip.js`（投稿サイト用の zip）・`make-cover.js`（カバー画像）・`record.js`（プレイ動画の録画）。`record.js` と `make-lp-shots.js` は、はじめに `cd tools && npm install` が必要

© 2026 tomozo
