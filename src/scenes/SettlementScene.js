import { gameManager, SCENES } from '../GameManager.js';

export class SettlementScene {
  constructor() {
    this.el = document.getElementById('scene-settlement');
  }

  onShow() {
    const result = gameManager.getLastResult();
    const won = result === 'win';
    this.render(won);
    this.bindEvents();
    this.startAnimation(won);
  }

  render(won) {
    const stats = gameManager.getStats();
    const winRate = gameManager.getWinRate();
    this.el.innerHTML = `
      <div class="settlement-bg ${won ? 'settlement-win' : 'settlement-lose'}">
        <div class="settlement-particles" id="settlement-particles"></div>

        <div class="settlement-content">
          <div class="result-icon">${won ? '🏆' : '💀'}</div>
          <h1 class="result-text ${won ? 'text-win' : 'text-lose'}">${won ? '胜利！' : '失败...'}</h1>
          <p class="result-sub">${won ? '你击败了对手，勇冠三军！' : '再接再厉，下次一定能赢！'}</p>

          <div class="stats-card">
            <div class="stats-row">
              <div class="stat-box">
                <span class="stat-box-value">${stats.wins}</span>
                <span class="stat-box-label">总胜场</span>
              </div>
              <div class="stat-box">
                <span class="stat-box-value">${stats.losses}</span>
                <span class="stat-box-label">总负场</span>
              </div>
              <div class="stat-box">
                <span class="stat-box-value">${winRate}%</span>
                <span class="stat-box-label">胜率</span>
              </div>
              <div class="stat-box">
                <span class="stat-box-value">Lv.${stats.level}</span>
                <span class="stat-box-label">等级</span>
              </div>
            </div>
          </div>

          <div class="settlement-buttons">
            <button id="btn-play-again" class="btn-play-again">
              ⚔️ 再来一局
            </button>
            <button id="btn-home" class="btn-home">
              🏠 返回主页
            </button>
          </div>
        </div>
      </div>
    `;
    if (won) this.createConfetti();
  }

  createConfetti() {
    const container = this.el.querySelector('#settlement-particles');
    if (!container) return;
    const colors = ['#FFD700', '#FF4444', '#44FF88', '#4488FF', '#FF88FF'];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation-delay: ${Math.random() * 2}s;
        animation-duration: ${2 + Math.random() * 2}s;
        width: ${6 + Math.random() * 8}px;
        height: ${6 + Math.random() * 8}px;
        transform: rotate(${Math.random() * 360}deg);
      `;
      container.appendChild(p);
    }
  }

  startAnimation(won) {
    const resultText = this.el.querySelector('.result-text');
    if (resultText) {
      resultText.style.transform = 'scale(0)';
      resultText.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      setTimeout(() => { resultText.style.transform = 'scale(1)'; }, 100);
    }
  }

  bindEvents() {
    this.el.querySelector('#btn-play-again')?.addEventListener('click', () => {
      gameManager.showScene(SCENES.MATCHING);
    });
    this.el.querySelector('#btn-home')?.addEventListener('click', () => {
      gameManager.showScene(SCENES.MAIN);
    });
  }

  onHide() {}
}
