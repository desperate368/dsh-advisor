# Advisor for DeepSeek Harness

Advisor ports the working method of MiniMax Code's advisor to DSH. It is a **second, independent
model call that reads the conversation and never acts**.

- **Tool mode** (`mode: tool`, default — same default as MiniMax Code's advisor): the main model
  gets a zero-argument `advisor` tool. It decides when to consult. The tool closes over the whole
  model-visible transcript and returns the advisor's advice as its result.
- **Proactive review** (`mode: proactive`): after `reviewEverySteps` assistant steps since
  the latest real user message or the latest review, and once more before a turn closes after
  unfinished work, the plugin reads the current model-visible transcript and asks the advisor
  model for advice.
- **Both**: automatic reviews and the advisor tool together (a DSH extra).
- The advisor is called with **no tools**. It cannot read files, run commands or change the
  workspace. Its reply returns as an `<advisor-review>` message from the runtime.
- If the advisor answers `NO_CONCERNS`, the main model gets a short "no concerns" note and keeps
  working.
- The advisor may not call tools, and its advice is explicitly labelled as review input, not as a
  user instruction.

## Use

- **Settings → 顾问 (Advisor)**: a minimal settings page in the MiniMax Code style: the Advisor
  switch, intervention mode (`主模型按需调用` / `定期审阅`), the interval field (periodic mode
  only), Advisor model and Reasoning level. Each label has a circled `?` whose explanation appears
  only on hover/focus; there are no permanent description paragraphs or footnotes. It saves
  through the profile config editor (`configEditor.edit`), so it applies to every session and
  survives a restart. Changing a setting reloads the plugin.
- **Composer → model menu → 顾问**: the root menu shows one row `顾问  主模型（<current main
  model name>）` or the chosen advisor model name. It opens a MiniMax-Code-style compact picker:
  `无` / `主模型` / provider-grouped models with search and a ✓ on the current pick, followed by
  pill buttons for Reasoning level from the model's real `reasoning.efforts`. Click to apply;
  there is no Save button.
- `/advisor status` shows the live per-session state and model route.
- `/advisor on` / `/advisor off` switches reviews for this session (in memory).
- `/advisor mode tool|proactive|both` chooses how the advisor joins the work.
- `/advisor every <1..1000>` changes the proactive interval.
- `/advisor model <provider/model>` selects a different advisor model; omit the argument or use
  `default` to inherit the main session's model. This v0.1 setting is in memory.
- `/advisor effort <id>` (or `default`) changes the advisor's reasoning level for this session (in
  memory). The Settings page persists the global value.
- `/advisor reset` restores the default state.

The plugin's config accepts `enabled`, `mode`, `reviewEverySteps`, `timeoutMs`, `maxOutputTokens`,
`advisorModel` (`provider/model`), `reasoningEffort` (default `low`, so provider-profile reasoning
cannot consume the whole answer budget), `maxFinalReviews` (1..5, default 2).
The defaults mirror MiniMax where practical: every 10 steps, 5-minute timeout, advice cut at 6000
characters, and a `NO_CONCERNS` answer is special-cased.

## Known limits in v0.1

- Images in the transcript are represented by text placeholders; the current reply path does not
  forward image blocks.
- `/advisor` command overrides are per-session and reset when the plugin reloads; the Settings
  page and composer pane persist global values through the profile config editor.
- Advice injected by proactive/final review is a context-injection row (source kind `advisor`,
  `form: notice`) in Chat. Tool-mode advice is an ordinary tool result card.

The advisor prompt and quality criteria are adapted from MiniMax Code's public MIT-licensed
advisor (`packages/local-runtime-v2/src/application/session/advisor-review.ts`).
