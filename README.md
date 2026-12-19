# DUSK COIL ｜ ダスクコイル

[ブラウザで遊ぶ](https://garashia.github.io/dusk-coil/)

夕暮れの峡谷をジェットで飛ぶ、全5ウェーブのドット絵シューティング。照準を大きく振って飛兵の群れを払い、機械竜の頭でピタッと止めて集中レーザー。最後に待つのはコイルクイーン。

## 操作

| 操作 | スマホ・タブレット | PC |
| --- | --- | --- |
| 移動・照準 | 画面の好きな位置からドラッグ | マウス移動、矢印キー、WASD |
| ショット | 自動 | 自動 |
| 限界解放 | 右下のボタン | スペースキー、右下のボタン |
| 一時停止・再開 | 右上の一時停止、再開ボタン | Esc、P、画面のボタン |

機体は照準の下を飛びます。スマホでは画面下側からドラッグすると、指で敵を隠さずに狙えます。いったん指を離して、別の場所から続けて操作できます。「遊び方」で揺れや動きを軽減できます。タブを離れると一時停止します。全画面ボタンは対応ブラウザのみで表示します。

## 戦い方

- **群れを払う**　照準を振ると1射で最大7機の飛兵を狙えます。紫の飛兵は1発、赤い装甲兵は通常弾2発で撃破できます。赤い弾と、警告の輪が出た場所への突進を避けましょう。
- **機械竜を狙う**　照準を約0.18秒静止させると、機械竜への威力が通常の3倍に。頭を倒すと残りの節が連鎖爆発します。胴を途中で切ると後ろの節が新たな頭になり、別方向へ飛びます。分裂した竜も含めて全滅させれば次の波へ。ライフが1回復します（最大4）。
- **連撃をつなぐ**　飛兵と竜の節を続けて破壊すると、5連撃ごとに得点倍率が1ずつ上がります（最大9倍）。被弾、2.15秒の中断、次の波の開始で連撃はリセットされます。
- **炎の翼を開く**　右下の「解放」で敵弾と出現中の飛兵を消し、竜の頭にもダメージ。発動から1.45秒は無敵になり、3.6秒間は金色の多重砲撃が続きます。初回は満タンです。効果終了後は戦闘時間18秒で満タンになり、撃破で短縮できます。波の間の採点中は効果時間が減りません。
- **女王の守りを崩す**　体力が半分になると青い輪と護衛が出現。女王の頭に当てた弾は護衛に流れます。2機とも倒すと輪が赤く変わり、女王は5方向に撃ち返します。

## ランクと記録

画面上部に目標までの残り秒数、目標連撃数、無傷の印を表示します。各波で3条件を個別に採点し、達成した条件ごとに1点とスコア1,000点を獲得します。時間切れでも戦闘は続きます。

| ウェーブ | 目標タイム | 目標連撃 | 無傷 |
| --- | --- | --- | --- |
| 01 | 18秒以内 | 15以上 | 被弾0 |
| 02 | 19秒以内 | 20以上 | 被弾0 |
| 03 | 24秒以内 | 25以上 | 被弾0 |
| 04 | 24秒以内 | 30以上 | 被弾0 |
| 05 | 29秒以内 | 35以上 | 被弾0 |

累計0点でD、2点でC、5点でB、8点でA、11点でS、14点でSS（満点15点）。Cから援護機が1機、Aから2機になり、昇格で射撃間隔が短くなります。クリア後は各波の結果と戦闘時間の合計を表示します。合計タイムには一時停止、採点中、ヒットストップを含めません。

## 参考にしたゲーム設計と今回の実装

- [アリカの開発者インタビュー](https://www.arika.co.jp/special/special_interview/inter_tap/inter_tap02.html)で語られた段位と速度をヒントに、各波のタイム、連撃、無傷を独立して評価し、昇格で援護機を強化する仕組みを設計しました。
- [『戦国無双』15周年インタビュー](https://www.famitsu.com/news/201903/01172581.html)の神速攻撃に関する鯉沼氏の説明を参考に、群れに強い拡散射撃と、竜に強い集中射撃を照準の速度で切り替えます。
- [Lin ほか、2022年のアクションゲームの打撃感に関する比較研究](https://faculty.washington.edu/zkwen/articles/lin22features.pdf)を参考に、まとめ撃ち、竜の撃破、限界解放の強さに応じて停止時間、効果音、画面の揺れを変えています。このゲームでの効果を実験で測定したものではありません。

キャラクター、ロゴ、画面、音楽、効果音、採点条件は本作独自のものです。

## 動作・構成

ビルド不要。GitHub Pages の公開元は main ブランチのルートです。ローカルで試す場合はこのディレクトリで `python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開きます。

- `art.js` と `flight.js` はロゴ、キャラクター、空、地形などをピクセル単位で生成します。Three.js の透視投影カメラ、ベクトルと曲線を使い、最終描画は低解像度の Canvas 2D で行います。
- `main.js` と `battle.js` は入力、ランク、連撃、敵の編隊・分裂、当たり判定、Web Audio による独自の楽曲・効果音、状態遷移を扱います。
- 画像や音声ファイル、人物写真、外部配信フォントは使用していません。最高スコア・最高ランク・最大連撃・最速クリアタイムと音・動きの設定はブラウザの localStorage に保存します。ゲーム内に解析・広告・ランキング送信用のコードはありません。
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
