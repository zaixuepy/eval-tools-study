# AI Agent Skill 评测工具源码研究包

> 5 个 GitHub 高星开源项目的完整源码，用于研究 CLI 自动化评测工具的架构设计。

---

## 工具总览

| 工具 | 语言 | 安装方式 | 核心定位 | Stars |
|------|------|----------|----------|-------|
| agent-skills-eval | TypeScript | `npx agent-skills-eval` | A/B 对比评测（with_skill vs without_skill） | ~400 |
| skilltest | Rust + Python/TS SDK | `npm i -g skilltest` | "pytest for skills"——CLI + SDK + pytest/vitest 插件 | ~200 |
| Agentura | TypeScript (monorepo) | `npx agentura@latest` | CI/CD 原生——PR 回归 diff + Check Runs + 审计追踪 | ~300 |
| skill-eval-harness | Python CLI | `uv tool install` | 变体配对 + 消融测试 + 数据泄露检测 | ~100 |
| skillscore | TypeScript | `npm i -g skillscore` | 静态质量评分 0-100 + 7 维度 + CI gating | ~50 |

---

## 各工具架构要点

### 1. agent-skills-eval（`darkrishabh/agent-skills-eval`）

**核心流程**：`discover → evaluate → grade → report`

```
src/
├── cli.ts                  # CLI 入口（commander）
├── discover.ts             # 递归扫描 SKILL.md 文件
├── evaluate-skills.ts      # A/B 评测核心（with_skill / without_skill）
├── grade.ts                # Judge 模型打分
├── run-eval.ts             # 单条 eval 执行
├── config.ts               # YAML 配置解析
├── provider.ts             # AI Provider 抽象层
├── openai-compatible-provider.ts  # OpenAI 兼容适配器
├── report.ts               # 静态 HTML 报告生成
├── console-reporter.ts     # 终端输出
├── jsonl-reporter.ts       # JSONL 机器可读输出
└── artifacts.ts            # 产物收集
```

**关键设计**：
- **Provider 抽象**：支持 OpenAI、Together、Groq、Anthropic 兼容层、本地 Llama
- **输出格式**：终端 + JSON/JSONL + 静态 HTML 报告
- **配置**：`agent-skills-eval.yaml` 可重复运行
- **断言类型**：支持 tool-call 断言（确定性检查）

### 2. skilltest（`nickderobertis/skilltest`）

**架构亮点**：Rust 核心 + Python/TypeScript SDK 双层绑定

```
crates/
├── skilltest-core/         # Rust 核心评测逻辑
├── skilltest-cli/          # CLI 命令行
└── ...
plugins/
├── pytest-skilltest/       # pytest 插件（自动收集 *.skilltest.yaml）
└── vitest-skilltest/       # vitest 插件
python/
└── skilltest-sdk/          # Python SDK
```

**关键设计**：
- **provider 抽象**（`oneharness`）：支持多种 AI 平台
- **离线模式**：deterministic fake provider，无需网络
- **多轮对话**：支持 multi-turn conversation 评测
- **自然语言断言**：用自然语言写 eval 标准
- **CI 集成**：原生 pytest/vitest 插件，直接嵌入现有测试套件

### 3. Agentura（`SyntheticSynaptic/agentura`）

**架构亮点**：CI/CD 原生——定位为 "pytest for AI agents"

```
├── action.yml               # GitHub Action 定义
├── agentura.yaml            # 评测配置
├── apps/                    # Web 应用（playground）
│   └── web/
├── packages/
│   ├── client/              # JS 客户端库
│   ├── core/                # 核心评测引擎
│   └── shared/              # 共享类型
├── evals/                   # 内置评测用例
├── examples/                # 示例配置
└── docs/                    # 文档
```

**评测策略**：
- `golden_dataset` — 精确/模糊/语义匹配
- `llm_judge` — 语气、帮助性、质量
- `tool_use` — 工具调用和参数验证
- `performance` — p95 延迟 + 成本护栏
- `multi_turn` — 多轮对话一致性

