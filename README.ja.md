# <img src="public/favicon.svg" width="32" height="32" align="center" alt=""> Modern Mermaid

[Mermaid](https://mermaid.js.org/) ダイアグラムのオンラインエディタです。片側にコードを書くと、もう片側に図が表示されます。テーマを選んで書き出せば、ドキュメント、スライド、プルリクエストでそのまま使えます。インストールもアカウント登録も不要です。

**[エディタを開く](https://modern-mermaid.mjanez.dev/ja/)** · [ドキュメント（英語）](https://modern-mermaid.mjanez.dev/docs/)

[English](README.md) · [Español](README.es.md) · [Português](README.pt.md) · 日本語 · [简体中文](README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="左に AWS 構成のコード、右に描画された図を表示した Modern Mermaid">
</picture>

## このフォークで追加したもの

このプロジェクトは [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) を拡張したフォークです。エディタ、ライブプレビュー、注釈、24 種類のテーマは元のプロジェクトによるものです。このバージョンでは次の点を拡張しています。

|  | オリジナル | このフォーク |
|---|---|---|
| Mermaid | 11 | 13（ベータ版） |
| テーマ | 24 | 38 |
| アーキテクチャ図のアイコン | Mermaid 標準の 5 個 | Azure、AWS、Google Cloud などを含む 240 個を追加 |
| エディタ | 構文ハイライト | 自動補完、元に戻す履歴、アイコン検索、ファイルのドロップを追加 |
| 書き出し | PNG、JPG | SVG、`.mmd`、ASCII テキストを追加。画像は 1x から 4x |
| 共有リンク | コード、テーマ、背景、フォント | 注釈とノードの色を追加 |
| ローカル保存 | なし | 前回の作業を復元し、名前を付けて図を保存 |
| タッチ操作 | 非対応 | ドラッグで移動、ピンチで拡大縮小、小さな画面ではタブ切り替え |

エディタで開ける例を載せた[リファレンス](https://modern-mermaid.mjanez.dev/docs/)も追加しています。

## テーマ

同じフローチャートを、38 種類のうち 6 種類のテーマで表示した例です。選択するとエディタで開きます。

<table>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=githubDark&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-githubDark.png" alt="GitHub Dark"></a><br>GitHub Dark</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=gitlabLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-gitlabLight.png" alt="GitLab Light"></a><br>GitLab Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=academic&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-academic.png" alt="Academic Paper"></a><br>Academic Paper</td>
  </tr>
  <tr>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=solarizedLight&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-solarizedLight.png" alt="Solarized Light"></a><br>Solarized Light</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=ghibli&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-ghibli.png" alt="Studio Ghibli"></a><br>Studio Ghibli</td>
    <td width="33%"><a href="https://modern-mermaid.mjanez.dev/?theme=brutalist&amp;c=GYGw9g7gxgFghgJwC4AIAyAlAUClVFIDaAwgQLooC0lAfCgA5wCWAJgN4AKzLA-AL44G3KrQA%2BATQCmAZ1EppMJvUIBlRfRRgELSQjKDGrETVEA5MHISSkCAJ6EM1u0NsBbSQDsk%2B3FZu3jPAIsIA"><img src="docs/images/theme-brutalist.png" alt="Brutalist"></a><br>Brutalist</td>
  </tr>
</table>

## クラウド構成図のアイコン

`architecture-beta` の図で、アイコンを `パック名:アイコン名` の形で指定します。

```text
architecture-beta
  group cloud(azure:subscription)[Azure]
  service api(azure:container-apps)[API] in cloud
  service db(azure:postgresql)[Database] in cloud

  api:R --> L:db
```

すべてのアイコンは[アイコンカタログ](https://modern-mermaid.mjanez.dev/docs/icons)で検索できます。エディタで `Ctrl/Cmd + K` を押しても探せます。これらのパックは Modern Mermaid 独自のものなので、GitHub などほかの Mermaid 表示環境では表示されないことがあります。その場合は画像として書き出してください。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.png">
  <img src="docs/images/icons-light.png" alt="検索欄とパック別フィルターのあるアイコンカタログ">
</picture>

## 知っておきたいこと

- 下書きと保存した図はブラウザ内に残ります。サイトデータを消去すると失われます。
- 共有リンクには図の内容がすべて含まれます。リンクを知っている人は誰でも内容を読めます。
- 注釈は共有リンクに含まれますが、書き出した画像には入りません。
- ASCII 出力は、フローチャート、シーケンス図、ER 図など一部の種類で使えます。対応していない種類の場合はエディタが知らせます。
- ノードの色は右クリック、またはタッチ画面での長押しで変更できます。
| ショートカット | 操作 |
|---|---|
| `Ctrl/Cmd + K` | アイコンを探す |
| `Ctrl/Cmd + /` | 行のコメントを切り替える |
| `Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z` | 元に戻す、やり直す |
| `Esc` | 全画面表示を終了、またはメニューを閉じる |

## ローカルで動かす

Node.js 20.19 以上または 22.12 以上と、pnpm が必要です。

```bash
git clone https://github.com/mjanez/modern-mermaid.git
cd modern-mermaid
pnpm install
pnpm dev
```

エディタは http://localhost:5173 で開きます。Chrome 拡張機能として使うには、`pnpm build:extension` を実行し、`chrome://extensions` でデベロッパーモードを有効にして `dist-extension` フォルダを読み込みます。

プルリクエストを送る前に [CONTRIBUTING.md](CONTRIBUTING.md) を読み、`pnpm lint`、`pnpm test`、`pnpm build` を実行してください。コーディングエージェント向けには [AGENTS.md](AGENTS.md) と、このエディタで図を作るための[スキル](skills/modern-mermaid/SKILL.md)があります。

## ライセンスと謝辞

元のプロジェクトと同じ [MIT](LICENSE) ライセンスです。このエディタの土台を作った [gotoailab/modern_mermaid](https://github.com/gotoailab/modern_mermaid) とそのコントリビューター、そして描画エンジンを開発している [Mermaid](https://mermaid.js.org/) チームに感謝します。
