import type {
  ChatAdapter, ChatbotConfig, ChatMessage, ChatSession, FileMeta,
  MessageContentBlock, RuntimeStep, StreamEvent, TraceNode,
} from '../types'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

let uid = 0
const genId = (p: string) => `${p}_${Date.now()}_${++uid}`

/** 演示/测试用 Mock 适配器：本地模拟 SSE 流式回复、HITL、表单、图表等场景 */
export function createMockAdapter(): ChatAdapter {
  const sessions: ChatSession[] = []
  const messagesBySession = new Map<string, ChatMessage[]>()

  const config: ChatbotConfig = {
    agentId: 'demo-agent',
    welcome: {
      greeting: '你好，我是企业智能助手 👋',
      introduction: '我可以帮你查询数据、生成报表、发起审批流程。试试下面的快捷指令，或输入"表格"、"图表"、"表单"、"分步表单"、"审批"、"代码"、"失败"体验不同消息类型。',
    },
    quickActions: [
      { id: 'qa1', label: '📊 查看销售数据', prompt: '请用表格展示本季度销售数据', order: 0 },
      { id: 'qa2', label: '📈 生成趋势图表', prompt: '请用图表展示近6个月的营收趋势', order: 1 },
      { id: 'qa3', label: '📝 填写报销单', prompt: '我要填写一个分步表单报销单', order: 2 },
      { id: 'qa4', label: '✅ 发起审批', prompt: '帮我发起一个需要审批的操作', order: 3 },
    ],
    inputChannels: { text: true, voice: true, file: true, image: true, accept: '.pdf,.docx,.xlsx,.csv,image/*', maxFileSizeMB: 20 },
    componentPolicy: { text: 'markdown', tabular: 'table', metric: 'chart', list: 'markdown', document: 'file' },
    theme: { title: '企业智能助手', primaryColor: '#4f6ef7', layout: 'bubble' },
    hitl: { cardStyle: 'default', defaultActions: ['approve', 'reject', 'modify'] },
  }

  async function emitSteps(messageId: string, onEvent: (e: StreamEvent) => void, signal?: AbortSignal) {
    const steps: Omit<RuntimeStep, 'status'>[] = [
      { id: 's1', type: 'intent', title: '识别用户意图', detail: '意图: 数据查询' },
      { id: 's2', type: 'retrieval', title: '检索相关知识', detail: '命中 3 条知识库记录' },
      { id: 's3', type: 'planning', title: '规划执行计划' },
      { id: 's4', type: 'tool_call', title: '调用工具', detail: 'query_sales_data()' },
    ]
    for (const s of steps) {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
      const startedAt = Date.now()
      onEvent({ type: 'step', messageId, step: { ...s, status: 'running', startedAt } })
      await sleep(350)
      onEvent({ type: 'step', messageId, step: { ...s, status: 'done', startedAt, finishedAt: Date.now() } })
    }
  }

  async function streamText(messageId: string, text: string, onEvent: (e: StreamEvent) => void, signal?: AbortSignal) {
    onEvent({ type: 'status', messageId, status: 'streaming' })
    for (const ch of text) {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
      onEvent({ type: 'text_delta', messageId, delta: ch })
      await sleep(12)
    }
  }

  function buildBlocks(text: string): { intro: string; blocks: MessageContentBlock[]; fail?: boolean } {
    if (text.includes('失败')) return { intro: '', blocks: [], fail: true }
    if (text.includes('表格') && !text.includes('分步')) {
      return {
        intro: '已为你查询到本季度销售数据：\n\n',
        blocks: [{
          type: 'table',
          table: {
            columns: [
              { key: 'region', title: '区域', sortable: true },
              { key: 'sales', title: '销售额(万元)', sortable: true },
              { key: 'growth', title: '同比增长', sortable: true },
              { key: 'orders', title: '订单数', sortable: true },
            ],
            rows: [
              { region: '华东', sales: 1280, growth: '+12.5%', orders: 342 },
              { region: '华北', sales: 980, growth: '+8.2%', orders: 256 },
              { region: '华南', sales: 1150, growth: '+15.1%', orders: 301 },
              { region: '西南', sales: 620, growth: '-2.3%', orders: 158 },
            ],
          },
        }],
      }
    }
    if (text.includes('图表') || text.includes('趋势')) {
      return {
        intro: '以下是近 6 个月营收趋势：\n\n',
        blocks: [{
          type: 'chart',
          chart: {
            height: 280,
            option: {
              tooltip: { trigger: 'axis' },
              xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
              yAxis: { type: 'value', name: '万元' },
              series: [{ type: 'line', smooth: true, areaStyle: {}, data: [820, 932, 901, 1134, 1290, 1430] }],
            },
          },
        }],
      }
    }
    if (text.includes('分步表单') || text.includes('报销')) {
      return {
        intro: '请按步骤填写报销单：\n\n',
        blocks: [{
          type: 'multistep_form',
          multistepForm: {
            id: genId('msf'),
            title: '差旅报销单',
            confirmBeforeSubmit: true,
            steps: [
              {
                key: 'basic', title: '基本信息',
                fields: [
                  { key: 'name', label: '姓名', type: 'input', required: true },
                  { key: 'dept', label: '部门', type: 'select', required: true, options: [
                    { label: '研发部', value: 'rd' }, { label: '市场部', value: 'mkt' }, { label: '财务部', value: 'fin' },
                  ] },
                  { key: 'date', label: '出差日期', type: 'date', required: true },
                ],
              },
              {
                key: 'expense', title: '费用明细',
                fields: [
                  { key: 'type', label: '费用类型', type: 'radio', required: true, options: [
                    { label: '交通', value: 'traffic' }, { label: '住宿', value: 'hotel' }, { label: '餐饮', value: 'meal' },
                  ] },
                  { key: 'amount', label: '金额(元)', type: 'number', required: true, min: 0, max: 100000 },
                  { key: 'note', label: '备注', type: 'textarea' },
                ],
              },
            ],
          },
        }],
      }
    }
    if (text.includes('表单')) {
      return {
        intro: '请填写以下信息：\n\n',
        blocks: [{
          type: 'form',
          form: {
            id: genId('form'),
            title: '信息登记',
            fields: [
              { key: 'title', label: '标题', type: 'input', required: true, placeholder: '请输入标题' },
              { key: 'priority', label: '优先级', type: 'select', required: true, options: [
                { label: 'P0', value: 'p0' }, { label: 'P1', value: 'p1' }, { label: 'P2', value: 'p2' },
              ] },
              { key: 'urgent', label: '是否加急', type: 'switch' },
              { key: 'desc', label: '描述', type: 'textarea', placeholder: '补充说明…' },
            ],
          },
        }],
      }
    }
    if (text.includes('审批')) {
      return {
        intro: '即将执行敏感操作，需要你确认：\n\n',
        blocks: [{
          type: 'hitl_approval',
          hitl: {
            id: genId('hitl'),
            title: '确认发送营销邮件',
            description: 'Agent 将向 1,250 位客户发送营销邮件，请审批。',
            fields: [
              { label: '收件人数', value: '1,250' },
              { label: '邮件模板', value: '2024 Q3 新品发布' },
              { label: '发送时间', value: '今天 18:00' },
            ],
            actions: [
              { type: 'approve', label: '同意' },
              { type: 'reject', label: '拒绝', requireReason: true },
              { type: 'modify', label: '修改', form: {
                id: genId('form'),
                title: '修改发送参数',
                fields: [
                  { key: 'sendTime', label: '发送时间', type: 'input', required: true, defaultValue: '今天 18:00' },
                  { key: 'audience', label: '目标人群', type: 'select', required: true, options: [
                    { label: '全部客户', value: 'all' }, { label: '活跃客户', value: 'active' },
                  ] },
                ],
              } },
            ],
            status: 'pending',
          },
        }],
      }
    }
    if (text.includes('代码')) {
      return {
        intro: '这是一个 SSE 客户端示例：\n\n',
        blocks: [{
          type: 'code',
          language: 'typescript',
          text: `const res = await fetch('/api/chat/stream', {\n  method: 'POST',\n  headers: { Accept: 'text/event-stream' },\n  body: JSON.stringify({ sessionId, text }),\n})\nconst reader = res.body!.getReader()\n// 逐块解析 SSE 事件…`,
        }],
      }
    }
    return {
      intro: `收到你的消息：**${text || '(继续执行)'}**\n\n我是演示模式下的 Mock Agent。你可以尝试输入：\n\n- \`表格\` — 表格渲染\n- \`图表\` — ECharts 图表\n- \`表单\` — 动态表单\n- \`分步表单\` — 多步骤表单\n- \`审批\` — HITL 审批卡片\n- \`代码\` — 代码块高亮\n- \`失败\` — 失败与重试\n\n> 所有消息均通过模拟 SSE 流式输出。`,
      blocks: [],
    }
  }

  const lastTextBySession = new Map<string, string>()

  async function respond(text: string, signal: AbortSignal | undefined, onEvent: (e: StreamEvent) => void) {
    const messageId = genId('amsg')
    onEvent({ type: 'message_start', messageId })
    await sleep(400)
    await emitSteps(messageId, onEvent, signal)

    const { intro, blocks, fail } = buildBlocks(text)
    if (fail) {
      await sleep(400)
      onEvent({ type: 'error', messageId, error: '模型服务超时(模拟错误)，请重试。' })
      return
    }
    if (intro) await streamText(messageId, intro, onEvent, signal)
    for (const block of blocks) {
      if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
      onEvent({ type: 'block', messageId, block })
      await sleep(200)
    }
    onEvent({ type: 'message_end', messageId, traceId: genId('trace') })
  }

  return {
    async fetchConfig() {
      await sleep(150)
      return JSON.parse(JSON.stringify(config))
    },
    async createSession() {
      const s: ChatSession = { id: genId('sess'), title: '新会话', createdAt: Date.now(), updatedAt: Date.now() }
      sessions.unshift(s)
      messagesBySession.set(s.id, [])
      return s
    },
    async listSessions() {
      return [...sessions]
    },
    async deleteSession(id) {
      const i = sessions.findIndex((s) => s.id === id)
      if (i >= 0) sessions.splice(i, 1)
      messagesBySession.delete(id)
    },
    async updateSessionTitle(id, title) {
      const s = sessions.find((x) => x.id === id)
      if (s) s.title = title
    },
    async listMessages(sessionId) {
      return messagesBySession.get(sessionId) ?? []
    },
    async sendMessage({ sessionId, text, signal, onEvent }) {
      lastTextBySession.set(sessionId, text)
      await respond(text, signal, onEvent)
    },
    async retryMessage(_messageId, { sessionId, signal, onEvent }) {
      await respond(lastTextBySession.get(sessionId) ?? '', signal, onEvent)
    },
    async cancelTask() { /* mock: AbortSignal 已处理中断 */ },
    async uploadFile(file, onProgress) {
      for (let p = 0; p <= 100; p += 20) {
        await sleep(120)
        onProgress?.(p)
      }
      const meta: FileMeta = {
        id: genId('file'), name: file.name, size: file.size, mimeType: file.type,
        url: URL.createObjectURL(file), status: 'ready',
      }
      return meta
    },
    async transcribeAudio() {
      await sleep(600)
      return '这是一段模拟的语音转写结果'
    },
    async submitHitlAction() { await sleep(300) },
    async submitForm() { await sleep(300) },
    async submitFormStep() { await sleep(150) },
    async submitFeedback() { await sleep(150) },
    async fetchTrace(traceId): Promise<TraceNode> {
      await sleep(300)
      return {
        id: traceId, name: 'agent_run', type: 'root', durationMs: 2350,
        children: [
          { id: 't1', name: 'intent_detection', type: 'llm', durationMs: 320, input: '用户消息', output: '意图: 数据查询' },
          { id: 't2', name: 'kb_retrieval', type: 'retrieval', durationMs: 410, output: '命中 3 条记录' },
          {
            id: 't3', name: 'plan_and_execute', type: 'planner', durationMs: 1500,
            children: [
              { id: 't31', name: 'query_sales_data', type: 'tool', durationMs: 620, input: '{ quarter: "Q3" }', output: '4 行数据' },
              { id: 't32', name: 'generate_answer', type: 'llm', durationMs: 850 },
            ],
          },
        ],
      }
    },
  }
}
