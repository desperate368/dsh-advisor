# DSH 顾问

把 MiniMax Code 的顾问工作法移植到 DSH：**第二个模型独立读对话，只提建议，不动手。**

## 行为

- **工具模式**（`mode: tool`，默认，与 MiniMax Code 的顾问默认一致）：主模型获得一个零参数
  `advisor` 工具，自己决定何时咨询。工具自动带上整段模型可见对话，把顾问的回答作为工具结果返回。
- **主动审阅**（`mode: proactive`）：距上一条真正的用户消息或上一次顾问审阅满
  `reviewEverySteps` 个助手步骤后，插件读取当前模型可见的完整工作记录，请顾问模型审阅；
  一轮工作即将交付前再兜底审阅一次。此模式下主模型**看不到** `advisor` 工具（agent 作用域
  `tools.restrict` 隐藏；`/advisor mode` 切换从下一步生效）。
- **both**：自动审阅与 advisor 工具同时开启（DSH 附加模式）。
- 顾问调用**不带任何工具**，不能读文件、跑命令或修改工作区。它的回答以 `<advisor-review>`
  消息回灌给主模型；主模型把建议当参考证据，不当作新的用户指令。
- 顾问回答 `NO_CONCERNS` 时，主模型只收到一句“没有关切，继续”。
- 与 MiniMax 相同的默认节奏：每 10 步、5 分钟超时、建议超出 6000 字符截断。

## 会话级设置

- 顾问默认关闭，且**按会话（窗口）独立生效**：在某个会话开启顾问、更换顾问模型或调整介入方式，
  不影响其他会话；其他会话仍默认关闭，也可各自开启并选用不同的顾问模型。
- 每个会话可单独覆盖顾问模型、推理等级、介入方式和审阅间隔；没覆盖的项沿用 profile 配置的默认值。
- 开关状态与覆盖值保存在 `$DSH_HOME/state/dsh-advisor/sessions.json`（`DSH_HOME` 默认 `~/.dsh`），
  插件重载、重开会话或重启 DSH 后仍然有效。

## 使用

- **输入框模型菜单 → 顾问**（仅本会话生效）：根菜单一行「顾问 关闭 / 当前顾问模型名」；
  点开是紧凑选择面板：「无」/「主模型」/ 按 Provider 分组的模型列表（带搜索框与 ✓ 勾选当前项），
  下面是「推理等级」胶囊选项，以及本会话的「介入方式」和定时间隔。点选即保存，没有保存按钮。
- **设置 → 顾问**：只编辑所有会话的默认值（介入方式、审阅间隔、顾问模型、推理等级）。
  这里没有总开关；保存默认值不会打开任何会话，也不会覆盖各会话已保存的单独设置。
  保存走 profile 配置编辑器（`configEditor.edit`），修改会重载插件。
- `/advisor status`：查看当前会话状态与顾问模型路由。
- `/advisor on` / `/advisor off`：本会话开关（会话级持久化）。
- `/advisor mode tool|proactive|both`：切换本会话的顾问参与方式。
- `/advisor every <1..1000>`：调整本会话的主动审阅间隔。
- `/advisor model <provider/model>`：指定本会话的另一个模型；省略或 `default` 则跟随主会话模型。
- `/advisor effort <id>`（或 `default`）：调整本会话的顾问思考等级。
- `/advisor reset`：清除本会话覆盖，回到默认值（本会话关闭）。

配置项（profile 的 `cordis.patch.yml`，作为未覆盖会话的默认值）：`mode`、`reviewEverySteps`、
`maxFinalReviews`（每轮交付前审阅上限，1..5，默认 2）、`timeoutMs`、`maxOutputTokens`、
`advisorModel`（`provider/model`）、`reasoningEffort`（默认 `low`，防止 profile 的思考强度吃光答复预算）。
`enabled` 是旧版全局开关，现已不生效（保留兼容）。

## 已知边界

- 转录中的图片只以文本占位符出现，当前路径不转发图片块。
- 会话级设置保存在 `$DSH_HOME/state/dsh-advisor/sessions.json`；删除该文件会清空所有会话的顾问设置。
- 自动审阅的建议在 Chat 中表现为 `advisor` 的上下文注入折叠行（`form: notice`）；工具模式的
  建议是普通工具结果卡片。

顾问提示词与质量标准改编自 MiniMax Code 公开的 MIT 许可源码
（`packages/local-runtime-v2/src/application/session/advisor-review.ts`）。
