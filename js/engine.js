/**
 * AR编程赛 - 模拟引擎（纯函数，无副作用）
 * v2: 单grid + elevation 模型，移除双层grid架构
 */

// --- 辅助函数 ---

function cloneGrid(grid) {
  return grid.map(row => row.map(cell => ({
    ...cell,
    boundaryWalls: [...(cell.boundaryWalls||[])],
    ladderDirections: [...(cell.ladderDirections||[])],
  })));
}

function createInitialSnapshot(map) {
  const robotElevation = map.grid[map.startPosition.y][map.startPosition.x].elevation || 0;
  const snap = {
    robot: {
      position: { ...map.startPosition },
      direction: map.startDirection,
      elevation: robotElevation,
    },
    energy: map.initialEnergy,
    wood: 0,
    steel: 0,
    score: 0,
    gridSnapshot: cloneGrid(map.grid),
    cardIndex: 0,
    buildingsBuilt: [],
  };
  return snap;
}

function getForwardPosition(pos, dir) {
  const vec = DIRECTION_VECTORS[dir];
  return { x: pos.x + vec.x, y: pos.y + vec.y };
}

function isInBounds(pos, grid) {
  return pos.y >= 0 && pos.y < grid.length && pos.x >= 0 && pos.x < grid[0].length;
}

function isPassable(cell) {
  return cell.terrain !== TerrainType.OBSTACLE && cell.terrain !== TerrainType.FORBIDDEN;
}

// 检查前进方向上是否有红色单向墙阻挡
function hasWallBlocking(grid, pos, dir) {
  const cell = grid[pos.y][pos.x];
  return cell.boundaryWalls && cell.boundaryWalls.includes(dir);
}

// 检查格子是否有指定方向的梯子（用于跨elevation）
function hasLadder(cell, dir) {
  return cell.ladderDirections && cell.ladderDirections.includes(dir);
}

// --- 核心执行函数 ---

