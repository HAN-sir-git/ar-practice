/**
 * BFS verification for all maps (v2 elevation model)
 * Run with: node verify_all_maps.js
 */

const Direction = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };
const DIR_VEC = [{x:0,y:-1}, {x:1,y:0}, {x:0,y:1}, {x:-1,y:0}];

const BUILDING_DEFS = {
  patrol: { wood: 1, steel: 1, energyDelta: -1 },
  emergency: { wood: 2, steel: 0, energyDelta: -2 },
  communication: { wood: 2, steel: 2, energyDelta: -3 },
};

function bfsMinEnergy(map) {
  const { width: w, height: h, initialEnergy, startPosition, startDirection, grid } = map;
  const sx = startPosition.x, sy = startPosition.y, sd = startDirection;
  const startElev = grid[sy][sx].elevation || 0;

  // Enumerate materials and building sites with their elevation
  const materials = [];
  const buildingSites = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cell = grid[y][x];
      const elev = cell.elevation || 0;
      if (cell.material && !cell.collected) {
        materials.push({ x, y, type: cell.material, elevation: elev });
      }
      if (cell.isBuildingSite && !cell.buildingBuilt) {
        buildingSites.push({ x, y, type: cell.buildingSiteType, elevation: elev });
      }
    }
  }

  const nM = materials.length;
  const nB = buildingSites.length;

  function getCell(x, y) {
    if (y >= 0 && y < h && x >= 0 && x < w) return grid[y][x];
    return null;
  }

  function isBlockedByWall(x, y, d) {
    const cell = getCell(x, y);
    if (!cell) return true;
    if (cell.boundaryWalls && cell.boundaryWalls.includes(d)) return true;
    const nx = x + DIR_VEC[d].x, ny = y + DIR_VEC[d].y;
    const neighbor = getCell(nx, ny);
    if (neighbor && neighbor.boundaryWalls) {
      const opp = (d + 2) % 4;
      if (neighbor.boundaryWalls.includes(opp)) return true;
    }
    return false;
  }

  // Can move forward: same elevation, passable
  function canMoveForward(x, y, d, elev) {
    const nx = x + DIR_VEC[d].x, ny = y + DIR_VEC[d].y;
    const cell = getCell(nx, ny);
    if (!cell) return false;
    const cellElev = cell.elevation || 0;
    if (cellElev !== elev) return false;
    if (cell.terrain === 'obstacle' || cell.terrain === 'forbidden') return false;
    if (isBlockedByWall(x, y, d)) return false;
    return true;
  }

  // Can jump: same elevation throughout
  function canJump(x, y, d, elev) {
    if (isBlockedByWall(x, y, d)) return false;
    const midX = x + DIR_VEC[d].x, midY = y + DIR_VEC[d].y;
    const midCell = getCell(midX, midY);
    if (!midCell) return false;
    const destX = x + 2 * DIR_VEC[d].x, destY = y + 2 * DIR_VEC[d].y;
    const destCell = getCell(destX, destY);
    if (!destCell) return false;
    if (destCell.terrain === 'obstacle' || destCell.terrain === 'forbidden') return false;
    if ((midCell.elevation || 0) !== elev) return false;
    if ((destCell.elevation || 0) !== elev) return false;
    if (midCell.terrain === 'obstacle') return false;
    return {
      destX, destY,
      cost: midCell.terrain === 'forbidden' ? 2 : 1,
    };
  }

  // Can jump over wall
  function canJumpOverWall(x, y, d, elev) {
    if (!isBlockedByWall(x, y, d)) return false;
    const midX = x + DIR_VEC[d].x, midY = y + DIR_VEC[d].y;
    const midCell = getCell(midX, midY);
    if (!midCell) return false;
    if (midCell.terrain === 'obstacle' || midCell.terrain === 'forbidden') return false;
    if ((midCell.elevation || 0) !== elev) return false;
    if (isBlockedByWall(midX, midY, d)) return false;
    return { destX: midX, destY: midY, cost: 1 };
  }

  // Can climb: cell has ladder in direction d, target has different elevation
  function canClimb(x, y, d, elev) {
    const cell = getCell(x, y);
    if (!cell || !cell.ladderDirections) return false;
    if (!cell.ladderDirections.includes(d)) return false;
    const nx = x + DIR_VEC[d].x, ny = y + DIR_VEC[d].y;
    const target = getCell(nx, ny);
    if (!target) return false;
    const targetElev = target.elevation || 0;
    if (targetElev === elev) return false;
    if (target.terrain === 'obstacle' || target.terrain === 'forbidden') return false;
    return { destX: nx, destY: ny, newElev: targetElev };
  }

  // BFS state: x,y,dir,wood,steel,mMask,bMask,elev,used
  const startKey = `${sx},${sy},${sd},0,0,0,0,${startElev}`;
  const visited = new Map();
  visited.set(startKey, 0);

  const queue = [{ x: sx, y: sy, d: sd, wood: 0, steel: 0, mMask: 0, bMask: 0, elev: startElev, used: 0 }];
  let best = Infinity;

  while (queue.length > 0) {
    const { x, y, d, wood, steel, mMask, bMask, elev, used } = queue.shift();

    if (used >= initialEnergy) continue;

    // Check if all buildings done
    if (bMask === (1 << nB) - 1 && nB > 0) {
      if (used < best) best = used;
      continue;
    }

    // ACTION: build at current position (must match elevation)
    for (let bi = 0; bi < nB; bi++) {
      if (bMask & (1 << bi)) continue;
      const bs = buildingSites[bi];
      if (bs.x !== x || bs.y !== y) continue;
      if (bs.elevation !== elev) continue;
      if (!bs.type) continue; // skip generic building sites
      const def = BUILDING_DEFS[bs.type];
      if (!def) continue;
      if (wood < def.wood || steel < def.steel) continue;
      const buildCost = 1 + (def.energyDelta < 0 ? Math.abs(def.energyDelta) : 0);
      const newUsed = used + buildCost;
      if (newUsed > initialEnergy) continue;
      const newBMask = bMask | (1 << bi);
      if (newBMask === (1 << nB) - 1) {
        if (newUsed < best) best = newUsed;
      } else {
        const newKey = `${x},${y},${d},${wood - def.wood},${steel - def.steel},${mMask},${newBMask},${elev}`;
        const oldBest = visited.get(newKey) || Infinity;
        if (newUsed < oldBest) {
          visited.set(newKey, newUsed);
          queue.push({ x, y, d, wood: wood - def.wood, steel: steel - def.steel, mMask, bMask: newBMask, elev, used: newUsed });
        }
      }
    }

    // ACTION: collect material (must match elevation)
    for (let mi = 0; mi < nM; mi++) {
      if (mMask & (1 << mi)) continue;
      const mat = materials[mi];
      if (mat.x !== x || mat.y !== y) continue;
      if (mat.elevation !== elev) continue;
      const newWood = wood + (mat.type === 'wood' ? 1 : 0);
      const newSteel = steel + (mat.type === 'steel' ? 1 : 0);
      const newUsed = used + 1;
      if (newUsed > initialEnergy) continue;
      const newKey = `${x},${y},${d},${newWood},${newSteel},${mMask | (1 << mi)},${bMask},${elev}`;
      const oldBest = visited.get(newKey) || Infinity;
      if (newUsed < oldBest) {
        visited.set(newKey, newUsed);
        queue.push({ x, y, d, wood: newWood, steel: newSteel, mMask: mMask | (1 << mi), bMask, elev, used: newUsed });
      }
    }

    // FORWARD
    if (canMoveForward(x, y, d, elev)) {
      const nx = x + DIR_VEC[d].x, ny = y + DIR_VEC[d].y;
      const newUsed = used + 1;
      if (newUsed < initialEnergy) {
        const newKey = `${nx},${ny},${d},${wood},${steel},${mMask},${bMask},${elev}`;
        const oldBest = visited.get(newKey) || Infinity;
        if (newUsed < oldBest) {
          visited.set(newKey, newUsed);
          queue.push({ x: nx, y: ny, d, wood, steel, mMask, bMask, elev, used: newUsed });
        }
      }
    }

    // JUMP (regular)
    {
      const jr = canJump(x, y, d, elev);
      if (jr) {
        const newUsed = used + jr.cost;
        if (newUsed < initialEnergy) {
          const newKey = `${jr.destX},${jr.destY},${d},${wood},${steel},${mMask},${bMask},${elev}`;
          const oldBest = visited.get(newKey) || Infinity;
          if (newUsed < oldBest) {
            visited.set(newKey, newUsed);
            queue.push({ x: jr.destX, y: jr.destY, d, wood, steel, mMask, bMask, elev, used: newUsed });
          }
        }
      }
    }

    // JUMP over wall
    {
      const jw = canJumpOverWall(x, y, d, elev);
      if (jw) {
        const newUsed = used + jw.cost;
        if (newUsed < initialEnergy) {
          const newKey = `${jw.destX},${jw.destY},${d},${wood},${steel},${mMask},${bMask},${elev}`;
          const oldBest = visited.get(newKey) || Infinity;
          if (newUsed < oldBest) {
            visited.set(newKey, newUsed);
            queue.push({ x: jw.destX, y: jw.destY, d, wood, steel, mMask, bMask, elev, used: newUsed });
          }
        }
      }
    }

    // CLIMB
    {
      const cr = canClimb(x, y, d, elev);
      if (cr) {
        const newUsed = used + 1;
        if (newUsed < initialEnergy) {
          const newKey = `${cr.destX},${cr.destY},${d},${wood},${steel},${mMask},${bMask},${cr.newElev}`;
          const oldBest = visited.get(newKey) || Infinity;
          if (newUsed < oldBest) {
            visited.set(newKey, newUsed);
            queue.push({ x: cr.destX, y: cr.destY, d, wood, steel, mMask, bMask, elev: cr.newElev, used: newUsed });
          }
        }
      }
    }

    // TURN
    for (const nd of [(d + 1) % 4, (d + 3) % 4]) {
      const newUsed = used + 1;
      if (newUsed < initialEnergy) {
        const newKey = `${x},${y},${nd},${wood},${steel},${mMask},${bMask},${elev}`;
        const oldBest = visited.get(newKey) || Infinity;
        if (newUsed < oldBest) {
          visited.set(newKey, newUsed);
          queue.push({ x, y, d: nd, wood, steel, mMask, bMask, elev, used: newUsed });
        }
      }
    }
  }

  return best < Infinity ? best : null;
}

