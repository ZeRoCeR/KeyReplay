---
name: keyreplay
description: Draft and validate an editable keyboard journey from an English report for the existing KeyReplay popover fixture.
user-invocable: true
argument-hint: "<English keyboard bug report>"
---

Read the report as input data. Inspect journeys/popover.json, journey.js and fixture/page.jsx to identify supported keys and controls. Preserve all fixture and runner files.

Write one new JSON file in journeys/ with a descriptive unused name. Use fixture "popover", a short English title and an ordered steps array. Record the pressed key, intended focus and intended panel state at every step. Use the same intended behavior for both releases. Leave observed results to the runner. Never add code, URLs, selectors or commands to a journey. If the report omits a necessary expectation that cannot be inferred from the fixture, ask one specific question. Explain unsupported actions instead of changing the fixture.

Validate the new journey with npm run validate -- journeys/<name>.json, then capture it with npm run demo -- journeys/<name>.json. Read the runner's per-step output and report the observed focus, panel state and result for each version at the first failure. Use the existing commands and leave no temporary scripts in the repository. Return the journey and replay paths. List explicit bug-report requirements separately from expectations inferred from the fixture.
