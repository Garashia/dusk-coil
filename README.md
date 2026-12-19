# DUSK COIL ｜ ダスクコイル

[ブラウザで遊ぶ](https://garashia.github.io/dusk-coil/)

夕暮れの峡谷をジェットで飛び、機械竜の群れと戦うドット絵シューティング。全5ウェーブ、最終戦の相手はコイルクイーン。

## 操作

| 操作 | スマホ・タブレット | PC |
| --- | --- | --- |
| 移動・照準 | 画面の好きな位置からドラッグ | マウス移動、矢印キー、WASD |
| ショット | 自動 | 自動 |
| パルス | 右下のボタン | スペースキー、右下のボタン |
| 一時停止・再開 | 右上の一時停止、再開ボタン | Esc、P、画面のボタン |

- 四角い照準を敵に合わせると色が変わります。機体は照準の下を飛びます。スマホでは指をいったん離して違う位置から動かしても、照準は飛びません。
- 頭を破壊すると残りの胴も消滅。途中の節を破壊すると後ろの節が新たな頭になり、別方向へ飛びます。連続破壊は最大9倍。手早く頭を落とすか、分裂させて得点を狙うかを選べます。
- 赤い弾と、警告の輪が出た場所への突進を回避。パルスは敵弾を消して出現中の頭を攻撃し、12秒で再充電されます。次のウェーブ開始時にライフが1回復します（最大4）。
- 「遊び方」で画面の揺れや動きを軽減できます。タブを離れると一時停止します。全画面ボタンは対応ブラウザでのみ表示します。

## 動作・構成

ビルド不要。GitHub Pages の公開元は main ブランチのルートです。ローカルで試す場合はこのディレクトリで `python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開きます。

- `art.js` はロゴ、キャラクター、空、地形などをピクセル単位で生成します。Three.js の透視投影カメラ、ベクトルと曲線を使い、最終描画は低解像度の Canvas 2D で行います。
- `main.js` は入力、敵の編隊・分裂、当たり判定、Web Audio による独自の楽曲・効果音、状態遷移を扱います。
- 画像や音声ファイル、人物写真、外部配信フォントは使用していません。スコアと音・動きの設定はブラウザの localStorage に保存します。ゲーム内に解析・広告・ランキング送信用のコードはありません。
- `three.min.js` は Three.js r180 の使用部分をまとめたものです。[MITライセンスと著作権表示](THREE-LICENSE.txt)。再生成するには空の作業ディレクトリで次を実行し、生成ファイルをゲーム本体の隣に置きます。

```sh
npm install three@0.180.0 esbuild@0.25.12
cat > subset.mjs <<'JS'
export {PerspectiveCamera} from 'three/src/cameras/PerspectiveCamera.js';
export {Vector3} from 'three/src/math/Vector3.js';
export {CatmullRomCurve3} from 'three/src/extras/curves/CatmullRomCurve3.js';
JS
npx esbuild subset.mjs --bundle --minify --format=iife --global-name=THREE --outfile=three.min.js --banner:js="/*! Three.js r180 subset | Copyright © 2010-2025 three.js authors | MIT, see THREE-LICENSE.txt */"
```

## 操作設計の参考資料

- [Apple WWDC24 – Design advanced games for Apple platforms](https://developer.apple.com/videos/play/wwdc2024/10085/)
- [web.dev – Accessible tap targets](https://web.dev/articles/accessible-tap-targets)
- [Game Accessibility Guidelines – Alternatives to holding buttons](https://gameaccessibilityguidelines.com/avoid-provide-alternatives-to-requiring-buttons-to-be-held-down/)
- [MDN – touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action)
- [MDN – Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