function executeCard(snap, cardItem) {
  // 支持字符串和 {type, ...} 对象两种格式
  const cardType = (typeof cardItem === 'object' && cardItem !== null) ? cardItem.type : cardItem;

  const log = {
    cardIndex: snap.cardIndex,
    cardType,
    success: true,
    errorMessage: null,
    energyBefore: snap.energy,
    energyAfter: snap.energy,
    message: '',
  };

  // 深拷贝 snapshot
  const next = {
    robot: {
      position: { ...snap.robot.position },
      direction: snap.robot.direction,
      elevation: snap.robot.elevation,
    },
    energy: snap.energy,
    wood: snap.wood,
    steel: snap.steel,
    score: snap.score,
    gridSnapshot: cloneGrid(snap.gridSnapshot),
    cardIndex: snap.cardIndex + 1,
    buildingsBuilt: [...snap.buildingsBuilt],
  };

  const robot = next.robot;
  const grid = next.gridSnapshot;

  switch (cardType) {
    case CardType.FORWARD: {
      // 检查当前格子边界是否有单向墙阻挡
      const curCell = grid[robot.position.y][robot.position.x];
      if (curCell.boundaryWalls && curCell.boundaryWalls.includes(robot.direction)) {
        log.success = false;
        log.errorMessage = '前方有红色单向墙，无法步行通过！请使用跳跃卡翻越。';
        next.energy -= 1;
        break;
      }

      const target = getForwardPosition(robot.position, robot.direction);
      if (!isInBounds(target, grid)) {
        log.success = false;
        log.errorMessage = '机器人走出地图边界！';
        next.energy -= 1;
        break;
      }
      const cell = grid[target.y][target.x];

      // 检查目标格子elevation是否匹配（不同高度无法步行到达）
      const targetElevation = cell.elevation || 0;
      if (targetElevation !== robot.elevation) {
        log.success = false;
        log.errorMessage = targetElevation > robot.elevation
          ? '前方是高台，无法步行！请使用攀爬卡。'
          : '前方是低地，无法步行！请使用攀爬卡。';
        next.energy -= 1;
        break;
      }

      if (!isPassable(cell)) {
        log.success = false;
        log.errorMessage = cell.terrain === TerrainType.FORBIDDEN
          ? '前方是红色禁止格，无法进入！请使用跳跃卡跳过。'
          : '前方有障碍物，无法前进！';
        next.energy -= 1;
        break;
      }
      // 检查目标格子是否有反向墙阻挡进入
      const oppDir = (robot.direction + 2) % 4;
      if (cell.boundaryWalls && cell.boundaryWalls.includes(oppDir)) {
        log.success = false;
        log.errorMessage = '前方格子有红色单向墙阻挡进入！请使用跳跃卡。';
        next.energy -= 1;
        break;
      }

      robot.position = target;
      next.energy -= 1;
      log.message = `前进到(${target.x},${target.y})`;
      break;
    }

    case CardType.TURN_LEFT:
      robot.direction = (robot.direction + 3) % 4;
      next.energy -= 1;
      log.message = `左转，现在面向${DIRECTION_NAMES[robot.direction]}`;
      break;

    case CardType.TURN_RIGHT:
      robot.direction = (robot.direction + 1) % 4;
      next.energy -= 1;
      log.message = `右转，现在面向${DIRECTION_NAMES[robot.direction]}`;
      break;

    case CardType.JUMP: {
      const curCell = grid[robot.position.y][robot.position.x];

      // 如果当前格子有红色墙 → 翻越墙壁，进入墙后1格
      if (curCell.boundaryWalls && curCell.boundaryWalls.includes(robot.direction)) {
        const target = getForwardPosition(robot.position, robot.direction);
        if (!isInBounds(target, grid)) {
          log.success = false;
          log.errorMessage = '翻越墙壁后超出地图边界！';
          next.energy -= 1;
          break;
        }
        const targetCell = grid[target.y][target.x];
        if (targetCell.terrain === TerrainType.OBSTACLE) {
          log.success = false;
          log.errorMessage = '墙壁后方是障碍物，无法翻越！';
          next.energy -= 1;
          break;
        }
        // 翻越墙壁不能改变elevation
        if ((targetCell.elevation || 0) !== robot.elevation) {
          log.success = false;
          log.errorMessage = '墙壁后方高度不同，无法翻越！请使用攀爬卡。';
          next.energy -= 1;
          break;
        }
        robot.position = target;
        next.energy -= 1;
        log.message = `翻越红色墙进入(${target.x},${target.y})`;
        break;
      }

      // 普通跳跃：2格
      const mid = getForwardPosition(robot.position, robot.direction);
      const target = getForwardPosition(mid, robot.direction);

      if (!isInBounds(target, grid)) {
        log.success = false;
        log.errorMessage = '跳跃目标超出地图边界！';
        next.energy -= 1;
        break;
      }

      const midCell = isInBounds(mid, grid) ? grid[mid.y][mid.x] : null;
      const targetCell = grid[target.y][target.x];

      // 跳跃不能改变elevation（中间格和落点必须同高度）
      if (midCell && (midCell.elevation || 0) !== robot.elevation) {
        log.success = false;
        log.errorMessage = '跳跃路径上高度变化，无法跳跃！';
        next.energy -= 1;
        break;
      }
      if ((targetCell.elevation || 0) !== robot.elevation) {
        log.success = false;
        log.errorMessage = '跳跃落点高度不同，无法跳跃！';
        next.energy -= 1;
        break;
      }

      // 障碍物阻挡跳跃
      if (midCell && midCell.terrain === TerrainType.OBSTACLE) {
        log.success = false;
        log.errorMessage = '跳跃路径上有障碍物，无法跳过！请绕行。';
        next.energy -= 1;
        break;
      }
      if (targetCell.terrain === TerrainType.OBSTACLE) {
        log.success = false;
        log.errorMessage = '跳跃落点有障碍物，无法跳过！请绕行。';
        next.energy -= 1;
        break;
      }

      // 跳越红色禁止格消耗2能量
      const jumpingForbidden = midCell && midCell.terrain === TerrainType.FORBIDDEN;
      const energyCost = jumpingForbidden ? 2 : 1;
      next.energy -= energyCost;
      robot.position = target;
      log.message = jumpingForbidden
        ? `跳跃跨过禁止格到(${target.x},${target.y})，消耗2能量`
        : `跳跃到(${target.x},${target.y})`;
      break;
    }

    case CardType.CLIMB: {
      const curCell = grid[robot.position.y][robot.position.x];

      // 检查当前格子朝面朝方向是否有梯子
      if (!hasLadder(curCell, robot.direction)) {
        next.energy -= 1;
        log.message = '此处没有梯子，无法攀爬';
        break;
      }

      // 获取梯子对面的格子，确定目标高度
      const target = getForwardPosition(robot.position, robot.direction);
      if (!isInBounds(target, grid)) {
        next.energy -= 1;
        log.message = '梯子超出地图边界';
        break;
      }
      const targetCell = grid[target.y][target.x];
      const targetElevation = targetCell.elevation || 0;

      if (targetElevation === robot.elevation) {
        next.energy -= 1;
        log.message = '梯子两端高度相同，无需攀爬';
        break;
      }

      // 检查目标格子是否可通行
      if (!isPassable(targetCell)) {
        log.success = false;
        log.errorMessage = '梯子对面无法通行！';
        next.energy -= 1;
        break;
      }

      next.energy -= 1;
      robot.elevation = targetElevation;
      robot.position = target;
      const levelName = targetElevation === 1 ? '高台' : '地面';
      log.message = `攀爬梯子到达${levelName} (${target.x},${target.y})！`;
      log.needsElevationChange = true;
      break;
    }

    case CardType.ACTION: {
      const cell = grid[robot.position.y][robot.position.x];

      // 机器人elevation必须匹配格子elevation才能交互
      const cellElevation = cell.elevation || 0;
      if (cellElevation !== robot.elevation) {
        next.energy -= 1;
        log.message = '高度不同，无法操作此处';
        break;
      }

      // 采集材料
      if (cell.material && !cell.collected) {
        cell.collected = true;
        next.energy -= 1;
        if (cell.material === MaterialType.WOOD) {
          next.wood += 1;
          log.message = `采集木材！木材+1 (现有${next.wood})`;
        } else {
          next.steel += 1;
          log.message = `采集钢材！钢材+1 (现有${next.steel})`;
        }
        break;
      }

      // 建造点
      if (cell.isBuildingSite && !cell.buildingBuilt) {
        if (cell.buildingSiteType) {
          // 指定类型建造点：自动建造
          const bdef = BUILDING_DEFS[cell.buildingSiteType];
          if (!bdef) { log.success = false; log.errorMessage = '未知建造点类型'; break; }
          if (next.wood < bdef.cost.wood || next.steel < bdef.cost.steel) {
            log.success = false;
            next.energy -= 1;  // 材料不足，动作卡仍消耗1能量
            log.errorMessage = `材料不足！${bdef.name}需要${bdef.cost.wood}木材、${bdef.cost.steel}钢材`;
            break;
          }
          // 建造能耗 = energyDelta（已包含动作卡消耗，不额外扣）
          if (bdef.energyDelta < 0 && next.energy <= Math.abs(bdef.energyDelta)) {
            log.success = false;
            next.energy -= 1;  // 能量不足，动作卡仍消耗1能量
            log.errorMessage = `能量不足！建造${bdef.name}需要${Math.abs(bdef.energyDelta)}点能量，当前仅剩${next.energy + 1}点`;
            break;
          }
          next.wood -= bdef.cost.wood;
          next.steel -= bdef.cost.steel;
          next.energy += bdef.energyDelta;
          next.score += bdef.score;
          cell.buildingBuilt = cell.buildingSiteType;
          next.buildingsBuilt.push({ type: cell.buildingSiteType, position: { ...robot.position } });
          log.message = `建造了${bdef.name}！+${bdef.score}分`;
        } else {
          // 通用建造点：弹窗选择（能量由applyBuilding处理）
          log.message = '到达建造点，请选择建筑类型';
          log.needsBuildingChoice = true;
        }
        break;
      }

      // 空动作
      next.energy -= 1;
      log.message = '此处没有可采集的材料或可建造的地点';
      break;
    }

    case CardType.LOOP: {
      // 循环开始标记：不消耗能量，仅传递元数据
      const loopCount = (typeof cardItem === 'object' && cardItem !== null)
        ? (cardItem.count || 1)
        : 1;
      log.message = '开始循环 ' + loopCount + ' 次';
      log.isLoopStart = true;
      log.loopCount = loopCount;
      break;
    }

    case CardType.END_LOOP: {
      // 循环结束标记：不消耗能量
      log.message = '循环体结束';
      log.isLoopEnd = true;
      break;
    }

    default:
      log.success = false;
      log.errorMessage = `未知卡牌类型: ${cardType}`;
  }

  log.energyAfter = next.energy;

  // 能量耗尽检测
  if (log.success && next.energy <= 0) {
    log.energyDepleted = true;
    log.message += ' — 能量耗尽！';
  }

  return { next, log };
}

