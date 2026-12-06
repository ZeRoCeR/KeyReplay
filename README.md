# KeyReplay 0.1

Turn a keyboard bug report into an editable journey, then capture both versions of a component in Chromium. The export is one HTML file with embedded screenshots and synchronized controls.

## Use Grok Build on Windows

1. Open Grok Build from Start. In the Agents Window, open the local KeyReplay repository folder as your project.
2. Start a local agent chat in that project. Type `/keyreplay` and select the workspace skill. Append the report below and send it.
3. Review the new JSON file under `journeys/`. From PowerShell in this folder, run `npm.cmd run validate -- journeys/NAME.json` and then `npm.cmd run demo -- journeys/NAME.json`, replacing NAME with the generated filename.
4. Open the result with `Start-Process .\replay.html`. For first-time setup, install the dependencies and Chromium as shown below.

**Demo report:** When I Tab to Open, press Enter, then Tab again, focus should move to Inside and the panel should stay open.

The Agents Window discovers the skill in `.cursor/skills/keyreplay/`. The Terminal UI uses `.grok/skills/keyreplay/`. The test suite compares both copies. [Agents Window skills](https://docs.grok.com/build/agents-window/help/customization/skills)

In a maintainer-run Windows desktop test, screenshots showed the skill generating an editable journey and the runner exporting a replay. The final Tab closed the old panel and moved focus inside the fixed panel.

## Windows quick start

Use Node.js 22.12+ and PowerShell in the repository folder. Setup needs Internet access.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run demo
Start-Process .\replay.html
```

Choose **Next** twice or use the left and right arrow keys. Tab and Enter operate the buttons. The blue outline shows keyboard focus. When the document itself has focus, the capture has no focused button.

## Demo

“When I Tab to Open, press Enter, then Tab again, focus should move to Inside and the panel should stay open.”

The demo uses the same portalled Popover fixture, key sequence and expected state with Headless UI React 2.0.3 and 2.0.4. A failing frame records a behavioral mismatch. The runner exits successfully when capture and export succeed. [Upstream fix](https://github.com/tailwindlabs/headlessui/pull/3239) · [React changelog](https://github.com/tailwindlabs/headlessui/blob/main/packages/%40headlessui-react/CHANGELOG.md)

## Draft a journey

In the Grok Build Terminal UI, open this repository and enter `/keyreplay` followed by the report above. The repository skill drafts a separate JSON journey for the existing fixture. You can also copy and edit `journeys/popover.json` directly. See the [TUI skill format](https://docs.grok.com/build/features/skills-plugins-marketplaces).

Each file contains exactly `fixture` (popover), `title` (1–100 characters with visible text), and `steps` (1–32). Each step requires exactly three strings.

| Field | Allowed values |
| --- | --- |
| key | Tab, Shift+Tab, Enter, Escape, Space |
| focus | Open, Inside, After, Document |
| panel | open, closed |

```powershell
npm.cmd run validate -- journeys/popover.json
npm.cmd run demo -- journeys/popover.json
npm.cmd test
```

Each successful capture replaces replay.html. Copy or rename it to keep a particular run. The file opens locally without a server, login, CDN or API. The test captures the demo three times, opens each exported file in offline Chromium, and checks the observed results and navigation. The runner uses a temporary loopback Vite server only during capture.

## Static demo for GitHub Pages

Open [the captured replay](docs/index.html) locally after cloning, or rebuild it with `npm.cmd run pages` after setup. This command always captures the bundled public journey and writes a standalone page to `docs/index.html`. It preserves your working replay.

To publish an approved repository, push the reviewed branch and select **Settings → Pages → Deploy from a branch → main → /docs → Save**. The committed page works under the repository URL without a build service. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
