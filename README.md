# 顾问 · dsh-advisor

给 DeepSeek Harness 加一位**只动嘴、不动手**的第二模型顾问。

顾问只读当前对话，返回建议；不带任何工具，不能读写文件、不能运行命令，也不能碰工作区。
它可以是主模型按需请教的 `advisor` 工具，也可以每隔 N 步自动审阅、交付前再兜底审阅一次。

> Advisor for DeepSeek Harness — a second, tool-free model that reviews the main model's work.
> It can be consulted on demand (`advisor` tool) or review periodically, with a settings page and
> a composer model-menu picker.

## 功能

- **两种介入方式**
  - **主模型按需调用**（`tool`，默认）：主模型拿到一个零参数 `advisor` 工具，自己决定何时请教。
  - **定期审阅**（`proactive`）：每隔 `reviewEverySteps` 个助手步骤自动审阅，交付前再兜底审阅；
    此时主模型看不到 `advisor` 工具。
  - 配置里还支持 `both`：自动审阅 + `advisor` 工具同时可用。
- **独立的顾问模型与推理等级**
  - 顾问模型可以和主模型不同（也可以选「主模型」——跟随当前会话的模型）。
  - 推理等级按该模型实际提供的选项动态列出（例如 DeepSeek 的 Off/Low/High/Max，MiniMax 的 Low…Max）。
- **按会话独立生效**
  - 顾问默认关闭。在某个会话的输入框模型菜单 → 顾问里开启或更换模型，只影响该会话；
    其他会话仍然关闭，可以各自开启并选用不同的顾问模型。
  - 会话设置持久保存，插件重载、重开会话或重启 DSH 后仍在。
- **原生界面**
  - 设置 → 顾问：所有会话的默认值（介入方式、审阅间隔、顾问模型、推理等级）；标签旁的 ⓘ 悬停才显示说明。
  - 输入框模型菜单 → 顾问：一行显示当前选择（如「主模型（DeepSeek-V4.1-Flash）」），
    点开是只对本会话生效的选择面板：无 / 主模型 / 按 Provider 分组的模型列表（带搜索与 ✓），
    下面是推理等级、介入方式与审阅间隔。
  - 点选即保存（仅本会话），跨重启保留。
- **只读顾问**：顾问调用不携带任何工具，回复以 `<advisor-review>` 回灌，是参考建议而不是用户指令。
- **`NO_CONCERNS`**：顾问认为没有问题时就回一句「没有关切」。

## 安装

要求：DSH `0.3.0-rc.2` 或更新。设置页与模型菜单入口需要 Web / Desktop 界面（headless 下仍可用命令与配置）。

### 通过插件索引安装（推荐）

1. 打开 DSH 的 **插件** → **实验性插件**，启用 **自定义插件索引**（Custom plugin indexes）。
2. 打开 **发现** → **添加索引源**，填入索引文件的直达地址（必须是 JSON 文件，不是仓库网页）：

   ```
   https://raw.githubusercontent.com/desperate368/dsh-advisor/main/index.json
   ```

   如果本机访问 `raw.githubusercontent.com` 不稳定，可以用同一文件的 jsDelivr 镜像：
   `https://cdn.jsdelivr.net/gh/desperate368/dsh-advisor@main/index.json`

3. 在 **发现** 里找到「顾问」并安装。

索引文件是本仓库根目录的 [`index.json`](index.json)（DSH plugin market index format 1）。
安装来源是固定的 Git 提交，确认框里能看到来源。

### 本地目录安装

把本仓库目录作为 bundle 链接进 DSH profile 的依赖，并把本仓库 `cordis.patch.yml` 的配置并入
profile 的 `cordis.patch.yml`（bundle 的包名是 `dsh-advisor`）。

## 使用

- **输入框模型菜单 → 顾问**（只对当前会话生效）：选「无」关闭本会话，选「主模型」跟随当前会话模型，
  或选一个具体模型；再点一个推理等级。面板下方还能设置本会话的介入方式与审阅间隔。
- **设置 → 顾问**：改所有会话的默认值（介入方式 / 审阅间隔 / 顾问模型 / 推理等级）。
  这里保存不会开启任何一个会话的顾问，也不会改动已经单独设置过的会话选项。
- **命令**（会话级、持久化）：

  | 命令 | 作用 |
  | --- | --- |
  | `/advisor status` | 查看当前会话状态与顾问模型路由 |
  | `/advisor on` / `/advisor off` | 本会话开关 |
  | `/advisor mode tool\|proactive\|both` | 切换介入方式 |
  | `/advisor every <1..1000>` | 定期审阅间隔 |
  | `/advisor model <provider/model>\|default` | 本会话顾问模型 |
  | `/advisor effort <id>\|default` | 本会话推理等级 |
| `/advisor reset` | 清除本会话覆盖，回到默认值（本会话关闭） |

## 配置

profile 的 `cordis.patch.yml` 里 `id: advisor` 的 `config`：

| 项 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | — | 已废弃：旧版全局开关。现在顾问开关按会话单独保存，此字段不再生效 |
| `mode` | `tool` | `tool` 按需 / `proactive` 定期 / `both` |
| `reviewEverySteps` | `10` | 定期审阅的步数间隔，1..1000 |
| `maxFinalReviews` | `2` | 每轮交付前最多自动审阅次数，1..5 |
| `timeoutMs` | `300000` | 单次顾问调用超时（毫秒） |
| `maxOutputTokens` | `8192` | 顾问回复最大 token |
| `advisorModel` | `null` | `provider/model`；`null` = 跟随主会话当前模型 |
| `reasoningEffort` | `low` | 顾问的推理等级（`low` 防止高思考强度吃光答复预算） |

## 已知边界

- 转录里的图片只以文本占位符出现，不转发图片块。
- 会话级设置保存在 `$DSH_HOME/state/dsh-advisor/sessions.json`（`DSH_HOME` 默认 `~/.dsh`）。
  删除该文件会清空所有会话的顾问设置；单个会话用 `/advisor reset` 或模型菜单选「无」关闭并恢复默认。
- 设置页保存的是默认值，每次保存会重载插件，界面会短暂刷新（会话不受影响）。
- headless 下没有界面，但命令与配置照常可用。
- 顾问的建议是参考证据，不是新的用户指令。

## 致谢

顾问提示词与质量标准改编自 MiniMax Code（MIT）的 advisor：
<https://github.com/MiniMax-AI/minimax-code>（`packages/local-runtime-v2/src/application/session/advisor-review.ts`）。

## License

[MIT](LICENSE)
