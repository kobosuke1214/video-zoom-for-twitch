# Video Zoom for Twitch (Unofficial)

[日本語](#日本語) | [English](#english)

> This is an unofficial tool. It is not made, endorsed, or supported by Twitch Interactive, Inc.
> 非公式のツールです。Twitch Interactive, Inc. が作成・承認・サポートしているものではありません。

---

## 日本語

Video Zoom for Twitch は、PCブラウザ版Twitch（twitch.tv）で**配信画面だけ**を拡大して、見たい所へ動かせるChrome拡張機能です。ページ全体の拡大とちがい、チャットやボタンの大きさは変わりません。

### できること
- **拡大・縮小**: 配信画面の上で Ctrl＋マウスホイール。タッチパッドなら2本指のピンチでも動きます。カーソルの下を中心に、最大8倍まで拡大します
- **移動**: 拡大中に画面をドラッグ。ドラッグを終えた時に一時停止しないようにしてあります
- **元に戻す**: 配信画面の上で Ctrl＋0（Macは ⌘＋0）、または元の大きさまで縮小しきる。別のチャンネルへ移った時も自動で元に戻ります
- **シアターモード・全画面**でも使えます
- カーソルが配信画面の上にない時は、Ctrl＋ホイールと Ctrl＋0 はいつものページの拡大・縮小として動きます

### 必要な環境
| 項目 | 内容 |
|---|---|
| ブラウザ | Chrome、Edge など Chromium 系のブラウザ |
| 対象サイト | `https://www.twitch.tv/` |

### 入れ方
1. [Releases](../../releases) から `video-zoom-for-twitch-<バージョン>.zip` をダウンロードして展開する
2. アドレスバーに `chrome://extensions`（Edgeは `edge://extensions`）を入れて開く
3. 「デベロッパー モード」をオンにする
4. 「パッケージ化されていない拡張機能を読み込む」で、展開したフォルダ（`manifest.json` が入っているフォルダ）を選ぶ
5. 開いているTwitchのタブを再読み込みする

> Chrome ウェブストアでは配布していません。読み込んだフォルダは、使っている間は移動・削除しないでください。デベロッパー モードについての警告が出ることがありますが、そのまま使えます。

- **更新**: [Releases](../../releases) から新しいzipを展開して元のフォルダに上書きし、`chrome://extensions` でこの拡張機能の再読み込みボタンを押します（古いものを削除して入れ直しても構いません）
- **消し方**: `chrome://extensions` でこの拡張機能の「削除」を押し、展開したフォルダを消します

### 権限とプライバシー
- 動くのは `www.twitch.tv` のページだけです。拡張機能の詳細画面にも、www.twitch.tv のデータを読み取り・変更する権限として表示されます
- 通信・データの保存・アクセス解析はしません。動作するプログラムは [content.js](content.js) の1ファイルだけです。詳しくは [PRIVACY.md](PRIVACY.md) をご覧ください

### うまく動かない時
広告の再生中は、広告の表示が重なるため拡大やドラッグがうまく動かないことがあります。それ以外で動かない時は、Twitchがプレイヤーの作りを変えた可能性があります。[Issues](../../issues) で知らせてもらえると助かります。

ライセンスは [MIT](LICENSE) です。変更履歴は [CHANGELOG.md](CHANGELOG.md) をご覧ください。

---

## English

Video Zoom for Twitch is a Chrome extension that zooms **only the video player** on twitch.tv and lets you pan to the part you want to see. Unlike browser page zoom, it leaves chat and buttons at their normal size.

### Features
- **Zoom**: Ctrl + mouse wheel over the video, or pinch on a touchpad. Zooms around the cursor, up to 8x
- **Pan**: drag the video while zoomed. Finishing a drag does not pause the stream
- **Reset**: Ctrl + 0 (Cmd + 0 on Mac) over the video, or zoom all the way out. Also resets when you switch channels
- Works in **theater mode and fullscreen**
- When the cursor is not over the video, Ctrl + wheel and Ctrl + 0 work as the normal browser zoom shortcuts

### Requirements
| Item | Details |
|---|---|
| Browser | Chrome, Edge, or other Chromium-based browsers |
| Site | `https://www.twitch.tv/` |

### Install
1. Download `video-zoom-for-twitch-<version>.zip` from [Releases](../../releases) and unzip it
2. Open `chrome://extensions` (Edge: `edge://extensions`)
3. Turn on "Developer mode"
4. Click "Load unpacked" and select the unzipped folder (the one containing `manifest.json`)
5. Reload your open Twitch tabs

> This extension is not on the Chrome Web Store. Keep the unzipped folder in place while you use it. Chrome may show a warning about developer mode; this is expected.

- **Update**: download the new zip from [Releases](../../releases), overwrite the existing folder, and click the reload button for this extension on `chrome://extensions` (or remove the old version and load the new folder)
- **Uninstall**: click "Remove" for this extension on `chrome://extensions`, then delete the unzipped folder

### Permissions and privacy
- Runs only on `www.twitch.tv`. The extension details page lists this as permission to read and change data on www.twitch.tv
- No network requests, no storage, no analytics. All logic is in [content.js](content.js). See [PRIVACY.md](PRIVACY.md)

### If it doesn't work
While an ad is playing, zoom or drag may not work because the ad overlay covers the player. Otherwise, Twitch may have changed its player layout. Please report it on the [Issues](../../issues) page.

---

## License
[MIT](LICENSE). Twitch is a trademark of Twitch Interactive, Inc. This project is not affiliated with Twitch. The icon is original artwork made for this project.

Changes: [CHANGELOG.md](CHANGELOG.md)