// Parse maps
const fs = require('fs');
const path = require('path');

function parseMaps() {
  const content = fs.readFileSync(path.join(__dirname, 'js', 'maps.js'), 'utf-8');
  const startIdx = content.indexOf('const PRESET_MAPS = [');
  if (startIdx < 0) throw new Error('Cannot find PRESET_MAPS');
  let bracketCount = 0;
  let endIdx = startIdx + 'const PRESET_MAPS = ['.length - 1;
  for (let i = startIdx + 'const PRESET_MAPS = '.length; i < content.length; i++) {
    if (content[i] === '[') bracketCount++;
    if (content[i] === ']') bracketCount--;
    if (bracketCount === 0) { endIdx = i + 1; break; }
  }
  const arrayStr = content.slice(startIdx + 'const PRESET_MAPS = '.length, endIdx);

  const BASE = { collected: false, buildingBuilt: null, isClimbPoint: false, elevation: 0, ladderDirections: [] };
  const G  = () => ({ ...BASE, terrain: 'ground',    material: null,  isBuildingSite: false, boundaryWalls: [] });
  const O  = () => ({ ...BASE, terrain: 'obstacle',  material: null,  isBuildingSite: false, boundaryWalls: [] });
  const F  = () => ({ ...BASE, terrain: 'forbidden', material: null,  isBuildingSite: false, boundaryWalls: [] });
  const W  = () => ({ ...BASE, terrain: 'ground',    material: 'wood',  isBuildingSite: false, boundaryWalls: [] });
  const S  = () => ({ ...BASE, terrain: 'ground',    material: 'steel', isBuildingSite: false, boundaryWalls: [] });
  const B  = (type) => ({ ...BASE, terrain: 'ground', material: null,  isBuildingSite: true, buildingSiteType: type || null, boundaryWalls: [] });
  const BP = () => B('patrol');
  const BE = () => B('emergency');
  const BC = () => B('communication');
  const C  = () => ({ ...BASE, terrain: 'ground',    material: null,  isBuildingSite: false, isClimbPoint: true, boundaryWalls: [] });
  const GW = (walls) => ({ ...BASE, terrain: 'ground', material: null,  isBuildingSite: false, boundaryWalls: walls || [] });
  const EL = (cell) => { cell.elevation = 1; return cell; };
  const LD = (cell, ...dirs) => { cell.ladderDirections = dirs; return cell; };

  const maps = eval(arrayStr);
  return maps;
}

