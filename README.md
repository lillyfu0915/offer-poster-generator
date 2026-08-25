# NOVA Offer Poster Studio

A privacy-safe, browser-based admission poster generator built with native HTML, CSS, JavaScript and Canvas.

> This repository is a neutral portfolio edition. All names, schools and admission content are fictional. Images selected by users stay in the browser and are not uploaded to a server.

![NOVA Offer Poster Studio editor](screenshots/editor-preview.png)

## Features

- Live 1008 × 1560 poster preview
- Fixed campus-photo and US Letter admission-letter frames
- Drag, zoom and reposition uploaded images
- Four-edge blending with vivid campus-photo enhancement
- Automatic font shrinking inside fixed bilingual text regions
- Explicit image stacking: campus → letter → ranking badge
- One-click high-resolution PNG export
- No framework and no backend required

## Run locally

```bash
python3 -m http.server 5175
```

Open `http://localhost:5175`.

## Project structure

```text
.
├── index.html      # Editor controls and preview canvas
├── styles.css      # Responsive dark workspace UI
├── app.js          # Canvas renderer and interactions
└── .github/
    └── workflows/  # GitHub Pages deployment
```

## How it works

The poster is drawn directly to a fixed-size Canvas. Text is measured before rendering and reduced until it fits its assigned region. Uploaded images use cover-style scaling and clipping, while each layer retains independent scale and offset state. Export uses the Canvas PNG encoder, so the downloaded artwork keeps its native 1008 × 1560 resolution.

## Privacy

- No real admission letters, student records, QR codes or company assets are included.
- Uploaded images are processed locally in the current browser tab.
- The demo does not send or store user content.

## Roadmap

- [ ] Dark and light poster template switcher
- [ ] Reusable template configuration files
- [ ] Save and restore poster projects
- [ ] Custom logo and QR-code fields
- [ ] Spreadsheet-driven batch generation
- [ ] PDF and social-media-size exports
- [ ] Mobile editor improvements

## 中文说明

这是一个完全中性的作品展示版本，用于演示录取捷报生成器的实现思路。项目不包含真实学生信息、录取信、二维码或机构品牌素材。用户可以编辑中英文信息、上传校园照片和录取信、调整图片取景，并导出高清 PNG。

下一阶段计划加入深色与浅色两套可切换模板。

## License

MIT
