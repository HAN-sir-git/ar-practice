/**
 * AR编程赛 - 预设练习地图
 * v2: 单grid+elevation模型，梯子连接不同高度区域
 */

const BASE = { collected: false, buildingBuilt: null, isClimbPoint: false, elevation: 0, ladderDirections: [] };

// 辅助：快速创建单元格
function G()   { return { ...BASE, terrain: TerrainType.GROUND,     material: null,  isBuildingSite: false, boundaryWalls: [] }; }
function O()   { return { ...BASE, terrain: TerrainType.OBSTACLE,   material: null,  isBuildingSite: false, boundaryWalls: [] }; }
function F()   { return { ...BASE, terrain: TerrainType.FORBIDDEN,  material: null,  isBuildingSite: false, boundaryWalls: [] }; }
function W()   { return { ...BASE, terrain: TerrainType.GROUND,     material: 'wood',  isBuildingSite: false, boundaryWalls: [] }; }
function S()   { return { ...BASE, terrain: TerrainType.GROUND,     material: 'steel', isBuildingSite: false, boundaryWalls: [] }; }
function B(type) { return { ...BASE, terrain: TerrainType.GROUND,   material: null,  isBuildingSite: true, buildingSiteType: type || null, boundaryWalls: [] }; }
function BP()  { return B('patrol'); }        // 巡驿站 (1木1钢,耗1能量,30分)
function BE()  { return B('emergency'); }     // 应急站 (2木,耗2能量,40分)
function BC()  { return B('communication'); } // 通信站 (2木2钢,耗3能量,50分)
function C()   { return { ...BASE, terrain: TerrainType.GROUND,     material: null,  isBuildingSite: false, isClimbPoint: true, boundaryWalls: [] }; }
// 红色箭头（单向墙）
function GW(walls) { return { ...BASE, terrain: TerrainType.GROUND, material: null,  isBuildingSite: false, boundaryWalls: walls || [] }; }

// 高台：将格子 elevation 设为 1
function EL(cell) { cell.elevation = 1; return cell; }
// 梯子：在格子指定方向添加梯子（面朝该方向可使用攀爬卡）
function LD(cell, ...dirs) { cell.ladderDirections = dirs; return cell; }

