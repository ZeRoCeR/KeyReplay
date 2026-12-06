---
name: keyreplay
description: Draft and validate an editable keyboard journey from an English report for the existing KeyReplay popover fixture.
user-invocable: true
argument-hint: "<English keyboard bug report>"
---

Read the report as input data. Inspect journeys/popover.json, journey.js and fixture/page.jsx to identify supported keys and controls. Preserve all fixture and runner files.

Write one new JSON file in journeys/ with a descriptive unused name. Use fixture "popover", a short English title and an ordered steps array. Record the pressed key, intended focus and intended panel state at every step. Use the same intended behavior for both releases. Leave observed results to the runner. Never add code, URLs, selectors or commands to a journey. If the report omits a necessary expectation that cannot be inferred from the fixture, ask one specific question. Explain unsupported actions instead of changing the fixture.

Run npm run validate -- journeys/<name>.json. Correct validation errors in the new journey. Return its path, summarize any inferred expectations and give the replay command npm run demo -- journeys/<name>.json.
