import { gameManager, SCENES } from '../GameManager.js';
import { CARDS, CARD_TYPES, createCardInstance } from '../data/CardData.js';

const COLS = 5;
const ROWS = 11;
const PLAYER_ROWS_START = 6;  // rows 6-10 (0-indexed) = player zone
const ENEMY_ROWS_END = 4;     // rows 0-4 = enemy zone
const BATTLE_DURATION = 180;  // 3 minutes
const AI_PLACE_INTERVAL = 4000;
const MANA_REGEN_RATE = 1;    // per second
const MAX_MANA = 10;
const HAND_SIZE = 4;
const CARD_COOLDOWN = 1000;

export class BattleScene {
  constructor() {
    this.el = document.getElementById('scene-battle');
    this.canvas = null;
    this.ctx = null;
    this.board = [];
    this.playerHand = [];
    this.deckQueue = [];
    this.aiDeckQueue = [];
    this.playerMana = 5;
    this.timeLeft = BATTLE_DURATION;
    this.selectedHandIndex = -1;
    this.dragCard = null;
    this.dragPos = { x: 0, y: 0 };
    this.animFrame = null;
    this.gameTimerInterval = null;
    this.manaTimerInterval = null;
    this.aiTimerInterval = null;
    this.tickInterval = null;
    this.gameOver = false;
    this.opponentName = 'AI对手';
    this.effects = [];
    this.cellW = 0;
    this.cellH = 0;
    this.boardOffsetX = 0;
    this.boardOffsetY = 0;
  }

  onShow(data = {}) {
    this.opponentName = data.opponentName || 'AI对手';
    this.resetState();
    this.render();
    this.setupCanvas();
    this.startGame();
  }

  resetState() {
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.playerMana = 5;
    this.timeLeft = BATTLE_DURATION;
    this.selectedHandIndex = -1;
    this.dragCard = null;
    this.gameOver = false;
    this.effects = [];

    const deck = gameManager.getDeck();
    this.deckQueue = this.shuffleArray([...deck, ...deck]);
    const allIds = CARDS.map(c => c.id);
    this.aiDeckQueue = this.shuffleArray([...allIds.slice(0, 8), ...allIds.slice(0, 8)]);

    this.playerHand = [];
    for (let i = 0; i < HAND_SIZE; i++) this.drawCard();
  }

  shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  drawCard() {
    if (this.playerHand.length >= HAND_SIZE) return;
    const id = this.deckQueue.shift();
    if (!id) return;
    this.deckQueue.push(id);
    const card = createCardInstance(id);
    if (card) this.playerHand.push(card);
  }

  render() {
    const user = gameManager.getUser();
    this.el.innerHTML = `
      <div class="battle-wrapper">
        <div class="battle-hud">
          <div class="hud-enemy">
            <span class="hud-name enemy-name">👺 ${this.opponentName}</span>
          </div>
          <div class="hud-center">
            <div class="battle-timer" id="battle-timer">3:00</div>
          </div>
          <div class="hud-player">
            <span class="hud-name player-name">🧙 ${user?.nickname || '玩家'}</span>
          </div>
        </div>

        <canvas id="battle-canvas" class="battle-canvas"></canvas>

        <div class="battle-bottom">
          <div class="mana-bar">
            <span class="mana-label">⚡</span>
            <div class="mana-cells" id="mana-cells"></div>
            <span id="mana-value" class="mana-value">5/${MAX_MANA}</span>
          </div>
          <div class="hand-cards" id="hand-cards"></div>
        </div>
      </div>
    `;
    this.renderMana();
    this.renderHand();
  }

