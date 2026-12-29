# Jialun Ren · Academic homepage

A bilingual academic homepage for 任佳伦 (Jialun Ren), an undergraduate at North China Electric Power University. The current research interests are knowledge graphs (KG) and temporal knowledge graphs (TKG). A separate section presents the TAPC work on continual learning.

## Preview and deployment

Open `index.html` in a browser. The page uses plain HTML, CSS and JavaScript. All images, fonts and icons are local. No package installation or build step is needed.

For GitHub Pages, serve `index.html`, `style.css`, `script.js` and the entire `assets/` directory from the same root. The local preview folder `.shots/` is ignored by Git.

## Features

- The opening illustration uses nodes and curved paths inspired by temporal knowledge graphs. It sits beside the profile on desktop and below the links on mobile. The page follows the system color scheme until the visitor selects a theme.
- Chinese is the default language. The language and theme controls remember preferences when browser storage is available.
- The research diagrams and project images open in a viewer. Click or tap an image again to enlarge it. Use the arrow buttons or keyboard arrow keys to change images and Escape to close.
- The [Dayloom](https://github.com/RJL816/TODOAPP) and [Paper Insight](https://github.com/RJL816/PaperInsight) galleries support horizontal swiping. The five Dayloom screenshots come from the project's `images/` directory.

## Maintenance

- Update the Chinese fallback markup and the corresponding `zh` and `en` strings in `index.html` together. The `data-i18n`, `data-alt` and `data-label` attributes reference text, image descriptions and accessible labels.
- Keep the section IDs stable so existing bookmarks work. The research navigation link includes both `#research` and `#research-work`.
- When changing `style.css` or `script.js`, update its `?v=` value in `index.html` to the first ten characters of the corresponding line from `git hash-object style.css script.js`. This keeps returning visitors from loading stale files.
- Replace `assets/cv.pdf` and update the version query on both CV links when the résumé changes.
- To add a screenshot, place the file in `assets/` and copy a `.preview` link inside the relevant `.slides` element. Update the image dimensions, accessible description and fallback counter. The script reads the gallery length from the markup.
- Theme colors, font stacks and layout spacing are defined in `style.css`. The Chinese display font is a subset of Noto Serif SC for the current headings. Other characters fall back to local serif fonts.

## Credits

The abstract illustration in `assets/graph-traces.webp` was generated for this page. The avatar, CV, project images and research figures belong to their respective owners. The local fonts use the SIL Open Font License. See [Noto Serif SC](assets/fonts/OFL-Serif-SC.txt) and [Allura](assets/fonts/OFL-Allura.txt). The inline symbols use [Tabler Icons](assets/LICENSE-Tabler.txt) and the original GitHub mark.

## License

Feel free to use and modify the code for your personal academic homepage.

© 2026 Jialun Ren. Powered by GitHub Pages.
