# 楽曲・音源の出典

## ピアノMIDI

初級・中級を目安にしたピアノ練習版を収録しています。元の作品や編曲の権利を主張するものではありません。出典譜の画像・PDFは再配布していません。公開ページの情報をもとにした個人練習用データで、原譜の全音符・演奏表現を再現したものではありません。

| 曲 | 出典 | 練習版の処理 |
| --- | --- | --- |
| ローリンガール / wowaka | [Ichigo’s Sheet Music](https://ichigos.com/sheets/v)、marasy8 編曲 / chris3169512 採譜、ID 2562 | 右手の重音・装飾音、左手の分散和音を削減。左右各1音、104 BPM。原譜は208 BPMの上級譜。配布元の[利用条件](https://ichigos.com/legal)を参照。 |
| 三葉のテーマ / RADWIMPS | [Mitsuha's Theme - Kimi No Na Wa](https://onlinesequencer.net/4649597)、投稿者名の表示なし | 公開のピアノ2音色の音列を左右に分け、音数・音域を整理。左右各1音、80 BPM。 |
| スパークル / RADWIMPS | [Kimi no Na wa - Sparkle (Piano).mid](https://onlinesequencer.net/1211708)、投稿者名の表示なし | ピアノ音列の重音・細かな連打・伴奏を整理。左右各1音、76 BPM。 |
| 糸守高校 / RADWIMPS | [Itomori High School](https://www.scribd.com/document/706634815/Itomori-High-School)、noeli 編曲のピアノ独奏譜、公開閲覧可能な全2ページ | 67小節を採譜。右手は和音の最上音、左手は原譜の小節頭の音を1小節1音に整理。装飾音を省略し、高速パッセージを簡略化、108 BPM。 |
| よろこびの歌 / L. v. Beethoven | パブリックドメインの旋律 | 右手単音と左手の長い単音。`scripts/create-demo.mjs` で生成。 |

`scripts/sources/` に取得時の音列と採譜を保持し、`scripts/create-practice.mjs` で左右2トラックのMIDIを生成します。Online Sequencerの音列は各曲の公開ページが読み込む `get_proto.php` と公開のNote/Sequenceスキーマから取得しています。音高・四分音符あたりの時間単位は同サービスのMIDI書き出しと同じです。自動簡略化は8分音符単位への整理、同時刻の上声選択、左手の2拍単位への整理、音域の縮小を行います。楽曲ごとの教師による難易度認定は行っていません。

## ピアノサンプル

Salamander Grand Piano / Alexander Holm、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。

- [サンプルの配布元](https://tonejs.github.io/audio/salamander/)
- [音源プロジェクト](https://github.com/sfzinstruments/SalamanderGrandPiano)

MP3サンプルを同梱し、ブラウザ内で最寄りの音高からピッチを変換して再生します。
