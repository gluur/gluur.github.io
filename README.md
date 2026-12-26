# Gluur documentation

The website of Gluur, <https://gluur.github.io>. Gluur is open source software to see and control a computer from a browser, and it opens the [video stack](docs/project/open-video.mdx) too, wherever that is possible. The site is made with [Docusaurus](https://docusaurus.io).

## Working on it

You need Node.js 20 or newer.

```bash
npm ci
npm start
```

The site opens at `http://localhost:3000` and follows your changes. Search works only in a finished build: `npm run build`, then `npm run serve`.

## Structure

| Folder | Contents |
|---|---|
| `docs` | The pages. Files that start with `_` are parts of several pages |
| `docs/hardware` | One page for each device, all with the same sections |
| `src/data/boards.mjs` | What works on each device. The device pages, the overview, and the first page read it |
| `drawings` | Scripts that draw the devices and cables. `npm run drawings` writes them to `static/img/hardware` |
| `src/css/gluur.css` | The theme |
| `scripts/check.mjs` | Checks the sections and the language of the pages |

`npm run build` makes the drawings, runs the checks, and stops at broken links.

## Adding a device

See [Adding a device](docs/project/adding-a-device.mdx).

## Publishing

GitHub builds every change. A change on `main` is published if the build passes.

## License

[BSD 3-Clause License](LICENSE). The drawings are our own work and not to scale. Names of devices belong to their makers.