  setupCanvas() {
    this.canvas = this.el.querySelector('#battle-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
    this.bindCanvasEvents();
    this.startRenderLoop();
  }

  resizeCanvas() {
    const wrapper = this.el.querySelector('.battle-wrapper');
    const hud = this.el.querySelector('.battle-hud');
    const bottom = this.el.querySelector('.battle-bottom');
    const hudH = hud ? hud.offsetHeight : 50;
    const bottomH = bottom ? bottom.offsetHeight : 120;
    const w = wrapper ? wrapper.offsetWidth : window.innerWidth;
    const h = (wrapper ? wrapper.offsetHeight : window.innerHeight) - hudH - bottomH;
    this.canvas.width = w;
    this.canvas.height = h;

    this.cellW = Math.floor(w / COLS);
    this.cellH = Math.floor(h / ROWS);
    this.boardOffsetX = Math.floor((w - this.cellW * COLS) / 2);
    this.boardOffsetY = 0;
  }

  bindCanvasEvents() {
    this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      this.handleCanvasClick({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: false });
  }

  handleCanvasClick(e) {
    if (this.gameOver || this.selectedHandIndex < 0) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const col = Math.floor((x - this.boardOffsetX) / this.cellW);
    const row = Math.floor((y - this.boardOffsetY) / this.cellH);

    if (col < 0 || col >= COLS || row < PLAYER_ROWS_START || row >= ROWS) return;

    this.placeCard(this.selectedHandIndex, col, row);
    this.selectedHandIndex = -1;
    this.renderHand();
  }

  placeCard(handIndex, col, row) {
    const card = this.playerHand[handIndex];
    if (!card) return;
    if (this.playerMana < card.cost) {
      this.showEffect(col, row, '法力不足！', '#FF4444');
      return;
    }
    if (this.board[row][col] !== null) {
      this.showEffect(col, row, '位置已占用', '#FF4444');
      return;
    }

    if (card.type === CARD_TYPES.SPELL) {
      this.castSpell(card, col, row);
    } else {
      card.col = col;
      card.row = row;
      card.owner = 'player';
      this.board[row][col] = card;
      this.showEffect(col, row, card.name, '#44FF88');
    }

    this.playerMana -= card.cost;
    this.playerHand.splice(handIndex, 1);
    this.drawCard();
    this.renderMana();
    this.renderHand();
  }

  castSpell(card, col, row) {
    const range = card.range;
    for (let r = Math.max(0, row - range); r <= Math.min(ROWS - 1, row + range); r++) {
      for (let c = Math.max(0, col - range); c <= Math.min(COLS - 1, col + range); c++) {
        const target = this.board[r][c];
        if (target && target.owner !== 'player') {
          if (card.id === 12) {
            target.frozen = true;
            target.frozenUntil = Date.now() + 3000;
          } else if (card.id === 16) {
            // Rage - boost ally attack speed
          } else {
            target.health -= card.attack;
            if (target.health <= 0) this.board[r][c] = null;
          }
        }
      }
    }
    this.showEffect(col, row, `${card.emoji} ${card.name}！`, '#FF8800');
  }

  aiPlaceCard() {
    if (this.gameOver) return;
    const aiCards = this.board.flat().filter(c => c && c.owner === 'ai');
    const maxAiCards = 5;
    if (aiCards.length >= maxAiCards) return;

    const id = this.aiDeckQueue.shift();
    if (!id) return;
    this.aiDeckQueue.push(id);
    const card = createCardInstance(id);
    if (!card || card.type === CARD_TYPES.SPELL) {
      this.aiDeckQueue.push(id);
      return;
    }

    const row = Math.floor(Math.random() * ENEMY_ROWS_END);
    const col = Math.floor(Math.random() * COLS);

    if (this.board[row][col] === null) {
      card.col = col;
      card.row = row;
      card.owner = 'ai';
      this.board[row][col] = card;
    }
  }

  gameTick() {
    if (this.gameOver) return;
    const now = Date.now();

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const unit = this.board[row][col];
        if (!unit || unit.type === CARD_TYPES.BUILDING) continue;

        if (unit.frozen && now < unit.frozenUntil) continue;
        if (unit.frozen) unit.frozen = false;

        if (now - unit.lastAttackTime < unit.attackSpeed) continue;

        const direction = unit.owner === 'player' ? -1 : 1;
        const target = this.findTarget(unit, col, row);

        if (target) {
          target.unit.health -= unit.attack;
          unit.lastAttackTime = now;
          this.showEffect(target.col, target.row, `-${unit.attack}`, '#FF4444');
          if (target.unit.health <= 0) {
            this.board[target.row][target.col] = null;
          }
        } else {
          const newRow = row + direction;
          if (newRow >= 0 && newRow < ROWS && this.board[newRow][col] === null) {
            this.board[newRow][col] = unit;
            this.board[row][col] = null;
            unit.row = newRow;
            unit.lastAttackTime = now;
          }
        }
      }
    }

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const unit = this.board[row][col];
        if (!unit || unit.type !== CARD_TYPES.BUILDING) continue;
        if (now - unit.lastAttackTime < unit.attackSpeed) continue;

