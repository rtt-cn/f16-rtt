"use strict"

const scenarios = Object.freeze({
    "korean-war-1950": Object.freeze({
        id: "korean-war-1950", number: 1,
        name: "朝鲜战争1950（练习用剧本2）",
        turnLimit: 15,
        maps: [Object.freeze({ id: "A", mapIndex: 0 })],
        boundaryRules: Object.freeze({ default: "forbidden" }),
        roles: Object.freeze({ player1: "Red", player2: "Blue" }),
        sides: Object.freeze({
            player1: Object.freeze({ faction: "北朝鲜军", aircraftType: "mig-15", aircraftCount: 2,
                sharedInitialAltitude: Object.freeze({ dice: 1, sides: 6, modifier: 10 }) }),
            player2: Object.freeze({ faction: "联合国军", aircraftType: "f-86", aircraftCount: 2,
                minimumEnemyDistance: 5,
                sharedInitialAltitude: Object.freeze({ dice: 1, sides: 6, modifier: 10 }) })
        }),
        forces: Object.freeze([
            Object.freeze({ side: "player1", aircraftType: "mig-15", count: 2,
                altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 10 }),
                deployment: Object.freeze({ mapIndex: 0, zone: "anywhere" }), weapons: Object.freeze({}) }),
            Object.freeze({ side: "player2", aircraftType: "f-86", count: 2,
                altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 10 }),
                deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", minimumEnemyDistance: 5 }), weapons: Object.freeze({}) })
        ]),
        victoryText: "双方每击落一架敌机得 3 分，每造成一架损伤得 1 分。得分多的玩家获胜，同分则平局。",
        specialRules: "练习剧本，只使用地图 A 一张。双方都不允许移动到地图外区域。",
        historical: "二战末期德国和英国已经把喷气战斗机实用化，但双方之间并没爆发格斗。史上最早的喷气战斗机之间的狗斗发生在朝鲜半岛上空。美军对苏联把抢到的德国研究成果实用化后的 MiG-15 投放在朝鲜战场感到非常棘手，直到 F-86 佩刀出现才打破这个局面。",
        // 规则书 剧本1 (5)(6)(1)
        scoring: Object.freeze({ destroyed: 3, damaged: 1 }),
        victory: Object.freeze({ timing: "turn_limit", fallback: "score" })
    }),
    "pakistan-air-war-1988": Object.freeze({
        id: "pakistan-air-war-1988", number: 13, name: "巴基斯坦空战1988", turnLimit: 25,
        maps: Object.freeze([
            Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 })
        ]),
        // 剧本 13 巴基斯坦空战 1988：没提飞出怎么处理 -> 规则 3.2 默认补地图（3 张已用满）
        boundaryRules: Object.freeze({ default: "extend" }),
        // 巴基斯坦空军先初设
        deployFirst: "player2",
        roles: Object.freeze({ player1: "Red", player2: "Blue" }),
        sides: Object.freeze({
            player1: Object.freeze({ faction: "苏联空军" }),
            player2: Object.freeze({ faction: "巴基斯坦空军" })
        }),
        forces: Object.freeze([
            Object.freeze({ side: "player1", aircraftType: "mig-23", count: 2,
                altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 20 }),
                deployment: Object.freeze({ mapIndex: 0, zone: "edge" }),
                weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }), rh: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
            Object.freeze({ side: "player2", aircraftType: "f-16", count: 2,
                altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 10 }),
                deployment: Object.freeze({ mapIndex: 2, zone: "edge" }),
                weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 4 }) }) })
        ]),
        victoryText: "苏联方面只需击落 1 架以上的巴基斯坦飞机，不论己方被击落或损伤都获胜。巴基斯坦则需要保证己方 1 架都不被击落，并且击落或损伤苏联空军全部飞机才能获胜。其他情况判为平局。",
        historical: "1988年，巴基斯坦与苏联在阿富汗战争期间发生多次空战。9月12日，6 架苏联米格-23MLD 侵入巴基斯坦领空，巴基斯坦两架 F-16 升空拦截，巴方在巴阿边界的巴境内找到了一架米格-23MLD 的残骸。此次空战后巴基斯坦获得美国援助的 40 架 F-16，显著提升了对苏实力。苏联空军后续仍持续轰炸巴基斯坦境内目标，双方空战持续到 1989 年。",
        // 规则书 剧本13 (5)(1)
        scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
        victory: Object.freeze({ timing: "turn_limit", conditions: Object.freeze([
              // 规则 13(5)：苏联击落 1 架以上巴基斯坦飞机即胜（不论己方损失）
              Object.freeze({ result: "player1", message: "苏联空军获胜：击落 1 架以上巴基斯坦飞机", all: Object.freeze([
                  Object.freeze({ type: "enemy_destroyed_at_least", side: "player1", count: 1 })
              ]) }),
              // 规则 13(5)：巴基斯坦需「保证己方飞机不被击落 1 架，且击落或损伤苏联空军全部飞机」
              //   原来写成"击落 2 架 + 己方无损"，把"损伤也算"漏掉了 ——
              //   打伤敌机不算数，玩家明明打赢了却判平局 ✗
              Object.freeze({ result: "player2", message: "巴基斯坦空军获胜：自身未被击落，且击落或损伤苏联空军全部飞机", all: Object.freeze([
                  Object.freeze({ type: "own_losses_less_than", side: "player2", count: 1 }),
                  Object.freeze({ type: "enemy_hit_all", side: "player2" })
              ]) })
          ]), fallback: "draw" })
    }),
    "linebacker": Object.freeze({
        id: "linebacker", number: 3, name: "后卫行动", turnLimit: 25,
        maps: Object.freeze([
            Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 })
        ]),
        boundaryRules: Object.freeze({ default: "exit" }),
        roles: Object.freeze({ player1: "Red", player2: "Blue" }),
        sides: Object.freeze({
            player1: Object.freeze({ faction: "北越空军" }),
            player2: Object.freeze({ faction: "美国空军" })
        }),
        forces: Object.freeze([
            Object.freeze({ side: "player1", aircraftType: "mig-21", count: 2,
                altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }),
                deployment: Object.freeze({ mapIndex: 0, zone: "edge" }),
                weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
            Object.freeze({ side: "player1", aircraftType: "mig-19", count: 2,
                altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }),
                deployment: Object.freeze({ mapIndex: 0, zone: "edge" }),
                weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
            Object.freeze({ side: "player2", aircraftType: "f-4", count: 4,
                variant: Object.freeze({ id: "f-4j", nameZh: "F-4J战斗机", nameEn: "F-4J Phantom II" }),
                overrides: Object.freeze({ gunDisabled: true }),
                altitude: Object.freeze({ mode: "choice", min: 15, max: 22 }),
                deployment: Object.freeze({ mapIndex: 2, zone: "anywhere" }),
                weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 4 }), rh: Object.freeze({ family: "us_early", quantity: 4 }) }) })
        ]),
        victoryText: "北越军只需把 2 架毫发无损的飞机从地图 C 的右侧飞离地图，即视为获胜 —— 这个方向有美军的攻击队，也就是说米格战斗机突破防线、把处于轰炸状态的攻击机逼入危机。即使没达成这个条件，只要北越军击落的敌机数大于等于被击落的己方飞机数，也算胜利。其他情况判定美军获胜。",
        historical: "越南，1972年12月。越战后期的后卫行动是美军正式对北越发起的轰炸行动。攻击队一般由 40 架以上的飞机组成，为了应对米格战斗机的威胁还配备了足够的护卫战斗机。本剧本重现的是试图袭击美军攻击队的米格战斗机，与试图阻止它们的、被称为 MiGCAP 的护卫战斗机之间的空战。",
        // 规则书 剧本3 (5)(1)
        scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
        victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
            Object.freeze({ result: "player1", message: "北越空军完成撤离任务并获胜", all: Object.freeze([
                Object.freeze({ type: "own_exited_at_least", side: "player1", count: 2, undamaged: true, mapIndex: 2, edge: "right" })
            ]) }),
            Object.freeze({ result: "player2", message: "美国空军获胜", all: Object.freeze([
                Object.freeze({ type: "enemy_destroyed_at_least", side: "player2", count: 2 })
            ]) })
        ]), fallback: "draw" })
    })
