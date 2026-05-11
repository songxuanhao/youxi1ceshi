import { gameManager, SCENES } from '../GameManager.js';

const OPPONENT_NAMES = [
  '剑圣玩家', '魔法师pro', '战神天才', '无敌骑士', '传说巫师',
  '暗影刺客', '神龙骑士', '钢铁城堡', '闪电法师', '冰霜女王',
];

export class MatchingScene {
  constructor() {
    this.el = document.getElementById('scene-matching');
    this.matchTimer = null;
    this.dotTimer = null;
    this.elapsed = 0;
  }

  onShow() {
    this.render();
    this.bindEvents();
    this.startMatching();
  }

  render() {
    this.el.innerHTML = `
      <div class="matching-bg">
        <div class="matching-header">
          <h2 class="matching-title">寻找对手</h2>
        </div>

        <div class="matching-center">
          <div class="magic-circle">
            <div class="circle-ring ring-1"></div>
            <div class="circle-ring ring-2"></div>
            <div class="circle-ring ring-3"></div>
            <div class="circle-icon">⚔️</div>
          </div>
          <p id="matching-status" class="matching-status">正在寻找对手<span id="dots">...</span></p>
          <p id="matching-time" class="matching-time">00:00</p>
          <div class="matching-tips">
            <p class="tip-text">💡 提示：合理配置你的卡组，可以提高胜率</p>
          </div>
        </div>

        <div class="matching-footer">
          <button id="btn-cancel-match" class="btn-cancel">
            取消匹配
          </button>
        </div>
      </div>
    `;
  }

  bindEvents() {
    this.el.querySelector('#btn-cancel-match')?.addEventListener('click', () => {
      this.stopMatching();
      gameManager.showScene(SCENES.MAIN);
    });
  }

  startMatching() {
    this.elapsed = 0;
    const matchDuration = 3000 + Math.random() * 5000;

    this.dotTimer = setInterval(() => {
      const dots = this.el.querySelector('#dots');
      if (!dots) return;
      const len = (dots.textContent.length % 3) + 1;
      dots.textContent = '.'.repeat(len);
    }, 500);

    this.matchTimer = setInterval(() => {
      this.elapsed += 100;
      const timeEl = this.el.querySelector('#matching-time');
      if (timeEl) {
        const secs = Math.floor(this.elapsed / 1000);
        const mins = Math.floor(secs / 60);
        timeEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
      }
    }, 100);

    setTimeout(() => {
      this.matchFound();
    }, matchDuration);
  }

  matchFound() {
    this.stopMatching();
    const opponent = OPPONENT_NAMES[Math.floor(Math.random() * OPPONENT_NAMES.length)];
    const statusEl = this.el.querySelector('#matching-status');
    if (statusEl) statusEl.innerHTML = `✅ 匹配成功！对手：<strong>${opponent}</strong>`;

    setTimeout(() => {
      gameManager.showScene(SCENES.BATTLE, { opponentName: opponent });
    }, 1000);
  }

  stopMatching() {
    if (this.matchTimer) { clearInterval(this.matchTimer); this.matchTimer = null; }
    if (this.dotTimer) { clearInterval(this.dotTimer); this.dotTimer = null; }
  }

  onHide() {
    this.stopMatching();
  }
}
