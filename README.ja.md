# liquid-glass-renderer

[English](README.md) · [Español](docs/i18n/README.es.md) · **日本語**

**依存関係なしの1ファイルで、Webにリキッドグラスを。** AppleのLiquid Glassに着想を得てWebGL2で構築されており、実際の屈折・分散・フレネル反射を描画します。CSSの`backdrop-filter`によるフォールバックも備えています。MITライセンスです。

![WebGL2で描画されたリキッドグラス: 天井の照明を屈折させるピル型、夕景の上で融合する2つのしずく、色収差、ガラス上の雨粒](docs/hero.gif)

- **本物の光学:** 両面でのスネルの法則による屈折、縁でのフレネル反射、アッベ数から生じる色収差。
- **融合する形状:** rect、pill、circle、squircleを最大4つまで、継ぎ目なくつなげられます。
- **表面効果:** 雨粒、フルーテッドグラス、タイル、傷、霧、霜。
- **軽量:** 約23 kB、依存関係ゼロ。ESモジュール、CommonJS、通常の`<script>`のいずれでも使え、型定義も含まれます。
- **29種類のプリセット**が`presets/presets.json`にあり、[playground](https://eluan-ezg.github.io/liquid-glass-playground/)で使われているものと同じです。

**[ライブデモ](https://eluan-ezg.github.io/liquid-glass-renderer/)** · **[Playground: 見た目を調整して書き出す](https://eluan-ezg.github.io/liquid-glass-playground/)** · [npm](packages/liquid-glass/) · [Good first issues](https://github.com/eluan-ezg/liquid-glass-renderer/labels/good%20first%20issue)

## クイックスタート

```html
<canvas id="glass" style="position:fixed;inset:0;width:100%;height:100%"></canvas>
<script src="https://cdn.jsdelivr.net/gh/eluan-ezg/liquid-glass-renderer@v0.1.0/src/liquid-glass.js"></script>
<script>const img = new Image(); img.onload = () => LiquidGlass.mount(glass, { background: img, shapes: (w, h) => [{ x: w / 2, y: h / 2, w: 320, h: 96, shape: 'pill' }] }); img.src = 'your-photo.jpg';</script>
```

| | |
|---|---|
| ![実際の屈折](docs/tiles/refraction.jpg) | ![分散](docs/tiles/dispersion.jpg) |
| ![融合する形状](docs/tiles/merge.jpg) | ![雨粒](docs/tiles/drops.jpg) |

<details>
<summary><b>レンダラーの使い方（API）</b></summary>

- `LiquidGlass.mount(canvas, { background, shapes, params })`は、サイズ調整、デバイスピクセル比、リサイズを処理します。`{ update, redraw, refreshBackground, drawNow, destroy }`を返し、WebGL2が使えない場合は`null`を返します。
- `LiquidGlass.create(canvas)`は低レベルなレンダラーで、`setBackground(source)`、`render(shapes, params, dpr)`、`destroy()`を提供します。
- `LiquidGlass.cssFallback(params, shape)`は、WebGL2が使えないブラウザ向けにCSS宣言（`backdrop-filter`、縁の光、影）を返します。
- `LiquidGlass.DEFAULTS`には、すべてのパラメーターとそのデフォルト値が入っています。すべてのキーと範囲は[docs/parameters.md](docs/parameters.md)を参照してください。
- 形状はCSSピクセル単位の`{ x, y, w, h, shape, radius, rotation }`で、`x, y`は中心を表します。
- 背景は、canvas、画像、動画フレームなど、渡した画像です。ブラウザの仕様上、ページ自身のライブDOMを読み取ることはできません。
- ガラスは描画だけを行います。実際のボタンやテキストはcanvasの上のDOMに残るため、フォーカス、リンク、スクリーンリーダーはそのまま動作します。

</details>

<details>
<summary><b>光の仕組み</b></summary>

- 形状は符号付き距離場（SDF）です。複数の形状は滑らかな最小値（smooth minimum）でつながり、法線は高さ場の傾きから得られます。
- スネルの法則は、空気の層をはさんで、湾曲した上面と平らな下面の両方に適用されます。中心部は平らなままなので、透明なガラスの下のテキストは鮮明に読めます。
- 分散は、`n_d`とアッベ数に当てはめたコーシーの式に従い、スペクトル全体でサンプリングされます。
- 反射にはSchlickのフレネル項を使います。光の当たる縁には輝きが、反対側には柔らかな反射が現れます。
- しずくはすべて、小さな球面レンズです。

</details>

<details>
<summary><b>このリポジトリの内容</b></summary>

| パス | 内容 |
|---|---|
| `src/liquid-glass.js` | レンダラー本体 |
| `src/scenes.js` | コードで描く背景と、ガラス上のコンテンツ |
| `src/roles.js` | ロール書き出し用ランタイム: UIロールごとに1つの見た目を持ち、厳密性テスト付き |
| `presets/presets.json` | プリセット。`src/presets.js`は`node tools/build-presets.mjs`で生成されます |
| `packages/liquid-glass/` | npmパッケージ`liquid-glass-renderer` |
| `examples/` | ボタン、カード、融合するピル型の例 |
| `tests/reference.html` | ピクセル参照テスト: タイトルがPASSで始まる必要があります |

</details>

## ライセンス

| 対象 | ライセンス |
|---|---|
| このリポジトリ内のすべて | [MIT](LICENSE), Copyright (c) 2026 CleverEAde Tangarife Zäch |
| `docs/`内の写真 | CC0（[playgroundの写真セット](https://github.com/eluan-ezg/liquid-glass-playground/blob/main/assets/backgrounds/CREDITS.md)より） |

このレンダラーを使う[playgroundアプリ](https://github.com/eluan-ezg/liquid-glass-playground)には、独自のライセンス（PolyForm Noncommercial）があります。そこから書き出したものはすべてMITです。

**作者:** CleverEAde Tangarife Zäch（[Go and Grow](https://goandgrow.app)の制作者）。「Liquid glass」は視覚スタイルの名称であり、本プロジェクトはAppleとは関係ありません。
