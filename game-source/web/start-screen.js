// The title screen lives in the page shell, not in the game bundle, so it
// still appears when the bundle fails to download or throws while starting.
// The bundle reports in through window.campusReady / window.campusFailed.
(() => {
  'use strict';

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
  #startScreen .ss-word{background:#ffffffcc;border:1px solid #ffffff;border-radius:16px;padding:20px 24px 18px;
    box-shadow:0 8px 30px #16506a14;max-width:min(520px,92vw)}
  #startScreen .ss-word .ss-motto{margin:0;font-size:clamp(20px,4.2vw,27px);font-weight:900;letter-spacing:5px;
    color:#0d3b52;line-height:1.5}
  #startScreen .ss-word .ss-note{margin:12px 0 0;font-size:clamp(13px,2.2vw,15px);line-height:1.9;color:#33505c}
  #startScreen .ss-word .ss-sign{display:block;margin-top:10px;text-align:right;font-weight:800;color:#14766f}
  #startScreen .ss-btn{margin-top:28px;border:0;border-radius:40px;padding:16px 54px;font-size:19px;font-weight:800;
    letter-spacing:3px;color:#fff;cursor:pointer;background:linear-gradient(150deg,#12877e,#0b5f59);
    box-shadow:0 10px 26px #0b5f5947;transition:transform .16s,box-shadow .16s}
  #startScreen .ss-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px #0b5f5959}
  #startScreen .ss-btn:active{transform:translateY(0) scale(.98)}
  #startScreen .ss-btn[disabled]{background:#8fa8a5;cursor:default;box-shadow:none;transform:none}
  #startScreen .ss-tip{margin-top:18px;font-size:12px;color:#6f8a90;letter-spacing:.5px;line-height:1.8}
  #startScreen .ss-tip b{color:#a4462f;font-weight:700}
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
  let began = false;
  let ready = false;
  screen.innerHTML = `
    <div class="ss-fade"></div>
    <div class="ss-inner">
      <div class="ss-badge">GUANGDONG · YANGJIANG NO.1 HIGH SCHOOL</div>
      <h1 class="ss-title">阳江一中</h1>
      <div class="ss-sub">校园日记</div>
      <div class="ss-line"></div>
      <div class="ss-word">
        <p class="ss-motto">做好眼前的事</p>
        <p class="ss-note">用 Three.js 一点一点搭起这座校园，是想把走过的三年留在一个能重新走进去的地方。楼未必分毫不差，路也未必条条正确，但走在里面、和同学擦肩而过的那点感觉，是真的。</p>
        <span class="ss-sign">—— 规7.</span>
      </div>
      <button class="ss-btn" id="ssStart" type="button" disabled>正在准备校园…</button>
      <div class="ss-tip">按 WASD 移动 · 鼠标转向 · Tab 打开手帐 · 右上角可看作者与玩法</div>
    </div>`;
  document.body.appendChild(screen);

  const button = screen.querySelector('#ssStart');
  const tip = screen.querySelector('.ss-tip');

  function show() {
    if (began || !screen.hidden) return;
    screen.hidden = false;
    // Pause the campus clock while the title screen is up.
    try { if (typeof menu !== 'undefined') menu = 'start'; } catch (e) {}
  }

  function enable() {
    if (ready) return;
    ready = true;
    button.disabled = false;
    button.textContent = '开始游戏';
    try { if (typeof menu !== 'undefined') menu = 'start'; } catch (e) {}
  }

  function fail(message) {
    if (began) return;
    ready = false;
    button.disabled = true;
    button.textContent = '校园没有启动';
    // Replace the disabled button with a working retry so the player is
    // never left staring at a control that does nothing.
    if (!screen.querySelector('.ss-retry')) {
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'ss-btn ss-retry';
      again.textContent = '重新加载校园';
      again.addEventListener('click', () => location.reload());
      button.insertAdjacentElement('afterend', again);
    }
    tip.innerHTML = '<b>' + String(message).replace(/[。.]$/, '') + '</b>　请检查网络后重新加载。';
  }

  function begin() {
    if (began || screen.classList.contains('leaving') || !ready) return;
    began = true;
    screen.classList.add('leaving');
    setTimeout(() => {
      screen.hidden = true;
      try {
        if (typeof menu !== 'undefined') menu = '';
        if (typeof putItem === 'function') putItem('yj-game-started', 1);
        if (typeof start === 'function') start();
        if (typeof hud === 'function') hud();
      } catch (e) {}
    }, 460);
  }

  button.addEventListener('click', begin);
  screen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); }
  });
  screen.tabIndex = 0;

  // The bundle tells us when the campus is running. The loading shell sends
  // its own problems over as an event, so neither script overwrites the
  // other's handler.
  window.campusReady = () => {
    enable();
    try { window.dispatchEvent(new CustomEvent('campus-loaded')); } catch (e) {}
  };
  window.campusFailed = fail;
  window.addEventListener('campus-problem', e => fail((e && e.detail) || '校园启动遇到问题'));

  // Show the title screen as soon as the page is parsed. The button stays
  // disabled until the campus is actually up, so nobody clicks into a void.
  function watch() {
    const loading = document.getElementById('loading');
    if (loading && loading.hidden) { show(); enable(); return; }
    if (loading) {
      const ob = new MutationObserver(() => { if (loading.hidden) { ob.disconnect(); enable(); } });
      ob.observe(loading, { attributes: true, attributeFilter: ['hidden'] });
    }
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();

  // If the bundle never reports in, do not leave the player waiting on a
  // button that will never work.
  setTimeout(() => {
    if (!ready) fail('加载超时了，校园没有启动');
  }, 45000);
})();
