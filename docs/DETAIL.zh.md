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

## 使用

- **设置 → 顾问**：极简设置页（对齐 MiniMax Code）：只有「顾问」开关、「顾问介入方式」、
  定期间隔（仅在定期审阅时出现）、「顾问模型」和「推理等级」。每个标签旁一个圆圈问号 ⓘ，
  说明只在悬停 / 聚焦时出现；没有常驻说明段落或小字脚注。保存走 profile 配置编辑器
  （`configEditor.edit`），对所有会话生效并跨重启保留，修改会重载插件。
- **输入框模型菜单 → 顾问**：根菜单一行「顾问 主模型（当前主模型名）」或所选顾问模型名；
  点开是 MiniMax Code 风格的紧凑选择面板：「无」/「主模型」/ 按 Provider 分组的模型列表
  （带搜索框与 ✓ 勾选当前项），下面是「推理等级」的胶囊选项（按所选模型的真实
  `reasoning.efforts` 动态列出）。点选即生效，没有保存按钮。
- `/advisor status`：查看当前会话状态与顾问模型路由。
- `/advisor on` / `/advisor off`：本会话开关（内存态，重载恢复默认）。
- `/advisor mode tool|proactive|both`：切换顾问参与方式。
- `/advisor every <1..1000>`：调整主动审阅间隔。
- `/advisor model <provider/model>`：指定另一个模型；省略或 `default` 则继承主会话模型。
- `/advisor effort <id>`（或 `default`）：调整本会话的顾问思考等级（内存态）；设置页里的
  全局值会持久保存。
- `/advisor reset`：恢复默认。

配置项：`enabled`、`mode`、`reviewEverySteps`、`maxFinalReviews`（每轮交付前审阅上限，1..5，默认 2）、
`timeoutMs`、`maxOutputTokens`、`advisorModel`（`provider/model`）、`reasoningEffort`（默认 `low`，
防止 profile 的思考强度吃光答复预算）。

## v0.1 已知边界

- 转录中的图片只以文本占位符出现，当前路径不转发图片块。
- `/advisor` 命令做的是会话级内存覆盖，插件重载后回到全局值；设置页与模型菜单面板的修改
  走 profile 配置编辑器，全局持久化。
- 自动审阅的建议在 Chat 中表现为 `advisor` 的上下文注入折叠行（`form: notice`）；工具模式的
  建议是普通工具结果卡片。

顾问提示词与质量标准改编自 MiniMax Code 公开的 MIT 许可源码
（`packages/local-runtime-v2/src/application/session/advisor-review.ts`）。
