import { gameManager, SCENES } from '../GameManager.js';

export class MainScene {
  constructor() {
    this.el = document.getElementById('scene-main');
  }

  onShow() {
    this.render();
    this.bindEvents();
  }

  render() {
    const user = gameManager.getUser() || { nickname: '玩家', avatar: '🧙' };
    const stats = gameManager.getStats();
    const winRate = gameManager.getWinRate();

    this.el.innerHTML = `
      <div class="main-bg">
        <div class="main-header">
          <div class="user-info">
            <div class="avatar">${user.avatar}</div>
            <div class="user-details">
              <span class="username">${user.nickname}</span>
              <span class="level-badge">Lv.${stats.level}</span>
            </div>
          </div>
          <div class="stats-info">
            <div class="stat-item">
              <span class="stat-value">${stats.wins}</span>
              <span class="stat-label">胜</span>
            </div>
            <div class="stat-divider">|</div>
            <div class="stat-item">
              <span class="stat-value">${stats.losses}</span>
              <span class="stat-label">负</span>
            </div>
            <div class="stat-divider">|</div>
            <div class="stat-item">
              <span class="stat-value">${winRate}%</span>
              <span class="stat-label">胜率</span>
            </div>
          </div>
        </div>

        <div class="main-hero">
          <div class="battle-scene-bg">
            <div class="floating-card card-float-1">⚔️</div>
            <div class="floating-card card-float-2">🛡️</div>
            <div class="floating-card card-float-3">🏹</div>
            <div class="floating-card card-float-4">🔥</div>
            <div class="hero-title">
              <span class="hero-text-1">战</span>
              <span class="hero-text-2">场</span>
              <span class="hero-text-3">争</span>
              <span class="hero-text-4">锋</span>
            </div>
          </div>
          <button id="btn-quick-match" class="btn-match-big">
            <span class="match-icon">⚔️</span>
            <span class="match-text">快速匹配</span>
            <span class="match-sub">立即开始对战</span>
          </button>
        </div>

        <div class="main-footer">
          <button id="btn-card-config" class="btn-footer">
            <span class="footer-icon">🃏</span>
            <span class="footer-label">卡组配置</span>
          </button>
          <button class="btn-footer">
            <span class="footer-icon">🏆</span>
            <span class="footer-label">排行榜</span>
          </button>
          <button class="btn-footer">
            <span class="footer-icon">⚙️</span>
            <span class="footer-label">设置</span>
          </button>
        </div>
      </div>
    `;
  }

  bindEvents() {
    this.el.querySelector('#btn-quick-match')?.addEventListener('click', () => {
      gameManager.showScene(SCENES.MATCHING);
    });
    this.el.querySelector('#btn-card-config')?.addEventListener('click', () => {
      gameManager.showScene(SCENES.CARD_CONFIG);
    });
  }

  onHide() {}
}
