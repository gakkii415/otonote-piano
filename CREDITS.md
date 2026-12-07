# 楽曲・音源の出典

## ピアノMIDI

参照したピアノMIDI・楽譜に基づくデータを収録しています。音符を一律に間引く簡略化、リズムの丸め、オクターブ変更は行いません。出典譜の画像・PDFは再配布していません。

| 曲 | 出典 | 収録データ |
| --- | --- | --- |
| ローリンガール / wowaka | [Ichigo’s Sheet Music](https://ichigos.com/sheets/v)、marasy8 編曲 / chris3169512 採譜、ID 2562 | ダウンロードしたMIDIのバイト列をそのまま保持。2,880音、冒頭208 BPMの上級譜。[配布元の利用条件](https://ichigos.com/legal)。 |
| 三葉のテーマ / RADWIMPS | [Mitsuha's Theme - Kimi No Na Wa](https://onlinesequencer.net/4649597)、投稿者名の表示なし | 全649音、100 BPM。取得時の音程・時刻・長さ・音量・ピアノプログラムを保持してMIDIへ変換。 |
| スパークル / RADWIMPS | [Kimi no Na wa - Sparkle (Piano).mid](https://onlinesequencer.net/1211708)、投稿者名の表示なし | 全2,962音、76 BPM。取得時の音程・時刻・長さ・音量・ピアノプログラムを保持。同音高の重なりを失わないため3トラックに分離。左右の色分けのみC4を境に推定。 |
| 糸守高校 / RADWIMPS | [Itomori High School](https://www.scribd.com/document/706634815/Itomori-High-School)、noeli 編曲のピアノ独奏譜、公開閲覧可能な全2ページ | 67小節、143 BPM。和音・伴奏・休符・装飾音・タイ・クロススタッフの連符を採譜。音域変更や伴奏の削減は行わない。 |
| よろこびの歌 / L. v. Beethoven | パブリックドメインの旋律 | 右手単音と左手の長い単音による入門曲。`scripts/create-demo.mjs` で生成。 |

`scripts/sources/` に取得時の音列と採譜を保持します。Online Sequencerの音列は各公開ページが読み込む `get_proto.php` と公開のNote/Sequenceスキーマから取得。ソースにテンポ変更マーカーや使用音色のデチューン指定はありません。音高・四分音符あたりの時間単位・プログラム・強弱は同サービスのMIDI書き出しに対応します。MIDIの分解能は9,600 ticks/四分音符で、変換誤差は最大1 tickです。`npm run catalog` は書き出したMIDIを再読込し、全音符の一致を検査します。

「糸守高校」の演奏上の解釈: 無音程の休符を保持し、タイは音を打ち直さず結合。装飾音は各1/16拍として主音の直前に配分し、スタッカートは記譜音価の半分の長さで再生します。rit.・accel.・フェルマータの伸縮量は譜面だけでは確定できないため、自動で創作せず143 BPMの一定テンポとし、アプリにも未反映と表示します。ペダル区間はMIDIのCC64に保存しますが、アプリ内のサンプル再生はペダル表現を完全には再現しません。

## ピアノサンプル

Salamander Grand Piano / Alexander Holm、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。

- [サンプルの配布元](https://tonejs.github.io/audio/salamander/)
- [音源プロジェクト](https://github.com/sfzinstruments/SalamanderGrandPiano)

MP3サンプルを同梱し、ブラウザ内で最寄りの音高からピッチを変換して再生します。