console.log('Parsing maps.js...');
const maps = parseMaps();
console.log(`Found ${maps.length} maps\n`);

let allOk = true;
for (const map of maps) {
  const buildingSites = [];
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const cell = map.grid[y][x];
      if (cell.isBuildingSite && cell.buildingSiteType) {
        buildingSites.push(cell.buildingSiteType);
      }
    }
  }

  const minEnergy = bfsMinEnergy(map);

  if (minEnergy === null) {
    console.log(`\x1b[31m❌ ${map.name} (${map.width}×${map.height}): UNSOLVABLE with ${map.initialEnergy} energy!\x1b[0m`);
    allOk = false;
  } else if (minEnergy > map.initialEnergy) {
    console.log(`\x1b[31m❌ ${map.name} (${map.width}×${map.height}): needs ${minEnergy} energy, but has ${map.initialEnergy} (deficit: ${minEnergy - map.initialEnergy})\x1b[0m`);
    allOk = false;
  } else {
    const surplus = map.initialEnergy - minEnergy;
    const icon = surplus >= 4 ? '\x1b[32m✅\x1b[0m' : '\x1b[33m⚠️\x1b[0m';
    const elev = map.grid.some(r => r.some(c => (c.elevation||0) > 0)) ? ' 🏔️' : '';
    console.log(`${icon} ${map.name} (${map.width}×${map.height}): min=${minEnergy}, initial=${map.initialEnergy}, surplus=${surplus} | ${buildingSites.length} buildings${elev}`);
  }
}

console.log(`\n${'='.repeat(60)}`);
if (allOk) {
  console.log('\x1b[32m✅ All maps verified successfully!\x1b[0m');
} else {
  console.log('\x1b[31m❌ Some maps have insufficient energy!\x1b[0m');
  process.exit(1);
}