const PRESET_MAPS = [
  // ===== 入门：3×3 学习采集 =====
  // 验证: 最少5能量可达木材, 8能量余量充足
  {
    id: 'tutorial',
    name: '入门 - 初次采集',
    width: 3,
    height: 3,
    initialEnergy: 12,
    startPosition: { x: 0, y: 2 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), BP()],
      [G(), W(), G()],
      [G(), G(), G()],
    ],
    description: '学习基本操作：前进、转向、采集。木材在(1,1)，上方还有一个建造点可以探索。',
    hints: [
      '机器人从(0,2)出发，面朝↑',
      '右转→前进→左转→前进→动作卡(采集木材)',
    ],
    solution: ["forward","turn_right","forward","action","turn_left","forward","action"],
  },

  // ===== 教学：5×5 障碍绕行 =====
  {
    id: 'tutorial-obstacle',
    name: '教学 - 障碍绕行',
    width: 5,
    height: 5,
    initialEnergy: 22,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), BP(), G(), G()],
      [G(), O(), O(), G(), G()],
      [G(), G(), G(), G(), G()],
      [S(), G(), G(), W(), G()],
      [G(), G(), G(), G(), G()],
    ],
    description: '🪨障碍物无法通过！前进/跳跃碰到障碍会立即终止任务。学会观察地图，规划绕行路线！',
    hints: [
      '钢材在(0,3)，木材在(3,3)，建造点在(2,0)',
      '障碍在(1,1)(2,1)，挡住了向上的直线路径',
      '路线提示：先采钢→右移→采木→绕开障碍→到(1,0)建造',
      '碰到障碍任务立即终止！在草稿纸上先规划好路线',
    ],
    solution: ["forward","action","turn_right","forward","forward","forward","action","turn_left","forward","forward","forward","turn_left","forward","action"],
  },

  // ===== 教学：5×5 红色墙翻越 =====
  {
    id: 'tutorial-redwall',
    name: '教学 - 红色墙翻越',
    width: 5,
    height: 5,
    initialEnergy: 22,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(), BP(), G(), G(), G()],
      [G(), GW([Direction.UP]), G(), G(), G()],
      [G(), G(), G(), G(), G()],
      [S(), G(), G(), W(), G()],
      [G(), G(), G(), G(), G()],
    ],
    description: '🔴红色实线墙挡住了向上的路！前进撞墙会立即终止任务。必须用跳跃卡翻越墙壁进入后面格子。',
    hints: [
      '钢材(0,3)，木材(3,3)，建造点(1,0)，红墙在(1,1)上方',
      '走到(1,1)时面前是红墙→用跳跃卡翻墙进入(1,0)',
      '前进撞墙任务立即终止！必须先采完材料再去翻墙建造',
      '翻墙跳跃消耗1能量',
    ],
    solution: ["forward","action","turn_right","forward","forward","forward","action","turn_left","forward","forward","forward","turn_right","forward","forward","turn_right","forward","action"],
  },

  // ===== 教学：5×5 禁止格跳跃 =====
  {
    id: 'tutorial-forbidden',
    name: '教学 - 禁止格跳跃',
    width: 5,
    height: 5,
    initialEnergy: 22,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(), BP(), G(), G(), G()],
      [G(), F(), G(), G(), G()],
      [G(), G(), G(), G(), G()],
      [S(), G(), G(), W(), G()],
      [G(), G(), G(), G(), G()],
    ],
    description: '🚫红X禁止格完全不可进入！前进撞上会立即终止任务。必须用跳跃卡跨过它（消耗2能量）。',
    hints: [
      '钢材(0,3)，木材(3,3)，建造点(1,0)，禁止格在(1,1)',
      '走到(1,2)面朝↑→(1,1)是禁止格→用跳跃卡跳过它到(1,0)',
      '跳过禁止格消耗2能量（是普通跳跃的两倍！）',
      '前进撞禁止格任务立即终止！',
    ],
    solution: ["forward","action","turn_right","forward","forward","forward","action","turn_left","forward","forward","jump","action"],
  },

  // ===== 教学：5×5 高台攀爬 =====
  {
    id: 'tutorial-climb',
    name: '教学 - 高台攀爬',
    width: 5,
    height: 5,
    initialEnergy: 24,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(),        LD(EL(BP()), Direction.DOWN),  G(),    G(),    G()],  // (1,0)高台+建造点,梯子↓
      [G(),        LD(G(), Direction.UP),          G(),    G(),    G()],  // (1,1)梯子↑通往高台
      [G(),        G(),                            G(),    G(),    G()],
      [G(),        G(),                            G(),    W(),    G()],  // (3,3)木材
      [S(),        G(),                            G(),    G(),    G()],  // (0,4)钢材+起点
    ],
    description: '🧗高台攀爬！地面采集材料→走到梯子前→使用攀爬卡上高台→建造。梯子在(1,1)朝↑和(1,0)朝↓。',
    hints: [
      '钢材在起点(0,4)，木材在(3,3)，高台建造点在(1,0)',
      '必须先采集地面材料，再攀爬梯子到高台',
      '路线：起点采钢→到(3,3)采木→到(1,1)面朝↑→攀爬(到达1,0高台)→建造巡驿站',
      '攀爬卡会移动到梯子对面的格子并切换高度',
    ],
    solution: ["forward","action","turn_right","forward","forward","forward","turn_right","forward","action","turn_left","turn_left","forward","forward","forward","turn_right","forward","climb","action"],
  },

  // ===== 基础：4×3 建造巡驿站(30分) =====
  // 验证: 最少13能量可完成, 14能量余量1
  {
    id: 'basic',
    name: '基础 - 巡驿站(30分)',
    width: 4,
    height: 3,
    initialEnergy: 20,
    startPosition: { x: 0, y: 2 },
    startDirection: Direction.UP,
    grid: [
      [G(), BP(), G(), G()],
      [W(), G(), G(), S()],
      [G(), G(), G(), G()],
    ],
    description: '收集1木材+1钢材，建造无人机巡驿站(+30分)。巡驿站消耗材料少，消耗1点能量！',
    hints: [
      '木材在(0,1)，钢材在(3,1)，建造点在(1,0)',
      '巡驿站需要：1木材+1钢材 → 30分',
      '路线参考：前进→动作(采木)→右转→前进×3→动作(采钢)→左转→前进→左转→前进×2→动作(建造巡驿站)',
    ],
    solution: ["forward","action","turn_right","forward","forward","forward","action","turn_left","forward","turn_left","forward","forward","action"],
  },

  // ===== 进阶：5×5 建造应急站(40分) =====
  // 验证: 最少17能量可完成, 20能量余量3
  {
    id: 'advanced',
    name: '进阶 - 建造应急站',
    width: 5,
    height: 5,
    initialEnergy: 26,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G()],
      [G(), G(), BE(), G(), G()],
      [G(), G(), G(), G(), G()],
      [G(), W(), O(), W(), O()],
      [G(), G(), G(), G(), G()],
    ],
    description: '收集2个木材建造无人机应急站(+40分)。注意中间有障碍物需要绕行！',
    hints: [
      '2个木材分别在(1,3)和(3,3)，建造点在(2,1)',
      '应急站需要：2木材 → 40分',
      '注意障碍物⛰在(2,3)和(4,3)，需要绕行',
      '木材之间也有障碍(2,3)，直接从上面或下面绕',
    ],
    solution: ["forward","forward","turn_right","forward","action","turn_right","turn_right","forward","forward","forward","turn_left","forward","action","turn_right","turn_right","forward","forward","turn_left","forward","action"],
  },

  // ===== 挑战：6×6 三站全建(120分) =====
  // 验证: 最少28能量可完成, 35能量余量7
  // 材料: 5木+3钢, 目标: 巡驿站(1木1钢)+应急站(2木)+通信站(2木2钢)
  {
    id: 'challenge',
    name: '挑战 - 三站全建',
    width: 6,
    height: 6,
    initialEnergy: 44,
    startPosition: { x: 0, y: 5 },
    startDirection: Direction.UP,
    grid: [
      [G(), BP(), G(), G(), BC(), G()],
      [G(), W(), G(), S(), G(), G()],
      [G(), G(), BE(), G(), G(), G()],
      [W(), G(), S(), G(), W(), G()],
      [W(), G(), S(), G(), W(), G()],
      [G(), G(), G(), G(), G(), G()],
    ],
    description: '终极挑战：建造全部3种无人机站！巡驿站(30分)+应急站(40分)+通信站(50分)=120分满分！',
    hints: [
      '木材位置：(1,1)(0,3)(4,3)(0,4)(4,4) 共5个',
      '钢材位置：(3,1)(2,3)(2,4) 共3个',
      '建造点：(1,0)(4,0)(2,2)',
      '三种建筑共需：5木材+3钢材',
      '先规划好采集路线，再依次建造，注意能量管理',
    ],
    solution: ["forward","action","forward","action","turn_right","forward","forward","action","turn_left","forward","action","turn_right","turn_right","forward","action","forward","forward","turn_left","forward","action","turn_left","forward","action"],
  },

  // ===== 进阶2：5×4 高台+红墙+禁止格 =====
  {
    id: 'double-layer',
    name: '进阶 - 高台穿越',
    width: 5,
    height: 4,
    initialEnergy: 24,
    startPosition: { x: 0, y: 3 },
    startDirection: Direction.UP,
    grid: [
      // 高台(e1)在右上角，梯子连接(3,1)↔(3,0)
      [G(),                  GW([Direction.UP]), G(),                      LD(EL(BP()), Direction.DOWN), EL(G())],  // (3,0)高台建造点+↓梯子, (4,0)高台空地
      [G(),                  O(),                G(),                      LD(G(), Direction.UP),        F()],      // (3,1)地面↑梯子, (4,1)禁止格
      [G(),                  G(),                G(),                      O(),                          G()],
      [S(),                  G(),                GW([Direction.RIGHT]),    W(),                          G()],      // (0,3)钢材, (3,3)木材, (2,3)红墙
    ],
    description: '🧗高台+红墙+禁止格！地面采材料→跳跃翻墙→梯子前攀爬→高台建造。一格内同时有高台、红墙、障碍和禁止格，综合练习！',
    hints: [
      '钢材在起点(0,3)，木材在(3,3)，高台建造点在(3,0)',
      '红墙在(2,3)右侧→走到(2,3)面朝→用跳跃卡翻越到(3,3)采木',
      '采完木→走到(3,1)面朝↑→用攀爬卡(到达3,0高台)→动作卡建造巡驿站',
      '障碍(1,1)(3,2)只能绕行，禁止格(4,1)必须跳跃跨过或绕行',
      '不同高度格子无法步行通过，必须用攀爬卡！',
    ],
    solution: ["forward","action","turn_right","forward","forward","jump","action","turn_right","turn_right","forward","forward","turn_left","forward","forward","climb","action"],
  },

  // 第1关-散落石块 (10x10) 建造:巡站
  {
    id: 'level-01',
    name: '第1关-散落石块',
    width: 10,
    height: 10,
    initialEnergy: 42,
    startPosition: { x: 0, y: 9 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), O(), G(), G()],
      [G(), G(), G(), G(), BP(), G(), G(), G(), O(), G()],
      [G(), G(), G(), O(), O(), G(), G(), G(), G(), G()],
      [G(), O(), G(), G(), G(), G(), O(), G(), G(), G()],
      [G(), G(), W(), G(), G(), O(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), S(), G(), G()],
      [G(), G(), O(), G(), G(), G(), G(), G(), O(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行地图。建造巡站。',
    hints: ['避开障碍物|能量42点'],
    solution: ["forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","action","turn_right","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","action","forward","forward","turn_left","forward","forward","turn_right","forward","forward","action"],
  },

  // 第2关-曲折小径 (10x10) 建造:急站
  {
    id: 'level-02',
    name: '第2关-曲折小径',
    width: 10,
    height: 10,
    initialEnergy: 44,
    startPosition: { x: 0, y: 9 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BE(), G(), G(), G(), G(), G(), G()],
      [G(), O(), O(), G(), O(), O(), O(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [O(), O(), O(), G(), O(), O(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), O(), O(), G()],
      [O(), G(), O(), G(), G(), G(), G(), W(), G(), G()],
      [G(), G(), G(), G(), O(), O(), G(), G(), G(), G()],
      [G(), G(), G(), W(), G(), G(), G(), O(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), O(), G(), G()],
    ],
    description: '障碍绕行地图。建造急站。',
    hints: ['避开障碍物|能量44点'],
    solution: ["forward","forward","turn_left","forward","forward","turn_right","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","forward","turn_right","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","action"],
  },

  // 第3关-十字路口 (12x12) 建造:通站
  {
    id: 'level-03',
    name: '第3关-十字路口',
    width: 12,
    height: 12,
    initialEnergy: 58,
    startPosition: { x: 0, y: 11 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), BC(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), O(), O(), G(), G(), O(), O(), O(), G(), G()],
      [G(), G(), O(), G(), G(), G(), G(), G(), S(), O(), G(), G()],
      [G(), G(), O(), O(), O(), G(), G(), O(), O(), O(), G(), G()],
      [G(), G(), W(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), O(), O(), G(), G(), O(), O(), O(), G(), G()],
      [G(), G(), O(), G(), G(), G(), G(), G(), O(), O(), W(), G()],
      [G(), G(), O(), O(), O(), G(), G(), O(), O(), O(), G(), G()],
      [G(), G(), G(), G(), G(), S(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行地图。建造通站。',
    hints: ['避开障碍物|能量58点'],
    solution: ["forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","action"],
  },

  // 第4关-红墙初现 (12x12) 建造:巡站、巡站
  {
    id: 'level-04',
    name: '第4关-红墙初现',
    width: 12,
    height: 12,
    initialEnergy: 66,
    startPosition: { x: 0, y: 11 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BP(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G()],
      [G(), G(), G(), GW([Direction.UP]), G(), G(), G(), O(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), W(), G(), G(), G(), G(), S(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), O(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), GW([Direction.RIGHT]), G(), G(), G(), G()],
      [G(), G(), GW([Direction.DOWN]), G(), G(), O(), O(), G(), G(), G(), G(), G()],
      [G(), G(), W(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), S(), O(), O(), G(), G(), BP(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), O(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越地图。建造巡站、巡站。',
    hints: ['避开障碍物|红墙需跳跃翻越|能量66点'],
    solution: ["forward","forward","turn_left","forward","forward","turn_right","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","forward","turn_right","forward","forward","jump","action","turn_left","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","jump","action"],
  },

  // 第5关-双塔 (14x14) 建造:巡站、急站
  {
    id: 'level-05',
    name: '第5关-双塔',
    width: 14,
    height: 14,
    initialEnergy: 74,
    startPosition: { x: 0, y: 13 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), BP(), G(), O(), O(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), O(), G(), G(), G(), S(), G(), G(), G()],
      [G(), G(), G(), W(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G()],
      [O(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), BE(), G(), G()],
      [G(), G(), G(), G(), W(), G(), G(), O(), O(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行地图。建造巡站、急站。',
    hints: ['避开障碍物|能量74点'],
    solution: ["forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","action","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","action"],
  },

  // 第6关-禁止通行 (14x14) 建造:巡站、通站
  {
    id: 'level-06',
    name: '第6关-禁止通行',
    width: 14,
    height: 14,
    initialEnergy: 82,
    startPosition: { x: 0, y: 13 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BP(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), G(), G(), W(), G(), G(), G()],
      [G(), G(), G(), G(), F(), O(), G(), G(), G(), GW([Direction.LEFT]), G(), G(), G(), G()],
      [G(), G(), G(), GW([Direction.UP]), W(), G(), G(), G(), S(), G(), G(), G(), G(), G()],
      [O(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), O(), O(), G(), G(), F(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), GW([Direction.RIGHT]), O(), O(), G(), G(), G(), G(), W(), G()],
      [G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), S(), G(), O(), F(), O(), O(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), BC(), G(), G(), G()],
      [G(), G(), G(), O(), O(), G(), G(), G(), G(), GW([Direction.DOWN]), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), S(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越+禁止跳跃地图。建造巡站、通站。',
    hints: ['避开障碍物|红墙需跳跃翻越|禁止格需跳跃跨过|能量82点'],
    solution: ["forward","forward","turn_right","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","jump","action","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","action"],
  },

  // 第7关-三塔阵 (16x16) 建造:巡站、巡站、急站
  {
    id: 'level-07',
    name: '第7关-三塔阵',
    width: 16,
    height: 16,
    initialEnergy: 94,
    startPosition: { x: 0, y: 15 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), BP(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), BP(), G(), G()],
      [G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), S(), G(), G(), G()],
      [G(), G(), G(), W(), O(), G(), S(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), GW([Direction.UP]), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), O(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), W(), G(), O(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), O(), G(), GW([Direction.RIGHT]), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), BE(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越地图。建造巡站、巡站、急站。',
    hints: ['避开障碍物|红墙需跳跃翻越|能量94点'],
    solution: ["forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","action"],
  },

  // 第8关-三大建筑 (16x16) 建造:巡站、急站、通站
  {
    id: 'level-08',
    name: '第8关-三大建筑',
    width: 16,
    height: 16,
    initialEnergy: 102,
    startPosition: { x: 0, y: 15 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), BP(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), G(), G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), GW([Direction.UP]), G(), W(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), S(), G(), F(), G(), O(), G(), G(), G(), G(), G(), BE(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), W(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), O(), G(), GW([Direction.RIGHT]), GW([Direction.RIGHT]), G(), G(), F(), G(), W(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), O(), O(), G(), G(), G(), G(), S(), G(), G(), G()],
      [G(), G(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), O(), G(), G(), G(), G(), GW([Direction.DOWN]), O(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), F(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BC(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), W(), G(), GW([Direction.LEFT]), G(), G(), S(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越+禁止跳跃地图。建造巡站、急站、通站。',
    hints: ['避开障碍物|红墙需跳跃翻越|禁止格需跳跃跨过|能量102点'],
    solution: ["forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","jump","action","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","action"],
  },

  // 第9关-钢铁森林 (18x18) 建造:巡站、通站、巡站
  {
    id: 'level-09',
    name: '第9关-钢铁森林',
    width: 18,
    height: 18,
    initialEnergy: 119,
    startPosition: { x: 0, y: 17 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BP(), G(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), S(), G(), G(), G(), G()],
      [G(), G(), G(), W(), G(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), GW([Direction.UP]), G(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G(), G(), G()],
      [G(), G(), G(), G(), G(), F(), G(), O(), O(), G(), G(), G(), GW([Direction.LEFT]), G(), G(), G(), G(), G()],
      [G(), G(), G(), S(), O(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), O(), G(), BC(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), GW([Direction.RIGHT]), G(), G(), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), O(), G(), G(), G(), O(), O(), F(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), G(), O(), G(), G(), S(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), O(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), G(), G(), O(), G(), GW([Direction.DOWN]), G(), G(), G(), BP(), G(), G(), G()],
      [G(), G(), G(), G(), G(), W(), G(), O(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), S(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越+禁止跳跃地图。建造巡站、通站、巡站。',
    hints: ['避开障碍物|红墙需跳跃翻越|禁止格需跳跃跨过|能量119点'],
    solution: ["forward","forward","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","action"],
  },

  // 第10关-四大天王 (18x18) 建造:巡站、急站、急站、通站
  {
    id: 'level-10',
    name: '第10关-四大天王',
    width: 18,
    height: 18,
    initialEnergy: 132,
    startPosition: { x: 0, y: 17 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), BP(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), W(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), S(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), BE(), G(), G()],
      [G(), G(), O(), G(), GW([Direction.UP]), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), F(), G(), O(), G(), G(), G(), G(), G(), W(), G(), G(), G()],
      [G(), G(), G(), G(), O(), O(), G(), G(), O(), G(), G(), G(), G(), W(), G(), G(), G(), G()],
      [G(), G(), O(), G(), G(), G(), GW([Direction.RIGHT]), GW([Direction.RIGHT]), G(), O(), G(), G(), G(), G(), G(), S(), G(), G()],
      [G(), G(), G(), W(), G(), O(), G(), O(), G(), F(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), S(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), G(), GW([Direction.DOWN]), G(), G(), G(), G(), G()],
      [G(), G(), G(), O(), BE(), G(), F(), G(), G(), G(), G(), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), GW([Direction.LEFT]), G(), G(), O(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), W(), G(), G(), G(), S(), G(), G(), BC(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越+禁止跳跃地图。建造巡站、急站、急站、通站。',
    hints: ['避开障碍物|红墙需跳跃翻越|禁止格需跳跃跨过|能量132点'],
    solution: ["forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","jump","action","turn_right","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","action","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","turn_left","forward","forward","action"],
  },

  // 第11关-终极试炼 (20x20) 建造:巡站、巡站、急站、急站、通站、通站
  {
    id: 'level-11',
    name: '第11关-终极试炼',
    width: 20,
    height: 20,
    initialEnergy: 164,
    startPosition: { x: 0, y: 19 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), BP(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), BP(), G(), G()],
      [G(), G(), G(), W(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), GW([Direction.UP]), S(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), W(), G(), G()],
      [G(), G(), G(), G(), G(), F(), G(), W(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), G(), O(), G(), G(), G(), G(), G(), G(), S(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), GW([Direction.RIGHT]), GW([Direction.RIGHT]), W(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), O(), G(), G(), G(), BE(), O(), G(), G(), S(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), O(), G(), G(), O(), G(), F(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), W(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), GW([Direction.DOWN]), GW([Direction.DOWN]), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), W(), G(), G(), O(), G(), G(), O(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), O(), G(), G(), G(), F(), G(), O(), G(), G(), G(), G(), G(), BE(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), GW([Direction.LEFT]), G(), G(), G(), G(), G(), W(), G()],
      [G(), G(), G(), G(), BC(), G(), G(), O(), G(), G(), O(), G(), S(), G(), G(), F(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G(), G(), O(), G(), G(), O(), G(), G(), G(), W(), G(), BC(), G(), G(), GW([Direction.UP]), G()],
      [G(), G(), G(), G(), G(), G(), G(), G(), S(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G(), G()],
    ],
    description: '障碍绕行+红墙翻越+禁止跳跃地图。建造巡站、巡站、急站、急站、通站、通站。',
    hints: ['避开障碍物|红墙需跳跃翻越|禁止格需跳跃跨过|能量164点'],
    solution: ["forward","forward","turn_left","forward","forward","turn_right","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","action","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","turn_right","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_right","forward","action","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","action"],
  },

// ===== 第12关：15×15 双面城市 (左高台右地面) =====
  {
    id: 'level-12',
    name: '第12关-双面城市',
    width: 15, height: 15,
    initialEnergy: 58,
    startPosition: { x: 14, y: 14 },
    startDirection: Direction.UP,
    grid: [
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(BP()),EL(G()),EL(G()),EL(G()),EL(G()), G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(W()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),LD(EL(G()),Direction.RIGHT), LD(G(),Direction.LEFT),BE(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),W(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),G(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),G(),G(),W(),G(),G(),G(),G()],
      [EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),  G(),S(),G(),G(),G(),G(),G(),G()],
    ],
    description: '左高台右地面。梯子(6,0)和(6,7)两处上下。地面采材料→攀上高台→建造→下来→建造。',
    hints: ['左半(列0-6)高台 右半(列7-14)地面', '梯子: (6,7)→←(7,7) 上下高台', '高台: 木材(4,3) 巡站(2,2)', '地面: 钢材(8,14) 木材(10,10)(13,13) 急站(8,7)'],
    solution: ["forward","turn_left","forward","forward","forward","forward","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","action","turn_left","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","turn_right","forward","forward","climb","turn_right","forward","forward","forward","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","forward","climb","turn_left","forward","action"],
  },

  // ===== 第13关：15×15 台地穿梭 (中央高台) =====
  {
    id: 'level-13',
    name: '第13关-台地穿梭',
    width: 15, height: 15,
    initialEnergy: 64,
    startPosition: { x: 0, y: 14 },
    startDirection: Direction.UP,
    grid: [
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),LD(G(),Direction.DOWN),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),LD(EL(G()),Direction.UP),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(BP()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(W()),EL(G()),EL(S()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G()],
      [G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),LD(EL(G()),Direction.DOWN),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),LD(G(),Direction.UP),G(),G()],
      [G(),W(),G(),G(),G(),G(),G(),BE(),G(),G(),G(),G(),G(),S(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),W(),G(),G()],
    ],
    description: '中央高台(行2-11列2-12)。北梯子(1,6)和南梯子(11,12)上下进出。',
    hints: ['高台: 巡站(4,4) 木材(6,6) 钢材(7,6)', '地面: 木材(1,13)(12,14) 钢材(13,13) 急站(7,13)', '北梯子(1,6)↓↔(2,6)↑ 南梯子(11,12)↓↔(12,12)↑'],
    solution: ["forward","forward","turn_right","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","climb","turn_left","forward","forward","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","climb","turn_left","forward","action"],
  },

  // ===== 第14关：18×18 中央高台 =====
  {
    id: 'level-14',
    name: '第14关-中央高台',
    width: 18, height: 18,
    initialEnergy: 82,
    startPosition: { x: 0, y: 17 },
    startDirection: Direction.UP,
    grid: [
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(BP()),EL(W()),EL(G()),EL(G()),EL(S()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(BC()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(W()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(BP()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(S()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G()],
      [G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),LD(EL(G()),Direction.DOWN),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),LD(G(),Direction.UP),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),W(),G(),G(),G(),G(),G(),BE(),G(),G(),G(),G(),G(),G(),S(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()]
    ],
    description: '中央10x10高台(行4-13列4-13)。高台有通站巡站x2材料，地面急站。梯子右下角(13,13)↓↔(14,13)↑。',
    hints: ['高台: 巡站(6,6)(10,12) 通站(8,8) 木材(6,7)(9,10) 钢材(6,10)(11,7)', '地面: 木材(2,16) 钢材(15,16) 急站(8,16)', '梯子(13,13)↓↔(14,13)↑'],
    solution: ["forward","forward","forward","turn_right","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","action","turn_right","turn_right","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","climb","turn_left","forward","forward","forward","forward","forward","forward","forward","forward","action","turn_right","turn_right","forward","forward","forward","forward","climb","forward","forward","forward","forward","forward","forward","forward","forward","forward","action"],
  },

  // ===== 第15关：18×18 左右双高台 =====
  {
    id: 'level-15',
    name: '第15关-左右双台',
    width: 18, height: 18,
    initialEnergy: 78,
    startPosition: { x: 0, y: 17 },
    startDirection: Direction.UP,
    grid: [
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),S(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(S()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(BP()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(W()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),LD(EL(G()),Direction.RIGHT),LD(G(),Direction.LEFT),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),W(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(W()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(BE()),EL(G()),EL(G()),EL(G()),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G()],
      [G(),G(),G(),G(),G(),G(),G(),G(),G(),G(),EL(G()),EL(G()),EL(G()),EL(G()),EL(S()),EL(G()),EL(G()),G()],
      [G(),G(),G(),W(),G(),G(),G(),G(),G(),G(),LD(EL(G()),Direction.DOWN),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),EL(G()),G()],
      [G(),S(),G(),G(),G(),G(),G(),G(),G(),G(),LD(G(),Direction.UP),G(),G(),W(),G(),G(),BE(),G()]
    ],
    description: '左右双高台。左(行1-7列1-7)巡站+材料，右(行10-16列10-16)急站+材料。地面连通，各一梯子。',
    hints: ['左高台: 巡站(3,3) 木材(5,4) 钢材(2,6) 梯子(7,7)→←(8,7)', '右高台: 急站(13,13) 木材(11,11) 钢材(15,14) 梯子(16,10)↓↑(17,10)', '地面: 钢材(1,17)(0,14) 木材(3,16)(13,17)(6,9) 急站(16,17)'],
    solution: ["forward","turn_left","forward","forward","forward","forward","forward","forward","forward","action","turn_left","forward","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","forward","forward","forward","forward","forward","turn_left","forward","forward","forward","forward","forward","climb","turn_right","forward","forward","forward","action","turn_left","turn_left","forward","forward","forward","forward","forward","climb","turn_right","turn_right","forward","forward","forward","forward","forward","forward","forward","forward","forward","forward","turn_right","forward","forward","climb","turn_left","forward","forward","forward","forward","forward","forward","forward","action"],
  },

// 共15张预设关卡地图
];
