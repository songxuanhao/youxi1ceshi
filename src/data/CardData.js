export const CARD_TYPES = {
  UNIT: 'unit',
  BUILDING: 'building',
  SPELL: 'spell',
};

export const CARDS = [
  {
    id: 1, name: '骑士', type: CARD_TYPES.UNIT, cost: 3,
    attack: 150, health: 1000, maxHealth: 1000,
    moveSpeed: 1, range: 1, attackSpeed: 1000,
    color: '#4169E1', emoji: '⚔️',
    description: '中等费用的坚固战士，近战攻击',
  },
  {
    id: 2, name: '弓箭手', type: CARD_TYPES.UNIT, cost: 2,
    attack: 100, health: 600, maxHealth: 600,
    moveSpeed: 1, range: 3, attackSpeed: 1200,
    color: '#228B22', emoji: '🏹',
    description: '低费用的远程攻击单位',
  },
  {
    id: 3, name: '巨人', type: CARD_TYPES.UNIT, cost: 5,
    attack: 200, health: 3000, maxHealth: 3000,
    moveSpeed: 0.5, range: 1, attackSpeed: 1500,
    color: '#8B0000', emoji: '👾',
    description: '高生命值的坦克单位，移动缓慢',
  },
  {
    id: 4, name: '炮塔', type: CARD_TYPES.BUILDING, cost: 4,
    attack: 120, health: 1500, maxHealth: 1500,
    moveSpeed: 0, range: 4, attackSpeed: 800,
    color: '#708090', emoji: '🗼',
    description: '防御建筑，自动攻击范围内敌人',
  },
  {
    id: 5, name: '火球术', type: CARD_TYPES.SPELL, cost: 4,
    attack: 500, health: 0, maxHealth: 0,
    moveSpeed: 0, range: 2, attackSpeed: 0,
    color: '#FF4500', emoji: '🔥',
    description: '对区域内所有单位造成大量伤害',
  },
  {
    id: 6, name: '迷你皮卡', type: CARD_TYPES.UNIT, cost: 4,
    attack: 300, health: 800, maxHealth: 800,
    moveSpeed: 1.5, range: 1, attackSpeed: 700,
    color: '#FF6347', emoji: '⚡',
    description: '快速近战单位，攻击力强',
  },
  {
    id: 7, name: '哥布林', type: CARD_TYPES.UNIT, cost: 2,
    attack: 80, health: 400, maxHealth: 400,
    moveSpeed: 2, range: 1, attackSpeed: 900,
    color: '#32CD32', emoji: '👺',
    description: '低费用的快速小兵',
  },
  {
    id: 8, name: '气球', type: CARD_TYPES.UNIT, cost: 5,
    attack: 250, health: 1200, maxHealth: 1200,
    moveSpeed: 0.8, range: 1, attackSpeed: 2000,
    color: '#FF69B4', emoji: '🎈',
    description: '空中单位，投掷炸弹造成范围伤害',
  },
  {
    id: 9, name: '闪电法术', type: CARD_TYPES.SPELL, cost: 6,
    attack: 800, health: 0, maxHealth: 0,
    moveSpeed: 0, range: 1, attackSpeed: 0,
    color: '#FFD700', emoji: '⚡',
    description: '对单个目标造成巨大伤害',
  },
  {
    id: 10, name: '哥布林木屋', type: CARD_TYPES.BUILDING, cost: 4,
    attack: 0, health: 1500, maxHealth: 1500,
    moveSpeed: 0, range: 0, attackSpeed: 5000,
    color: '#8B4513', emoji: '🏠',
    description: '持续召唤哥布林进行攻击',
  },
  {
    id: 11, name: '王子', type: CARD_TYPES.UNIT, cost: 5,
    attack: 400, health: 1200, maxHealth: 1200,
    moveSpeed: 1.2, range: 1, attackSpeed: 800,
    color: '#9400D3', emoji: '👑',
    description: '强力骑士，冲锋时攻击力翻倍',
  },
  {
    id: 12, name: '冻结法术', type: CARD_TYPES.SPELL, cost: 4,
    attack: 0, health: 0, maxHealth: 0,
    moveSpeed: 0, range: 3, attackSpeed: 0,
    color: '#00CED1', emoji: '❄️',
    description: '冻结区域内所有敌人3秒',
  },
  {
    id: 13, name: '骷髅大军', type: CARD_TYPES.UNIT, cost: 3,
    attack: 60, health: 200, maxHealth: 200,
    moveSpeed: 2, range: 1, attackSpeed: 600,
    color: '#C0C0C0', emoji: '💀',
    description: '召唤大量骷髅进行群体攻击',
  },
  {
    id: 14, name: '特斯拉', type: CARD_TYPES.BUILDING, cost: 4,
    attack: 160, health: 1200, maxHealth: 1200,
    moveSpeed: 0, range: 5, attackSpeed: 600,
    color: '#1E90FF', emoji: '🔌',
    description: '远程电磁攻击建筑，攻速快',
  },
  {
    id: 15, name: '投石车', type: CARD_TYPES.BUILDING, cost: 6,
    attack: 300, health: 1000, maxHealth: 1000,
    moveSpeed: 0, range: 6, attackSpeed: 2000,
    color: '#A0522D', emoji: '🪨',
    description: '超远程攻击建筑',
  },
  {
    id: 16, name: '怒火法术', type: CARD_TYPES.SPELL, cost: 3,
    attack: 0, health: 0, maxHealth: 0,
    moveSpeed: 0, range: 3, attackSpeed: 0,
    color: '#FF8C00', emoji: '😡',
    description: '提升区域内友军攻击速度35%',
  },
];

export function getCardById(id) {
  return CARDS.find(c => c.id === id) || null;
}

export function createCardInstance(cardId) {
  const template = getCardById(cardId);
  if (!template) return null;
  return {
    ...template,
    health: template.maxHealth,
    instanceId: Math.random().toString(36).substr(2, 9),
    frozen: false,
    frozenUntil: 0,
    lastAttackTime: 0,
    col: -1,
    row: -1,
    owner: null,
  };
}

export const DEFAULT_DECK = [1, 2, 3, 4, 5, 6, 7, 8];
