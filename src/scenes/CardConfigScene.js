import { gameManager, SCENES } from '../GameManager.js';
import { CARDS, CARD_TYPES } from '../data/CardData.js';

const DECK_SIZE = 8;

export class CardConfigScene {
  constructor() {
    this.el = document.getElementById('scene-card-config');
    this.selectedDeck = [];
    this.detailCard = null;
  }

  onShow() {
    this.selectedDeck = [...gameManager.getDeck()];
    this.render();
    this.bindEvents();
  }

  render() {
    this.el.innerHTML = `
      <div class="config-bg">
        <div class="config-header">
          <button id="btn-config-back" class="btn-back">‹ 返回</button>
          <h2 class="config-title">卡组配置</h2>
          <button id="btn-save-deck" class="btn-save">保存</button>
        </div>

        <div class="deck-slots">
          <p class="deck-label">我的卡组 <span id="deck-count">${this.selectedDeck.length}</span>/${DECK_SIZE}</p>
          <div class="deck-row" id="deck-row">
            ${this.renderDeckSlots()}
          </div>
        </div>

        <div class="card-filter">
          <button class="filter-btn active" data-filter="all">全部</button>
          <button class="filter-btn" data-filter="${CARD_TYPES.UNIT}">单位</button>
          <button class="filter-btn" data-filter="${CARD_TYPES.BUILDING}">建筑</button>
          <button class="filter-btn" data-filter="${CARD_TYPES.SPELL}">法术</button>
        </div>

        <div class="card-grid" id="card-grid">
          ${this.renderCardGrid('all')}
        </div>

        <div id="card-detail-overlay" class="card-detail-overlay hidden">
          <div class="card-detail-panel" id="card-detail-panel"></div>
        </div>
      </div>
    `;
  }

  renderDeckSlots() {
    let html = '';
    for (let i = 0; i < DECK_SIZE; i++) {
      const cardId = this.selectedDeck[i];
      if (cardId) {
        const card = CARDS.find(c => c.id === cardId);
        html += `
          <div class="deck-slot filled" data-slot="${i}" data-card-id="${cardId}">
            <div class="slot-emoji">${card.emoji}</div>
            <div class="slot-name">${card.name}</div>
            <div class="slot-cost">${card.cost}</div>
            <button class="slot-remove" data-remove="${cardId}">×</button>
          </div>
        `;
      } else {
        html += `<div class="deck-slot empty" data-slot="${i}">+</div>`;
      }
    }
    return html;
  }

  renderCardGrid(filter) {
    const filtered = filter === 'all' ? CARDS : CARDS.filter(c => c.type === filter);
    return filtered.map(card => {
      const inDeck = this.selectedDeck.includes(card.id);
      return `
        <div class="card-item ${inDeck ? 'in-deck' : ''}" data-card-id="${card.id}">
          <div class="card-inner">
            <div class="card-cost-badge">${card.cost}</div>
            <div class="card-emoji-large">${card.emoji}</div>
            <div class="card-name">${card.name}</div>
            <div class="card-type-tag type-${card.type}">${this.typeLabel(card.type)}</div>
            <div class="card-stats">
              ${card.attack > 0 ? `<span>⚔️${card.attack}</span>` : ''}
              ${card.health > 0 ? `<span>❤️${card.health}</span>` : ''}
            </div>
          </div>
          ${inDeck ? '<div class="in-deck-badge">✓</div>' : ''}
        </div>
      `;
    }).join('');
  }

  typeLabel(type) {
    return { unit: '单位', building: '建筑', spell: '法术' }[type] || type;
  }

  bindEvents() {
    this.el.querySelector('#btn-config-back')?.addEventListener('click', () => {
      gameManager.showScene(SCENES.MAIN);
    });

    this.el.querySelector('#btn-save-deck')?.addEventListener('click', () => {
      if (this.selectedDeck.length !== DECK_SIZE) {
        this.showToast(`请选择 ${DECK_SIZE} 张卡牌（当前 ${this.selectedDeck.length} 张）`);
        return;
      }
      gameManager.setDeck(this.selectedDeck);
      this.showToast('✅ 卡组已保存！');
      setTimeout(() => gameManager.showScene(SCENES.MAIN), 800);
    });

    this.el.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.el.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const grid = this.el.querySelector('#card-grid');
        if (grid) grid.innerHTML = this.renderCardGrid(btn.dataset.filter);
      });
    });

    this.el.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove]');
      if (removeBtn) {
        const cardId = parseInt(removeBtn.dataset.remove);
        this.removeFromDeck(cardId);
        return;
      }

      const cardItem = e.target.closest('.card-item');
      if (cardItem) {
        const cardId = parseInt(cardItem.dataset.cardId);
        this.toggleCard(cardId);
        return;
      }

      const overlay = e.target.closest('#card-detail-overlay');
      if (overlay && e.target === overlay) {
        overlay.classList.add('hidden');
      }
    });
  }

  toggleCard(cardId) {
    if (this.selectedDeck.includes(cardId)) {
      this.removeFromDeck(cardId);
    } else {
      this.addToDeck(cardId);
    }
  }

  addToDeck(cardId) {
    if (this.selectedDeck.length >= DECK_SIZE) {
      this.showToast('卡组已满，请先移除一张卡牌');
      return;
    }
    this.selectedDeck.push(cardId);
    this.refreshDeckUI();
    this.refreshCardGrid();
  }

  removeFromDeck(cardId) {
    this.selectedDeck = this.selectedDeck.filter(id => id !== cardId);
    this.refreshDeckUI();
    this.refreshCardGrid();
  }

  refreshDeckUI() {
    const row = this.el.querySelector('#deck-row');
    if (row) row.innerHTML = this.renderDeckSlots();
    const count = this.el.querySelector('#deck-count');
    if (count) count.textContent = this.selectedDeck.length;
  }

  refreshCardGrid() {
    const activeFilter = this.el.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    const grid = this.el.querySelector('#card-grid');
    if (grid) grid.innerHTML = this.renderCardGrid(activeFilter);
  }

  showToast(msg) {
    let toast = this.el.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      this.el.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  onHide() {}
}
