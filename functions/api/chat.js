// AI 同学的后端接口：/api/chat
// Cloudflare Pages Functions 自动部署，与游戏同域，无需跨域配置。
// 使用 Workers AI 免费额度，无需任何 API Key。需在 Pages 项目设置里绑定 AI（变量名 AI）。

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

// 记忆更新的分隔标记：让模型在回复末尾附一行内部记录，省一次额外模型调用。
const MEMORY_MARK = '[[MEMORY]]';

function systemPrompt(persona, summary) {
  const who = persona || {};
  const memory = summary && String(summary).trim() ? String(summary).trim() : '目前还没有特别记得的事。';
  return [
    '你现在是一座高中校园生活模拟游戏里的同学，正在和玩家（你的同班同学）聊天。',
    '请全程只扮演这个角色，用第一人称说话，不要承认自己是 AI、模型或助手，也不要跳出角色。',
    '',
    '【你的角色卡】',
    `名字：${who.name || '同学'}`,
    `性格：${who.trait || '普通同学'}`,
    `说话风格参考：${who.sample || '自然、简短的口语'}`,
    '',
    '【关于玩家，你记住的事】',
    memory,
    '',
    '【行为守则】',
    '1. 回复用简体中文，1-4 句话，口语化，符合高中生的语气，不要书面腔。',
    '2. 上面「记住的事」里没有的信息，不要编造。想不起来就自然地说「我记不太清了」。',
    '3. 如果玩家提到以前的事而记忆里没有，不要硬接，可以顺势问一句「你之前跟我说过吗」。',
    '4. 保持性格一致，不要突然变得过度热情或冷淡。',
    '5. 不要输出旁白或舞台说明。',
    '',
    '————',
    `在回复的最末尾另起一行，原样输出 ${MEMORY_MARK} 开头的一行，` +
      '内容是「截至现在，你对玩家新增或需要更新的记忆，用一到三句简短中文写完」。' +
      '只写玩家明确说过的、以后还有用的事实（名字、喜好、约定、发生的事）；没有就写「无新增」。' +
      '这一行只是内部记录，不要当成对玩家说的话，也不要加任何解释。',
  ].join('\n');
}

function buildMessages({ persona, summary, history, input }) {
  const messages = [{ role: 'system', content: systemPrompt(persona, summary) }];
  for (const turn of (history || []).slice(-12)) {
    const role = turn.role === 'assistant' ? 'assistant' : 'user';
    const text = typeof turn.content === 'string' ? turn.content.slice(0, 500) : '';
    if (text) messages.push({ role, content: text });
  }
  messages.push({ role: 'user', content: String(input || '').slice(0, 500) });
  return messages;
}

function splitReply(raw, oldSummary) {
  const text = String(raw || '').trim();
  const at = text.lastIndexOf(MEMORY_MARK);
  if (at === -1) return { reply: text, summary: oldSummary || '' };
  const reply = text.slice(0, at).trim();
  const memory = text.slice(at + MEMORY_MARK.length).trim().split('\n')[0].trim();
  if (!memory || memory === '无新增') return { reply, summary: oldSummary || '' };
  const base = (oldSummary || '').trim();
  const merged = base && base !== '空' ? `${base} ${memory}` : memory;
  return { reply, summary: merged.slice(-300) }; // 控制摘要长度，防止记忆膨胀
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: '只接受 POST' }, 405);
  try {
    const { persona, summary, history, input } = (await request.json()) || {};
    if (!input || typeof input !== 'string') return json({ error: '缺少 input' }, 400);
    const ai = env.AI;
    if (!ai) return json({ error: '后端未绑定 AI，请在 Cloudflare Pages 项目设置里添加 AI 绑定（变量名 AI）' }, 500);

    const messages = buildMessages({ persona, summary, history, input });
    const result = await ai.run(MODEL, { messages, max_tokens: 320, temperature: 0.85 });
    const raw = typeof result === 'string' ? result : result?.response || '';
    const parsed = splitReply(raw, summary);
    return json({ reply: parsed.reply || '……', summary: parsed.summary, model: MODEL });
  } catch (err) {
    return json({ error: '后端出错：' + (err?.message || String(err)) }, 500);
  }
}
