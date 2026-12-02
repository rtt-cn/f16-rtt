# F-16 RTT 规则覆盖审计

审计日期：2026-09-10  
范围：仓库源码、39个现有测试脚本、`info/rules.md`、`info/rules.html`、`info/reference.html`、下载目录中的原始规则与剧本扫描件。状态针对完整通用规则，而不是单一剧本的简化实现。

## 状态汇总

共审计19个规则模块：完整8项、部分8项、未实现3项、歧义0项。2026-09-19收到的用户裁定已计入状态；已裁定但代码尚未调整的内容仍标记为“部分”。

| 规则模块 | 状态 | 规则来源 | 对应源码 | 对应测试 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 地图坐标、六角距离与三图拼接 | 完整 | `info/rules.md`第3、4节；地图规格裁定 | `data.js: map_spec`；`modules/map-geometry.js` | `verify_map_geometry.js` | 29×18（用户裁定）、奇数列错位、三图接缝和不环绕均有测试。**列号方向**2026-10-14 按规则书更正为"01 在最左"（原实现是镜像的）。 |
| 三种边界模式 | 部分 | 第7节；剧本边界图示；用户裁定2026-09-19 | `modules/boundary.js` | `verify_boundary_modes.js`、`verify-flight-movement.js` | 已裁定强制前进遇禁止边界时自动转向，无法转向则坠毁；代码尚未实现。 |
| 航向编号与换算 | 完整 | 第4节 | `modules/map-geometry.js`航向函数 | `verify_map_geometry.js` | 内部0–5与纸面1–6分离。 |
| 飞行状态、移动、转向、高度 | 部分 | 第7–10节；27张机型卡 | `modules/flight-state.js`、`modules/flight-movement.js`、`data/aircraft-cards.js` | `verify-flight-state.js`、`verify-flight-movement.js` | 核心已实现；部分卡片水平急转失高、空数组含义和转向是否必须耗尽仍有争议。 |
| 损伤后的飞行限制与坠毁 | 部分 | 第9、12节 | `modules/flight-state.js`、`rules.js` | `verify-damage-destruction.js`、`verify-flight-state.js` | 中央3×3与无法返回的坠机结果已覆盖；轰炸状态限制仅见个别剧本，未形成通用状态。 |
| 行动顺序与回合流程 | 完整 | 第6节、第14节 | `rules.js`阶段机与队列 | `verify-rtt-turn-cycle.js`、`verify-complete-game.js` | 选择、移动、即时攻击、RH结算/发射、回合结束顺序完整。 |
| 特殊机动 | 完整 | 第11节；用户裁定2026-09-19 | `modules/special-maneuvers.js`、`modules/flight-movement.js` | `verify-special-maneuvers.js`、`verify-rudder-roll.js` | 已裁定反转机动只允许`left/straight/right`，与当前实现一致。 |
| 机炮攻击 | 完整 | 第12节；`裁定表.pdf` | `modules/gun-combat.js`、`modules/combat.js`、`rules.js: fireGun` | `verify-gun-combat.js`、`verify-gun-geometry.js` | 方位、射程、损伤/击落、弹药、雷达-1修正和确定性骰均有测试。 |
| HS导弹 | 完整 | 第14.1节；`裁定表.pdf` | `modules/hs-combat.js`、`modules/combat.js`、`rules.js: fireHs` | `verify-hs-combat.js`、`verify-hs-geometry.js`、`verify-rtt-hs-actions.js` | 基础HS完整；全向响尾蛇、早期导弹故障等剧本特例未纳入本项。 |
| RH导弹与持续制导 | 完整 | 第14.2节；`裁定表.pdf` | `modules/rh-missile.js`、`rules.js` | `verify-rh-*.js`、`verify-rtt-rh-phases.js` | 回合末发射、下一回合移动后结算、中止与自动解除完整。 |
| 可选雷达规则 | 完整 | 第15.1节；用户裁定2026-09-19 | `modules/radar.js`、`rules.js` | `verify-radar-*.js`、`verify-rtt-radar-actions.js` | 已裁定在RH发射阶段尝试、每机每回合一次、失败不得重试；距离能力受RH命中判定表覆盖范围约束。 |
| 弹药、损伤、击落与得分 | 部分 | 第9、12、14、16节及各剧本 | `rules.js`单位状态、弹药与计分 | `verify-damage-destruction.js`、`verify-scenario-scoring.js` | 空战弹药及通用损伤分已实现；不同剧本的非对称分值、特殊即时胜利尚未数据驱动。 |
| 进入地图、退出地图与预备区 | 部分 | 第7节及剧本2、9、10、12、15等 | `modules/boundary.js`；部署仅在`rules.js` | 边界与朝鲜部署测试 | 普通退出可表达；按回合增援、指定边列、预备区、退出后任务完成及禁止返场未通用化。 |
| 载弹、投弹与抛弃炸弹 | 未实现 | 第9节；剧本2、6、8、9、10 | 无 | 无 | 没有轰炸状态、炸弹标记、抛弃动作、载弹机动/攻击修正或任务载荷退出结算。 |
| 地面目标与轰炸判定 | 未实现 | 第13节及相关剧本 | 无 | 无 | 地面目标、对地攻击、炸弹命中与目标破坏均未实现。 |
| 剧本部署、回合限制与胜利判定 | 部分 | 第16节；`剧本合集.pdf` | `data/scenarios.js`、`modules/scenario-framework.js`、`rules.js` | `verify-scenario-korea-1950.js`、`verify-scenario-linebacker.js`、`verify-scenario-pakistan-1988.js`、`verify-scenario-framework.js`、`verify-complete-game.js` | 剧本1、3与13已正式配置；框架支持异构编队、地图/边缘部署、玩家选择高度、共享或逐机高度、按回合进入、精确边缘撤离及组合胜利条件，复杂触发式增援和特殊计分仍未覆盖。 |
| 隐藏信息、玩家视图、撤销与随机数 | 部分 | RTT接口指南；剧本8隐藏载弹机 | `rules.js: view/random/clear_undo` | `verify-rtt-view.js`及各战斗测试 | 服务器权威、视图隔离、种子骰已测；正式undo集成未完成，剧本隐藏载荷/延迟公开未实现。 |
| 飞机与剧本载荷数据 | 部分 | `机型表.pdf`、各剧本登场兵力 | `data/aircraft-cards.js`、`data/scenarios.js` | `verify-aircraft-data.js` | 27张性能卡结构齐全；多数剧本的实际武器类别、数量和异构编队尚未配置，F-4B/F-4C等需决定如何映射。 |
| 其他剧本专属规则 | 未实现 | `剧本合集.pdf`各页 | 无通用模块 | 无 | 包括UFO自动移动、王牌、全向HS、轰炸机限制、增援、导弹故障、尾流、碰撞、禁火与额外攻击等。 |

## 结论

当前核心最成熟的是空战几何、普通回合、机炮、基础HS、基础RH和已实现的确定性服务器裁定。通用编队、边缘部署、按回合进入和组合胜利条件已有基础框架；继续批量录入仍受任务载荷/轰炸状态、复杂触发式增援、特殊计分和剧本专属效果限制。
