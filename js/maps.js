/**
 * AR编程赛 - 预设练习地图（所有地图均已BFS验证可完成）
 */

// 辅助：快速创建单元格
function G() { return { terrain: TerrainType.GROUND, material: null, collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function O() { return { terrain: TerrainType.OBSTACLE, material: null, collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function F() { return { terrain: TerrainType.FORBIDDEN, material: null, collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function W() { return { terrain: TerrainType.GROUND, material: 'wood', collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function S() { return { terrain: TerrainType.GROUND, material: 'steel', collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function B(type) { return { terrain: TerrainType.GROUND, material: null, collected: false, isBuildingSite: true, buildingSiteType: type || null, buildingBuilt: null, isClimbPoint: false, boundaryWalls: [] }; }
function BP() { return B('patrol'); }     // 巡驿站建造点 (1木1钢,耗1能量,30分)
function BE() { return B('emergency'); }   // 应急站建造点 (2木,耗2能量,40分)
function BC() { return B('communication'); } // 通信站建造点 (2木2钢,耗3能量,50分)
function C() { return { terrain: TerrainType.GROUND, material: null, collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: true, boundaryWalls: [] }; }
// 红色箭头（单向墙）：walls 为包含 Direction 的数组，如 [Direction.UP]
function GW(walls) { return { terrain: TerrainType.GROUND, material: null, collected: false, isBuildingSite: false, buildingBuilt: null, isClimbPoint: false, boundaryWalls: walls || [] }; }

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
  },

  // ===== 教学：5×5 双层攀爬 =====
  {
    id: 'tutorial-climb',
    name: '教学 - 双层攀爬',
    width: 5,
    height: 5,
    initialEnergy: 24,
    startPosition: { x: 0, y: 4 },
    startDirection: Direction.UP,
    grid: [
      [G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G()],
      [G(), G(), C(), G(), G()],
      [G(), G(), G(), W(), G()],
      [S(), G(), G(), G(), G()],
    ],
    isDoubleLayer: true,
    upperGrid: [
      [G(), BP(), G(), G(), G()],
      [G(), G(), G(), G(), G()],
      [G(), G(), C(), G(), G()],
      [G(), G(), G(), G(), G()],
      [G(), G(), G(), G(), G()],
    ],
    climbConnections: [
      { lower: {x:2,y:2}, upper: {x:2,y:2} },
    ],
    description: '🪜攀爬点连接上下两层！在下层采集材料→走到梯子处→动作卡爬到上层→去建造点。两层独立，注意规划！',
    hints: [
      '下层：起点(0,4)有钢材，木材在(3,3)',
      '上层：建造点(1,0)，必须通过攀爬点(2,2)上来',
      '攀爬点🧗在上下层同一位置(2,2)',
      '路线：下层采钢→采木→走到(2,2)→动作(爬梯)→上层前进到(1,0)→建造',
    ],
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
  },

  // ===== 进阶2：5×4 双层地图 + 红色箭头墙 + 禁止格 =====
  {
    id: 'double-layer',
    name: '进阶 - 双层穿梭',
    width: 5,
    height: 4,
    initialEnergy: 26,
    startPosition: { x: 0, y: 3 },
    startDirection: Direction.UP,
    // 下层地图
    grid: [
      [G(),  GW([Direction.UP]), C(),  G(),  G()],
      [G(),  O(),  G(),  F(),  G()],
      [G(),  G(),  G(),  O(),  G()],
      [G(),  C(),  GW([Direction.RIGHT]), G(), G()],
    ],
    // 双层配置
    isDoubleLayer: true,
    upperGrid: [
      [G(),  G(),  C(),  G(),  BP()],
      [G(),  GW([Direction.LEFT]), O(), F(), G()],
      [G(),  W(),  G(),  G(), O()],
      [G(),  C(),  G(),  G(), G()],
    ],
    climbConnections: [
      { lower: {x:2,y:0}, upper: {x:2,y:0} },
      { lower: {x:1,y:3}, upper: {x:1,y:3} },
    ],
    description: '双层地图！🪨障碍/🔴红墙/🚫禁止格—前进撞上立即终止任务。红墙可跳跃翻越，禁止格必须跳过(2能量)。动作卡在🪜攀爬点切换层级。',
    hints: [
      '下层起点(0,3)↑，上层有木材(1,2)和建造点(4,0)',
      '🪨障碍 = 前进/跳跃碰到→任务立即终止，只能绕行',
      '🔴红色墙 = 前进撞上→任务终止，必须跳跃翻越',
      '🚫红X = 前进撞上→任务终止，跳跃跨过（消耗2能量）',
      '🪜攀爬点 = 动作卡切换上下层',
    ],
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
  },

// 共11张通过连通性验证的关卡地图
];