,
        "rolling-thunder": Object.freeze({
            id: "rolling-thunder", number: 2, name: "滚雷行动", turnLimit: 25,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 剧本2：美军到第2回合为止不能变高度
            turnRestrictions: Object.freeze({ player2: Object.freeze({ noAltitudeChangeUntilTurn: 3 }) }),
            // 剧本2：随时可扔，必须二机同时
            bomberRules: Object.freeze({ canDrop: true, together: true }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "北越军" }),
                player2: Object.freeze({ faction: "美军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-21", count: 1, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 23 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge", entryTurn: 3 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player1", aircraftType: "mig-19", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 23 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge", entryTurn: 3 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-4", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 12 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 4 }), rh: Object.freeze({ family: "us_early", quantity: 4 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-105", count: 2, bomber: true, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) })
            ]),
            scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
            // 「美军玩家将处于轰炸武装的 2 架 F-105 从地图 C 右侧移动到地图外，
            //   且被击落的 F-4 在 1 架以内，则获胜」
            victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
                Object.freeze({ result: "player2", message: "美军把 2 架 F-105 从地图 C 右侧撤出", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player2", aircraftType: "f-105", mapIndex: 2, edge: "right", count: 2 })
                ]) })
            ]), fallback: "score" }),
            historical: "（越南，1967 年 3 月）美军部署滚雷行动，意在通过空中攻击切断北越军队补给网；F-105 雷公在 F-4 鬼怪护卫下攻击桥梁，北越军派出含新型 MiG-21 的编队在地面雷达预警下迎击，使编入笨重轰炸机的美军部队陷入危机。",
            victoryText: "美军玩家将处于轰炸武装的 2 架 F-105 从地图 C 右侧移动到地图外，且被击落的 F-4 在 1 架以内，则获胜。或者，在美方没有任何飞机单位被击落的情况下，击落了 2 架以上敌机，也可判定美方获胜。其他情况都算作北越军玩家获胜。",
            specialRules: "2 架 F-105 都处于轰炸武装（参考 9.0（2））移动力减 1。美军玩家随时可以解除轰炸状态（扔掉炸弹），但如果要解除，必须二机同时进行。解除轰炸状态后，飞行状态就可以切换到急速爬升、急速下降和急速回旋。美军所有军机到第 2 回合为止都可以进行回旋，但无法变更高度层。第 3 回合开始取消限制。\n【剧本变体】滚雷行动作战时美空军的 F-4 并没搭载 C 或者 D 型机炮。可以装备外挂机炮，但是不会几架飞机都装备，因为会阻碍机动性。此外，北越军的 MiG-19 并不是通常装备。如果相比游戏平衡性更重视史实的玩家，可以将 F-4 的机炮弹药设置为 0，MiG-19 换成 MiG-17（武装只有机炮没有导弹）作为替换来进行游戏。",
            bookPage: 12
        }),
        "falklands-harrier": Object.freeze({
            id: "falklands-harrier", number: 4, name: "海鹞出击", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }) ]),
            // 剧本 4 海鹞出击：没提飞出怎么处理 -> 规则 3.2 默认补地图
            boundaryRules: Object.freeze({ default: "extend" }),
            // 剧本4：海鹞的响尾蛇L 是全向弹
            combatRules: Object.freeze({ allAspectHs: ["player1"] }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "英军" }),
                player2: Object.freeze({ faction: "阿根廷军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "harrier", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mirage-5", count: 4, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 25 }), deployment: Object.freeze({ mapIndex: 1, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "france", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 4, damaged: 2 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "（福克兰群岛，1982 年 5 月）英阿争端演变为武装斗争；5 月 1 日阿根廷空军的幻影战斗机对英军机动部队发起制空战斗，英军无敌级航空母舰的海鹞战斗机随即迎战，这也是英国引以为傲的 VTOL 机首战。",
            victoryText: "游戏结束时，英军方面每击落 1 架幻影战斗机可获得 2 分，造成损伤则获得 1 分。阿根廷方面每击落 1 架海鹞战斗机可获得 4 分，造成损伤则获得 2 分。得分较多的玩家获胜。同分则判定平局。",
            specialRules: "海鹞战斗机搭载的导弹是最新的响尾蛇 L。这种导弹可以从任意方位对敌机发射。因此，只要敌机在本机的前方区域，不管本机位于敌机的哪一个方位（即使不在后方区域）都可以发射导弹（参考 14.1）。但是，高度层的限制不变。此外，如果在后方区域以外发射，命中判定时的骰子点数需要 +3。",
            bookPage: 14
        }),
        "bekaa-valley": Object.freeze({
            id: "bekaa-valley", number: 5, name: "贝卡高原", turnLimit: 25,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            // 剧本 5 贝卡高原：没提飞出怎么处理 -> 规则 3.2 默认补地图（3 张已用满，补不出则按脱离）
            boundaryRules: Object.freeze({ default: "extend" }),
            // 剧本5：以军响尾蛇L 全向弹
            combatRules: Object.freeze({ allAspectHs: ["player2"] }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "叙利亚军" }),
                player2: Object.freeze({ faction: "以色列军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-23", count: 4, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }), rh: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-15", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 4 }), rh: Object.freeze({ family: "us_mature", quantity: 4 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-16", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 4 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
            victory: Object.freeze({
                  timing: "turn_limit",
                  fallback: "draw",
                  conditions: Object.freeze([
                      Object.freeze({ result: "player1", message: "叙利亚军获胜：击落 2 架以上以色列飞机",
                          all: Object.freeze([Object.freeze({ type: "enemy_destroyed_at_least", side: "player1", count: 2 })]) }),
                      Object.freeze({ result: "player2", message: "以色列军获胜：自身被击落少于 2 架，且击落或损伤叙利亚军全机",
                          all: Object.freeze([
                              Object.freeze({ type: "own_losses_less_than", side: "player2", count: 2 }),
                              Object.freeze({ type: "enemy_hit_all", side: "player2" })
                          ]) })
                  ])
              }),
            historical: "（黎巴嫩，1982 年 6 月）贝卡高原上空发生的空前绝后的大型空战；不到 1 小时内以色列、叙利亚双方共有 150 架以上飞机在狭窄空域混战。战场邻近叙利亚本土且有高原 SAM 援护，叙军占地利，但以军的战斗机、导弹性能与被誉世界第一的飞行员技能都是压倒性的。",
            victoryText: "叙利亚方面只需击落 2 架以上的以色列飞机，不论己方受到多少损害都算胜利。而以色列一方则需要保证己方飞机不被击落大于等于 2 架，且击落或损伤叙利亚军全机才算胜利。此外判定为平局。",
            specialRules: "以色列军的战机搭载的 HS 导弹是响尾蛇 L。适用剧本 4 的特殊规则「(6) 特殊规则」。\n【注：所指为剧本 4「海鹞出击」的 (6) 特殊规则原文——海鹞战斗机搭载的导弹是最新的响尾蛇 L。这种导弹可以从任意方位对敌机发射。因此，只要敌机在本机的前方区域，不管本机位于敌机的哪一个方位（即使不在后方区域）都可以发射导弹（参考 14.1）。但是，高度层的限制不变。此外，如果在后方区域以外发射，命中判定时的骰子点数需要 +3。】",
            bookPage: 15
        }),
        "ogaden-war": Object.freeze({
            id: "ogaden-war", number: "6", name: "欧加登战争（两虎相争）", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 剧本6：扔弹那回合不能爬升
            combatRules: Object.freeze({ dropBombsBlocksClimb: true }),
            // 剧本6：第2回合起可扔
            bomberRules: Object.freeze({ canDrop: true, fromTurn: 2 }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "埃塞俄比亚空军" }),
                player2: Object.freeze({ faction: "索马里空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "f-5", count: 2, altitude: Object.freeze({ mode: "choice", min: 18, max: 23, sameForForce: true }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-21", count: 4, bomber: true, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 15 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", edgeWithin: 3, fixedHeading: 3 }), weapons: Object.freeze({  }) })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            // 剧本 6「索马里一方从地图 B 右侧离开的每架己方轰炸机计 4 分」
            exitScoring: Object.freeze([
                Object.freeze({ side: "player2", aircraftType: "mig-21", mapIndex: 1, edge: "right",
                    undamaged: 4, damaged: 4,
                    bombing: true, note: "索马里轰炸武装从地图 B 右侧离开，每架 4 分" })
            ]),
            victory: Object.freeze({ timing: "turn_limit", conditions: Object.freeze([
                // 规则原文：「直到游戏结束为止，索马里一方都没有一架轰炸机从地图B右侧离开的话，
                // 那么不论VP如何，都判定埃塞俄比亚一方获胜。」
                // 这是**反向**条件（一架都没出去才成立），原来只有 own_exited_at_least，表达不了 ✗
                Object.freeze({ result: "player1", onlyAtEnd: true, message: "索马里一架轰炸机都没能从地图 B 右侧脱离，埃塞俄比亚获胜", all: Object.freeze([
                    Object.freeze({ type: "own_exited_none", side: "player2", aircraftType: "mig-21", mapIndex: 1, edge: "right", bombing: true })
                ]) })
            ]), fallback: "score" }),
            historical: "1977年埃塞俄比亚与索马里因欧加登地区归属爆发战争，索马里军大举入侵，埃塞俄比亚空军在以色列帮助下以F-5E在开战初期击落至少8架MiG-21并掌握制空权。",
            victoryText: "双方每击落一架敌机得2分。游戏结束时，地图上每架处于损伤状态的敌机计1分。索马里一方从地图B右侧离开的每架己方轰炸机计4分。\n直到游戏结束为止，索马里一方都没有一架轰炸机从地图B右侧离开的话，那么不论VP如何，都判定埃塞俄比亚一方获胜。除此之外，由游戏结束时总分更多的一方获胜。如果同分，则判定索马里一方获胜。",
            specialRules: "游戏开始时，索马里军的MiG-21为了对地攻击，都处于轰炸武装状态。轰炸武装状态中的战斗机无法进行左右急速回旋、急速爬升、急速下降，且因为轰炸武装的限制【9.0（2）】移动力减1。第2回合开始，各个飞机单位可以解除轰炸武装，但在该回合不能采取爬升和急速爬升的飞行姿势。",
            bookPage: 16
        }),
        "two-birds-one-stone": Object.freeze({
            id: "two-birds-one-stone", number: "7-1", name: "一石三鸟", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            // 书里这个剧本**没有任何**"可以飞出地图"的条款（只有"从地图A左侧 00XX 列开始 5 格内配置"），
            // 而胜利条件也不认脱出。原来给 exit，等于允许单程飞离、还什么好处都没有 ✗
            // 按规则 3.2 的一般规定（图不够就补图）改成 extend。
            boundaryRules: Object.freeze({ default: "extend" }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "伊拉克空军" }),
                player2: Object.freeze({ faction: "伊朗空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-23", count: 4, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnFromLeftWithin: 5, friendlyWithin: 2 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 4 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-14", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 25 }), deployment: Object.freeze({ mapIndex: 2, zone: "anywhere" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }), rh: Object.freeze({ family: "us_mature", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 3, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 3, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1980年爆发的两伊战争中双方空军长期对峙；本剧本重现1981年1月7日据称伊朗F-14以1发不死鸟导弹击落3架MiG-23的空战。",
            victoryText: "伊朗一方每击落1架敌机得2分，伊拉克一方得3分。在游戏结束时，每架损伤状态的敌机可得1分。\n最终回合结束时，如果地图上没有敌机，那么己方飞机还留在地图上的玩家立即获得胜利。此外，在游戏结束之前，如果伊拉克军机没能进入地图C，则判定伊朗一方胜利。\n游戏结束前，伊朗一方没有击落／损伤任何伊拉克飞机时，伊拉克一方获胜。\n双方都未达成胜利条件时，以得分判定胜负。同分为平局。",
            specialRules: "",
            bookPage: 17
        }),
        "iran-black-day": Object.freeze({
            id: "iran-black-day", number: "7-2", name: "伊朗空军的黑色之日", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "伊朗空军" }),
                player2: Object.freeze({ faction: "沙特阿拉伯空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "f-4", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 25 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnFromLeftWithin: 5 }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 4 }), rh: Object.freeze({ family: "us_early", quantity: 4 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-15", count: 2, altitude: Object.freeze({ mode: "choice", min: 0, max: 37, bookText: "任意高度，相同或不同都可以" }), deployment: Object.freeze({ mapIndex: 2, zone: "anywhere" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 4 }), rh: Object.freeze({ family: "us_mature", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 4, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 4, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", conditions: Object.freeze([
                // 规则原文：「在游戏结束之前，只要有1架伊朗军飞机从地图C右侧离开地图，
                // 则判定伊朗一方胜利。」—— 原来只有得分兜底，这条根本没实现 ✗
                Object.freeze({ result: "player1", message: "伊朗空军有飞机从地图 C 右侧脱离", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player1", mapIndex: 2, edge: "right", count: 1 })
                ]) })
            ]), fallback: "score" }),
            historical: "1984年6月5日，沙特阿拉伯空军的F-15在E-3空中预警机（AWACS）警戒下，用麻雀导弹击落了2架入侵领空的伊朗空军F-4战斗机。",
            victoryText: "伊朗一方每击落1架敌机得4分，沙特一方得2分。在游戏结束时，每架损伤状态的敌机可为己方得1分。\n最终回合结束时，如果地图上没有敌机，那么己方飞机还留在地图上的玩家立即获得胜利。此外，在游戏结束之前，只要有1架伊朗军飞机从地图C右侧离开地图，则判定伊朗一方胜利。\n游戏结束前，沙特一方没有击落／损伤任何伊朗飞机时，伊朗一方获胜。\n双方都未达成胜利条件时，以得分判定胜负。同分为平局。",
            specialRules: "",
            bookPage: 18
        }),
        "indo-pak-1971": Object.freeze({
            id: "indo-pak-1971", number: "8", name: "第三次印巴战争", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 印度方先初设
            deployFirst: "player2",
            // 剧本 8：印度方全部单位在轰炸机公开前都吃轰炸限制（移动力-1）
            hiddenBombers: Object.freeze(["player2"]),
            // 剧本8：攻击轰炸机骰点-1
            combatRules: Object.freeze({ bomberDefenseModifier: -1 }),
            // 剧本8：书里没提可扔
            bomberRules: Object.freeze({ canDrop: false }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "巴基斯坦空军" }),
                player2: Object.freeze({ faction: "印度空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-19", count: 2, altitude: Object.freeze({ mode: "choice", relativeTo: "player2", spread: 10, sameForForce: true }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-21", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 1, zone: "anywhere", columnFromRightWithin: 5, friendlyWithin: 3, fixedHeading: 6 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-21", count: 2, bomber: true, hiddenBomber: true, altitude: Object.freeze({ mode: "same_as_previous" }), deployment: Object.freeze({ mapIndex: 1, zone: "anywhere", columnFromRightWithin: 5, friendlyWithin: 3, fixedHeading: 6 }), weapons: Object.freeze({  }) })
            ]),
            scoring: Object.freeze({ destroyed: 3, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 3, damaged: 1 }), player2: Object.freeze({ destroyed: 3, damaged: 1 }) }) }),
            // 「印度方的轰炸武装 MiG-21 有两架，从地图 A 的 00XX 列开始
            //   往地图外移动出去时获得胜利」
            victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
                Object.freeze({ result: "player2", message: "印度轰炸型 MiG-21 从地图 A 西侧脱出", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player2", aircraftType: "mig-21", mapIndex: 0, edge: "left", bombing: true, count: 1 })
                ]) })
            ]), fallback: "score" }),
            historical: "1971年第三次印巴战争中，印度空军的新机型MiG-21与巴基斯坦空军的J-6（中国版MiG-19）交战；本剧本重现巴方J-6搭载美制响尾蛇导弹（AIM-9B）击落敌机的典型战例。",
            victoryText: "双方每击落一架敌机得3分。游戏结束时，地图上每架处于损伤状态的敌机计1分。\n任何一方在任意回合结束时将对手全机除去时立刻获得胜利。\n印度方的轰炸武装MiG-21有两架，从地图A的00XX列开始往地图外移动出去时获得胜利。此外，某个回合开始时巴基斯坦方被击落1架敌机，而轰炸武装的MiG-21从地图A的左侧格子边移动到地图外时获得胜利。\n巴基斯坦方在己方没有出现损伤时，击落2架轰炸武装的MiG-21时立刻胜利。此外，在每个回合开始时搭载导弹的MiG-21被击落1架，此时获得胜利。\n双方都未达成胜利条件时，以得分判定胜负。同分为平局。",
            specialRules: "游戏开始时，印度方2架MiG-21装备了对地攻击的轰炸装备（参考9.0（2））。轰炸机状态中的飞机无法进行左右急速回旋、急速爬升、急速下降，移动力减1。攻击此飞机时判定骰点-1。\n这个剧本轰炸装备无法扔掉，到剧本结束时一直挂着轰炸装备。\n印度方在游戏开始前，秘密写下装备轰炸装备的飞机编号。游戏开始时所有飞机都搭载导弹（轰炸机的导弹为假的）。在印度方希望的时间点或者在剧本开始后执行最初的攻击时，印度方将其公开。\n到轰炸机公开为止，印度方全部的单位都受到轰炸机的限制，移动力-1。因此印度方攻击时必须公开谁是轰炸机。\n注：巴基斯坦的J-6是可以装备美制响尾蛇的机体。因此不使用机体数据的苏联产HS导弹，而使用美制早期型HS导弹进行攻击。",
            bookPage: 19
        }),
        "angola-civil-war": Object.freeze({
            id: "angola-civil-war", number: "9", name: "安哥拉内战", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 安哥拉方先行配置
            deployFirst: "player1",
            // 剧本9：遭首攻后可扔
            bomberRules: Object.freeze({ canDrop: true, afterFirstHit: true }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "安哥拉空军及古巴空军安哥拉派遣部队" }),
                player2: Object.freeze({ faction: "南非空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-17", count: 2, bomber: true, altitude: Object.freeze({ mode: "fixed", level: 20 }), deployment: Object.freeze({ mapIndex: 1, zone: "anywhere", columnFromLeftWithin: 5, friendlyWithin: 3 }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player1", aircraftType: "mig-23", count: 1, altitude: Object.freeze({ mode: "choice", min: 20, max: 30 }), deployment: Object.freeze({ mapIndex: 2, zone: "edge:right", conditionalEntry: "enemy_entered_map", triggerMapIndex: 1 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 4 }), rh: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mirage-f1", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 17 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left", fixedHeading: 3, optionalUpgrade: Object.freeze({ kind: "rh", family: "france", quantity: 2, perSide: 1 }) }), weapons: Object.freeze({ hs: Object.freeze({ family: "france", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            // 「安哥拉方 MiG-17 轰炸武装状态从地图 A 的左侧（格子 00XX 列）移动出地图，
            //   每 1 架获得 2 分」—— 出图方向是地图 A 的西边（列 00XX）
            exitScoring: Object.freeze([
                Object.freeze({ side: "player1", aircraftType: "mig-17", mapIndex: 0, edge: "left",
                    undamaged: 2, damaged: 2,
                    bombing: true, note: "MiG-17 轰炸武装从地图 A 左侧移出，每架 2 分" })
            ]),
            victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
                // 「MiG-17 轰炸武装的 2 机都移动出地图外的话安哥拉方速胜」
                Object.freeze({ result: "player1", message: "安哥拉方速胜：2 架轰炸武装 MiG-17 全部脱离", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player1", aircraftType: "mig-17", mapIndex: 0, edge: "left", bombing: true, count: 2 })
                ]) })
            ]), fallback: "score" }),
            historical: "1975年安哥拉独立后陷入内战，南非、苏联与古巴相继介入；南非空军的幻影F1与安哥拉／古巴方的MiG-23在长期冲突中多次空战，双方均有击落记录。",
            victoryText: "双方每击落一架敌机得2分。游戏结束时，地图上每架处于损伤状态的敌机计1分。此外，安哥拉方MiG-17轰炸武装状态从地图A的左侧（格子00XX列）移动出地图，每1架获得2分。MiG-17轰炸武装的2机都移动出地图外的话安哥拉方速胜。\n任何一方在任意回合结束时将对手全机除去时立刻获得胜利。\n南非方在第10回合结束时将MiG-17单位2机都除去的话获得胜利。但是在第10回合结束时，安哥拉的轰炸武装MiG-17在地图上存在的话，南非方自动败北。\n最终回合结束时南非方单位一个都没被击落的话南非方获胜。\n最终回合结束时安哥拉方击落南非1架飞机，损伤另一架的话安哥拉方获胜。\n双方都达成胜利条件或都未达成胜利条件时，以得分判定胜负。同分为平局。",
            specialRules: "游戏开始时安哥拉的2架MiG-17装备了对地攻击的轰炸装备（参考9.0（2））。轰炸机状态中的飞机无法进行左右急速回旋、急速爬升、急速下降，移动力减1。攻击轰炸武装的飞机时判定骰点-1。\n安哥拉方可以在遭到最初攻击的之后任意回合的回合开始时将轰炸武装扔掉。只要喊扔立刻生效。地图上存在的轰炸武装负面效果立刻消除。但是需要注意的是安哥拉方宣告了扔掉轰炸武装后，无法从地图A左侧离开地图来得分了。",
            bookPage: 20
        }),
        "indo-pak-1965": Object.freeze({
            id: "indo-pak-1965", number: 10, name: "第二次印巴战争", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }) ]),
            boundaryRules: Object.freeze({ default: "forbidden" }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "巴基斯坦空军" }),
                player2: Object.freeze({ faction: "印度空军" })
            }),
            forces: Object.freeze([
                    // 书里：「有 1 架搭载 2 枚 HS 导弹（美国产初期型）」—— 哪一架由玩家定，所以拆成 1+1
                    Object.freeze({ side: "player1", aircraftType: "f-86", count: 1, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 10 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMax: 16, friendlyWithin: 3 }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }) }),
                    Object.freeze({ side: "player1", aircraftType: "f-86", count: 1, altitude: Object.freeze({ mode: "same_as_previous" }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMax: 16, friendlyWithin: 3 }), weapons: Object.freeze({}) }),
                    Object.freeze({ side: "player2", aircraftType: "gnat", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 10 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMin: 17, columnMax: 17 }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player1", aircraftType: "f-86", count: 1,
                        altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 10 }),
                        deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMax: 1, conditionalEntry: true }),
                        weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }),
                        reinforcement: "己方有 1 架被击落的回合结束时掷骰，该回合数后登场；格子列 0000~0018" }),
                    Object.freeze({ side: "player1", aircraftType: "f-86", count: 1,
                        altitude: Object.freeze({ mode: "same_as_previous" }),
                        deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMax: 1, conditionalEntry: true }),
                        weapons: Object.freeze({}),
                        reinforcement: "己方有 1 架被击落的回合结束时掷骰，该回合数后登场；格子列 0000~0018" }),
                    Object.freeze({ side: "player2", aircraftType: "gnat", count: 2,
                        altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 10 }),
                        deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMin: 17, columnMax: 17, conditionalEntry: true }),
                        weapons: Object.freeze({}),
                        reinforcement: "己方有 1 架被击落的回合结束时掷骰，该回合数后登场；格子列 1600~1618" })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1965年8月巴基斯坦系武装势力入侵喀什米尔为开端引发印巴全面战争，漫长国境线各处双方互相入侵并展开激烈空战；本剧本再现当时只有巴基斯坦装备的带空空导弹的F-86与印度空军蚊蚋（Gnat）的空战（当时气候导致导弹命中率极低，基本是二战以来的用机炮的狗斗战）。",
            victoryText: "任何一方在任意回合结束时将对手全机除去时立刻获得胜利。\n双方都未达成胜利条件时，以得分判定胜负。同分为平局。\n双方每击落一架敌机得 2 分。最终回合结束时，地图上每架处于损伤状态的敌机计 1 分。此外，对手的增援在地图上登场时自动获得 1 分。",
            specialRules: "1. 受这个地区高温高湿影响，巴基斯坦方的空空导弹命中判定的基准值一直处于 -2 状态。例如，距离 8～10 的基准值为 2 了。\n2. 这个剧本巴基斯坦方在进行空空导弹攻击时，目标的印度飞机的飞行状态标记在『右或者左回旋』时，空空导弹的基准值为 -1。同样飞行状态标记在『右或者左急回旋』时，空空导弹的基准值为 -2。这个修正不受飞行状态标记的上升状态影响。\n3. 上面 2 条修正累计处理。\n4. 双方都无法移动出地图。移动结束时如果飞机处于地图外则被除去，出去的单位无法再回到地图内（成为得分对象）。",
            bookPage: 21
        }),
        "kinmen-1967": Object.freeze({
            id: "kinmen-1967", number: 11, name: "金门岛上空 1967", turnLimit: 25,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 书里写「（双方合意才能使用）」-> 不勾 optional_ace 时 applyScenarioOptions 会把它删掉
        aces: Object.freeze({ player1: 1, player2: 2 }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "中国人民解放军空军" }),
                player2: Object.freeze({ faction: "台湾地区武装" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-19", count: 4, altitude: Object.freeze({ mode: "base_spread", dice: 2, sides: 6, modifier: 3, min: 5, max: 15, spread: 1 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-104", count: 4, altitude: Object.freeze({ mode: "capped_roll", dice: 3, sides: 6, take: "max", capBySide: "player1", min: 1, max: 6 }), deployment: Object.freeze({ mapIndex: 2, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 10, damaged: 0, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 10, damaged: 0 }), player2: Object.freeze({ destroyed: 8, damaged: 0 }) }) }),
            // 「中国人民解放军空军无损伤的 J-6 从地图 C 方向每脱出 1 架得 5 分，
            //   损伤状态的 J-6 每脱出 1 架得 3 分。击落 F-104 的话每架 10 分。」
            // 注：书里 J-6 用 MiG-19 的卡（规则 15.3），所以机型写 mig-19
            exitScoring: Object.freeze([
                // 书里是「从地图 C **➡️ 方向**」—— 具体一条边，不是"任意边都算"。
                // 原来没写 edge，从地图 C 左侧飞出去也照样给 5 分 ✗
                Object.freeze({ side: "player1", aircraftType: "mig-19", mapIndex: 2, edge: "right",
                    undamaged: 5, damaged: 3,
                    note: "J-6（用 MiG-19 卡）从地图 C 右侧脱出：无伤 5 分 / 有伤 3 分" })
            ]),
            // 书里的最后一条：「最后回合结束后留在地图上的 J-6 每一架掷出 1 个骰子，
            // 点数 1 或者 2 的话台湾地区武装得 2 分。这表示飞机油料耗尽坠毁。」
            // 只在**结算那一刻**掷（applyEndOfGameRolls），不能放进实时比分里。
            endOfGameRolls: Object.freeze([
                Object.freeze({ side: "player1", aircraftType: "mig-19", awardTo: "player2", points: 2,
                    dice: 1, successAtMost: 2,
                    note: "末回合后仍在图上的 J-6 每架掷 1 骰，1 或 2 点表示油尽坠毁" })
            ]),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "对中国大陆本土进行反复侦察的台湾地区武装，遭遇J-6战机紧急出击对应，但一些J-6追踪过深进入金门岛上空，此时轮到台湾地区武装的F-104G紧急出击。",
            victoryText: "中国人民解放军空军无损伤的 J-6 从地图 C 方向每脱出 1 架得 5 分，损伤状态的 J-6 每脱出 1 架得 3 分。击落 F-104 的话每架 10 分。\n台湾地区武装每击落 1 架 J-6 得 8 分。\n最后回合结束后留在地图上的 J-6 每一架掷出 1 个骰子，点数 1 或者 2 的话台湾地区武装得 2 分。这表示飞机油料耗尽坠毁。\n最终回合结束前台湾地区武装被击落 2 架 F-104 的话，无论台湾地区武装玩家获得几点都是中国人民解放军获胜。",
            specialRules: "（双方合意才能使用）F-104 中 2 架，J-6 中 1 架各自是王牌飞行员在操纵。\n双方玩家自由选择王牌乘坐哪架飞机并秘密记录。\n玩家使用王牌修正时向对手公开。\n王牌飞行员进行机炮攻击时骰点 -1。并且成为 HS 导弹和机炮攻击目标时，对手的骰点 +1。",
            bookPage: 22
        }),
        "wenzhou-1958": Object.freeze({
            id: "wenzhou-1958", number: 12, name: "温州空战 1958", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }) ]),
            boundaryRules: Object.freeze({ default: "forbidden" }),
            // 台湾地区武装先初设
            deployFirst: "player2",
            // 剧本12：每发导弹1D6，出6失效
            combatRules: Object.freeze({ missileMalfunction: 6 }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "中国人民解放军空军" }),
                player2: Object.freeze({ faction: "台湾地区武装" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "mig-17", count: 2,
                        altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 15 }),
                        deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", minimumEnemyDistance: 5 }),
                        weapons: Object.freeze({}) }),
                    // 剧本书 D 条：另外 2 机在第 3 回合从地图 A 的任意边缘进入
                    Object.freeze({ side: "player1", aircraftType: "mig-17", count: 2,
                        altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }),
                        deployment: Object.freeze({ mapIndex: 0, zone: "edge", entryTurn: 3, minimumEnemyDistance: 5 }),
                        weapons: Object.freeze({}) }),
                    Object.freeze({ side: "player2", aircraftType: "f-86", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 12 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", centerWithin: 1 }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-86", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_early", quantity: 2 }) }), entryTurn: 4 })
            ]),
            scoring: Object.freeze({ destroyed: 3, damaged: 1.5, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 3, damaged: 1.5 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1958年9月24日台湾地区武装24架F-86战斗机分两批向浙江沿海发起空袭，中国人民解放军空军部队升空拦截，爆发了温州湾空战；此次空战是世界上首次使用空对空导弹的实战，首次亮相的美国AIM-9『响尾蛇』导弹在此战中发挥了决定性作用。",
            victoryText: "最终回合结束时，台湾地区武装方每击落 1 架敌方战斗机可获得 2 分，造成损伤则获得 1 分。\n中国人民解放军空军方每击落 1 架敌方战斗机可获得 3 分，造成损伤则获得 1.5 分。得分较多的玩家获胜。同分则判定平局。",
            specialRules: "双方飞机都不能离开地图。由于导弹是最早期型号，所以发射导弹时，需要进行故障判定。（对每枚导弹发射时，掷出 1 个骰子，如果为 6，那么该导弹失效，移除游戏。如果是其他点数，那么该导弹正常使用。）",
            bookPage: 23
        }),
        "gulf-of-sidra-1981": Object.freeze({
            id: "gulf-of-sidra-1981", number: 14, name: "第一次锡德拉湾空战（TOP GUN）1981", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 剧本14：美军只有地图C能主动用导弹
            combatRules: Object.freeze({ missileMapsOnly: [2], missileBanLiftedBy: "player1" }),
            roles: Object.freeze({ player1: "Red", player2: "Blue" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "利比亚空军" }),
                player2: Object.freeze({ faction: "美国空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "su-22", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-14", count: 2, altitude: Object.freeze({ mode: "choice", min: 15, max: 22 }), deployment: Object.freeze({ mapIndex: 2, zone: "anywhere" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
            // 「利比亚军玩家只需将 2 个（可以损伤）飞机单位从地图 C 的右侧
            //   移动到地图范围以外，即视为立刻胜利」
            victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
                Object.freeze({ result: "player1", message: "利比亚 2 机从地图 C 右侧脱离", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player1", mapIndex: 2, edge: "right", count: 2 })
                ]) })
            ]), fallback: "score" }),
            historical: "1981年8月19日利比亚空军与美国海军航空兵在利比亚北部锡德拉湾水域爆发的军事对抗事件（1973年利比亚宣布锡德拉湾为领海后美国拒绝承认并持续在该海域军事演习）；当日利比亚两架Su-22进入美军演习区，美军F-14拦截，美方1分钟内发射导弹击落两架利比亚战机，空战以美军2:0获胜告终。",
            victoryText: "最终回合结束时，利比亚军玩家只需将 2 个（可以损伤）飞机单位从地图 C 的右侧移动到地图范围以外，即视为立刻胜利。击落 1 架美军飞机，也获得立刻胜利。其他情况都为美军玩家胜利。",
            specialRules: "美军交战规则：美军执行的是护航任务不是交战任务，所以美军飞机只有在地图 C 才能主动使用导弹攻击，地图 A 和地图 B 只能使用机炮攻击。但是，如果利比亚先向美机开火，那么美军就解除了导弹使用限制，在任意地图都可以使用导弹了。",
            bookPage: 25
        }),
        "eritrea-ethiopia-1999": Object.freeze({
            id: "eritrea-ethiopia-1999", number: 15, name: "埃厄空战", turnLimit: 15,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            // 剧本 15 埃厄空战：没提飞出怎么处理 -> 规则 3.2 默认补地图（3 张已用满）
            boundaryRules: Object.freeze({ default: "extend" }),
            // 厄立特里亚空军先初设
            deployFirst: "player2",
            // 剧本15：Su-27 的 R73 是全向弹
            combatRules: Object.freeze({ allAspectHs: ["player1"] }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "埃塞俄比亚空军" }),
                player2: Object.freeze({ faction: "厄立特里亚空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "su-27", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 4 }), rh: Object.freeze({ family: "ussr", quantity: 4 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-29", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 1, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }), rh: Object.freeze({ family: "ussr", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-29", count: 2, altitude: Object.freeze({ mode: "per_unit_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 2, zone: "edge", entryTurn: 4 }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }), rh: Object.freeze({ family: "ussr", quantity: 2 }) }), entryTurn: 4 })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1999 年至 2000 年埃塞俄比亚与厄立特里亚爆发大规模战争，同出一源的苏-27“侧卫”战机与米格-29“支点”战机在这场战争中展开殊死对决。",
            victoryText: "最终回合结束时，埃军方面每击落 1 架敌方飞机可获得 2 分，造成损伤则获得 1 分。厄军方面每击落 1 架敌军飞机可获得 2 分，造成损伤则获得 1。得分较多的玩家获胜。同分则判定平局。",
            specialRules: "Su-27 战斗机搭载的导弹是最新的 R73。这种导弹可以从任意方位对敌机发射。因此，只要敌机在本机的前方区域，不管本机位于敌机的哪一个方位（即使不在后方区域）都可以发射导弹。但是，高度层的限制不变。此外，如果在敌机后方区域以外发射，命中判定时的骰子点数需要 +3。",
            bookPage: 26
        }),
        "taiwan-strait-1996": Object.freeze({
            id: "taiwan-strait-1996", number: 16, name: "台海空战（假想剧本）1996", turnLimit: 25,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }), Object.freeze({ id: "C", mapIndex: 2 }) ]),
            // 剧本 16 台海空战：没提飞出怎么处理 -> 规则 3.2 默认补地图（3 张已用满）
            boundaryRules: Object.freeze({ default: "extend" }),
            // 剧本16：霹雳8 / 天剑1 都是全向弹
            combatRules: Object.freeze({ allAspectHs: ["player1", "player2"] }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "中国人民解放军空军" }),
                player2: Object.freeze({ faction: "台湾地区武装" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "j-8ii", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }), rh: Object.freeze({ family: "us_mature", quantity: 2 }) }) }),
                    Object.freeze({ side: "player1", aircraftType: "j-7", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-ck-1", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 2, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }), rh: Object.freeze({ family: "us_mature", quantity: 2 }) }) }),
                    Object.freeze({ side: "player2", aircraftType: "f-5", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 2, zone: "edge" }), weapons: Object.freeze({ hs: Object.freeze({ family: "us_mature", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 2, damaged: 1 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1996 年 3 月在台湾海峡和台湾附近海域进行了 4 次大规模的军事演习，显示了反分裂、反“台独”的坚定决心和强大能力。",
            victoryText: "最终回合结束后，台湾地区武装方每击落 1 架敌方战斗机可获得 2 分，造成损伤则获得 1 分。中国人民解放军空军方每击落 1 架敌方战斗机可获得 2 分，造成损伤则获得 1 分。得分较多的玩家获胜。同分则判定平局。",
            specialRules: "解放军使用的是霹雳 8，国军使用的是天剑 1 都是全向格斗弹。适用剧本 15 的特殊规则。\n注：解放军使用的是霹雳 8 和霹雳 11，都是基于西方技术的产品。国军的天剑 1 和天剑 2，都是基于美国技术的产品，类似于响尾蛇 L 和麻雀。（天剑 2 类似于麻雀是半主动弹，是当时的判断，假想剧本是基于当时的判断）",
            bookPage: 27
        }),
        "ep3-hainan-2001": Object.freeze({
            id: "ep3-hainan-2001", number: 17, name: "81192，请返航", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }) ]),
            boundaryRules: Object.freeze({ default: "exit" }),
            // 剧本 17：尾扰动格 + 碰撞判定（书里的 (6) 特殊规则 1~4 条）
            specialHazards: Object.freeze({
                wakeTurbulence: Object.freeze({ sourceAircraftType: "ep-3c", dice: 2, threshold: 6, altitudeDropPerTurn: 6, altitudeWindow: 1 }),
                collision: Object.freeze({ dice: 2, threshold: 8, altitudeDropPerTurn: 4 })
            }),
            // 剧本17：J-8II 禁止任何武装开火
            combatRules: Object.freeze({ noFiring: ["player2"] }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "美国空军" }),
                player2: Object.freeze({ faction: "中国人民解放军空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "ep-3c", count: 1, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "j-8ii", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:right" }), weapons: Object.freeze({ hs: Object.freeze({ family: "ussr", quantity: 2 }) }) })
            ]),
            scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
            victory: Object.freeze({
                  timing: "immediate_or_turn_limit",
                  fallback: "draw",
                  conditions: Object.freeze([
                      Object.freeze({ result: "player1", message: "美国空军获胜：无伤抵达中国领海基线",
                          all: Object.freeze([Object.freeze({ type: "own_reached_column", side: "player1", mapIndex: 1, columnFromRight: 5, undamaged: true })]) }),
                      // 规则原文：「从地图 B 的右侧移动出地图即为安全，获得平局。」
                      // 原来只有兜底的 fallback:"draw" —— 不管美军是飞出去还是被打下来，
                      // 时间一到都是平局，这条规则等于没写 ✗
                      Object.freeze({ result: "draw", message: "美军从地图 B 右侧脱离，判定平局",
                          all: Object.freeze([Object.freeze({ type: "own_exited_at_least", side: "player1", mapIndex: 1, edge: "right", count: 1 })]) })
                  ])
              }),
            historical: "2001 年 4 月 1 日上午，美国海军一架 EP-3C 电子侦察机抵中国海南岛东南海域上空侦察，中国海军航空兵派出 2 架 J-8II 战斗机监视拦截，美机突然转向致中方一架飞机坠毁，飞行员王伟牺牲，美机未经允许迫降海南岛陵水机场。",
            victoryText: "美军无伤穿越 B 地图右侧往左数 5 格的中国领海基线立刻胜利。中国空军阻止美军突破基线为胜利。\n当美军飞机发生撞击受伤时，每回合高度层自动下降 4，并且需要往中国领海基线飞行从地图 B 的右侧移动出地图即为安全，获得平局。否则中国人民解放军空军获胜。",
            specialRules: "1. EP-3C 左右侧后方 1 格，高度层 ±1 的格子为尾流扰动态，J-8II 闯入此格需要掷 2 个骰子，小于等于 6 则飞机受损伤，每回合高度层自动下降 6，需往领海基线方向 B 地图边缘撤退。当在地图内高度跌到 0 即坠海。\n2. J-8II 同高度飞机前后 2 格 EP-3C 无法主动进入。\n3. 当 EP-3C 进入到 J-8II 同格时需要进行碰撞判定。掷 2 个骰子，小于等于 8 时 J-8II 尾翼被撞掉，飞机坠海。美机亦受损，高度下降，每回合高度层自动下降 4。当在地图内高度跌到 0 即坠海。\n4. J-8II 不得主动进入 EP-3C 同格。如不得已被迫进入时同样需要进行碰撞判定，掷 2 个骰子，小于等于 8 时 J-8II 尾翼被撞掉，飞机坠海。美军飞机亦受损，高度下降，每回合高度层自动下降 4。当在地图内高度跌到 0 即坠海。",
            bookPage: 28
        }),
        "davis-down-1952": Object.freeze({
            id: "davis-down-1952", number: 18, name: "击落戴维斯", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }), Object.freeze({ id: "B", mapIndex: 1 }) ]),
            // 剧本 18 击落戴维斯：没提飞出怎么处理 -> 规则 3.2 默认补地图
            boundaryRules: Object.freeze({ default: "extend" }),
            // 同上，可选项
        aces: Object.freeze({ player1: 1, player2: 1 }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "美国空军" }),
                player2: Object.freeze({ faction: "中国人民志愿军空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "f-86", count: 4, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 25 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-15", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "anywhere", columnMin: 9, columnMax: 9, fixedHeading: 3 }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-15", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left", entryTurn: 5, friendlyWithin: 2 }), weapons: Object.freeze({  }), entryTurn: 5 })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 3, damaged: 1.5 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "抗美援朝战场上，1952 年 2 月 10 日志愿军空军第 4 师飞行员张积慧以“空中拼刺刀”精神将美军“喷气机王牌飞行员”戴维斯的 F-86 击落。",
            victoryText: "美军击伤 1 架 MiG-15 得 1 分，击落得 2 分。志愿军击伤 1 架 F86 得 1.5 分，击落得 3 分，击落戴维斯机得 4 分。\n最终回合结束后，得分较多的玩家获胜。同分则判定平局。",
            specialRules: "（双方合意才能使用）戴维斯和张积惠各自是王牌飞行员在操纵。双方玩家自由选择王牌乘坐哪架飞机并秘密记录。玩家使用王牌修正时向对手公开。王牌飞行员进行机炮攻击时骰点 -1。并且成为机炮攻击目标时，对手的骰点 +1。",
            bookPage: 29
        }),
        "hainan-1967": Object.freeze({
            id: "hainan-1967", number: 19, name: "1967 海南岛击落 F-4C", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }) ]),
            // 剧本 19：没写"不能飞出"，而是"美军从地图右侧离开即为胜利" -> 飞出 = 脱离
            boundaryRules: Object.freeze({ default: "exit" }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "美国空军" }),
                player2: Object.freeze({ faction: "中国人民解放军空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "f-4", count: 1, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 30 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player2", aircraftType: "mig-19", count: 2, altitude: Object.freeze({ mode: "fixed", level: 37, bookLevel: 40, bookNote: "书上写 2 机都为 40，超出高度表 0~37，疑似印刷错误" }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) })
            ]),
            scoring: Object.freeze({ destroyed: 0, damaged: 0 }),
            // 「最终回合结束后，美军从地图右侧离开即为胜利。除此之外中国空军胜利。」
            victory: Object.freeze({ timing: "immediate_or_turn_limit", conditions: Object.freeze([
                Object.freeze({ result: "player1", message: "美军从地图右侧脱离", all: Object.freeze([
                    Object.freeze({ type: "own_exited_at_least", side: "player1", mapIndex: 0, edge: "right", count: 1 })
                ]) })
            ]), fallback: "score" }),
            historical: "1967 年 6 月 26 日，美 1 架 F-4C 侵入海南岛东部领空，我海口 16 团 J-6 2 机紧急升空拦截，几次驱离后美机仍不断反复侵入，我方下令坚决打掉敌机，从高空对美机发动一次穿透式攻击，打掉了 F-4C。",
            victoryText: "最终回合结束后，美军从地图右侧离开即为胜利。除此之外中国空军胜利。",
            specialRules: "",
            bookPage: 30
        }),
        "hainan-1965": Object.freeze({
            id: "hainan-1965", number: 20, name: "1965 海南岛击落 F-4B", turnLimit: 20,
            maps: Object.freeze([ Object.freeze({ id: "A", mapIndex: 0 }) ]),
            // 剧本 20 1965 海南岛：没提飞出怎么处理 -> 规则 3.2 默认补地图
            boundaryRules: Object.freeze({ default: "extend" }),
            // 剧本20：中国空军不得首先开火；麻雀3补判
            combatRules: Object.freeze({ noFirstFire: ["player2"], sparrow3Reroll: true }),
            roles: Object.freeze({ player1: "Blue", player2: "Red" }),
            sides: Object.freeze({
                player1: Object.freeze({ faction: "美国空军" }),
                player2: Object.freeze({ faction: "中国人民解放军空军" })
            }),
            forces: Object.freeze([
                    Object.freeze({ side: "player1", aircraftType: "f-4", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:left" }), weapons: Object.freeze({  }) }),
                    Object.freeze({ side: "player1", aircraftType: "f-4", count: 2, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 20 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:right", entryTurn: 5, friendlyWithin: 2 }), weapons: Object.freeze({ rh: Object.freeze({ family: "us_early", quantity: 2 }) }), entryTurn: 5 }),
                    Object.freeze({ side: "player2", aircraftType: "mig-17", count: 4, altitude: Object.freeze({ mode: "shared_roll", dice: 1, sides: 6, modifier: 25 }), deployment: Object.freeze({ mapIndex: 0, zone: "edge:right" }), weapons: Object.freeze({  }) })
            ]),
            scoring: Object.freeze({ destroyed: 2, damaged: 1, perSide: Object.freeze({ player1: Object.freeze({ destroyed: 2, damaged: 1 }), player2: Object.freeze({ destroyed: 4, damaged: 2 }) }) }),
            victory: Object.freeze({ timing: "turn_limit", fallback: "score" }),
            historical: "1965 年 4 月 9 日，海南岛南部美军舰载机 F-4B 侵入我领海，中国空军紧急起飞 J-5 四机负责驱逐美机，但被命令不得首先开火；J-5 紧咬住 F-4B 尾部，来救援的美机慌乱开火发射导弹，被我军躲避后击中了前方被紧咬住的美机。",
            victoryText: "最终回合结束后，美军击伤 1 架 J-5 得 1 分，击落得 2 分。中国空军击伤 1 架 F-4B 得 2 分，击落得 4 分。得分高的一方获胜。同分则中国空军获胜。",
            specialRules: "1. 美军麻雀 3 RH 导弹在发射后，如未击中目标，则选择前方另一在射程范围内目标进行额外的 1 次命中判定。\n2. 中国空军不得首先开火。",
            bookPage: 30
        })
})

function getScenario(idOrName) {
    return scenarios[idOrName] || Object.values(scenarios).find(scenario => scenario.name === idOrName) || null
}
module.exports = { scenarios, getScenario }
