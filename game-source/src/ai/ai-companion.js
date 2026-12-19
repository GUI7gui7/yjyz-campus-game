// AI 同学：给游戏接入大模型对话，让人设里的同学可以真正自由聊天、记得玩家说过的话。
// 作为 client 模块登记在 modules.json，与游戏共享经典脚本作用域，逻辑收在闭包内。
// 后端是与本站同域的 Pages Function /api/chat，无需填写地址或处理跨域。
(() => {
  'use strict';
  if (window.__campusAIReady) return;
  window.__campusAIReady = true;

  // 人设与 ui/menus.js 的 voices 表一致，key 与游戏内同学名字相同。
  const PERSONAS = {
    '大哥': { name: '大哥', trait: '嘴硬护短', sample: '兄弟，水拿着。少想啊，买二送一，刚好多出来的。' },
    '舍': { name: '舍', trait: '爱操心的开心果', sample: '你又没带伞吧？全寝的天气预报都靠我一个人看。' },
    '小v': { name: '小v', trait: '满脑子漫画分镜', sample: '等下！你刚才转身那个动作，我要画进班刊里！' },
    '丁真': { name: '丁真', trait: '迷糊的发明家', sample: '见过我的笔吗？哦，耳朵上。先别笑，我有了个新点子。' },
    '分志': { name: '分志', trait: '好奇心旺盛', sample: '快看我相机的第三张，放大，左下角！看出什么没？' },
    '小林': { name: '小林', trait: '慢热又细心', sample: '你上次借我的笔，笔尖有点松。我给你拧好了。' },
    '阿乐': { name: '阿乐', trait: '好胜又傲娇', sample: '谁在等你啊？我就站这儿……练习原地运球。' },
    '小晴': { name: '小晴', trait: '爱做白日梦', sample: '我刚才又走神了。你觉得云落到地上会不会弹起来？' },
    '子轩': { name: '子轩', trait: '严谨的数字迷', sample: '校门到教室是四百三十二步。你怎么比我少走了七步？' },
    '阿澄': { name: '阿澄', trait: '直爽的行动派', sample: '要帮忙就说。我把袖子都卷好了。' },
    '晓雨': { name: '晓雨', trait: '温柔的倾听者', sample: '你慢慢说，没想好也没关系。我先陪你坐一会儿。' },
    '小冉': { name: '小冉', trait: '胆小却爱挑战', sample: '我刚才默念了三遍开场白。好啦，现在能跟你说话了。' },
    '阿杰': { name: '阿杰', trait: '热心肠的吃货', sample: '跟你说，鸡腿要挑小的，入味。' },
    '小程': { name: '小程', trait: '爱拆爱修', sample: '有回形针吗？我保证这回装完一个零件都不多。' },
    '柏言': { name: '柏言', trait: '一本正经讲冷笑话', sample: '请问，迟到的钟该写检讨吗？它可是一秒都没旷过工。' },
    '阿昕': { name: '阿昕', trait: '节奏感十足', sample: '嘘，听听！楼上拖椅子，楼下拍球，正好一个八拍。' },
    '嘉琪': { name: '嘉琪', trait: '爱张罗也怕冷场', sample: '咱们还缺个能给我使眼色的，气氛不对你就眨两下。' },
    '文浩': { name: '文浩', trait: '爱逞强又敢认输', sample: '先说好啊，我已经练过了。要是没成，你可以笑三秒。' },
    '梓欣': { name: '梓欣', trait: '念旧的收藏家', sample: '这张旧饭票你还要吗？我差这一种就凑齐四个颜色了。' },
    '雨桐': { name: '雨桐', trait: '耐心的自然迷', sample: '轻一点，那片叶子底下有颗卵。我盯了它整整三天。' },
    '阿源': { name: '阿源', trait: '爱猫的观察派', sample: '换了新眼镜才发现，饭堂门口居然有两只一模一样的猫。' },
    '林溪': { name: '林溪', trait: '细腻又含蓄', sample: '能坐一会儿吗？刚好有束光落在你的袖子上。' },
    '周遥': { name: '周遥', trait: '在意每个声音', sample: '刚才有人叫你，我还以为是耳机里的录音。' },
    '许棠': { name: '许棠', trait: '浪漫又直率', sample: '我想给今天取个颜色名，刚好缺个一起抬头看的人。' },
    '陆扬': { name: '陆扬', trait: '擅长为人加油', sample: '现在迎面走来的是本场最受欢迎的选手！别躲，说你呢。' },
  };

  const API = '/api/chat';
  const LS = {
    active: 'yj-game-ai-active',
    session: (name) => `yj-game-ai-chat-${name}`, // { history:[], summary:'' }
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 样式沿用游戏的浅色配色与主色。
  const CSS = `
  #aiFab{position:fixed;right:clamp(14px,2vw,30px);top:50%;transform:translateY(-50%);z-index:30;
    width:56px;height:56px;border-radius:18px;border:1px solid #ffffffcc;cursor:pointer;
    background:linear-gradient(150deg,#10766f,#0b5f59);color:#fff;font-size:25px;line-height:52px;
    text-align:center;box-shadow:0 6px 22px #0b4f4a55;transition:transform .16s,box-shadow .16s;user-select:none}
  #aiFab:hover{transform:translateY(-50%) scale(1.06);box-shadow:0 9px 28px #0b4f4a70}
  #aiFab:active{transform:translateY(-50%) scale(.96)}
  #aiFab small{display:block;font-size:9px;line-height:1;letter-spacing:1px;margin-top:-8px;opacity:.9}
  .aiPanel{position:fixed;z-index:40;right:clamp(14px,2vw,30px);bottom:clamp(14px,2vh,26px);
    width:min(420px,92vw);height:min(610px,86vh);background:#f7faf8;border:1px solid #fff;
    border-radius:22px;box-shadow:0 18px 60px #051a3355;display:flex;flex-direction:column;overflow:hidden;
    font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;color:#163244}
  .aiPanel[hidden]{display:none!important}
  .aiHead{padding:14px 18px 12px;background:#fff;border-bottom:1px solid #e2eae8;display:flex;
    align-items:center;gap:10px;flex:none}
  .aiHead h3{margin:0;font-size:17px;font-weight:800;letter-spacing:.5px;flex:1}
  .aiHead .aiWho{font-size:12px;color:#5b7a84;font-weight:600}
  .aiHead button{width:30px;height:30px;border-radius:50%;border:0;background:#eaf2f2;color:#295964;
    cursor:pointer;font-size:16px;flex:none}
  .aiHead button:hover{background:#d4e6e4}
  .aiBar{display:flex;gap:6px;padding:10px 12px;overflow-x:auto;background:#eef5f3;flex:none;
    scrollbar-width:thin}
  .aiBar button{flex:none;padding:6px 12px;border-radius:16px;border:1px solid #d5e6e2;background:#fff;
    color:#2b5f68;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
  .aiBar button.active{background:#10766f;color:#fff;border-color:#10766f}
  .aiLog{flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:10px;
    overscroll-behavior:contain}
  .aiLog .row{display:flex;gap:8px;max-width:92%}
  .aiLog .row.me{align-self:flex-end;flex-direction:row-reverse}
  .aiBubble{padding:9px 13px;border-radius:15px 15px 15px 4px;background:#fff;border:1px solid #dae7e4;
    font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word}
  .aiLog .row.me .aiBubble{background:#10766f;color:#fff;border-color:#10766f;border-radius:15px 15px 4px 15px}
  .aiName{font-size:11px;color:#77909a;margin:0 0 3px;font-weight:700}
  .aiTyping{color:#7d959d;font-size:13px;font-style:italic}
  .aiFoot{flex:none;padding:10px 12px;border-top:1px solid #e2eae8;background:#fff;display:flex;gap:8px}
  .aiFoot input{flex:1;min-width:0;padding:10px 13px;border:1px solid #d3e2df;border-radius:14px;
    background:#fbfdfc;font:inherit;font-size:14px;outline:none}
  .aiFoot input:focus{border-color:#10766f}
  .aiFoot button{padding:0 16px;border:0;border-radius:14px;background:#10766f;color:#fff;font-weight:700;
    cursor:pointer;font-size:14px}
  .aiFoot button:disabled{opacity:.45;cursor:default}
  .aiHint{padding:0 14px 10px;font-size:11px;color:#8ba2a9;background:#fff;flex:none;line-height:1.5}
  .aiHint a{color:#10766f;cursor:pointer;text-decoration:underline}
  @media(max-width:520px){#aiFab{top:auto;bottom:110px;transform:none;width:50px;height:50px;line-height:46px}
    #aiFab:hover{transform:scale(1.05)}#aiFab:active{transform:scale(.96)}
    .aiPanel{height:min(560px,80vh)}}
  `;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  function build() {
    if (document.getElementById('aiFab')) return;
    const fab = document.createElement('button');
    fab.id = 'aiFab';
    fab.title = '和同学聊会儿（AI）';
    fab.innerHTML = '✦<small>AI同学</small>';

    const panel = document.createElement('section');
    panel.className = 'aiPanel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="aiHead">
        <h3>AI 同学</h3>
        <span class="aiWho" id="aiWho">选一位同学</span>
        <button id="aiClose" title="关闭">×</button>
      </div>
      <div class="aiBar" id="aiBar"></div>
      <div class="aiLog" id="aiLog"></div>
      <div class="aiFoot" id="aiFoot">
        <input id="aiInput" placeholder="说点什么……" maxlength="300" />
        <button id="aiSend">发送</button>
      </div>
      <div class="aiHint">对话和记忆只保存在这台设备上 · 换个同学会从各自的故事接着聊 · <a id="aiClear">清除当前同学的记忆</a></div>
    `;
    document.body.append(fab, panel);

    const $ = (id) => panel.querySelector('#' + id);
    const state = { active: store.get(LS.active, '') || '小林', busy: false };

    function renderBar() {
      const bar = $('aiBar');
      bar.innerHTML = '';
      Object.keys(PERSONAS).forEach((name) => {
        const b = document.createElement('button');
        b.textContent = name;
        if (name === state.active) b.classList.add('active');
        b.onclick = () => { state.active = name; store.set(LS.active, name); renderBar(); renderLog(); };
        bar.appendChild(b);
      });
      const active = bar.querySelector('.active');
      if (active) active.scrollIntoView({ block: 'nearest', inline: 'center' });
      $('aiWho').textContent = PERSONAS[state.active]?.trait || '';
    }

    function renderLog() {
      const log = $('aiLog');
      const s = store.get(LS.session(state.active), { history: [], summary: '' });
      log.innerHTML = '';
      const hist = s.history || [];
      if (!hist.length) {
        const tip = document.createElement('div');
        tip.className = 'aiHint';
        tip.style.textAlign = 'center';
        tip.style.margin = 'auto';
        tip.textContent = PERSONAS[state.active]?.sample || '打个招呼吧。';
        log.appendChild(tip);
        return;
      }
      hist.forEach((m) => {
        const row = document.createElement('div');
        row.className = 'row' + (m.role === 'user' ? ' me' : '');
        row.innerHTML = `<div><div class="aiName">${m.role === 'user' ? '我' : esc(state.active)}</div>` +
          `<div class="aiBubble">${esc(m.content)}</div></div>`;
        log.appendChild(row);
      });
      log.scrollTop = log.scrollHeight;
    }

    async function send() {
      if (state.busy) return;
      const input = $('aiInput');
      const text = input.value.trim();
      if (!text) return;
      const s = store.get(LS.session(state.active), { history: [], summary: '' });
      s.history = s.history || [];
      s.history.push({ role: 'user', content: text });
      store.set(LS.session(state.active), s);
      input.value = '';
      renderLog();

      const log = $('aiLog');
      const typing = document.createElement('div');
      typing.className = 'aiTyping';
      typing.textContent = '……';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;
      state.busy = true;
      $('aiSend').disabled = true;

      try {
        const res = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            persona: PERSONAS[state.active],
            summary: s.summary || '',
            history: s.history.slice(-12, -1),
            input: text,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        s.history.push({ role: 'assistant', content: data.reply });
        if (typeof data.summary === 'string') s.summary = data.summary;
        if (s.history.length > 40) s.history = s.history.slice(-40);
        store.set(LS.session(state.active), s);
      } catch (err) {
        s.history.push({ role: 'assistant', content: '（没连上：' + err.message + '）' });
        store.set(LS.session(state.active), s);
      } finally {
        state.busy = false;
        $('aiSend').disabled = false;
        renderLog();
        input.focus();
      }
    }

    fab.onclick = () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) { renderBar(); renderLog(); $('aiInput').focus(); }
    };
    $('aiClose').onclick = () => { panel.hidden = true; };
    $('aiSend').onclick = send;
    $('aiInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    $('aiClear').onclick = () => {
      if (confirm('清除与「' + state.active + '」的全部对话和记忆？')) {
        store.set(LS.session(state.active), { history: [], summary: '' });
        renderLog();
      }
    };
    renderBar();
  }

  // 页面就绪后注入。loading 遮罩 z-index 更高，但按钮在它隐藏后自然可见。
  function mount() { setTimeout(build, 0); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