**CI 特性**：
- 每次 PR 与 baseline 对比
- 回归报告作为 PR Comment + GitHub Check Run
- 审计清单（数据集 hash、CLI 版本、git sha）
- 锁定模式（数据集被修改时退出）

### 4. skill-eval-harness（`adewale/skill-eval-harness`）

**架构亮点**：学术级评测卫生

```
├── skill_benchmark.py       # 核心评测引擎
├── ablation_model.py        # 消融模型
├── agent_capabilities.py    # Agent 能力定义
├── run_trigger_matrix.py    # 触发矩阵
├── run_pi_trigger_eval.py   # Pi 触发评测
├── tests/                   # 测试
├── docs/                    # 文档
└── examples/                # 示例
```

**关键设计**：
- **manifest 驱动**：`shared-benchmark.json` 定义提示词、断言、变体、消融
- **Split 策略**：`tune` / `holdout` / `holdback` 三路分割防过拟合
- **变体配对**：`with_skill` / `without_skill` / `old_skill` / `ablation:<id>`
- **评测卫生**：数据泄露检测、manifest 审计、触发检查、重复运行统计
- **互操作**：支持 Pi、Claude Code、Jetty 等运行器

### 5. skillscore（`joeynyc/skillscore` npm + `sayed3li97/skillscore` Dart）

**本包包含**：npm TypeScript 版 v2.0.2（Dart 版 GitHub 仓库因网络问题未拉取成功）

```
dist/
├── cli.js                   # CLI 入口
├── scorer.js                # 核心评分引擎
├── rubric.js                # 评分规则定义
├── parsers/
│   └── skillParser.js       # SKILL.md 解析器
└── reporters/
    ├── terminalReporter.js  # 终端彩色输出
    ├── jsonReporter.js      # JSON 输出（CI）
    └── markdownReporter.js  # Markdown 输出
```

**7 个评分维度**（v2 改为 Anthropic 对齐）：
- A. Frontmatter 完整性
- B. Description 质量
- C. Conciseness（简洁性）
- D. Structure（结构）
- E. Instruction Quality（指令质量）
- F. Hygiene（卫生规范）
- G. Safety（安全性）

**特点**：纯静态分析，无需 API key，确定性评分

---

## 共同模式（对你的 eval-runner 的启发）

### 1. CLI 设计模式
所有 5 个工具都提供独立 CLI（非 conversation-based）：
```
eval-tool [target] [flags]
  --output json | html | markdown
  --judge <model>
  --strict        # CI 模式，非零退出码
  --min-score <n> # 质量门控
```

### 2. 评测维度共识
- **L1 静态检查**（skillscore）：规则确定性检查，无需模型
- **L2 A/B 对比**（agent-skills-eval, skill-eval-harness）：with_skill vs without_skill
- **L3 Judge 评分**（所有）：LLM-as-Judge 质量评估

### 3. CI 集成三要素
- **退出码**：0=pass, 1=fail, 2=error
- **机器可读输出**：JSON / JSONL / JUnit XML / SARIF
- **GitHub 集成**：Check Runs + PR Comments + Actions

### 4. 输出格式矩阵
| 工具 | Console | JSON | HTML | JUnit | SARIF | Markdown |
|------|---------|------|------|-------|-------|----------|
| agent-skills-eval | ✓ | ✓ | ✓ | - | - | - |
| skilltest | ✓ | ✓ | ✓ | - | - | - |
| Agentura | ✓ | ✓ | - | - | - | ✓ |
| skill-eval-harness | ✓ | ✓ | - | - | - | - |
| skillscore | ✓ | ✓ | - | - | ✓ | ✓ |

### 5. 推荐架构（给你的 eval-runner）
```
eval-runner/                   # Python CLI
├── eval_runner/
│   ├── cli.py                 # click/typer CLI 入口
│   ├── linter.py              # L1 静态规则检查
│   ├── runner.py              # L2 执行引擎（调用 Claude API）
│   ├── grader.py              # L3 Judge 评分
│   ├── reporter.py            # 多格式报告输出
│   └── adapters/              # AI provider 适配
├── tests/
├── pyproject.toml
└── README.md
```
