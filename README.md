# KeyReplay

KeyReplay turns a written keyboard bug report into an editable journey. Run it across two component versions to see exactly where keyboard focus goes.

**[Open the interactive demo](https://zerocer.github.io/KeyReplay/)**

![KeyReplay comparing keyboard focus before and after the popover fix](docs/demo.png)

## How it works

1. Describe the keys you pressed and what you expected. For example, “Tab to Open, press Enter, then press Tab. Focus should move to Inside and the panel should stay open.”
2. Use `/keyreplay` in Grok Build to draft a JSON journey. Review the expected focus and panel state for each key.
3. The runner presses those keys in Chromium against both versions. It prints each observation and saves screenshots in a single offline Before/After replay.

The demo uses a portalled Popover from Headless UI React. On the final Tab, 2.0.3 closes the panel and focus returns to the document. With 2.0.4, focus moves to Inside while the panel stays open. See [upstream PR #3239](https://github.com/tailwindlabs/headlessui/pull/3239) and the [React changelog](https://github.com/tailwindlabs/headlessui/blob/main/packages/%40headlessui-react/CHANGELOG.md).

## Grok Build

Open this repository as a local project in the Agents Window. Start a chat, select `/keyreplay`, append your report and send it. The desktop skill lives in `.cursor/skills/keyreplay/`; the Terminal UI finds the same instructions in `.grok/skills/keyreplay/`. You can also edit a copy of `journeys/popover.json` by hand.

![Grok Build reporting the keyboard journey and its replay results](docs/grok-build.png)

## Run the demo

From PowerShell in the project folder, use Node.js 22.12 or newer. The initial setup downloads dependencies and Chromium.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run demo
Start-Process .\replay.html
```

The replay opens at the first failing step, or step 1 if every expectation passed. Use Previous, Next or the left and right arrow keys to review earlier and later frames. **Jump to difference** returns to the first failure. **Copy link to this step** includes the step number, such as `#step=1`. A file link opens on a machine where the file exists. To share an offline replay with someone else, send the HTML file.

## Commands and journey format

```powershell
npm.cmd run validate -- journeys/popover.json
npm.cmd run demo -- journeys/popover.json
npm.cmd test
npm.cmd run pages
```

Demo writes `replay.html`. Pages captures the bundled journey in `docs/index.html`. Both embed their screenshots. A Fail means the recorded state differed from the expectation; a successful capture still exports the replay.

Each journey has a `fixture` of `popover`, a nonblank `title` of up to 100 characters and 1–32 `steps`. Each step has exactly these fields.

| Field | Allowed values |
| --- | --- |
| key | Tab, Shift+Tab, Enter, Escape, Space |
| focus | Open, Inside, After, Document |
| panel | open, closed |

## Current scope & Next

Today the runner supports one `@headlessui/react` Popover fixture. Support for arbitrary local URLs and builds, and for arrow keys as recorded journey inputs, is planned. Arrow keys already work for navigating a captured replay.
