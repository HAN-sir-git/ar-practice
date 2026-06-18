---
name: ar-project-architecture
description: AR编程练习工具当前架构：elevation模型、卡牌系统、地图格式、UI状态
metadata:
  type: project
---

## AR编程练习工具 — 当前架构

### 卡牌系统

| 卡牌 | 类型 | 功能 |
|------|------|------|
| ⬆️ 前进 | `forward` | 前移1格（同elevation），消耗1能量 |
| ⬅️ 左转 | `turn_left` | 左转90°，消耗1能量 |
| ➡️ 右转 | `turn_right` | 右转90°，消耗1能量 |
| 🦘 跳跃 | `jump` | 跳2格/翻红墙/跨禁止格(2能量) |
| 🧗 攀爬 | `climb` | 面朝梯子→移动到对面格子+切换elevation，保持朝向，消耗1能量 |
| ⚡ 动作 | `action` | 采集材料/建造建筑，消耗1能量 |
| 🔁 循环 | `loop` | 循环开始标记，携带count参数 |
| ⏎ 结束循环 | `end_loop` | 循环结束标记 |

### Elevation 模型 (v2)

- 单层grid，cell有 `elevation: 0|1`（默认0）
- 梯子：`ladderDirections: [Direction.UP|RIGHT|DOWN|LEFT]`
- 机器人：`robot.elevation`，只能步行到同elevation格子
- 高台地图双平面并排展示（`.grid-wrapper.dual`）
- 引擎不再有 `getActiveGrid`/`getInactiveGrid`

### 地图辅助函数

```js
G() / O() / F() / W() / S() / BP() / BE() / BC()
GW([dirs])  // 红色单向墙
EL(cell)    // 设elevation=1
LD(cell, ...dirs)  // 设梯子方向
```

### 关键状态

```
state.program[] — 卡牌序列（字符串或{type,count}对象）
state.loopStack[] — 循环执行栈
state.editingLoopIndex — 当前编辑的循环体(-1=顶层)
state.currentSnapshot — 模拟快照（含robot,grid,energy,materials,score）
```

### 地图列表

1-9: 教学/基础地图
10-20: 竞赛关卡(10×10~20×20)
21-24: 高台地图(第12-15关，15×15/18×18)

**Why:** 记录当前架构全貌，避免后续开发中重复推导。

**How to apply:** 新增地图使用 `EL()`/`LD()` 标记高台和梯子；梯子必须放在e0↔e1相邻格子边界，方向成对相反。