// --- 建造处理 ---

function applyBuilding(snap, buildingType) {
  const bdef = BUILDING_DEFS[buildingType];
  if (!bdef) return { success: false, error: '未知建筑类型' };

  const grid = snap.gridSnapshot;

  const next = {
    robot: { ...snap.robot, position: { ...snap.robot.position }, elevation: snap.robot.elevation },
    energy: snap.energy,
    wood: snap.wood,
    steel: snap.steel,
    score: snap.score,
    gridSnapshot: cloneGrid(snap.gridSnapshot),
    cardIndex: snap.cardIndex,
    buildingsBuilt: [...snap.buildingsBuilt],
  };

  if (next.wood < bdef.cost.wood || next.steel < bdef.cost.steel) {
    return { success: false, error: `材料不足！需要${bdef.cost.wood}木材、${bdef.cost.steel}钢材，现有${next.wood}木材、${next.steel}钢材` };
  }

  // 建造仅消耗建筑自身能量（energyDelta）
  if (bdef.energyDelta < 0 && next.energy <= Math.abs(bdef.energyDelta)) {
    return { success: false, error: `能量不足！建造${bdef.name}需要${Math.abs(bdef.energyDelta)}点能量，当前仅剩${next.energy}点` };
  }

  next.wood -= bdef.cost.wood;
  next.steel -= bdef.cost.steel;
  next.energy += bdef.energyDelta;
  next.score += bdef.score;

  const pos = next.robot.position;
  next.gridSnapshot[pos.y][pos.x].buildingBuilt = buildingType;
  next.buildingsBuilt.push({ type: buildingType, position: { ...pos } });

  return { success: true, snapshot: next };
}

// --- 计分 ---

function calculateScore(buildings) {
  return buildings.reduce((sum, b) => sum + (BUILDING_DEFS[b.type]?.score || 0), 0);
}