        const target = this.findTarget(unit, col, row);
        if (target) {
          target.unit.health -= unit.attack;
          unit.lastAttackTime = now;
          this.showEffect(target.col, target.row, `-${unit.attack}`, '#FF6600');
          if (target.unit.health <= 0) {
            this.board[target.row][target.col] = null;
          }
        }
      }
    }

    this.effects = this.effects.filter(e => now - e.createdAt < 1200);
  }

  findTarget(unit, col, row) {
    const enemyOwner = unit.owner === 'player' ? 'ai' : 'player';
    const range = unit.range;

    for (let r = Math.max(0, row - range); r <= Math.min(ROWS - 1, row + range); r++) {
      for (let c = Math.max(0, col - range); c <= Math.min(COLS - 1, col + range); c++) {
        const candidate = this.board[r][c];
        if (candidate && candidate.owner === enemyOwner) {
          return { unit: candidate, col: c, row: r };
        }
      }
    }
    return null;
  }

  showEffect(col, row, text, color) {
    this.effects.push({
      col, row, text, color,
      createdAt: Date.now(),
      offsetY: 0,
    });
  }

  startGame() {
    this.manaTimerInterval = setInterval(() => {
      if (this.gameOver) return;
      if (this.playerMana < MAX_MANA) {
        this.playerMana = Math.min(MAX_MANA, this.playerMana + MANA_REGEN_RATE);
        this.renderMana();
      }
    }, 1000);

    this.gameTimerInterval = setInterval(() => {
      if (this.gameOver) return;
      this.timeLeft--;
      this.updateTimer();
      if (this.timeLeft <= 0) this.endGame();
    }, 1000);

    this.aiTimerInterval = setInterval(() => {
      if (!this.gameOver) this.aiPlaceCard();
    }, AI_PLACE_INTERVAL);

    this.tickInterval = setInterval(() => {
      if (!this.gameOver) this.gameTick();
    }, 500);
  }

  endGame() {
    this.gameOver = true;
    this.stopTimers();

    const playerUnits = this.board.flat().filter(c => c && c.owner === 'player').length;
    const aiUnits = this.board.flat().filter(c => c && c.owner === 'ai').length;
    const won = playerUnits >= aiUnits;

    if (won) gameManager.recordWin();
    else gameManager.recordLoss();

    setTimeout(() => {
      gameManager.showScene(SCENES.SETTLEMENT);
    }, 1000);
  }

  stopTimers() {
    [this.manaTimerInterval, this.gameTimerInterval, this.aiTimerInterval, this.tickInterval]
      .forEach(t => t && clearInterval(t));
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  }

  updateTimer() {
    const el = this.el.querySelector('#battle-timer');
    if (!el) return;
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    el.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
    if (this.timeLeft <= 30) el.classList.add('timer-urgent');
  }

  renderMana() {
    const cells = this.el.querySelector('#mana-cells');
    const val = this.el.querySelector('#mana-value');
    if (cells) {
      cells.innerHTML = Array.from({ length: MAX_MANA }, (_, i) =>
        `<div class="mana-cell ${i < this.playerMana ? 'filled' : ''}"></div>`
      ).join('');
    }
    if (val) val.textContent = `${this.playerMana}/${MAX_MANA}`;
  }

  renderHand() {
    const container = this.el.querySelector('#hand-cards');
    if (!container) return;
    container.innerHTML = this.playerHand.map((card, i) => `
      <div class="hand-card ${i === this.selectedHandIndex ? 'selected' : ''} ${this.playerMana < card.cost ? 'cant-afford' : ''}"
           data-hand-index="${i}">
        <div class="hand-card-cost">${card.cost}</div>
        <div class="hand-card-emoji">${card.emoji}</div>
        <div class="hand-card-name">${card.name}</div>
      </div>
    `).join('');

    container.querySelectorAll('.hand-card').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.handIndex);
        this.selectedHandIndex = this.selectedHandIndex === idx ? -1 : idx;
        this.renderHand();
      });
    });
  }

  startRenderLoop() {
    const loop = () => {
      this.drawFrame();
      this.animFrame = requestAnimationFrame(loop);
    };
    this.animFrame = requestAnimationFrame(loop);
  }

  drawFrame() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const cw = this.cellW;
    const ch = this.cellH;
    const ox = this.boardOffsetX;
    const oy = this.boardOffsetY;

    ctx.clearRect(0, 0, W, H);

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1a0a2e');
    grad.addColorStop(0.45, '#1a2a6c');
    grad.addColorStop(0.55, '#2d5016');
    grad.addColorStop(1, '#0a1a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Middle line
    const midY = oy + PLAYER_ROWS_START * ch;
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(ox, midY);
    ctx.lineTo(ox + COLS * cw, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Grid cells
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = ox + col * cw;
        const y = oy + row * ch;
        const isPlayerZone = row >= PLAYER_ROWS_START;
        const isEnemyZone = row <= ENEMY_ROWS_END;

        ctx.strokeStyle = isPlayerZone
          ? 'rgba(100, 150, 255, 0.25)'
          : isEnemyZone
            ? 'rgba(255, 100, 100, 0.25)'
            : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);

        if (isPlayerZone) {
          ctx.fillStyle = 'rgba(50, 100, 200, 0.06)';
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        } else if (isEnemyZone) {
          ctx.fillStyle = 'rgba(200, 50, 50, 0.06)';
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        }

        if (isPlayerZone && this.selectedHandIndex >= 0) {
          ctx.fillStyle = 'rgba(100, 200, 100, 0.12)';
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        }
      }
    }

    // Draw units
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const unit = this.board[row][col];
        if (!unit) continue;
        this.drawUnit(ctx, unit, col, row, cw, ch, ox, oy);
      }
    }

    // Draw effects
    const now = Date.now();
    this.effects.forEach(ef => {
      const age = now - ef.createdAt;
      const alpha = 1 - age / 1200;
      const x = ox + ef.col * cw + cw / 2;
      const y = oy + ef.row * ch - age * 0.04;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ef.color;
      ctx.font = `bold ${Math.max(10, cw * 0.3)}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText(ef.text, x, y);
      ctx.globalAlpha = 1;
    });
  }

  drawUnit(ctx, unit, col, row, cw, ch, ox, oy) {
    const x = ox + col * cw;
    const y = oy + row * ch;
    const pad = 3;
    const isPlayer = unit.owner === 'player';

    const baseColor = isPlayer ? '#2255cc' : '#cc2222';
    const borderColor = isPlayer ? '#66aaff' : '#ff6666';

    if (unit.frozen) {
      ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
      ctx.fillRect(x + pad, y + pad, cw - pad * 2, ch - pad * 2);
    }

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, cw - pad * 2, ch - pad * 2, 4);
    ctx.fill();

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = isPlayer ? 2 : 1.5;
    ctx.stroke();

    const fontSize = Math.max(10, Math.min(cw * 0.45, ch * 0.45));
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unit.emoji, x + cw / 2, y + ch * 0.45);

    const hpRatio = unit.health / unit.maxHealth;
    const hpBarW = cw - pad * 2 - 2;
    const hpBarH = 4;
    const hpBarY = y + ch - pad - hpBarH;

    ctx.fillStyle = '#333';
    ctx.fillRect(x + pad + 1, hpBarY, hpBarW, hpBarH);
    ctx.fillStyle = hpRatio > 0.5 ? '#44ff44' : hpRatio > 0.25 ? '#ffaa00' : '#ff4444';
    ctx.fillRect(x + pad + 1, hpBarY, hpBarW * hpRatio, hpBarH);

    if (unit.type === CARD_TYPES.BUILDING) {
      ctx.fillStyle = 'rgba(255,215,0,0.8)';
      ctx.font = `${Math.max(8, cw * 0.2)}px Arial`;
      ctx.fillText('⬛', x + cw - pad - 6, y + pad + 6);
    }
  }

  onHide() {
    this.stopTimers();
    this.gameOver = true;
  }
}
