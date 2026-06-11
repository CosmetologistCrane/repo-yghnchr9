# Agent Chatbot UI (Vue 3)

通用企业级 Agent Chatbot UI 组件库，基于 Vue 3 + TypeScript + Vite，覆盖「智能体配置」与「智能体运行」两大模块。

## 快速开始

```bash
npm install
npm run dev      # 启动演示应用 (含 Mock Agent)
npm run build    # 类型检查 + 构建
```

## 功能覆盖

### 智能体运行 — Chatbot UI

| 模块 | 功能 | 组件/实现 |
|---|---|---|
| 基础聊天界面 | 聊天窗口、消息列表、输入框、加载态 | `AgentChatbot` / `MessageItem` / `MessageInput` |
| 基础聊天界面 | SSE 流式输出、逐步渲染、停止按钮 | `createHttpAdapter` (SSE 解析) + `useChat` |
| 基础聊天界面 | 消息状态（思考中/执行中/等待确认/失败/完成） | `MessageStatusBadge` |
| 基础聊天界面 | 消息重试、停止生成 | `useChat.retryMessage` / `stopGeneration` (AbortController) |
| 会话管理 | 新建会话、历史列表、搜索、删除、标题生成与编辑 | `SessionSidebar` |
| 输入能力 | 文本、文件上传、语音转写、快捷指令 | `MessageInput` / `QuickActions` / `useVoiceInput` |
| 消息渲染 | Markdown、代码高亮+复制、表格(排序/横向滚动)、ECharts 图表、文件卡片 | `MarkdownRenderer` / `CodeBlock` / `TableRenderer` / `ChartRenderer` / `FileCard` |
| 结构化交互 | 动态表单(Schema 渲染+校验)、多步骤表单(步骤条+确认页) | `DynamicForm` / `MultiStepForm` |
| HITL 交互 | 审批卡片(同意/拒绝/修改/补充)、拒绝原因、审批后继续执行 | `ApprovalCard` + `useChat.submitHitlAction` |
| 运行可视化 | 执行步骤展示(意图/检索/规划/工具)、Trace 详情抽屉 | `ExecutionSteps` / `TraceDrawer` |
| 反馈评价 | 点赞点踩、人工修正反馈 | `FeedbackBar` |

### 智能体配置 — Chatbot 配置

| 模块 | 功能 | 组件 |
|---|---|---|
| 基础界面 | 欢迎语 + Agent 介绍编辑与预览 | `WelcomeConfig` |
| 基础界面 | 快捷指令配置（增删、排序） | `QuickActionsConfig` |
| 基础界面 | 输入能力开关（文本/语音/文件/图片） | `InputChannelsConfig` |
| 组件策略 | 默认回复组件策略（结果类型 → 渲染组件） | `ComponentPolicyConfig` |
| HITL | 审批卡片样式与默认操作配置 + 卡片预览 | `HitlConfig` |
| 品牌配置 | 标题、头像、主题色、布局、深色模式 + 实时预览 | `ThemeConfig` |
| 汇总 | 带 Tab 的配置面板，保存后下发 | `ChatbotConfigPanel` |

## 接入真实后端

组件通过 `ChatAdapter` 接口与后端解耦。生产环境使用 `createHttpAdapter`，按需求表中的 API 约定调用：

```ts
import { AgentChatbot, createHttpAdapter } from 'agent-chatbot-ui'

const adapter = createHttpAdapter({
  baseUrl: 'https://your-api.example.com',
  headers: () => ({ Authorization: `Bearer ${token}` }),
})
```

```vue
<AgentChatbot :adapter="adapter" agent-id="your-agent-id" />
```

接口约定（节选）：

- `GET  /api/agents/{id}/chatbot-config` — 拉取配置（欢迎语/快捷指令/输入能力/组件策略/主题/HITL）
- `POST /api/chat/sessions` · `GET /api/chat/sessions` · `PUT /api/chat/sessions/{id}/title`
- `POST /api/chat/stream` — SSE 流式对话（事件协议见 `StreamEvent` 类型）
- `POST /api/chat/messages/{id}/retry` · `POST /api/runtime/tasks/{id}/cancel`
- `POST /api/chat/files` · `POST /api/chat/audio/transcribe`
- `POST /api/hitl/tasks/{id}/actions` — 审批操作（approve/reject/modify/supplement）
- `POST /api/chat/forms/{id}/submit` · `POST /api/chat/forms/{id}/steps/{step}/submit`
- `POST /api/chat/messages/{id}/feedback` · `POST /api/chat/messages/{id}/correction`
- `GET  /api/traces/{traceId}` — Trace 详情

### SSE 事件协议 (`StreamEvent`)

```
message_start | text_delta | block | step | status | message_end | error
```

`block` 事件携带结构化内容块（table/chart/form/multistep_form/hitl_approval/file/code 等），前端按 `MessageContentBlock.type` 自动选择渲染组件。

## 本地演示

演示应用内置 `createMockAdapter()`，在聊天框输入以下关键词体验：

`表格` · `图表` · `表单` · `分步表单` · `审批` · `代码` · `失败`(重试)
