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

## Per-session settings

- The advisor is off by default and switched on **per session (window)**. Enabling it or changing
  its model in one session leaves every other session unchanged: they stay off by default, and can
  each be enabled with their own advisor model.
- Each session can override its advisor model, reasoning level, mode and review interval; fields
  it has not set fall back to the profile defaults.
- On/off state and per-session overrides persist in `$DSH_HOME/state/dsh-advisor/sessions.json`
  (`DSH_HOME` defaults to `~/.dsh`), across plugin reloads, session reopen and DSH restarts.

## Use

- **Composer → model menu → 顾问** (this session only): the root menu shows one row `顾问  Off` or
  the chosen advisor model name. It opens a compact picker: `无` / `主模型` / provider-grouped
  models with search and a ✓ on the current pick, followed by Reasoning level pills, plus this
  session's intervention mode and review interval. Click to apply; there is no Save button.
- **Settings → 顾问 (Advisor)**: edits the defaults for all sessions (intervention mode, interval,
  Advisor model, Reasoning level) only. There is no global on/off switch here; saving defaults
  opens no session and overwrites no session's own choices. It saves through the profile config
  editor (`configEditor.edit`), which reloads the plugin.
- `/advisor status` shows this session's state and model route.
- `/advisor on` / `/advisor off` switches the advisor for this session (persisted per session).
- `/advisor mode tool|proactive|both` chooses how the advisor joins the work in this session.
- `/advisor every <1..1000>` changes this session's proactive interval.
- `/advisor model <provider/model>` selects a different advisor model for this session; omit the
  argument or use `default` to inherit the main session's model.
- `/advisor effort <id>` (or `default`) changes this session's advisor reasoning level.
- `/advisor reset` clears this session's overrides and restores the defaults (the session is off).

The profile config (`cordis.patch.yml`) holds defaults for sessions without an override: `mode`,
`reviewEverySteps`, `timeoutMs`, `maxOutputTokens`, `advisorModel` (`provider/model`),
`reasoningEffort` (default `low`, so provider-profile reasoning cannot consume the whole answer
budget), `maxFinalReviews` (1..5, default 2). `enabled` is the old global switch and no longer has
any effect (kept for compatibility). The defaults mirror MiniMax where practical: every 10 steps,
5-minute timeout, advice cut at 6000 characters, and a `NO_CONCERNS` answer is special-cased.

## Known limits

- Images in the transcript are represented by text placeholders; the current reply path does not
  forward image blocks.
- Session settings live in `$DSH_HOME/state/dsh-advisor/sessions.json`; deleting that file clears
  the advisor settings of all sessions.
- Advice injected by proactive/final review is a context-injection row (source kind `advisor`,
  `form: notice`) in Chat. Tool-mode advice is an ordinary tool result card.

The advisor prompt and quality criteria are adapted from MiniMax Code's public MIT-licensed
advisor (`packages/local-runtime-v2/src/application/session/advisor-review.ts`).
