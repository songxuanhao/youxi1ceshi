import { gameManager, SCENES } from './GameManager.js';
import { LoginScene } from './scenes/LoginScene.js';
import { MainScene } from './scenes/MainScene.js';
import { MatchingScene } from './scenes/MatchingScene.js';
import { CardConfigScene } from './scenes/CardConfigScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { SettlementScene } from './scenes/SettlementScene.js';

function init() {
  const scenes = {
    [SCENES.LOGIN]: new LoginScene(),
    [SCENES.MAIN]: new MainScene(),
    [SCENES.MATCHING]: new MatchingScene(),
    [SCENES.CARD_CONFIG]: new CardConfigScene(),
    [SCENES.BATTLE]: new BattleScene(),
    [SCENES.SETTLEMENT]: new SettlementScene(),
  };

  Object.entries(scenes).forEach(([name, scene]) => {
    gameManager.registerScene(name, scene);
  });

  gameManager.showScene(SCENES.LOGIN);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
