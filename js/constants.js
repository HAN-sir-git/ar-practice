/**
 * AR编程赛 - 常量与类型定义
 */

// 方向枚举
const Direction = {
  UP: 0,
  RIGHT: 1,
  DOWN: 2,
  LEFT: 3,
};

// 方向向量
const DIRECTION_VECTORS = {
  [Direction.UP]:    { x: 0, y: -1 },
  [Direction.RIGHT]: { x: 1, y: 0 },
  [Direction.DOWN]:  { x: 0, y: 1 },
  [Direction.LEFT]:  { x: -1, y: 0 },
};

// 方向中文名
const DIRECTION_NAMES = ['上', '右', '下', '左'];
const DIRECTION_ARROWS = ['↑', '→', '↓', '←'];

// 卡牌类型
const CardType = {
  FORWARD:    'forward',
  TURN_LEFT:  'turn_left',
  TURN_RIGHT: 'turn_right',
  JUMP:       'jump',
  CLIMB:      'climb',
  ACTION:     'action',
  LOOP:       'loop',
  END_LOOP:   'end_loop',
};

// 卡牌定义
const CARD_DEFINITIONS = [
  { type: CardType.FORWARD,    label: '前进', icon: '⬆️', desc: '向前移动1格', color: '#4A90D9' },
  { type: CardType.TURN_LEFT,  label: '左转', icon: '⬅️', desc: '向左转90°', color: '#F5A623' },
  { type: CardType.TURN_RIGHT, label: '右转', icon: '➡️', desc: '向右转90°', color: '#F5A623' },
  { type: CardType.JUMP,       label: '跳跃', icon: '🦘', desc: '向前跳跃2格', color: '#7ED321' },
  { type: CardType.CLIMB,      label: '攀爬', icon: '🧗', desc: '在攀爬点切换地图层', color: '#FF9800' },
  { type: CardType.ACTION,     label: '动作', icon: '⚡', desc: '采集/建造', color: '#D0021B' },
  { type: CardType.LOOP,       label: '循环', icon: '🔁', desc: '重复执行一段程序', color: '#9C27B0' },
];

// 根据类型获取卡牌定义（支持字符串和 {type} 对象）
function getCardDef(type) {
  const actualType = (typeof type === 'object' && type !== null) ? type.type : type;
  return CARD_DEFINITIONS.find(c => c.type === actualType);
}

// 地形类型
const TerrainType = {
  GROUND: 'ground',
  OBSTACLE: 'obstacle',
  FORBIDDEN: 'forbidden',  // 红色禁止：整格不可进入，必须跳过
};

// 攀爬方向
const ClimbDirection = {
  UP: 'up',      // 从下层爬到上层
  DOWN: 'down',  // 从上层爬到下层
};

// 材料类型
const MaterialType = {
  WOOD: 'wood',
  STEEL: 'steel',
};

// 建筑类型
const BuildingType = {
  PATROL: 'patrol',           // 无人机巡驿站
  EMERGENCY: 'emergency',     // 无人机应急站
  COMMUNICATION: 'communication', // 无人机通信站
};

// 建筑定义 (energyDelta: 负值=消耗能量)
const BUILDING_DEFS = {
  [BuildingType.PATROL]: {
    name: '无人机巡驿站',
    icon: '🛩️',
    shortLabel: '巡',
    cost: { wood: 1, steel: 1 },
    energyDelta: -1,
    score: 30,
    color: '#4A90D9',
  },
  [BuildingType.EMERGENCY]: {
    name: '无人机应急站',
    icon: '🚨',
    shortLabel: '急',
    cost: { wood: 2, steel: 0 },
    energyDelta: -2,
    score: 40,
    color: '#F5A623',
  },
  [BuildingType.COMMUNICATION]: {
    name: '无人机通信站',
    icon: '📡',
    shortLabel: '通',
    cost: { wood: 2, steel: 2 },
    energyDelta: -3,
    score: 50,
    color: '#9013FE',
  },
};

// 游戏阶段
const Phase = {
  EDITING: 'editing',
  RUNNING: 'running',
  PAUSED: 'paused',
  FINISHED: 'finished',
};
