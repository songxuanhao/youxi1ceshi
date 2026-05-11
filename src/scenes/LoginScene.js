import { gameManager, SCENES } from '../GameManager.js';

export class LoginScene {
  constructor() {
    this.el = document.getElementById('scene-login');
    this.authStep = 'login';
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <div class="login-bg">
        <div class="particles"></div>
        <div class="login-container">
          <div class="game-logo">
            <div class="crown-icon">👑</div>
            <h1 class="game-title">棋域争锋</h1>
            <p class="game-subtitle">策略对战·皇者之路</p>
          </div>

          <div id="login-step" class="auth-panel">
            <div class="auth-icon">🎮</div>
            <h2>欢迎来到战场</h2>
            <p class="auth-desc">使用抖音账号登录，开启你的征战之旅</p>
            <button id="btn-douyin-login" class="btn-primary btn-douyin">
              <span class="douyin-icon">🎵</span>
              抖音授权登录
            </button>
          </div>

          <div id="realname-step" class="auth-panel hidden">
            <div class="auth-icon">🛡️</div>
            <h2>实名认证</h2>
            <p class="auth-desc">根据相关规定，需完成实名认证方可参与对战</p>
            <div class="form-group">
              <label>真实姓名</label>
              <input type="text" id="input-name" class="auth-input" placeholder="请输入真实姓名" maxlength="10">
            </div>
            <div class="form-group">
              <label>身份证号</label>
              <input type="text" id="input-id" class="auth-input" placeholder="请输入身份证号" maxlength="18">
            </div>
            <button id="btn-verify" class="btn-primary btn-verify">
              确认认证
            </button>
            <p class="privacy-note">您的信息仅用于身份核验，受严格加密保护</p>
          </div>
        </div>
      </div>
    `;
    this.createParticles();
  }

  createParticles() {
    const container = this.el.querySelector('.particles');
    if (!container) return;
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation-delay: ${Math.random() * 3}s;
        animation-duration: ${3 + Math.random() * 4}s;
        width: ${4 + Math.random() * 8}px;
        height: ${4 + Math.random() * 8}px;
      `;
      container.appendChild(p);
    }
  }

  bindEvents() {
    this.el.addEventListener('click', (e) => {
      if (e.target.closest('#btn-douyin-login')) {
        this.handleDouyinLogin();
      } else if (e.target.closest('#btn-verify')) {
        this.handleVerify();
      }
    });
  }

  handleDouyinLogin() {
    const btn = this.el.querySelector('#btn-douyin-login');
    btn.textContent = '授权中...';
    btn.disabled = true;

    setTimeout(() => {
      gameManager.setUser({
        id: 'user_' + Date.now(),
        nickname: '战神玩家',
        avatar: '🧙',
        verified: false,
      });
      this.showRealNameStep();
    }, 1500);
  }

  showRealNameStep() {
    this.el.querySelector('#login-step').classList.add('hidden');
    this.el.querySelector('#realname-step').classList.remove('hidden');
  }

  handleVerify() {
    const name = this.el.querySelector('#input-name').value.trim();
    const idNum = this.el.querySelector('#input-id').value.trim();

    if (!name) {
      this.showError('请输入真实姓名');
      return;
    }
    if (!/^\d{17}[\dXx]$/.test(idNum)) {
      this.showError('请输入正确的身份证号码');
      return;
    }

    const btn = this.el.querySelector('#btn-verify');
    btn.textContent = '认证中...';
    btn.disabled = true;

    setTimeout(() => {
      const user = gameManager.getUser();
      user.verified = true;
      user.realName = name;
      gameManager.setUser(user);
      gameManager.showScene(SCENES.MAIN);
    }, 1500);
  }

  showError(msg) {
    let errEl = this.el.querySelector('.error-msg');
    if (!errEl) {
      errEl = document.createElement('p');
      errEl.className = 'error-msg';
      this.el.querySelector('#realname-step').appendChild(errEl);
    }
    errEl.textContent = msg;
    setTimeout(() => { if (errEl) errEl.textContent = ''; }, 3000);
  }

  onShow() {}
  onHide() {}
}
