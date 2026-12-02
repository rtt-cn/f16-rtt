# 纯飞行规则核心

模块为 CommonJS，直接 require modules/flight-state.js 和 modules/flight-movement.js。
飞机性能仅从 data/aircraft-cards.js 读取。用户确认人工校对完成；原数据的 needs_review 元数据不在本阶段更改。

状态 ID 为行名加下划线加列名，例如 level_left、rapid_climb_sharp_right。
getFlightStatePosition 返回 row、column、rowIndex、columnIndex（索引从0开始）。
getReachableFlightStates 返回 {status, reason, states}。damageState 接受 normal、damaged、misbombed。
端点曼哈顿距离最多2；validateFlightStatePath 可检查0至2步的实际正交路径。
受损飞机只限制目的格，允许从外围穿过外围格返回中央区域。

createFlightPlan 的飞机输入包含 aircraftId、aircraftTypeId（保留真实ID如 f-86）、flightStateId（当前状态）、position:{q,r}、heading:0–5、altitude，以及可选 damageState/exited/crashed/completed。
selectedValues 包含 movementAllowance、altitudeChange、turnAllowance，逐一校验卡面允许值。
context 支持现有 boundaryRule、mapCount 以及 requireAllTurns；传给边界策略的上下文包含单位ID。
高度在创建计划时一次结算。越出0–37时拒绝创建，留待裁定。
无高度选项的格暂时拒绝创建计划；不推断空数组为0。直进的空转向数组表示选择0次转向。

计划保存选定值、剩余值、起始/当前高度、位置、航向、turnedHexes、hasMovedSinceLastTurn、visitedSteps及退出/完成标志。
turnedHexes 记录整次行动已转过向的格，即使重新进入也不能在该格再次转向。
getLegalFlightActions 返回 {status, actions, reason}，仅枚举当前下一步。
applyFlightAction 接受 move_forward/turn_left/turn_right/finish，非法动作抛错，合法动作返回独立新计划。
validateFlightPlan 返回 {valid, errors}；用于结构与计数检查，不代替服务器保存可信计划。
canFinishFlightPlan 检查已用移动量是否属于卡面允许值且不超过选定预算；选定较大值可在另一个较小允许值结束。
转向默认作为上限；requireAllTurns:true 则需用完选定次数。边界策略回调必须无副作用。

地图坐标、邻格与航向调用 map-geometry.js；前进调用 boundary.js 的 resolveBoundaryStep。
exit 自动结束行动；forbidden 卡死返回 no_legal_actions / boundary_forbidden，见 info/rules-questions.md。

纯飞行核心现已由根目录 rules.js 接入 RTT 开发沙盒。回合阶段为 determine_order、choose_flight_state、move_aircraft、end_turn；行动顺序在回合开始时保存，不因本回合高度变化重排。view.actions 是客户端唯一合法动作来源，rules.js 继续复用状态查询、计划创建、合法动作查询、动作执行及验证接口，没有复制几何或移动规则。

开发沙盒使用正式配置中的 f-86 与 su-27，固定部署、固定高度和航向，边界模式为 forbidden。它只验证双人多回合飞行，不是正式剧本；战斗、胜负判定和 RTT 完整界面仍未接入。

## 航炮窗口

每架飞机完成移动后，rules.js 在开始下一架飞机移动前检查航炮目标。合法目标距离为0至2、高度差最多1；距离1或2必须位于攻击者当前航向的严格前方射线上。方位由攻击者相对目标航向分类，front_side 因裁定表无对应值而非法。同格攻击使用飞行计划保存的 lastEntryHeading，即使入格后转向也不改变方位；没有入格航向时禁止攻击。

飞机保存 gunClass、gunAmmo、gunUsedThisTurn、readyForGunAttack、status 和 damageState。射击无论结果均消耗1份弹药；damaged 目标再次得到 damaged 结果时转为 destroyed。被击落单位保留在状态和视图中，但行动队列会跳过。随机2D6从 game.seed 派生，结算后清空撤销/回滚栈并设置封存位置。正式剧本、导弹与胜负判定尚未实现。

## 通用移动后攻击窗口与HS

移动完成后进入`post_move_attack`，服务器从航炮和HS各自的纯目标查询生成`attack_weapon`；选定武器后进入`choose_attack_target`并提供`attack_target`。任一阶段均可`skip_attack`。统一字段`attackUsedThisTurn`和`attackTypeUsed`保证一架飞机每回合最多使用一种攻击方式。

所有飞机完成移动及即时航炮/HS窗口后，状态机依次进入`rh_resolution`和`rh_launch`。RH在发射回合只消耗弹药并建立`game.rhGuidance`；下一回合移动结束后依据本回合`initiativeOrder`、当前方位/高度/距离和RH裁定表结算。导引期间不能攻击，可在所属飞机的安全窗口执行`abort_rh_guidance`。结算、中止或自动解除后的记录移入`rhHistory`，活动列表只保留仍在导引的记录。

`optionalRadarRules`默认关闭。开启时，`rh_launch`内当前飞机先以`radar_target`尝试锁定；雷达锁定保存在独立的`radarLocks`中，不与`rhGuidance`混用。自身锁定才允许发射RH，并使针对同一目标的航炮有效骰点减1。锁定几何失效、锁定者或目标被击落/退出时自动清除；RH未命中且锁定几何仍有效时保留锁定。

HS配装与机型携带上限分离：飞机卡只提供`hsCapacity`，实际`weapons.hs={family,quantity}`和`ammo.hs`必须由剧本或测试夹具明确给出，不根据飞机国家推断类别。“朝鲜战争1950”明确保持HS为0。HS要求距离至少1、目标相对攻击机为严格`front`、攻击机相对目标为严格`rear`、高度差不超过2，且正式HS表存在非空阈值。2D6不高于阈值时直接击落，否则未命中；两种结果都消耗一枚导弹并封存撤销。

## 特殊机动

飞行计划保存`turnStartFlightStateId`、`selectedFlightStateId`、`specialManeuver`、`specialManeuverCompleted`和`usedRudderRoll`。殷麦曼要求回合开始与本回合状态均为`rapid_climb`行的直行或普通左右回旋；分裂S同理要求`rapid_dive`行。两者只在普通结束动作已经合法时提供，执行后原地反转180度并把飞行状态重置为`level_straight`，随后进入同一个移动后攻击窗口。

侧舵滚转要求回合开始和本回合状态均属于`level_straight/dive_straight`。`rudder_roll_left/right`分别沿机头左前方或右前方实际移动方向调用既有边界模块，每格消耗1点移动力，不消耗转向次数，也不改变机头航向；可以和普通前进混合或重复使用。只要实际使用过侧移，结束时状态重置为`level_straight`。

`lastEntryDirection`表示最近一次实际跨格方向，和飞机`heading`明确分离。普通前进时二者相同，侧舵滚转时不同；旧存档的`lastEntryHeading`会在创建飞行计划时作为兼容回退。同格航炮优先读取`lastEntryDirection`，反转机动不会覆盖它。
