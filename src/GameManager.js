import { DEFAULT_DECK } from './data/CardData.js';

const SCENES = {
  LOGIN: 'login',
  MAIN: 'main',
  MATCHING: 'matching',
  CARD_CONFIG: 'card-config',
  BATTLE: 'battle',
  SETTLEMENT: 'settlement',
};

class GameManager {
  constructor() {
    this.currentScene = null;
    this.scenes = {};
    this.state = {
      user: null,
      deck: [...DEFAULT_DECK],
      lastBattleResult: null,
      stats: { wins: 0, losses: 0, level: 1 },
    };
  }

  registerScene(name, scene) {
    this.scenes[name] = scene;
  }

  showScene(name, data = {}) {
    if (this.currentScene) {
      const prevEl = document.getElementById(`scene-${this.currentScene}`);
      if (prevEl) prevEl.classList.add('hidden');
      if (this.scenes[this.currentScene]?.onHide) {
        this.scenes[this.currentScene].onHide();
      }
    }
    this.currentScene = name;
    const el = document.getElementById(`scene-${name}`);
    if (el) el.classList.remove('hidden');
    if (this.scenes[name]?.onShow) {
      this.scenes[name].onShow(data);
    }
  }

  setUser(user) {
    this.state.user = user;
  }

  getUser() {
    return this.state.user;
  }

  setDeck(deck) {
    this.state.deck = deck;
  }

  getDeck() {
    return [...this.state.deck];
  }

  recordWin() {
    this.state.stats.wins++;
    if ((this.state.stats.wins + this.state.stats.losses) % 5 === 0) {
      this.state.stats.level++;
    }
    this.state.lastBattleResult = 'win';
  }

  recordLoss() {
    this.state.stats.losses++;
    this.state.lastBattleResult = 'lose';
  }

  getWinRate() {
    const total = this.state.stats.wins + this.state.stats.losses;
    if (total === 0) return 0;
    return Math.round((this.state.stats.wins / total) * 100);
  }

  getStats() {
    return { ...this.state.stats };
  }

  getLastResult() {
    return this.state.lastBattleResult;
  }
}

export const gameManager = new GameManager();
export { SCENES };
