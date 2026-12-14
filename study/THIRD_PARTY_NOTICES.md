# Third-party notices

## StPageFlip (`page-flip` 2.0.7)

The MIT-licensed StPageFlip core powers the in-room photography album and sketchbook page turns. Project: [Nodlik/StPageFlip](https://github.com/Nodlik/StPageFlip).

MIT License

Copyright (c) 2020 Nodlik

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Journal

The Journal's PaperCrumple attribution and license terms are recorded in [the Journal notice](src/ui/journal/THIRD_PARTY_NOTICES.md).

## Webfonts

These local WOFF2 subsets are distributed under the SIL Open Font License 1.1. The original copyright notices and license texts ship in `public/fonts`. The CSS family aliases are private to this site.

| Original | Input filename | License |
| --- | --- | --- |
| [Figtree](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/figtree/Figtree%5Bwght%5D.ttf) | `figtree.ttf` | [OFL](public/fonts/figtree-OFL.txt) |
| [Noto Sans SC](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) | `notosanssc.ttf` | [OFL](public/fonts/notosanssc-OFL.txt) |
| [Shantell Sans](https://github.com/google/fonts/blob/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl/shantellsans/ShantellSans%5BBNCE%2CINFM%2CSPAC%2Cwght%5D.ttf) | `shantellsans.ttf` | [OFL](public/fonts/shantellsans-OFL.txt) |
| [Xiaolai Regular v3.126](https://github.com/lxgw/kose-font/releases/tag/v3.126) | `xiaolai.ttf` | [OFL](public/fonts/xiaolai-OFL.txt) |

Figtree and Noto Sans SC retain their weight axes. Shantell Sans is set at one weight and degree of informality. Xiaolai covers handwritten labels. Noto Sans SC is split into the bilingual signature, common UI and extended reading characters.

To refresh the subsets after copy changes, download the four originals into a separate directory with the input filenames above. From `study`, run the following command with that directory as the last argument. The script verifies SHA-256 hashes and regenerates the files in `src/fonts`. Review the handwritten labels in `notes` when adding new annotations. Other characters fall back to the local sans stack.

```sh
uv run --no-project --isolated --python 3.11 --with "fonttools[woff]==4.60.1" python -I scripts/subset-fonts.py /path/to/originals
```
