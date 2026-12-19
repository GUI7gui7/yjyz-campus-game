// 开始游戏页面：加载完成后显示标题、作者与作者的话，点「开始游戏」进入校园。
// 作为 client 模块登记在 modules.json；显示期间把 menu 设为 'start' 暂停游戏时间。
(() => {
  'use strict';
  const KEY = 'yj-game-started';

  const CSS = `
  #startScreen{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:0;padding:24px;box-sizing:border-box;text-align:center;color:#143247;
    background:linear-gradient(160deg,#e9f6fb 0%,#f3f7ec 55%,#e7f0e6 100%);
    font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;overflow:auto}
  #startScreen[hidden]{display:none!important}
  #startScreen .ss-inner{width:min(620px,94vw);display:flex;flex-direction:column;align-items:center;gap:0}
  #startScreen .ss-badge{font-size:12px;letter-spacing:4px;color:#3c7d78;font-weight:700;margin-bottom:14px}
  #startScreen .ss-title{font-size:clamp(44px,9vw,76px);font-weight:900;letter-spacing:8px;line-height:1.1;
    color:#0d3b52;margin:0;text-shadow:0 3px 0 #ffffff}
  #startScreen .ss-sub{font-size:clamp(17px,3vw,23px);letter-spacing:6px;font-weight:700;color:#14766f;margin:10px 0 4px}
  #startScreen .ss-line{width:64px;height:3px;border-radius:3px;background:#14766f;margin:18px 0 22px;opacity:.7}
  #startScreen .ss-word{background:#ffffffcc;border:1px solid #ffffff;border-radius:16px;padding:18px 22px;
    box-shadow:0 8px 30px #16506a14;max-width:min(520px,92vw)}
  #startScreen .ss-word p{margin:0;font-size:clamp(14px,2.4vw,16px);line-height:1.9;color:#33505c}
  #startScreen .ss-word .ss-sign{display:block;margin-top:10px;text-align:right;font-weight:800;color:#14766f}
  #startScreen .ss-btn{margin-top:28px;border:0;border-radius:40px;padding:16px 54px;font-size:19px;font-weight:800;
    letter-spacing:3px;color:#fff;cursor:pointer;background:linear-gradient(150deg,#12877e,#0b5f59);
    box-shadow:0 10px 26px #0b5f5947;transition:transform .16s,box-shadow .16s}
  #startScreen .ss-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px #0b5f5959}
  #startScreen .ss-btn:active{transform:translateY(0) scale(.98)}
  #startScreen .ss-tip{margin-top:18px;font-size:12px;color:#6f8a90;letter-spacing:.5px}
  #startScreen .ss-fade{position:absolute;inset:0;background:#f3f8f2;opacity:0;pointer-events:none;
    transition:opacity .45s ease}
  #startScreen.leaving .ss-fade{opacity:1}
  @media(max-height:560px){#startScreen .ss-line{margin:10px 0 12px}#startScreen .ss-btn{margin-top:16px;padding:12px 44px}
    #startScreen .ss-tip{margin-top:10px}}
  `;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const screen = document.createElement('div');
  screen.id = 'startScreen';
  screen.hidden = true;
  // 一旦玩家点过开始，就不再因为加载兜底而重新弹出。
  let began = false;
  screen.innerHTML = `
    <div class="ss-fade"></div>
    <div class="ss-inner">
      <div class="ss-badge">GUANGDONG · YANGJIANG NO.1 HIGH SCHOOL</div>
      <h1 class="ss-title">阳江一中</h1>
      <div class="ss-sub">校园日记</div>
      <div class="ss-line"></div>
      <div class="ss-word">
        <p>用 Three.js 一点一点搭起这座校园，是想把走过的三年留在一个能重新走进去的地方。楼未必分毫不差，路也未必条条正确，但走在里面、和同学擦肩而过的那点感觉，是真的。</p>
        <span class="ss-sign">—— 规7.</span>
      </div>
      <button class="ss-btn" id="ssStart" type="button">开始游戏</button>
      <div class="ss-tip">按 WASD 移动 · 鼠标转向 · Tab 打开手帐 · 右上角可看作者与玩法</div>
    </div>`;
  document.body.appendChild(screen);

  function show() {
    if (began || !screen.hidden) return;
    screen.hidden = false;
    // 暂停游戏时间与输入；游戏首帧已渲染，作为背景。
    try { if (typeof menu !== 'undefined') menu = 'start'; } catch (e) {}
  }

  function begin() {
    if (began || screen.classList.contains('leaving')) return;
    began = true;
    screen.classList.add('leaving');
    setTimeout(() => {
      screen.hidden = true;
      try {
        if (typeof menu !== 'undefined') menu = '';
        if (typeof putItem === 'function') putItem(KEY, 1);
        if (typeof start === 'function') start();
        if (typeof hud === 'function') hud();
      } catch (e) {}
    }, 460);
  }

  screen.querySelector('#ssStart').addEventListener('click', begin);
  screen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); }
  });
  screen.tabIndex = 0;

  // 等 #loading 被 main.js 隐藏后再显示开始页。
  function watch() {
    const loading = document.getElementById('loading');
    if (!loading) return setTimeout(watch, 100);
    if (loading.hidden) return show();
    const ob = new MutationObserver(() => {
      if (loading.hidden) { ob.disconnect(); show(); }
    });
    ob.observe(loading, { attributes: true, attributeFilter: ['hidden'] });
    // 兜底：加载迟迟没有触发属性变化时，也不要再把开始页盖回游戏上。
    setTimeout(() => { ob.disconnect(); if (!began) show(); }, 30000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();
