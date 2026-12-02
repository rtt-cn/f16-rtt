// ============================================================================
// f16-rtt 规则层 —— 生成文件，不要手改。
//
// 源文件：
//   data.js
//   data/aircraft-cards.js
//   data/scenarios.js
//   modules/boundary.js
//   modules/combat.js
//   modules/edge-brief.js
//   modules/flight-movement.js
//   modules/flight-state.js
//   modules/gun-combat.js
//   modules/hs-combat.js
//   modules/map-geometry.js
//   modules/radar.js
//   modules/rh-missile.js
//   modules/scenario-framework.js
//   modules/special-maneuvers.js
//   rules.src.js
//
// 重新生成：node E:/rtt/work/bundle_f16_rules.js E:/rtt/server/public/f16-rtt
//
// 为什么是这个形状：平台的复盘模式会把这份代码搬到浏览器里执行，它的
// 依赖加载器只认『从页面出发的相对路径』，嵌套的相对路径会解析错。把所有
// 依赖内联成一个文件，加载器就只需要取这一个文件，平台代码不用动。
//
// 内部调用一律用 __req(...)，文件里不出现原生的依赖调用写法 —— 加载器是用
// 正则扫源码找依赖的，扫到就会去取一个不存在的地址。
// ============================================================================

;(function () {
    "use strict"

    var __defs = {}, __loaded = {}
    function __def(name, factory) { __defs[name] = factory }
    function __req(name) {
        if (__loaded[name]) return __loaded[name].exports
        var mod = { exports: {} }
        __loaded[name] = mod
        var factory = __defs[name]
        if (!factory) throw new Error("缺少内联模块: " + name)
        factory(mod, mod.exports, __req)
        return mod.exports
    }

    // ---------- data.js ----------
    __def("data.js", function (module, exports, __req) {
        "use strict"

        var data = {
            "schema_version": 1,
            "altitude": {
                "min": 0,
                "max": 37,
                "meters_per_level": 200
            },
            "aircraft": {},
            "flight_states": {},
            "weapons": {},
            "combat_tables": {
                "gun": {
                    "gun_classes": [
                        "A",
                        "B",
                        "C",
                        "D",
                        "E",
                        "F",
                        "G"
                    ],
                    "aspects": [
                        "front",
                        "rear_side",
                        "rear"
                    ],
                    "entries": {
                        "A": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 9
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 5
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 3
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 11
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 4
                                }
                            ]
                        },
                        "B": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 2
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 9
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 3
                                }
                            ]
                        },
                        "C": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 6
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 2
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 8
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 2
                                }
                            ]
                        },
                        "D": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 2
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 8
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 5
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 3
                                }
                            ]
                        },
                        "E": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": null
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 6
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ]
                        },
                        "F": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": null
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 4
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 2
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 6
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ]
                        },
                        "G": {
                            "front": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 6
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 3
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": null
                                }
                            ],
                            "rear_side": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 8
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 5
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 3
                                }
                            ],
                            "rear": [
                                {
                                    "range": {
                                        "min": 0,
                                        "max": 0
                                    },
                                    "threshold": 10
                                },
                                {
                                    "range": {
                                        "min": 1,
                                        "max": 1
                                    },
                                    "threshold": 7
                                },
                                {
                                    "range": {
                                        "min": 2,
                                        "max": 2
                                    },
                                    "threshold": 5
                                }
                            ]
                        }
                    }
                },
                "hs": {
                    "missile_classes": [
                        "us_early",
                        "us_mature",
                        "ussr",
                        "france"
                    ],
                    "entries": {
                        "us_early": [
                            {
                                "range": {
                                    "min": 1,
                                    "max": 1
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 2,
                                    "max": 2
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 3,
                                    "max": 3
                                },
                                "threshold": 8
                            },
                            {
                                "range": {
                                    "min": 4,
                                    "max": 4
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 5,
                                    "max": 7
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 8,
                                    "max": 10
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 11,
                                    "max": 13
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 14,
                                    "max": 16
                                },
                                "threshold": null
                            },
                            {
                                "range": {
                                    "min": 17,
                                    "max": 20
                                },
                                "threshold": null
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": null
                                },
                                "threshold": null
                            }
                        ],
                        "us_mature": [
                            {
                                "range": {
                                    "min": 1,
                                    "max": 1
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 2,
                                    "max": 2
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 3,
                                    "max": 3
                                },
                                "threshold": 9
                            },
                            {
                                "range": {
                                    "min": 4,
                                    "max": 4
                                },
                                "threshold": 8
                            },
                            {
                                "range": {
                                    "min": 5,
                                    "max": 7
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 8,
                                    "max": 10
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 11,
                                    "max": 13
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 14,
                                    "max": 16
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 17,
                                    "max": 20
                                },
                                "threshold": 2
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": null
                                },
                                "threshold": 2
                            }
                        ],
                        "ussr": [
                            {
                                "range": {
                                    "min": 1,
                                    "max": 1
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 2,
                                    "max": 2
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 3,
                                    "max": 3
                                },
                                "threshold": 8
                            },
                            {
                                "range": {
                                    "min": 4,
                                    "max": 4
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 5,
                                    "max": 7
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 8,
                                    "max": 10
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 11,
                                    "max": 13
                                },
                                "threshold": 2
                            },
                            {
                                "range": {
                                    "min": 14,
                                    "max": 16
                                },
                                "threshold": null
                            },
                            {
                                "range": {
                                    "min": 17,
                                    "max": 20
                                },
                                "threshold": null
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": null
                                },
                                "threshold": null
                            }
                        ],
                        "france": [
                            {
                                "range": {
                                    "min": 1,
                                    "max": 1
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 2,
                                    "max": 2
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 3,
                                    "max": 3
                                },
                                "threshold": 8
                            },
                            {
                                "range": {
                                    "min": 4,
                                    "max": 4
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 5,
                                    "max": 7
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 8,
                                    "max": 10
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 11,
                                    "max": 13
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 14,
                                    "max": 16
                                },
                                "threshold": 2
                            },
                            {
                                "range": {
                                    "min": 17,
                                    "max": 20
                                },
                                "threshold": null
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": null
                                },
                                "threshold": null
                            }
                        ]
                    }
                },
                "rh": {
                    "missile_classes": [
                        "us_early",
                        "us_mature",
                        "ussr",
                        "france"
                    ],
                    "entries": {
                        "us_early": [
                            {
                                "range": {
                                    "min": 4,
                                    "max": 6
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 7,
                                    "max": 9
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 10,
                                    "max": 12
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 13,
                                    "max": 15
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 16,
                                    "max": 20
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": 25
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 26,
                                    "max": 30
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 31,
                                    "max": null
                                },
                                "threshold": 2
                            }
                        ],
                        "us_mature": [
                            {
                                "range": {
                                    "min": 4,
                                    "max": 6
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 7,
                                    "max": 9
                                },
                                "threshold": 8
                            },
                            {
                                "range": {
                                    "min": 10,
                                    "max": 12
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 13,
                                    "max": 15
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 16,
                                    "max": 20
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": 25
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 26,
                                    "max": 30
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 31,
                                    "max": null
                                },
                                "threshold": 3
                            }
                        ],
                        "ussr": [
                            {
                                "range": {
                                    "min": 4,
                                    "max": 6
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 7,
                                    "max": 9
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 10,
                                    "max": 12
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 13,
                                    "max": 15
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 16,
                                    "max": 20
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": 25
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 26,
                                    "max": 30
                                },
                                "threshold": 2
                            },
                            {
                                "range": {
                                    "min": 31,
                                    "max": null
                                },
                                "threshold": 2
                            }
                        ],
                        "france": [
                            {
                                "range": {
                                    "min": 4,
                                    "max": 6
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 7,
                                    "max": 9
                                },
                                "threshold": 7
                            },
                            {
                                "range": {
                                    "min": 10,
                                    "max": 12
                                },
                                "threshold": 6
                            },
                            {
                                "range": {
                                    "min": 13,
                                    "max": 15
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 16,
                                    "max": 20
                                },
                                "threshold": 5
                            },
                            {
                                "range": {
                                    "min": 21,
                                    "max": 25
                                },
                                "threshold": 4
                            },
                            {
                                "range": {
                                    "min": 26,
                                    "max": 30
                                },
                                "threshold": 3
                            },
                            {
                                "range": {
                                    "min": 31,
                                    "max": null
                                },
                                "threshold": 2
                            }
                        ]
                    }
                }
            },
            "maps": {},
            "scenarios": {},
            "map_spec": {
                "map_count": 3,
                "columns": 29,
                "rows_per_map": 18,
                "total_numbered_rows": 54,
                "total_numbered_hexes": 1566,
                "orientation": "flat_top",
                "horizontal_edges": true,
                "paper_coordinates": {
                    "format": "ccrr",
                    "column_min": 1,
                    "column_max": 29,
                    "column_direction": "left_to_right",
                    "row_min": 1,
                    "row_max": 18,
                    "row_direction": "top_to_bottom",
                    "odd_columns_shift": "down_half_hex"
                },
                "logical_coordinates": {
                    "system": "axial",
                    "map_index_base": 0,
                    "q_formula": "-paper_column",
                    "r_formula": "global_numbered_row - 1 + ceil(paper_column / 2)"
                },
                "stitching": {
                    "edge": "horizontal_long_edge",
                    "numbered_rows_are_continuous": true,
                    "seam_half_hexes_are_shared": true,
                    "duplicate_seam_hexes": false,
                    "horizontal_wrap": false
                }
            }
        }

        if (typeof module !== "undefined" && module.exports)
            module.exports = data

    })

    // ---------- data/aircraft-cards.js ----------
    __def("data/aircraft-cards.js", function (module, exports, __req) {
        "use strict";

        // Aircraft-card transcription from 机型表.pdf. Data only; no game-flow logic.
        (function (root, factory) {
            var cards = factory()
            if (typeof module !== "undefined" && module.exports)
                module.exports = cards
            else
                root.aircraft_cards = cards
        })(typeof globalThis !== "undefined" ? globalThis : this, function () {
            var rows = ["rapid_climb", "climb", "level", "dive", "rapid_dive"]
            var columns = ["sharp_left", "left", "straight", "right", "sharp_right"]

            function blankFlightTable() {
                var table = {}
                rows.forEach(function (row) {
                    table[row] = {}
                    columns.forEach(function (column) {
                        table[row][column] = {
                            movement: [],
                            altitudeChange: [],
                            turns: []
                        }
                    })
                })
                return table
            }

            function matrixReviewFields() {
                var fields = []
                rows.forEach(function (row) {
                    columns.forEach(function (column) {
                        fields.push("flightTable." + row + "." + column)
                    })
                })
                return fields
            }

            function missile(count) {
                return count === null ? null : { count: count, category: null }
            }

            function parseValues(token) {
                if (token === "-")
                    return []
                if (token === "0")
                    return [0]
                var sign = token.charAt(0) === "-" ? -1 : 1
                var digits = sign < 0 ? token.slice(1) : token
                return digits.split("").map(function (digit) { return sign * Number(digit) })
            }

            function parseMatrix(text) {
                return text.split("/").map(function (row) {
                    return row.split(",").map(parseValues)
                })
            }

            var defaultTurns = parseMatrix("2,12,-,12,2/2,1,-,1,2/2,1,-,1,2/1,1,-,1,1/1,1,-,1,1")
            var turnProfiles = {
                "su-27": parseMatrix("2,12,-,12,2/2,12,-,12,2/2,12,-,12,2/12,1,-,1,12/1,1,-,1,1"),
                "ep-3c": parseMatrix("1,1,-,1,1/1,1,-,1,1/2,1,-,1,2/1,1,-,1,1/1,1,-,1,1"),
                "mig-29": parseMatrix("2,12,-,12,2/2,12,-,12,2/2,12,-,12,2/12,1,-,1,12/1,1,-,1,1")
            }

            // Page-by-page visual transcription. A slash separates rows and a comma
            // separates columns. Consecutive digits are discrete choices (e.g. 345),
            // '-' means the card shows no value, and negative digits are altitude loss.
            var flightProfiles = {
                "su-27": ["2,2,2,2,2/2,34,34,34,2/3,345,345,345,3/4,56,456,56,4/23,23,23,23,23", "2,23,34,23,2/1,12,12,12,1/0,0,0,0,0/-234,-123,-1234,-123,-234/-345,-345,-345,-345,-345"],
                "a-4": ["2,2,2,2,2/2,2,3,2,2/3,3,4,3,3/3,3,4,3,3/3,3,3,3,3", "2,2,2,2,2/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
                "mirage-5": ["2,2,2,2,2/2,34,34,34,2/3,34,5,34,3/4,5,6,5,4/3,3,3,3,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-4,-4,-4"],
                "f-5": ["2,2,2,2,2/2,3,3,3,2/3,3,45,3,3/4,4,5,4,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
                "harrier": ["2,2,2,2,2/2,23,23,23,2/23,34,34,34,23/3,4,45,4,3/23,3,4,3,23", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
                "mig-23": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/3,3,3,3,3", "23,3,3,3,23/1,12,12,12,1/-2,0,0,0,-2/-234,-123,-123,-123,-234/-3,-4,-4,-4,-3"],
                "f-104": ["2,2,2,2,2/2,4,4,4,2/4,5,5,5,4/4,5,5,5,4/3,4,4,4,3", "2,34,34,34,2/-,12,12,12,-/-1,0,0,0,-1/-2,-12,-123,-12,-2/-34,-34,-34,-34,-34"],
                "mig-17": ["2,2,2,2,2/2,3,3,3,2/3,3,4,3,3/3,4,4,4,3/3,3,3,3,3", "1,1,2,1,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-23,-3,-3"],
                "mig-25": ["2,2,2,2,2/3,4,4,4,3/4,5,56,5,4/5,6,567,6,5/3,4,4,4,3", "2,34,34,34,2/1,12,12,12,1/-1,0,0,0,-1/-23,-234,-1234,-234,-23/-4,-5,-45,-5,-4"],
                "su-22": ["2,2,2,2,2/2,2,3,2,2/3,4,45,4,3/4,4,56,4,4/3,4,4,4,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-4,-1234,-1234,-1234,-4/-5,-5,-5,-5,-5"],
                "f-ck-1": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/3,23,23,23,3", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-34,-345,-345,-345,-34"],
                "ep-3c": ["1,1,1,1,1/1,2,2,2,1/2,123,23,123,2/2,23,23,23,2/1,1,2,1,1", "12,2,2,2,12/1,1,1,1,1/0,0,0,0,0/-23,-12,-12,-12,-23/-3,-2,-3,-2,-3"],
                "j-8ii": ["2,2,2,2,2/2,34,34,34,2/3,34,45,34,3/4,5,6,5,4/3,3,4,3,3", "2,23,23,23,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-45,-4,-4"],
                "gnat": ["2,2,2,2,2/2,23,23,23,2/3,3,34,3,3/3,4,4,4,3/3,3,3,3,3", "1,2,2,2,1/-,1,12,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-23,-3,-3"],
                "mirage-f1": ["2,2,2,2,2/3,34,34,34,3/4,4,45,4,4/5,5,6,5,5/3,4,4,4,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-23,-123,-123,-123,-23/-4,-4,-5,-4,-4"],
                "mig-19": ["2,2,2,2,2/2,3,3,3,2/3,3,4,3,3/4,4,5,4,4/3,3,4,3,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
                "mig-21": ["2,2,2,2,2/2,3,3,3,2/3,4,45,4,3/4,5,6,5,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
                "mig-15": ["2,2,2,2,2/2,2,3,2,2/3,3,4,3,3/3,3,4,3,3/2,3,3,3,2", "1,1,2,1,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-1,-12,-2/-3,-3,-23,-3,-3"],
                "f-16": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,45,456,45,4/23,23,23,23,23", "3,34,34,34,3/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-345,-345,-345,-345,-345"],
                "f-15": ["2,2,2,2,2/2,34,34,34,2/3,45,456,45,3/4,456,567,456,4/23,3,34,3,23", "2,3,34,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-45,-45,-45,-5"],
                "f-14": ["2,2,2,2,2/2,34,34,34,2/3,45,56,45,3/4,456,4567,456,4/3,3,3,3,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-45,-45,-45,-5"],
                "f-4": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,6,67,6,5/3,4,4,4,3", "2,2,3,2,2/-,12,12,12,-/-1,0,0,0,-1/-234,-1234,-1234,-1234,-234/-5,-5,-5,-5,-5"],
                "f-105": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,5,5,5,5/3,4,4,4,3", "1,2,2,2,1/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
                "f-86": ["2,2,2,2,2/2,23,3,23,2/3,3,4,3,3/4,4,45,4,4/3,3,3,3,3", "1,2,2,2,1/-,1,1,1,-/0,0,0,0,0/-2,-12,-12,-12,-2/-3,-3,-3,-3,-3"],
                "kfir": ["2,2,2,2,2/3,4,4,4,3/4,5,5,5,4/5,6,6,6,5/3,4,4,4,3", "2,3,3,3,2/1,12,12,12,1/0,0,0,0,0/-234,-1234,-1234,-1234,-234/-5,-5,-5,-5,-5"],
                "j-7": ["2,2,2,2,2/2,3,3,3,2/3,4,45,4,3/4,5,6,5,4/3,3,4,3,3", "2,2,2,2,2/-,1,1,1,-/-1,0,0,0,-1/-3,-123,-123,-123,-3/-4,-4,-4,-4,-4"],
                "mig-29": ["2,2,2,2,2/2,34,34,34,2/3,345,45,345,3/4,456,456,456,4/23,23,23,23,23", "3,234,34,234,3/1,12,12,12,1/0,0,0,0,0/-123,-123,-123,-123,-123/-345,-345,-345,-345,-345"]
            }

            function buildFlightTable(id) {
                var movement = parseMatrix(flightProfiles[id][0])
                var altitude = parseMatrix(flightProfiles[id][1])
                var turns = turnProfiles[id] || defaultTurns
                var table = {}
                rows.forEach(function (row, rowIndex) {
                    table[row] = {}
                    columns.forEach(function (column, columnIndex) {
                        table[row][column] = {
                            movement: movement[rowIndex][columnIndex],
                            altitudeChange: altitude[rowIndex][columnIndex],
                            turns: turns[rowIndex][columnIndex].slice()
                        }
                    })
                })
                return table
            }

            var sourceRows = [
                { page: 1, card: 19, id: "su-27", zh: "苏-27战斗机", en: "Su-27", nickname: "Flanker", radar: 8, gun: ["B", 1], hs: 4, rh: 4, weapons: ["30毫米GSh-301机炮", "4个机翼下挂点，可挂载AA-8、AA-9、AA-10、AA-11等空空导弹及空面武器"] },
                { page: 2, card: 17, id: "a-4", zh: "A-4攻击机", en: "A-4 Skyhawk", nickname: "Skyhawk", radar: 0, gun: ["D", 3], hs: 1, rh: null, weapons: ["20毫米Mk12机炮×2", "机身和翼下可挂常规炸弹、空对地导弹、火箭巢及副油箱"] },
                { page: 3, card: 16, id: "mirage-5", zh: "幻影战斗机", en: "Mirage 5", nickname: "Mirage", radar: 4, gun: ["G", 5], hs: 2, rh: 1, weapons: ["30毫米NR-30机炮×3", "翼下可挂炸弹或火箭弹吊舱"] },
                { page: 4, card: 15, id: "f-5", zh: "F-5战斗机", en: "F-5", nickname: "Tiger", radar: 6, gun: ["D", 5], hs: 4, rh: null, weapons: ["20毫米M39A2机炮×2", "翼下可挂常规炸弹、空空导弹及火箭吊舱"] },
                { page: 5, card: 14, id: "harrier", zh: "鹞式战斗机", en: "Harrier Jet", nickname: "Harrier", radar: 0, gun: ["G", 4], hs: 2, rh: null, weapons: ["30毫米阿登机炮×1", "可挂火箭炮、制导炸弹及AIM-9L等武器"] },
                { page: 6, card: 13, id: "mig-23", zh: "米格-23战斗机", en: "MiG-23", nickname: "Flogger", radar: 6, gun: ["B", 3], hs: 4, rh: 2, weapons: ["23毫米GSh-23L机炮×1", "机身和翼下可挂AA-7、AA-8、炸弹及火箭吊舱"] },
                { page: 7, card: 27, id: "f-104", zh: "F-104战斗机", en: "F-104", nickname: "Star Fighter", radar: 3, gun: ["A", 3], hs: 4, rh: null, weapons: ["M61火神20毫米六管机炮×1", "翼下挂点可挂AIM-9或AIM-7"] },
                { page: 8, card: 26, id: "mig-17", zh: "米格-17战斗机", en: "MiG-17", nickname: "Frescoes", radar: 0, gun: ["F", 4], hs: null, rh: null, weapons: ["机首装N-37机炮×1及NR-23机炮×2"] },
                { page: 9, card: 25, id: "mig-25", zh: "米格-25战斗机", en: "MiG-25", nickname: "Foxbat", radar: 7, gun: [null, null], hs: 2, rh: 2, weapons: ["可挂R-40T与R-40R空空导弹或FAB-500M-62炸弹"] },
                { page: 10, card: 24, id: "su-22", zh: "苏-22攻击机", en: "Su-22", nickname: "Fitter", radar: 3, gun: ["A", 4], hs: 2, rh: 2, weapons: ["30毫米HP-30机炮×2", "8个外挂点，可挂空空、空地导弹及炸弹"] },
                { page: 11, card: 23, id: "f-ck-1", zh: "经国号战斗机", en: "F-CK-1", nickname: "Indigenous Defense Fighter", radar: 6, gun: ["A", 2], hs: 4, rh: 2, weapons: ["20毫米M61A1火神炮", "8个挂点，可挂天剑一型、天剑二型、AGM-65及火箭吊舱"] },
                { page: 12, card: 22, id: "ep-3c", zh: "EP-3C电子侦察机", en: "EP-3C", nickname: "Aries", radar: 0, gun: [null, null], hs: null, rh: null, weapons: ["电子侦察、通信情报与监视任务设备"] },
                { page: 13, card: 21, id: "j-8ii", zh: "歼八Ⅱ战斗机", en: "J-8II", nickname: "Finback", radar: 4, gun: ["A", 2], hs: 4, rh: 2, weapons: ["23毫米双管航炮×1", "7个外挂架，可挂中距拦射、红外格斗、空地及反舰武器"] },
                { page: 14, card: 20, id: "gnat", zh: "蚊蚋轻型战斗机", en: "Folland Gnat", nickname: "Gnat", radar: 0, gun: ["G", 4], hs: null, rh: null, weapons: ["30毫米机炮×2", "可挂炸弹或火箭弹"] },
                { page: 15, card: 18, id: "mirage-f1", zh: "幻影F1战斗机", en: "Mirage F1", nickname: "Mirage F1", radar: 4, gun: ["G", 5], hs: 2, rh: 2, weapons: ["30毫米DEFA机炮×2", "可挂R550、S530F、飞鱼反舰导弹及炸弹"] },
                { page: 16, card: 12, id: "mig-19", zh: "米格-19战斗机", en: "MiG-19", nickname: "Farmer", radar: 3, gun: ["C", 2], hs: 2, rh: null, weapons: ["30毫米NR-30机炮×3", "翼下可挂炸弹或火箭吊舱"] },
                { page: 17, card: 11, id: "mig-21", zh: "米格-21战斗机", en: "MiG-21", nickname: "Fishbed", radar: 3, gun: ["B", 5], hs: 4, rh: null, weapons: ["23毫米GSh-23L机炮×1", "可挂AA-2、AA-8、炸弹及火箭吊舱"] },
                { page: 18, card: 10, id: "mig-15", zh: "米格-15战斗机", en: "MiG-15", nickname: "Faggot", radar: 0, gun: ["A", 4], hs: null, rh: null, weapons: ["37毫米机炮×1及23毫米机炮×2", "翼下可挂武器装备"] },
                { page: 19, card: 9, id: "f-16", zh: "F-16战斗机", en: "F-16", nickname: "Fighting Falcon", radar: 8, gun: ["A", 2], hs: 4, rh: 2, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7、AIM-9、AIM-120及炸弹"] },
                { page: 20, card: 8, id: "f-15", zh: "F-15战斗机", en: "F-15", nickname: "Eagle", radar: 11, gun: ["A", 4], hs: 4, rh: 4, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7与AIM-9"] },
                { page: 21, card: 7, id: "f-14", zh: "F-14战斗机", en: "F-14", nickname: "Tomcat", radar: 8, gun: ["A", 3], hs: 2, rh: 6, weapons: ["20毫米M61A1机炮×1", "可选挂载AIM-7、AIM-9、AIM-54、AIM-120及副油箱"] },
                { page: 22, card: 6, id: "f-4", zh: "F-4战斗机", en: "F-4 Phantom II", nickname: "Phantom II", radar: 7, gun: ["A", 3], hs: 4, rh: 4, weapons: ["20毫米M61A1火神机炮×1", "可挂AIM-7、AIM-9、炸弹及副油箱"] },
                { page: 23, card: 5, id: "f-105", zh: "F-105战斗轰炸机", en: "F-105", nickname: "Thunderchief", radar: 3, gun: ["A", 5], hs: 2, rh: null, weapons: ["20毫米M61机炮×1", "可挂常规炸弹、空对地/空对空/反雷达导弹、战术核弹及火箭吊舱"] },
                { page: 24, card: 4, id: "f-86", zh: "F-86战斗机", en: "F-86", nickname: "Sabre", radar: 0, gun: ["E", 10], hs: null, rh: null, weapons: ["12.7毫米机枪×6", "翼下可挂炸弹及副油箱"] },
                { page: 25, card: 3, id: "kfir", zh: "幼狮战斗机", en: "Kfir-C2/4", nickname: "Kfir", radar: 7, gun: ["G", 5], hs: 2, rh: null, weapons: ["30毫米DEFA机炮×2", "可挂蜻夫里AAM、空地导弹及炸弹"] },
                { page: 26, card: 2, id: "j-7", zh: "歼七战斗机", en: "J-7", nickname: "Fishbed", radar: 3, gun: ["B", 5], hs: 4, rh: null, weapons: ["HP30炮×1", "4个外挂点，可挂PL-7、PL-8、炸弹、火箭弹及其他武器"] },
                { page: 27, card: 1, id: "mig-29", zh: "米格-29战斗机", en: "MiG-29", nickname: "Fulcrum", radar: 8, gun: ["B", 3], hs: 4, rh: 2, weapons: ["30毫米GSh-301航炮×1", "7个外挂点，可挂R-73或R-27R1与R-73组合"] }
            ]

            return sourceRows.map(function (item) {
                return {
                    id: item.id,
                    cardNumber: item.card,
                    names: { zh: item.zh, en: item.en, nickname: item.nickname },
                    combat: {
                        gunClass: item.gun[0],
                        gunCount: item.gun[1],
                        radarLock: item.radar,
                        missiles: { hs: missile(item.hs), rh: missile(item.rh) },
                        otherWeapons: item.weapons
                    },
                    flightTable: buildFlightTable(item.id),
                    specialRules: [],
                    source: { file: "机型表.pdf", page: item.page, cardNumberPrinted: "No." + String(item.card).padStart(3, "0") },
                    review: {
                        status: "needs_review",
                        uncertainFields: matrixReviewFields(),
                        notes: [
                            "本页已旋转至正常方向并分别检查机型、武器与飞行表区域。",
                            "25格飞行表已完成首轮视觉转录；所有格子仍保留待人工逐格复核标记。",
                            "HS/RH抽象类别未印在卡面，category保留为null。"
                        ]
                    }
                }
            }).sort(function (a, b) { return a.cardNumber - b.cardNumber })
        })

    })

    // ---------- data/scenarios.js ----------
    __def("data/scenarios.js", function (module, exports, __req) {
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

    })

    // ---------- modules/boundary.js ----------
    __def("modules/boundary.js", function (module, exports, __req) {
        "use strict"

        const { neighbor, isInsideNumberedMap } = __req("modules/map-geometry.js")

        const EDGE_BEHAVIOR = Object.freeze({
            FORBIDDEN: "forbidden",
            EXIT: "exit",
            EXTEND: "extend"
        })

        function validateBehavior(behavior) {
            if (!Object.values(EDGE_BEHAVIOR).includes(behavior))
                throw new RangeError("boundary behavior must be forbidden, exit, or extend")
            return behavior
        }

        function resolveBehavior(rule, details) {
            if (typeof rule === "string")
                return validateBehavior(rule)
            if (typeof rule === "function")
                return validateBehavior(rule(details))
            if (!rule || typeof rule !== "object")
                throw new TypeError("boundaryRule must be a behavior, function, or policy object")
            if (typeof rule.resolve === "function")
                return validateBehavior(rule.resolve(details))
            if (Array.isArray(rule.overrides)) {
                for (const override of rule.overrides) {
                    if (override && typeof override.when === "function" && override.when(details))
                        return validateBehavior(override.behavior)
                }
            }
            return validateBehavior(rule.default)
        }

        function resolveBoundaryStep(position, heading, boundaryRule, context = {}) {
            const mapCount = context.mapCount === undefined ? 1 : context.mapCount
            const next = neighbor(position, heading)
            const details = Object.freeze({
                position: { q: position.q, r: position.r },
                next: { q: next.q, r: next.r },
                heading,
                context,
                mapCount
            })
            if (isInsideNumberedMap(next, mapCount)) {
                return {
                    allowed: true,
                    exited: false,
                    position: next,
                    heading,
                    boundaryBehavior: null
                }
            }

            const behavior = resolveBehavior(boundaryRule, details)
            if (behavior === EDGE_BEHAVIOR.FORBIDDEN) {
                return {
                    allowed: false,
                    exited: false,
                    position: { q: position.q, r: position.r },
                    attemptedPosition: next,
                    heading,
                    boundaryBehavior: behavior,
                    reason: "boundary_forbidden"
                }
            }
            if (behavior === EDGE_BEHAVIOR.EXIT) {
                return {
                    allowed: true,
                    exited: true,
                    position: next,
                    heading,
                    boundaryBehavior: behavior
                }
            }
            return {
                allowed: true,
                exited: false,
                position: next,
                heading,
                boundaryBehavior: behavior
            }
        }

        module.exports = { EDGE_BEHAVIOR, resolveBoundaryStep }

    })

    // ---------- modules/combat.js ----------
    __def("modules/combat.js", function (module, exports, __req) {
        "use strict"

        const data = __req("data.js")

        function valid_integer(value) {
            return Number.isInteger(value) && value >= 0
        }

        function threshold_for(entries, range) {
            if (!Array.isArray(entries) || !valid_integer(range))
                return null
            const cell = entries.find(item =>
                item && item.range &&
                range >= item.range.min &&
                (item.range.max === null || range <= item.range.max)
            )
            return cell && (cell.threshold === null || Number.isInteger(cell.threshold))
                ? cell.threshold
                : null
        }

        function getGunThreshold(gunClass, aspect, range) {
            const entries = data.combat_tables.gun.entries
            if (typeof gunClass !== "string" || typeof aspect !== "string")
                return null
            return entries[gunClass] && entries[gunClass][aspect]
                ? threshold_for(entries[gunClass][aspect], range)
                : null
        }

        function getHsThreshold(missileClass, range) {
            const entries = data.combat_tables.hs.entries
            return typeof missileClass === "string" && entries[missileClass]
                ? threshold_for(entries[missileClass], range)
                : null
        }

        function getRhThreshold(missileClass, range) {
            const entries = data.combat_tables.rh.entries
            return typeof missileClass === "string" && entries[missileClass]
                ? threshold_for(entries[missileClass], range)
                : null
        }

        function resolveGunRoll(threshold, roll) {
            if (!valid_integer(threshold) || !valid_integer(roll))
                return null
            if (roll < threshold)
                return "destroyed"
            return roll === threshold ? "damaged" : "miss"
        }

        function resolveMissileRoll(threshold, roll) {
            if (!valid_integer(threshold) || !valid_integer(roll))
                return null
            return roll <= threshold ? "destroyed" : "miss"
        }

        function valid_geometry(range, altitudeDifference, minimumRange, maximumAltitudeDifference) {
            return valid_integer(range) &&
                range >= minimumRange &&
                Number.isInteger(altitudeDifference) &&
                Math.abs(altitudeDifference) <= maximumAltitudeDifference
        }

        function validateHsGeometry(range, altitudeDifference) {
            return valid_geometry(range, altitudeDifference, 1, 2)
        }

        function validateRhGeometry(range, altitudeDifference) {
            return valid_geometry(range, altitudeDifference, 4, 3)
        }

        module.exports = {
            getGunThreshold,
            getHsThreshold,
            getRhThreshold,
            resolveGunRoll,
            resolveMissileRoll,
            validateHsGeometry,
            validateRhGeometry
        }

    })

    // ---------- modules/edge-brief.js ----------
    __def("modules/edge-brief.js", function (module, exports, __req) {
        "use strict"

        // 「离开地图」怎么处理 —— 创建页的剧本简报和局内的剧本弹窗共用这一份文字。
        // 两处各写一遍必然会漂移，所以文案只在这里生成。
        //
        // 规则依据：
        //   3.1「不能越过地图边界的剧本，进入地图边缘（半格）时即判定为走出地图了。」
        //   3.2「飞机单位要飞出地图外那样导致地图不足时，可以使用未放置飞机的地图以作补充。」
        //
        // ★ 关于「半格」：画在棋盘最外圈的那半格只是**示意"出去了"**，不是能站的格子，
        //   所以实现里棋盘就是列 01~29、行 01~18，没有 00 列。
        //   剧本原文里的「格子 00XX 列」指的就是最外侧那一列（列 01）。
        //   （2026-10-16 用户确认）

        const BEHAVIOR_TEXT = Object.freeze({
            forbidden: "不能飞出地图。会飞出边界的那一步走不了，飞机会停在边缘格里。",
            // 「半格」只是示意，所以"走出地图"= 从最外沿那一列/行再往外一步
            exit: "可以飞出地图。飞出即脱离：从棋盘上取下，不再参与行动，也不能再回来。",
            extend: "可以飞出地图。先按规则 3.2 往下补地图（一副棋最多 3 张）；" +
                "左右两侧补不了图，补不出来时按脱离处理。"
        })

        const EDGE_TEXT = Object.freeze({ left: "左侧", right: "右侧", top: "上侧", bottom: "下侧" })

        function behaviorOf(config) {
            const rule = config && config.boundaryRules && config.boundaryRules.default
            return BEHAVIOR_TEXT[rule] ? rule : null
        }
        function sideLabel(config, side) {
            const roles = (config && config.roles) || {}
            const sides = (config && config.sides) || {}
            const faction = (sides[side] && sides[side].faction) || side
            const role = roles[side]
            const zh = role === "Blue" ? "蓝方" : role === "Red" ? "红方" : ""
            return faction + (zh ? "（" + zh + "）" : "")
        }
        function mapText(config, mapIndex) {
            const maps = (config && config.maps) || []
            if (!Number.isInteger(mapIndex)) return "地图"
            const map = maps[mapIndex]
            const id = map && map.id ? map.id : String.fromCharCode(65 + mapIndex)
            return "地图 " + id + " 的"
        }
        function edgeText(edge) {
            return edge ? EDGE_TEXT[edge] || edge : "任意一边"
        }
        function resultText(config, result) {
            if (!result) return ""
            if (result === "draw") return "判为平局"
            return (config.sides && config.sides[result] && config.sides[result].faction
                ? config.sides[result].faction : result) + "获胜"
        }
        // 机型名。本模块不引机型卡数据（创建页的导出脚本和规则层各有各的加载方式），
        // 所以由调用方传一个 id -> 显示名 的解析函数进来，没传就退回 id 本身。
        function aircraftText(config, typeId, nameOf) {
            if (!typeId) return "任意机型"
            return typeof nameOf === "function" ? (nameOf(typeId) || typeId) : typeId
        }

        // 返回 { behavior, behaviorText, lines: [...] }，lines 是剧本专属的脱出条款
        function buildEdgeBrief(config, options = {}) {
            if (!config) return null
            const nameOf = options.aircraftName
            const behavior = behaviorOf(config)
            const lines = []

            for (const rule of config.exitScoring || []) {
                const bits = []
                bits.push(sideLabel(config, rule.side) + " 的 " + aircraftText(config, rule.aircraftType, nameOf))
                bits.push("从 " + mapText(config, rule.mapIndex) + edgeText(rule.edge) + "脱出")
                const undamaged = Number.isFinite(rule.undamaged) ? rule.undamaged : 0
                const damaged = Number.isFinite(rule.damaged) ? rule.damaged : 0
                if (undamaged === damaged) bits.push("每架 " + undamaged + " 分")
                else bits.push("无伤 " + undamaged + " 分 / 有伤 " + damaged + " 分")
                let line = bits[0] + " " + bits.slice(1).join("，")
                if (rule.bombing) line += "（必须是轰炸武装状态，扔掉炸弹后不再计分）"
                lines.push(line)
            }

            // 条件里的 result 挂在**外层条目**上（{ result, message, all: [...] }），
            // 里面那层只有 type/side/count —— 所以要把 result 一起带下去。
            const walk = (conditions, result) => {
                for (const condition of conditions || []) {
                    if (condition.all) { walk(condition.all, condition.result || result); continue }
                    if (condition.type === "own_exited_at_least") {
                        lines.push(sideLabel(config, condition.side) + " 有 " + (condition.count || 1) + " 架 " +
                            (condition.undamaged ? "无伤的 " : "") +
                            aircraftText(config, condition.aircraftType, nameOf) + " 从 " + mapText(config, condition.mapIndex) +
                            edgeText(condition.edge) + "脱出 → " + resultText(config, condition.result || result))
                    } else if (condition.type === "own_exited_none") {
                        lines.push("直到游戏结束，" + sideLabel(config, condition.side) + " 的 " +
                            aircraftText(config, condition.aircraftType, nameOf) + " 一架都没能从 " +
                            mapText(config, condition.mapIndex) + edgeText(condition.edge) + "脱出 → " +
                            resultText(config, condition.result || result))
                    }
                }
            }
            for (const entry of (config.victory && config.victory.conditions) || []) {
                if (entry.onlyAtEnd === true) continue      // 结算那一刻才判的，不当作"离开地图"的即时后果
                walk([entry], entry.result)
            }
            // 被 own_exited_at_least 覆盖的计分条目就不重复写了
            const seen = new Set()
            const unique = lines.filter(line => {
                const key = line.replace(/[0-9]+/g, "#")
                if (seen.has(key)) return false
                seen.add(key)
                return true
            })
            return { behavior, behaviorText: behavior ? BEHAVIOR_TEXT[behavior] : "", lines: unique }
        }

        module.exports = { buildEdgeBrief, BEHAVIOR_TEXT, EDGE_TEXT }

    })

    // ---------- modules/flight-movement.js ----------
    __def("modules/flight-movement.js", function (module, exports, __req) {
        "use strict"

        const cards = __req("data/aircraft-cards.js")
        const { altitude: limits } = __req("data.js")
        const geometry = __req("modules/map-geometry.js")
        const { resolveBoundaryStep } = __req("modules/boundary.js")
        const states = __req("modules/flight-state.js")
        const special = __req("modules/special-maneuvers.js")
        const copy = value => JSON.parse(JSON.stringify(value))
        function requireValue(condition, message) { if (!condition) throw new RangeError(message) }
        // 规则 9.0(2)：处于轰炸状态的飞机「移动力减 1」（剧本 2/6/8/9 都这么写）。
        // 减在 profile 这一层，出选项和校验就都看到同一组数值 ——
        // 只在出选项的地方减，校验会按未减的原始表判，计划永远通不过。
        const BOMBER_MOVEMENT_PENALTY = 1
        function getFlightProfile(type, state, damageState = "normal") {
            const card = cards.find(c => c.id === type)
            requireValue(card, "Unknown aircraftTypeId: " + type)
            const { row, column } = states.getFlightStatePosition(state)
            const cell = card.flightTable?.[row]?.[column]
            requireValue(cell, "Missing flight profile: " + type + "/" + state)
            for (const field of ["movement", "altitudeChange", "turns"])
                requireValue(Array.isArray(cell[field]) && cell[field].every(Number.isSafeInteger), "Invalid flight field: " + field)
            requireValue(cell.movement.length && cell.movement.every(x => x >= 0) && cell.turns.every(x => x >= 0), "Invalid movement or turns")
            // ★ 这里原来要求「水平行的高度变化必须是 0」✗ —— 太死。
            //
            //   卡片上「水平急左 / 水平急右」确实有值：18 格、9 个机型，
            //   模式整齐（f-104/f-105/f-4/j-7/mig-19/mig-21/mig-25/su-22 都是 -1，
            //   mig-23 是 -2）—— 这不是抄错，是**设计**：急转弯要掉高度 ✓
            //
            //   结果这条校验把它们全判成 "Altitude/state conflict"，
            //   再被 legalStates 的 catch 静默吞掉，表现就是"水平急左/急右点不动" ✗
            //   —— 和米格-15 的「爬升急左」是同一类受害者。
            //
            //   放宽成：水平行**不能爬升**（x <= 0），急转掉一点高度是允许的 ✓
            requireValue(cell.altitudeChange.every(x => row === "level" ? x <= 0 : row.includes("climb") ? x > 0 : x < 0), "Altitude/state conflict: " + type + "/" + state)
            requireValue(column !== "straight" || cell.turns.every(x => x === 0), "Straight profile cannot turn")
            const penalty = damageState === "misbombed" ? BOMBER_MOVEMENT_PENALTY : 0
            const movementOptions = penalty
                ? [...new Set(cell.movement.map(value => Math.max(0, value - penalty)))]
                : [...cell.movement]
            // ★ 卡片上的 "-" 是「**这一项不适用**」，不是「这个状态做不了」。
            //
            //   parseValues("-") 得到 []，于是 altitudeChangeOptions 为空，
            //   而 legalStates 里那句 "o.movement.length && o.altitude.length && o.turns.length"
            //   就把整格剔掉了 ✗ —— 症状：米格-15 明明「爬升急左」在 2 格范围内
            //   （爬升左 → 爬升急左 只差 1 列）却点不动。
            //
            //   同一个 return 里 turns 早就按「空 = 0」处理了，altitude 却没有 ——
            //   两处标准不一致才是这个 bug 的根 ✓
            //
            //   现在统一：空缺 = 该项为 0。高度不变、不消耗回旋，都是合法结果 ✓，
            //   而"这架飞机做不了这个状态"应该由卡片扫描件上真的空白来表达，
            //   不是靠缺省值去猜 ✗
            const turnsOptions = cell.turns.length ? [...cell.turns] : [0]
            const altitudeOptions = cell.altitudeChange.length ? [...cell.altitudeChange] : [0]
            return { movementOptions, altitudeChangeOptions: altitudeOptions, turnOptions: turnsOptions,
                turnDirection: column.includes("left") ? "left" : column.includes("right") ? "right" : "none" }
        }
        function createFlightPlan(a, state, selected, context = {}) {
            requireValue(a && !a.exited && !a.crashed && !a.completed, "Aircraft cannot act")
            requireValue(typeof a.aircraftId === "string" || Number.isSafeInteger(a.aircraftId), "Invalid aircraftId")
            geometry.neighbor(a.position, a.heading)
            requireValue(Number.isSafeInteger(a.altitude) && a.altitude >= limits.min && a.altitude <= limits.max, "Invalid altitude")
            requireValue(a.flightStateId, "Current flightStateId required")
            requireValue(states.canTransitionFlightState(a.flightStateId, state, a, a.damageState), "Illegal flight state transition")
            const p = getFlightProfile(a.aircraftTypeId, state, a.damageState)
            requireValue(selected && p.movementOptions.includes(selected.movementAllowance), "Invalid movementAllowance")
            // ★ 高度选项可能被**剧本**改过，不能只认卡面。
            //
            // 剧本 2「到第 2 回合为止可回旋但不能变高度」会把选项压成 [0]，
            // 而卡面写的是 [3] —— 玩家被给了 0、校验却拿卡面比，直接抛
            // "Invalid or missing altitudeChange option"，剧本根本走不下去 ✗
            //
            // 所以由调用方（rules.src.js 的 flightOptionsFor）把**它实际给出的**
            // 选项传进来，计划把它记下来，后面 validate/canFinish 都用这一份。
            const altOptions = Array.isArray(context.altitudeOptions) ? context.altitudeOptions : p.altitudeChangeOptions
            requireValue(altOptions.includes(selected.altitudeChange), "Invalid or missing altitudeChange option")
            requireValue(p.turnOptions.length ? p.turnOptions.includes(selected.turnAllowance) : selected.turnAllowance === 0, "Invalid turnAllowance")
            // ★ 准入校验：这个回旋次数在当前移动力下**做得完**吗？
            //
            //   规则 10.3(4)：同一格只能回旋一次，再次回旋前至少要向前直行 1 格。
            //   第一次回旋是白给的（起步还没转过），之后每次都要一格直行垫着。
            //   所以需要：移动力 >= 回旋次数 - 1
            //
            //   之前不查这一条，玩家能选到"注定做不完"的状态，
            //   走几步就再也出不来，界面上只剩一句"没有合法行动"✗
            //   （实战 #10182 就是这么卡死的）
            if (selected.turnAllowance > 0 && selected.movementAllowance < selected.turnAllowance - 1) {
                throw new RangeError("这个飞行状态做不完：需要回旋 " + selected.turnAllowance +
                    " 次，而移动力只有 " + selected.movementAllowance +
                    " 点 —— 规则 10.3(4) 要求两次回旋之间至少直行 1 格，凑不出这么多。请选回旋次数更少的状态。")
            }
            // 规则 10.1(2)：「高度层的变化与地图上的移动视为同时进行」。
            // 所以这里**不**把高度一次性加上去，而是记成"还要变多少"，
            // 由玩家在移动过程中用 altitude_change 动作逐点消耗。
            // finalAltitude 只用来做越界校验；计划本身的 altitude 从初始高度起步，
            // 由 altitude_change 逐步爬到 finalAltitude（规则 10.1(2) 同时进行）。
            const finalAltitude = a.altitude + selected.altitudeChange
            requireValue(finalAltitude >= limits.min && finalAltitude <= limits.max, "Altitude outside supported range; ruling required")
            requireValue(Number.isSafeInteger(selected.altitudeChange), "Invalid altitudeChange")
            requireValue(context.requireAllTurns === undefined || typeof context.requireAllTurns === "boolean", "Invalid requireAllTurns")
            return { aircraftId: a.aircraftId, aircraftTypeId: a.aircraftTypeId, flightStateId: state,
                movementAllowance: selected.movementAllowance, movementRemaining: selected.movementAllowance,
                altitudeChange: selected.altitudeChange, initialAltitude: a.altitude,
                // 本计划的**有效**高度选项（剧本可能压过卡面）。validate/canFinish 都用它。
                altitudeOptions: [...altOptions],
                // altitude 从**初始高度**起步，随 altitude_change 逐步变化；
                // altitudeRemaining 是还没消耗的额度（带符号：爬升为正、下降为负）
                altitude: a.altitude, altitudeRemaining: selected.altitudeChange,
                turnAllowance: selected.turnAllowance, turnsRemaining: selected.turnAllowance, turnDirection: p.turnDirection,
                requireAllTurns: context.requireAllTurns === true, position: copy(a.position), heading: a.heading,
                turnStartFlightStateId: a.flightStateId, selectedFlightStateId: state,
                damageState: a.damageState || "normal",
                specialManeuver: null, specialManeuverEligible: [], specialManeuverCompleted: false, usedRudderRoll: false,
                lastEntryDirection: Number.isInteger(a.lastEntryDirection) ? a.lastEntryDirection : Number.isInteger(a.lastEntryHeading) ? a.lastEntryHeading : null,
                lastEntryHeading: Number.isInteger(a.lastEntryDirection) ? a.lastEntryDirection : Number.isInteger(a.lastEntryHeading) ? a.lastEntryHeading : null,
                lastAction: null, hasMovedSinceLastTurn: true, turnedHexes: [], visitedSteps: [], exited: false, exitEvent: null, crashed: false, completed: false }
        }
        function key(position) { return position.q + "," + position.r }
        function validateFlightPlan(plan) {
            try {
                const p = getFlightProfile(plan.aircraftTypeId, plan.flightStateId, plan.damageState)
                geometry.neighbor(plan.position, plan.heading)
                requireValue(p.movementOptions.includes(plan.movementAllowance), "Invalid selected movementAllowance")
                requireValue((p.turnOptions.length ? p.turnOptions : [0]).includes(plan.turnAllowance), "Invalid turn allowance")
                for (const [remaining, allowance] of [[plan.movementRemaining, plan.movementAllowance], [plan.turnsRemaining, plan.turnAllowance]])
                    requireValue(Number.isSafeInteger(remaining) && remaining >= 0 && remaining <= allowance, "Invalid remaining allowance")
                requireValue(plan.turnDirection === p.turnDirection && plan.altitude >= limits.min && plan.altitude <= limits.max, "Invalid direction or altitude")
                // 已变的高度 = 总额度 - 剩余额度
                requireValue(plan.altitude === plan.initialAltitude + (plan.altitudeChange - plan.altitudeRemaining), "Altitude/allowance mismatch")
                requireValue(Number.isSafeInteger(plan.altitudeRemaining) &&
                    (plan.altitudeChange >= 0
                        ? plan.altitudeRemaining >= 0 && plan.altitudeRemaining <= plan.altitudeChange
                        : plan.altitudeRemaining <= 0 && plan.altitudeRemaining >= plan.altitudeChange), "Invalid altitudeRemaining")
                const altOpts = Array.isArray(plan.altitudeOptions) ? plan.altitudeOptions : p.altitudeChangeOptions
                requireValue(altOpts.includes(plan.altitudeChange), "Invalid selected altitudeChange")
                requireValue(Array.isArray(plan.visitedSteps) && Array.isArray(plan.turnedHexes), "Invalid history")
                requireValue(plan.lastEntryHeading === null || (Number.isInteger(plan.lastEntryHeading) && plan.lastEntryHeading >= 0 && plan.lastEntryHeading <= 5), "Invalid lastEntryHeading")
                requireValue(plan.lastEntryDirection === null || (Number.isInteger(plan.lastEntryDirection) && plan.lastEntryDirection >= 0 && plan.lastEntryDirection <= 5), "Invalid lastEntryDirection")
                for (const name of ["exited", "crashed", "completed", "hasMovedSinceLastTurn", "requireAllTurns"])
                    requireValue(typeof plan[name] === "boolean", "Invalid flag: " + name)
                requireValue(!plan.exited || plan.completed, "Exited plan must be completed")
                requireValue(plan.visitedSteps.filter(x => ["move_forward", "rudder_roll_left", "rudder_roll_right"].includes(x.type)).length === plan.movementAllowance - plan.movementRemaining, "Movement/history mismatch")
                requireValue(plan.visitedSteps.filter(x => x.type === "turn_left" || x.type === "turn_right").length === plan.turnAllowance - plan.turnsRemaining, "Turn/history mismatch")
                requireValue(plan.visitedSteps.filter(x => x.type === "altitude_change").length === Math.abs(plan.altitudeChange - plan.altitudeRemaining), "Altitude/history mismatch")
                return { valid: true, errors: [] }
            } catch (error) { return { valid: false, errors: [error.message] } }
        }
        function canFinishFlightPlan(plan) {
            if (!validateFlightPlan(plan).valid || plan.crashed) return false
            if (plan.exited) return true
            const used = plan.movementAllowance - plan.movementRemaining
            const profile = getFlightProfile(plan.aircraftTypeId, plan.flightStateId, plan.damageState)

            // ★ 高度变化按**范围**判，不是"必须走完选的那个值"。
            //
            // 规则 10.0(3)：「飞机性能卡中，有显示了一定范围数值的数据。这代表着只要在该范围内行动即可。」
            //   例：F-4「移动力4、高度层的变化1~2、回旋次数1」-> 必须移动 4 格、高度上升 **1 或 2**。
            //
            // 原来这里写的是 `if (plan.altitudeRemaining !== 0) return false` ——
            // 只要选了 2 就必须爬满 2 层 ✗ 选 1 也走不动 ✗ 玩家报的就是这个。
            //
            // 移动力那一侧的写法本来就是对范围的（used ∈ movementOptions），
            // 高度这边照抄同一套即可：看**实际变化量**落不落在允许范围里。
            //
            // 注意 actual 必须真的落在范围里 —— 水平飞行时范围是 [0]，所以"一点不变"才合法；
            // 爬升时范围是 [1,2]，0 不在里面，"没爬"不合法。这一条和 10.0(2) 的"必须消耗"并不冲突：
            // 10.0(2) 说的是数值要用掉，10.0(3) 说的是范围内即可。
            const altOptions = Array.isArray(plan.altitudeOptions) ? plan.altitudeOptions : profile.altitudeChangeOptions
            const actual = plan.altitude - plan.initialAltitude
            if (!altOptions.includes(actual)) return false

            // 转向次数：同样按范围判（规则 10.0(3) 对三种数值一视同仁）。
            //
            // 原来这里是 `(!plan.requireAllTurns || plan.turnsRemaining === 0)` ——
            // 而 requireAllTurns **在 rules.src.js 里根本没人传**，恒为 false，
            // 于是这一条恒真：卡片写「回旋次数 1」也可以**一次都不转**就结束 ✗
            // 那和 10.0(2)「各项数值必须消耗完」直接冲突。
            //
            // 现在三种数值用的是同一套写法：
            //   移动力  used      ∈ movementOptions
            //   高度    actual    ∈ altitudeChangeOptions
            //   转向    usedTurns ∈ turnOptions
            // 全都是"实际用量落在允许范围里"，也就是用户说的**合法性审查**。
            const usedTurns = plan.turnAllowance - plan.turnsRemaining
            const turnOk = profile.turnOptions.length
                ? profile.turnOptions.includes(usedTurns)
                : usedTurns === 0

            return profile.movementOptions.includes(used) && turnOk
        }
        function boundary(plan, context) {
            return resolveBoundaryStep(copy(plan.position), plan.heading, context.boundaryRule ?? "forbidden", { ...context, aircraftId: plan.aircraftId, aircraftTypeId: plan.aircraftTypeId })
        }
        function boundaryDirection(plan, direction, context) {
            return resolveBoundaryStep(copy(plan.position), direction, context.boundaryRule ?? "forbidden", { ...context, aircraftId: plan.aircraftId, aircraftTypeId: plan.aircraftTypeId })
        }
        // ---------------------------------------------------------------------------
        // 计划还能不能做完（规则 10.3(4)）
        //
        //   规则：「转向之后必须先直飞 1 格，才能再转下一次」
        //   所以每一次转向都要先有一次前进垫着 —— 除非**刚刚已经飞过那一格**
        //   （hasMovedSinceLastTurn 为真时，下一次转向不用再飞）。
        //
        //   于是：
        //       还需要 T 次转向
        //       刚飞过 ? 需要 T-1 次前进 : 需要 T 次前进
        //       可行 ⟺ 剩余移动力 >= 需要的次数
        //
        //   为什么必须有这个判定：转向本身不消耗移动力，但如果玩家把移动力
        //   全花在第一次转向**之前**，就再也凑不出"转向之间的那一格"了 ——
        //   计划永远结束不了，界面上只剩一句「没有合法行动；等待规则裁定。」
        //   那是个死局 ✗（实战里 #10182 就是这么卡住的）
        // ---------------------------------------------------------------------------
        function requiredForwardMoves(plan) {
            const turns = Number.isInteger(plan.turnsRemaining) ? plan.turnsRemaining : 0
            if (turns <= 0) return 0
            // ★ 第一次转向不用垫前进 —— 只要现在**就能转**（还没在同一格转过），
            //   那一次是白给的，剩下 T-1 次才各自需要一次直飞垫着。
            //
            //   原来一律按 hasMovedSinceLastTurn 算（不能转就要 T 次前进），
            //   结果把"下一步正好可以转向"的局面也判成死路 ✗ ——
            //   实测：第一次锡德拉湾空战跑到第 60 步就被自己拦住了，
            //   而当时玩家明明还能正常转向。
            const canTurnNow = plan.turnDirection && plan.turnDirection !== "none" &&
                !(Array.isArray(plan.turnedHexes) && plan.turnedHexes.includes(key(plan.position)))
            const freeFirst = plan.hasMovedSinceLastTurn || canTurnNow
            return freeFirst ? turns - 1 : turns
        }

        function canStillFinish(plan) {
            if (plan.completed || plan.exited || plan.crashed) return true
            return (plan.movementRemaining || 0) >= requiredForwardMoves(plan)
        }

        // 「除了结束以外，一个动作都做不了」吗？—— 也就是骑在地图边界上、机头朝外，
        // 而前进、左右侧舵滚转、回旋**全部**被挡住。
        //
        // 规则 10.0(2) 要求把移动力消耗完，可这种局面下一点都花不掉：计划永远完不成，
        // 整局卡在这一步（实测：剧本 10 把飞机停在 A2918 朝南，界面上只剩一个"撤销"）。
        // 规则书没写这种情况（实物上玩家会改选带回旋额度的状态），但引擎不能把人锁死，
        // 所以这种**唯一**的局面下允许原地结束这次移动。
        function isBoundaryStuck(plan, context = {}) {
            if (!plan || plan.completed || plan.exited || plan.crashed) return false
            if ((plan.movementRemaining || 0) <= 0) return false
            if (boundary(plan, context).allowed) return false
            if (special.canUseRudderRoll({ status: "normal", damageState: plan.damageState || "normal" }, plan)) {
                if (boundaryDirection(plan, geometry.turnLeft(plan.heading), context).allowed) return false
                if (boundaryDirection(plan, geometry.turnRight(plan.heading), context).allowed) return false
            }
            const canTurnNow = plan.turnDirection && plan.turnDirection !== "none" && plan.turnsRemaining > 0 &&
                plan.hasMovedSinceLastTurn && !(Array.isArray(plan.turnedHexes) && plan.turnedHexes.includes(key(plan.position)))
            if (canTurnNow) return false
            return true
        }

        function getLegalFlightActions(plan, context = {}) {
            const validation = validateFlightPlan(plan)
            if (!validation.valid) return { status: "invalid", actions: [], reason: validation.errors.join("; ") }
            if (plan.completed || plan.exited || plan.crashed) return { status: plan.crashed ? "crashed" : "completed", actions: [], reason: null }
            const actions = []
            if (plan.movementRemaining > 0 && boundary(plan, context).allowed) actions.push({ type: "move_forward" })
            if (plan.movementRemaining > 0 && special.canUseRudderRoll({ status: "normal", damageState: plan.damageState || "normal" }, plan)) {
                if (boundaryDirection(plan, geometry.turnLeft(plan.heading), context).allowed) actions.push({ type: "rudder_roll_left" })
                if (boundaryDirection(plan, geometry.turnRight(plan.heading), context).allowed) actions.push({ type: "rudder_roll_right" })
            }
            if (plan.turnDirection !== "none" && plan.turnsRemaining > 0 && plan.hasMovedSinceLastTurn && !plan.turnedHexes.includes(key(plan.position)))
                actions.push({ type: "turn_" + plan.turnDirection })
            // 高度变化：还有额度、且这一步不越界时可以随时插进来（规则 10.1(2)）
            if (plan.altitudeRemaining !== 0) {
                const step = plan.altitudeRemaining > 0 ? 1 : -1
                const next = plan.altitude + step
                if (next >= limits.min && next <= limits.max) actions.push({ type: "altitude_change" })
            }
            if (canFinishFlightPlan(plan)) actions.push({ type: "finish" })
            // ★ 兜底出口：只在"真的一点都动不了"时给。见 isBoundaryStuck 的说明。
            else if (actions.length === 0 && isBoundaryStuck(plan, context)) actions.push({ type: "finish" })
            if (actions.length) return { status: "active", actions, reason: null }
            // 说清楚为什么没动作 —— 原来只有一句 "allowances_unsatisfied"，
            // 界面上玩家看到的是「没有合法行动；等待规则裁定。」根本不知道卡在哪 ✗
            const reason = !canStillFinish(plan)
                ? "plan_unfinishable:turns_remaining=" + plan.turnsRemaining + ",movement_remaining=" + plan.movementRemaining
                : (plan.movementRemaining > 0 && !boundary(plan, context).allowed) ? "boundary_forbidden" : "allowances_unsatisfied"
            return { status: "no_legal_actions", actions: [], reason }
        }
        function applyFlightAction(plan, action, context = {}) {
            // 抛错时把计划现场带上。之前只有一句 "position must be an axial coordinate object"，
            // 定位不到是哪架、哪个阶段、什么值 —— 光查这个就绕了好几轮。
            let legal
            try {
                legal = action && getLegalFlightActions(plan, context)
            } catch (error) {
                throw new RangeError(error.message + "（plan: pos=" + JSON.stringify(plan && plan.position)
                    + " heading=" + (plan && plan.heading) + " state=" + (plan && plan.flightStateId)
                    + " aircraft=" + (plan && plan.aircraftId) + "）")
            }
            requireValue(legal && legal.actions.some(a => a.type === action.type), "Illegal flight action: " + action?.type)

            // ★ 合法性审查：这一步做完之后，计划还走得完吗？
            //   走不完就不让走 —— 否则玩家会掉进一个**没有出口**的状态：
            //   转向还要 T 次，可"转向之间那一格"的前进额度已经用光，
            //   界面上只剩一句"没有合法行动" ✗
            //   宁可现在拦住并说清楚，也不要让人走进死局 ✓
            if (action.type === "move_forward" || action.type === "rudder_roll_left" || action.type === "rudder_roll_right") {
                const peek = copy(plan)
                peek.movementRemaining = (peek.movementRemaining || 0) - 1
                peek.hasMovedSinceLastTurn = true
                if (!canStillFinish(peek)) {
                    throw new RangeError("这一步不能走：走完之后还需要 " + requiredForwardMoves(peek) +
                        " 次直飞才能完成剩下的 " + peek.turnsRemaining + " 次转向，而移动力只剩 " + peek.movementRemaining +
                        " 点。请先转向，或者改用步数更省的状态。")
                }
            }

            const next = copy(plan)
            if (action.type === "move_forward" || action.type === "rudder_roll_left" || action.type === "rudder_roll_right") {
                const direction = action.type === "move_forward" ? plan.heading : action.type === "rudder_roll_left" ? geometry.turnLeft(plan.heading) : geometry.turnRight(plan.heading)
                const step = boundaryDirection(plan, direction, context)
                next.lastEntryDirection = direction
                next.lastEntryHeading = direction
                next.position = step.position
                next.movementRemaining--
                next.hasMovedSinceLastTurn = true
                next.exited = step.exited
                next.completed = step.exited
                if (step.exited) next.exitEvent = { from: copy(plan.position), to: copy(step.position), heading: direction }
                if (action.type !== "move_forward") { next.usedRudderRoll = true; next.specialManeuver = "rudder_roll" }
            } else if (action.type === "altitude_change") {
                const step = plan.altitudeRemaining > 0 ? 1 : -1
                next.altitude = plan.altitude + step
                next.altitudeRemaining = plan.altitudeRemaining - step
            } else if (action.type === "finish") {
                // 记一笔：这一步是"边界卡死时的原地结束"，不是走完数值的正常结束。
                // 日志要说明白，否则玩家会以为自己少走了几步。
                if (isBoundaryStuck(plan, context)) next.boundaryStuck = true
                next.completed = true
                if (next.usedRudderRoll) { next.flightStateId = "level_straight"; next.selectedFlightStateId = "level_straight"; next.specialManeuverCompleted = true }
            }
            else {
                next.heading = action.type === "turn_left" ? geometry.turnLeft(plan.heading) : geometry.turnRight(plan.heading)
                next.turnsRemaining--
                next.hasMovedSinceLastTurn = false
                next.turnedHexes.push(key(plan.position))
            }
            next.lastAction = action.type
            next.visitedSteps.push({ type: action.type, position: copy(next.position), heading: next.heading, altitude: next.altitude })
            return next
        }
        module.exports = { requiredForwardMoves, canStillFinish, getFlightProfile, createFlightPlan, getLegalFlightActions, applyFlightAction, validateFlightPlan, canFinishFlightPlan, isBoundaryStuck }

    })

    // ---------- modules/flight-state.js ----------
    __def("modules/flight-state.js", function (module, exports, __req) {
        "use strict"

        const ROWS = Object.freeze(["rapid_climb", "climb", "level", "dive", "rapid_dive"])
        const COLUMNS = Object.freeze(["sharp_left", "left", "straight", "right", "sharp_right"])
        function getFlightState(row, column) {
            if (!ROWS.includes(row) || !COLUMNS.includes(column)) throw new RangeError("Unknown flight row or column")
            return row + "_" + column
        }
        function getFlightStatePosition(id) {
            for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
                if (getFlightState(ROWS[r], COLUMNS[c]) === id)
                    return { row: ROWS[r], column: COLUMNS[c], rowIndex: r, columnIndex: c }
            throw new RangeError("Unknown flight state: " + id)
        }
        function restricted(damage = "normal") {
            if (!["normal", "damaged", "misbombed"].includes(damage)) throw new RangeError("Unknown damageState")
            return damage !== "normal"
        }
        function getReachableFlightStates(current, aircraft, damage = "normal") {
            const p = getFlightStatePosition(current)
            const limit = restricted(damage)
            const states = []
            for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
                if (limit && (r < 1 || r > 3 || c < 1 || c > 3)) continue
                if (Math.abs(r - p.rowIndex) + Math.abs(c - p.columnIndex) <= 2)
                    states.push(getFlightState(ROWS[r], COLUMNS[c]))
            }
            return { status: states.length ? "ok" : "crashed", reason: states.length ? null : "cannot_return_to_central_region", states }
        }
        function canTransitionFlightState(from, to, aircraft, damage) {
            getFlightStatePosition(to)
            return getReachableFlightStates(from, aircraft, damage).states.includes(to)
        }
        // Explicit path verification distinguishes a diagonal jump from two orthogonal steps.
        function validateFlightStatePath(path, aircraft, damage) {
            if (!Array.isArray(path) || path.length < 1 || path.length > 3) return false
            const positions = path.map(getFlightStatePosition)
            for (let i = 1; i < positions.length; i++)
                if (Math.abs(positions[i].rowIndex - positions[i-1].rowIndex) + Math.abs(positions[i].columnIndex - positions[i-1].columnIndex) !== 1) return false
            return canTransitionFlightState(path[0], path[path.length-1], aircraft, damage)
        }
        module.exports = { ROWS, COLUMNS, getFlightState, getFlightStatePosition, getReachableFlightStates, canTransitionFlightState, validateFlightStatePath }

    })

    // ---------- modules/gun-combat.js ----------
    __def("modules/gun-combat.js", function (module, exports, __req) {
        "use strict"

        const geometry = __req("modules/map-geometry.js")
        const combat = __req("modules/combat.js")

        function unit(game, id) {
            return game && Array.isArray(game.aircraft) ? game.aircraft.find(a => a.id === id) : null
        }
        // ★ 必须同时要求**有有效坐标**。
        //
        // 延迟登场的增援（entryTurn > 1）建队时 position 是 null，
        // status 也不是 destroyed/exited —— 老写法把它当成"在场上"，
        // 后面 hexDistance(attacker.position, target.position) 就抛
        // "position must be an axial coordinate object"。
        //
        // 症状：带增援的剧本（滚雷行动 / 安哥拉内战 / 温州空战 / 埃厄空战 / 击落戴维斯）
        // 一推到"打完一架、该算可攻击武器"的时候就整个卡住 ✗
        // 不带增援的剧本碰不到 —— 所以一直没被发现。
        function hasPosition(a) {
            return !!a && !!a.position && Number.isInteger(a.position.q) && Number.isInteger(a.position.r)
        }
        function inPlay(a) {
            return !!a && a.status !== "destroyed" && !a.crashed && !a.exited && a.status !== "exited" && hasPosition(a)
        }
        // 目标在飞机的**哪个方位**。
        //
        // ★ 2026-10-15 修正：原来写的是"看目标是否正好落在六条射线上"，
        //   不在射线上就返回 null —— 而 null 会让 validateGunAttack 判
        //   "unsupported_aspect"，等于**打不到那些格子** ✗
        //
        //   但规则书 4.1(4) 的原图很清楚：区域是从飞机出发的 **60° 扇形**，
        //   边界是一条直线、会直接切过六角格。所以方位是**按角度分**的，
        //   每一格都有归属，不存在"判不出来"的格子。
        //
        //   六个扇形的**中心**正好是六个六角方向（0/60/…/300°），边界落在 30°+60°k。
        //   所以算法就是：求"从飞机指向目标"的方位角，除以 60 取整。
        //   这和界面上那张方位示意图**用的是同一条规则**，两边不会各说各话。
        //
        //   正好落在边界上（30°+60°k）的格子会稳定地倒向一侧，不会随机跳。
        function rayDirection(from, to) {
            const distance = geometry.hexDistance(from, to)
            if (!Number.isInteger(distance) || distance < 1) return null
            // 轴向坐标 -> 屏幕位移。方向索引和 DIRECTION_VECTORS 一致：
            // 0=北(上) 1=东北(右上) 2=东南(右下) 3=南(下) 4=西南(左下) 5=西北(左上)
            // 轴向坐标 -> 屏幕位移。和 map-renderer 的换算保持一致：
            //   x = padding + size + (column-1)*1.5*size，而 column = -q
            //   -> **q 越大，屏幕越靠左**（这里原来写反了，六个斜向全镜像 ✗）
            //   y 随 globalRow 走，globalRow = r - ceil(column/2) + 1 ≈ r + q/2
            // 列号 = -q（所以 q 越大越靠左）；列距 1.5R，行距 √3R，跨列错半行。
            //
            // ★ 这两个长度单位必须都换算成**像素**再算角度。
            //   之前 dx 用列距、dy 用行数，比例不对 —— 六个邻居算出来是
            //   0° / 63.4° / 116.6° / 180° / 243.4° / 296.6°，
            //   而它们本该正好是 0/60/120/180/240/300°。
            //   扇形中心差 3.4°，越往外偏得越多，整张图就斜了 ✗
            const dq = to.q - from.q, dr = to.r - from.r
            const dx = -dq * 1.5
            const dy = (dr + dq / 2) * Math.sqrt(3)
            const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360

            // ★ 分档。边界在 30°+60°k —— 而六角格里**真的有格子正好落在边界上**
            //   （距离 2 的 (-1,-1) 在 +30°，它自己的镜像 (1,-2) 在 330°）。
            //
            //   直接用 Math.round 会不对称：
            //     Math.round(0.5) = 1        -> 30°  归 1（东北）
            //     Math.round(5.5) = 6 -> 0   -> 330° 归 0（北）     ✗ 一对镜像给了两个方向
            //
            //   所以半整数要**统一朝 0..6 的中间**倒：0.5 进到 1、5.5 退到 5，
            //   这样 30° 和 330° 分别归东北和西北 —— 互为镜像 ✓
            const x = deg / 60
            const base = Math.floor(x)
            const frac = x - base
            if (frac < 0.5 - 1e-9) return base % 6
            if (frac > 0.5 + 1e-9) return (base + 1) % 6
            // 正好落在边界上时（30° / 90° / … / 330°），按**区域更靠前**的一侧算：
            //   前方 > 前侧 > 后侧 > 后方
            //
            //   base 0 ( 30°) 前方 / 前侧右   -> 0  前方
            //   base 1 ( 90°) 前侧右 / 后侧右 -> 1  前侧右
            //   base 2 (150°) 后侧右 / 后方   -> 2  后侧右
            //   base 3 (210°) 后方 / 后侧左   -> 4  后侧左
            //   base 4 (270°) 后侧左 / 前侧左 -> 5  前侧左
            //   base 5 (330°) 前侧左 / 前方   -> 0  前方
            //
            // 即 base<=2 取 base、base>=3 取 base+1。
            // 镜像对 1<->5、2<->4、0<->0 都成立 ✓
            //
            // ★ 之前写反了（写成"更靠后"），结果正前方那条线上的格子被算成"前侧" ✗
            return base <= 2 ? base : (base + 1) % 6
        }
        function aspectFromDirection(direction, targetHeading) {
            if (!Number.isInteger(direction) || !Number.isInteger(targetHeading)) return null
            const relative = (direction - targetHeading + 6) % 6
            if (relative === 0) return "front"
            if (relative === 1 || relative === 5) return "front_side"
            if (relative === 2 || relative === 4) return "rear_side"
            return "rear"
        }
        function classifyRelativeAspect(observer, subject) {
            if (!observer || !subject || !observer.position || !subject.position) return null
            if (geometry.hexDistance(observer.position, subject.position) === 0) return null
            return aspectFromDirection(rayDirection(observer.position, subject.position), observer.heading)
        }
        function classifyGunAspect(game, attackerId, targetId) {
            const attacker = unit(game, attackerId), target = unit(game, targetId)
            if (!attacker || !target) return null
            const distance = geometry.hexDistance(attacker.position, target.position)
            let direction
            if (distance === 0) {
                const entryDirection = Number.isInteger(attacker.lastEntryDirection) ? attacker.lastEntryDirection : attacker.lastEntryHeading
                if (!Number.isInteger(entryDirection)) return null
                direction = geometry.oppositeHeading(entryDirection)
            } else direction = rayDirection(target.position, attacker.position)
            return aspectFromDirection(direction, target.heading)
        }
        function getGunAttackGeometry(game, attackerId, targetId) {
            const attacker = unit(game, attackerId), target = unit(game, targetId)
            if (!attacker || !target) return null
            const range = geometry.hexDistance(attacker.position, target.position)
            const altitudeDifference = Math.abs(attacker.altitude - target.altitude)
            let onForwardRay = range === 0
            if (range === 1 || range === 2) {
                let p = attacker.position
                for (let n = 0; n < range; n++) p = geometry.neighbor(p, attacker.heading)
                onForwardRay = p.q === target.position.q && p.r === target.position.r
            }
            return { range, altitudeDifference, onForwardRay, aspect: classifyGunAspect(game, attackerId, targetId) }
        }
        function validateGunAttack(game, attackerId, targetId) {
            const attacker = unit(game, attackerId), target = unit(game, targetId)
            if (!inPlay(attacker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
            if (attacker.id === target.id || attacker.owner === target.owner) return { valid: false, reason: "not_enemy" }
            if (game.rhGuidance?.some(g => g.status === "guiding" && g.launcherId === attacker.id)) return { valid: false, reason: "guiding_rh" }
            if (!attacker.readyForAttack && !attacker.readyForGunAttack) return { valid: false, reason: "not_attack_window" }
            if (attacker.attackUsedThisTurn || attacker.gunUsedThisTurn) return { valid: false, reason: "gun_already_used" }
            const ammo = attacker.ammo ? attacker.ammo.gun : attacker.gunAmmo
            if (!Number.isInteger(ammo) || ammo < 1) return { valid: false, reason: "no_gun_ammo" }
            const g = getGunAttackGeometry(game, attackerId, targetId)
            if (!g || ![0, 1, 2].includes(g.range)) return { valid: false, reason: "range" }
            if (g.altitudeDifference > 1) return { valid: false, reason: "altitude" }
            if (!g.onForwardRay) return { valid: false, reason: "not_forward_ray" }
            if (!g.aspect || g.aspect === "front_side") return { valid: false, reason: "unsupported_aspect" }
            const threshold = combat.getGunThreshold(attacker.gunClass, g.aspect, g.range)
            if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold" }
            return { valid: true, reason: null, geometry: g, threshold, gunClass: attacker.gunClass }
        }
        function getLegalGunTargets(game, attackerId) {
            return game.aircraft.filter(target => validateGunAttack(game, attackerId, target.id).valid).map(target => target.id)
        }
        function resolveGunDamage(threshold, roll, targetStatus) {
            const result = combat.resolveGunRoll(threshold, roll)
            if (result === "damaged" && targetStatus === "damaged") return "destroyed"
            return result
        }
        module.exports = { rayDirection, aspectFromDirection, classifyRelativeAspect, classifyGunAspect, getGunAttackGeometry,
            validateGunAttack, getLegalGunTargets, resolveGunDamage }

    })

    // ---------- modules/hs-combat.js ----------
    __def("modules/hs-combat.js", function (module, exports, __req) {
        "use strict"

        const geometry = __req("modules/map-geometry.js")
        const combat = __req("modules/combat.js")
        const { classifyRelativeAspect } = __req("modules/gun-combat.js")

        function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
        function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
        function getHsAttackGeometry(game, attackerId, targetId) {
            const attacker = unit(game, attackerId), target = unit(game, targetId)
            if (!attacker || !target || !attacker.position || !target.position) return null
            return { range: geometry.hexDistance(attacker.position, target.position),
                altitudeDifference: Math.abs(attacker.altitude - target.altitude),
                targetAspectFromAttacker: classifyRelativeAspect(attacker, target),
                attackerAspectFromTarget: classifyRelativeAspect(target, attacker) }
        }
        // 全向格斗弹（剧本 4/5/15/16）。
        //
        // 书：「这种导弹可以从任意方位对敌机发射。因此，只要敌机在本机的前方区域，
        //      不管本机位于敌机的哪一个方位（即使不在后方区域）都可以发射导弹。
        //      但是，高度层的限制不变。此外，如果在敌机后方区域以外发射，
        //      命中判定时的骰子点数需要 +3。」
        //
        // 也就是：规则 14.1.1(2) 的 b)「本机在目标后方」这一条被取消，
        // 改成一个 +3 的代价。a) 目标在前方、c) 高度差 ≤2 都照旧。
        function isAllAspect(game, attacker) {
            const sides = game.scenarioConfig?.combatRules?.allAspectHs
            return Array.isArray(sides) && sides.includes(attacker.scenarioSide)
        }

        function validateHsAttack(game, attackerId, targetId) {
            const attacker = unit(game, attackerId), target = unit(game, targetId)
            if (!inPlay(attacker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
            if (attacker.id === target.id || attacker.owner === target.owner) return { valid: false, reason: "not_enemy" }
            if (game.rhGuidance?.some(g => g.status === "guiding" && g.launcherId === attacker.id)) return { valid: false, reason: "guiding_rh" }
            if (!attacker.readyForAttack) return { valid: false, reason: "not_attack_window" }
            if (attacker.attackUsedThisTurn) return { valid: false, reason: "attack_already_used" }
            const loadout = attacker.weapons?.hs
            if (!loadout || typeof loadout.family !== "string") return { valid: false, reason: "missing_hs_family" }
            const ammo = attacker.ammo?.hs
            if (!Number.isInteger(ammo) || ammo < 1) return { valid: false, reason: "no_hs_ammo" }
            if (!Number.isInteger(loadout.quantity) || loadout.quantity < ammo || loadout.quantity < 1)
                return { valid: false, reason: "invalid_hs_loadout" }
            if (!Number.isInteger(attacker.hsCapacity) || loadout.quantity > attacker.hsCapacity)
                return { valid: false, reason: "hs_capacity" }
            const g = getHsAttackGeometry(game, attackerId, targetId)
            if (!g || g.range < 1) return { valid: false, reason: "same_hex" }
            if (g.altitudeDifference > 2) return { valid: false, reason: "altitude" }
            if (g.targetAspectFromAttacker !== "front") return { valid: false, reason: "target_not_front" }
            const allAspect = isAllAspect(game, attacker)
            if (!allAspect && g.attackerAspectFromTarget !== "rear") return { valid: false, reason: "attacker_not_rear" }
            const threshold = combat.getHsThreshold(loadout.family, g.range)
            if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold" }
            // 全向弹从后方区域**以外**发射：骰点 +3（这是加在判定上的代价，不是射程修正）
            const allAspectPenalty = allAspect && g.attackerAspectFromTarget !== "rear" ? 3 : 0
            return { valid: true, reason: null, geometry: g, threshold, family: loadout.family, allAspect, allAspectPenalty }
        }
        function getLegalHsTargets(game, attackerId) {
            return game.aircraft.filter(target => validateHsAttack(game, attackerId, target.id).valid).map(target => target.id)
        }
        module.exports = { getHsAttackGeometry, validateHsAttack, getLegalHsTargets }

    })

    // ---------- modules/map-geometry.js ----------
    __def("modules/map-geometry.js", function (module, exports, __req) {
        "use strict"

        const COLUMNS = 29
        const ROWS_PER_MAP = 18

        // mapIndex is zero-based: 0 is the first paper map, 1 the second, and so on.
        // Logical positions use flat-top axial coordinates { q, r }.
        // Paper columns increase left-to-right (01 is the leftmost), so q = -column
        // means q decreases as the column number grows. The r conversion incorporates
        // the half-hex downward shift of odd-numbered paper columns.
        //
        // 2026-10-14 更正：这里原来写 "increase right-to-left"，与规则书
        // 「地图A的左侧（格子 00XX 列）」矛盾 —— 书里 00 开头的是左边。

        // 六个方向。0=北 1=东北 2=东南 3=南 4=西南 5=西北（顺时针）。
        //
        // ★ 这张表是 2026-10-15 按**屏幕方向**反推出来的，不是从坐标公式推的。
        //
        // 背景：渲染器把列 01 画在最左（依据是规则书「地图A的左侧（格子 00XX 列）」），
        // 而 q = -column，所以屏幕向右 = q 变小。原来的表是按 q 变大 = 向右写的，
        // 于是四个斜向全部左右颠倒 —— 玩家看到的症状是「向左转之后前进变成往右走」。
        //
        // 推法（work/f16_derive.js）：拿一个基准格，枚举六个逻辑邻居，
        // 各自换算回纸面格号、算出像素坐标，看它在屏幕上到底在哪个方向，
        // 再按「0=上正 / 1=右上 / 2=右下 / 3=下正 / 4=左下 / 5=左上」对号入座。
        // 六个都验证过是距离 1 的真邻居。
        //
        // 垂直的 0/3 不受镜像影响，只有斜向错 —— 这也是之前一直没被发现的原因。
        const DIRECTION_VECTORS = [
            { q: 0, r: -1 },    // 0 北   屏幕上正上方
            { q: -1, r: 0 },    // 1 东北 屏幕上右上
            { q: -1, r: 1 },    // 2 东南 屏幕上右下
            { q: 0, r: 1 },     // 3 南   屏幕上正下方
            { q: 1, r: 0 },     // 4 西南 屏幕上左下
            { q: 1, r: -1 }     // 5 西北 屏幕上左上
        ]

        function requireInteger(value, name) {
            if (!Number.isInteger(value))
                throw new TypeError(name + " must be an integer")
        }

        function requireHeading(heading) {
            requireInteger(heading, "internal heading")
            if (heading < 0 || heading > 5)
                throw new RangeError("internal heading must be between 0 and 5")
        }

        function requirePosition(position) {
            if (!position || typeof position !== "object")
                throw new TypeError("position must be an axial coordinate object")
            requireInteger(position.q, "position.q")
            requireInteger(position.r, "position.r")
        }

        function parsePaperHex(code) {
            if (typeof code !== "string" || !/^\d{4}$/.test(code))
                throw new TypeError("paper hex must be a four-digit string")
            const column = Number(code.slice(0, 2))
            const row = Number(code.slice(2, 4))
            if (column < 1 || column > COLUMNS)
                throw new RangeError("paper hex column must be between 01 and 29")
            if (row < 1 || row > ROWS_PER_MAP)
                throw new RangeError("paper hex row must be between 01 and 18")
            return { code, column, row }
        }

        function formatPaperHex(column, row) {
            requireInteger(column, "paper column")
            requireInteger(row, "paper row")
            if (column < 1 || column > COLUMNS)
                throw new RangeError("paper column must be between 1 and 29")
            if (row < 1 || row > ROWS_PER_MAP)
                throw new RangeError("paper row must be between 1 and 18")
            return String(column).padStart(2, "0") + String(row).padStart(2, "0")
        }

        function paperHexToLogical(mapIndex, code) {
            requireInteger(mapIndex, "mapIndex")
            if (mapIndex < 0)
                throw new RangeError("mapIndex must be zero or greater")
            const { column, row } = parsePaperHex(code)
            const globalRow = mapIndex * ROWS_PER_MAP + row
            return {
                q: -column,
                r: globalRow - 1 + Math.ceil(column / 2)
            }
        }

        function logicalToPaperHex(position) {
            requirePosition(position)
            const column = -position.q
            if (column < 1 || column > COLUMNS)
                throw new RangeError("logical position is outside the numbered paper columns")
            const globalRow = position.r - Math.ceil(column / 2) + 1
            if (globalRow < 1)
                throw new RangeError("logical position is above the first numbered row")
            const mapIndex = Math.floor((globalRow - 1) / ROWS_PER_MAP)
            const row = (globalRow - 1) % ROWS_PER_MAP + 1
            return { mapIndex, code: formatPaperHex(column, row), column, row }
        }

        function neighbor(position, internalHeading) {
            requirePosition(position)
            requireHeading(internalHeading)
            const vector = DIRECTION_VECTORS[internalHeading]
            return { q: position.q + vector.q, r: position.r + vector.r }
        }

        function neighbors(position) {
            requirePosition(position)
            return DIRECTION_VECTORS.map((unused, heading) => neighbor(position, heading))
        }

        function hexDistance(a, b) {
            requirePosition(a)
            requirePosition(b)
            const dq = a.q - b.q
            const dr = a.r - b.r
            return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
        }

        function turnLeft(heading) {
            requireHeading(heading)
            return (heading + 5) % 6
        }

        function turnRight(heading) {
            requireHeading(heading)
            return (heading + 1) % 6
        }

        function oppositeHeading(heading) {
            requireHeading(heading)
            return (heading + 3) % 6
        }

        function paperHeadingToInternal(heading) {
            requireInteger(heading, "paper heading")
            if (heading < 1 || heading > 6)
                throw new RangeError("paper heading must be between 1 and 6")
            return heading === 6 ? 0 : heading
        }

        function internalHeadingToPaper(heading) {
            requireHeading(heading)
            return heading === 0 ? 6 : heading
        }

        // 「在编号区里吗」—— 也就是"还在地图上吗"。
        //
        // ★ 关于实物图最外圈那半格：它只是**画出去表示"出去了"**，没有实际意义，
        //   不是能站的格子。所以棋盘就是列 01~29（COLUMNS）、行 01~18（ROWS_PER_MAP），
        //   **没有 00 列**。
        //   剧本原文里的「格子 00XX 列」指的就是最外侧那一列（列 01）；
        //   规则 3.1「进入地图边缘（半格）时即判定为走出地图了」= 从列 01 再往外一步就算出图。
        //   （2026-10-16 用户确认，不要再照"00 列"去加一格）
        function isInsideNumberedMap(position, mapCount) {
            requirePosition(position)
            requireInteger(mapCount, "mapCount")
            if (mapCount < 1)
                throw new RangeError("mapCount must be at least 1")
            const column = -position.q
            if (column < 1 || column > COLUMNS)
                return false
            const globalRow = position.r - Math.ceil(column / 2) + 1
            return globalRow >= 1 && globalRow <= mapCount * ROWS_PER_MAP
        }

        const api = {
            parsePaperHex,
            formatPaperHex,
            paperHexToLogical,
            logicalToPaperHex,
            neighbor,
            neighbors,
            hexDistance,
            turnLeft,
            turnRight,
            oppositeHeading,
            paperHeadingToInternal,
            internalHeadingToPaper,
            isInsideNumberedMap,
            // 方向表的**唯一真相来源**。界面层（方位示意图、航向罗盘）不要另抄一份 ——
            // 2026-10-15 就是抄了一份没跟着改，方位示意图整个镜像了 ✗
            DIRECTION_VECTORS
        }

        if (typeof module !== "undefined" && module.exports)
            module.exports = api
        if (typeof globalThis !== "undefined")
            globalThis.F16MapGeometry = api

    })

    // ---------- modules/radar.js ----------
    __def("modules/radar.js", function (module, exports, __req) {
        "use strict"

        const { classifyRelativeAspect } = __req("modules/gun-combat.js")

        function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
        function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
        function getRadarLockByLocker(game, lockerId) {
            return Array.isArray(game?.radarLocks) ? game.radarLocks.find(lock => lock.lockerId === lockerId && lock.status === "locked") || null : null
        }
        function hasOwnRadarLock(game, lockerId, targetId) {
            const lock = getRadarLockByLocker(game, lockerId)
            return !!lock && lock.targetId === targetId
        }
        function getRadarGeometry(game, lockerId, targetId) {
            const locker = unit(game, lockerId), target = unit(game, targetId)
            if (!locker?.position || !target?.position) return null
            return { altitudeDifference: Math.abs(target.altitude - locker.altitude), targetAspectFromLocker: classifyRelativeAspect(locker, target) }
        }
        function validateRadarLockGeometry(game, lockerId, targetId) {
            const locker = unit(game, lockerId), target = unit(game, targetId)
            if (!inPlay(locker) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
            if (locker.id === target.id || locker.owner === target.owner) return { valid: false, reason: "not_enemy" }
            const geometry = getRadarGeometry(game, lockerId, targetId)
            if (!geometry || geometry.altitudeDifference > 3) return { valid: false, reason: "altitude", geometry }
            if (geometry.targetAspectFromLocker !== "front") return { valid: false, reason: "target_not_front", geometry }
            return { valid: true, reason: null, geometry }
        }
        function friendlyLockPenalty(game, lockerId, targetId) {
            const locker = unit(game, lockerId)
            return game?.radarLocks?.some(lock => lock.status === "locked" && lock.targetId === targetId &&
                lock.lockerId !== lockerId && unit(game, lock.lockerId)?.owner === locker?.owner) ? -1 : 0
        }
        function calculateModifiedRadarValue(game, lockerId, targetId) {
            const locker = unit(game, lockerId), target = unit(game, targetId)
            if (!locker || !target || !Number.isInteger(locker.radarValue)) return null
            const difference = target.altitude - locker.altitude
            const altitudeModifier = Math.max(-3, Math.min(3, -difference))
            const friendlyModifier = friendlyLockPenalty(game, lockerId, targetId)
            return { base: locker.radarValue, altitudeModifier, friendlyModifier,
                modified: locker.radarValue + altitudeModifier + friendlyModifier }
        }
        function validateRadarLockAttempt(game, lockerId, targetId) {
            if (!game?.optionalRadarRules) return { valid: false, reason: "optional_radar_disabled" }
            if (game.phase !== "rh_launch") return { valid: false, reason: "not_rh_launch_phase" }
            if (game.currentAircraftId !== lockerId) return { valid: false, reason: "not_current_aircraft" }
            const locker = unit(game, lockerId)
            if (!Number.isInteger(locker?.radarValue) || locker.radarValue <= 0) return { valid: false, reason: "no_radar" }
            if (locker.radarAttemptedThisTurn) return { valid: false, reason: "already_attempted" }
            if (getRadarLockByLocker(game, lockerId)) return { valid: false, reason: "already_locked" }
            const geometry = validateRadarLockGeometry(game, lockerId, targetId)
            if (!geometry.valid) return geometry
            return { valid: true, reason: null, geometry: geometry.geometry,
                radar: calculateModifiedRadarValue(game, lockerId, targetId) }
        }
        function getLegalRadarTargets(game, lockerId) {
            return Array.isArray(game?.aircraft) ? game.aircraft.filter(a => validateRadarLockAttempt(game, lockerId, a.id).valid).map(a => a.id) : []
        }
        function resolveRadarRoll(modifiedRadarValue, roll) {
            if (!Number.isInteger(modifiedRadarValue) || !Number.isInteger(roll)) return null
            return roll <= modifiedRadarValue ? "locked" : "failed"
        }
        function createRadarLock(game, lockerId, targetId) {
            const locker = unit(game, lockerId)
            return { id: `radar-${Number.isInteger(game.nextRadarLockId) ? game.nextRadarLockId : 1}`,
                lockerId, targetId, owner: locker.owner, acquiredTurn: game.turn, status: "locked" }
        }
        function cleanupRadarLocks(game) {
            const kept = [], removed = []
            for (const lock of game?.radarLocks || []) {
                const check = validateRadarLockGeometry(game, lock.lockerId, lock.targetId)
                if (lock.status === "locked" && check.valid) kept.push(lock)
                else removed.push({ ...lock, status: "cleared", clearedTurn: game.turn, reason: check.reason || "invalid" })
            }
            return { kept, removed }
        }

        module.exports = { getRadarLockByLocker, hasOwnRadarLock, getRadarGeometry, validateRadarLockGeometry,
            friendlyLockPenalty, calculateModifiedRadarValue, validateRadarLockAttempt, getLegalRadarTargets,
            resolveRadarRoll, createRadarLock, cleanupRadarLocks }

    })

    // ---------- modules/rh-missile.js ----------
    __def("modules/rh-missile.js", function (module, exports, __req) {
        "use strict"

        const geometry = __req("modules/map-geometry.js")
        const combat = __req("modules/combat.js")
        const { classifyRelativeAspect } = __req("modules/gun-combat.js")
        const radar = __req("modules/radar.js")

        const ACTIVE_STATUS = "guiding"
        const TERMINAL_STATUSES = Object.freeze(["aborted", "resolved", "missed", "hit", "cancelled"])

        function unit(game, id) { return game?.aircraft?.find(a => a.id === id) || null }
        function inPlay(a) { return !!a && a.status !== "destroyed" && a.status !== "exited" && !a.crashed && !a.exited }
        function activeGuidance(game) { return Array.isArray(game?.rhGuidance) ? game.rhGuidance.filter(g => g.status === ACTIVE_STATUS) : [] }
        function getActiveGuidanceByLauncher(game, launcherId) {
            return activeGuidance(game).find(g => g.launcherId === launcherId) || null
        }
        function isAircraftGuiding(game, launcherId) { return !!getActiveGuidanceByLauncher(game, launcherId) }
        function getRhGeometry(game, launcherId, targetId) {
            const launcher = unit(game, launcherId), target = unit(game, targetId)
            if (!launcher?.position || !target?.position) return null
            return {
                range: geometry.hexDistance(launcher.position, target.position),
                altitudeDifference: Math.abs(launcher.altitude - target.altitude),
                targetAspectFromLauncher: classifyRelativeAspect(launcher, target)
            }
        }
        function validFamily(game, launcher) {
            const family = launcher?.weapons?.rh?.family
            return typeof family === "string" && Object.prototype.hasOwnProperty.call(game?.combatTables?.rh || {}, family)
                ? family : (typeof family === "string" && combat.getRhThreshold(family, 4) !== null ? family : null)
        }
        function validateRhLaunch(game, launcherId, targetId) {
            const launcher = unit(game, launcherId), target = unit(game, targetId)
            if (game?.phase !== "rh_launch") return { valid: false, reason: "not_rh_launch_phase" }
            if (!inPlay(launcher) || !inPlay(target)) return { valid: false, reason: "aircraft_not_in_play" }
            if (launcher.id === target.id || launcher.owner === target.owner) return { valid: false, reason: "not_enemy" }
            if (game.currentAircraftId !== launcher.id) return { valid: false, reason: "not_current_launcher" }
            if (launcher.attackUsedThisTurn) return { valid: false, reason: "attack_already_used" }
            if (isAircraftGuiding(game, launcher.id)) return { valid: false, reason: "already_guiding" }
            if (game.optionalRadarRules && !radar.hasOwnRadarLock(game, launcher.id, target.id))
                return { valid: false, reason: "target_not_radar_locked" }
            const family = validFamily(game, launcher)
            if (!family) return { valid: false, reason: "missing_rh_family" }
            if (!Number.isInteger(launcher.ammo?.rh) || launcher.ammo.rh < 1) return { valid: false, reason: "no_rh_ammo" }
            const loadout = launcher.weapons.rh
            if (!Number.isInteger(loadout.quantity) || loadout.quantity < 1 || loadout.quantity < launcher.ammo.rh)
                return { valid: false, reason: "invalid_rh_loadout" }
            const g = getRhGeometry(game, launcherId, targetId)
            if (!g || g.range === 0) return { valid: false, reason: "same_hex" }
            if (g.altitudeDifference > 3) return { valid: false, reason: "altitude" }
            if (g.targetAspectFromLauncher !== "front") return { valid: false, reason: "target_not_front" }
            return { valid: true, reason: null, family, geometry: g }
        }
        function getLegalRhTargets(game, launcherId) {
            return Array.isArray(game?.aircraft) ? game.aircraft.filter(a => validateRhLaunch(game, launcherId, a.id).valid).map(a => a.id) : []
        }
        function createRhGuidance(game, launcherId, targetId) {
            const check = validateRhLaunch(game, launcherId, targetId)
            if (!check.valid) return { valid: false, reason: check.reason, guidance: null }
            const serial = Number.isInteger(game.nextRhGuidanceId) ? game.nextRhGuidanceId : 1
            return { valid: true, reason: null, guidance: { id: `rh-${serial}`, launcherId, targetId,
                missileFamily: check.family, launchedTurn: game.turn, status: ACTIVE_STATUS, endedTurn: null, reason: null } }
        }
        function canAbortRhGuidance(game, player, launcherId) {
            const launcher = unit(game, launcherId), guidance = getActiveGuidanceByLauncher(game, launcherId)
            if (!launcher || launcher.owner !== player || !guidance) return false
            if (game.currentAircraftId !== launcherId || game.active !== player) return false
            return ["move_aircraft", "post_move_attack", "choose_attack_target", "rh_resolution", "rh_launch"].includes(game.phase)
        }
        function abortRhGuidance(game, launcherId, reason = "player_aborted") {
            const guidance = getActiveGuidanceByLauncher(game, launcherId)
            if (!guidance) return { valid: false, reason: "not_guiding", guidance: null }
            return { valid: true, reason: null, guidance: { ...guidance, status: "aborted", endedTurn: game.turn, reason } }
        }
        function validateRhResolution(game, guidance) {
            if (!guidance || guidance.status !== ACTIVE_STATUS) return { valid: false, reason: "not_guiding", roll: false }
            if (guidance.launchedTurn !== game.turn - 1) return { valid: false, reason: "wrong_turn", roll: false }
            const launcher = unit(game, guidance.launcherId), target = unit(game, guidance.targetId)
            if (!inPlay(launcher)) return { valid: false, reason: "launcher_unavailable", roll: false }
            if (!inPlay(target)) return { valid: false, reason: "target_unavailable", roll: false }
            const g = getRhGeometry(game, launcher.id, target.id)
            if (!g || g.targetAspectFromLauncher !== "front") return { valid: false, reason: "aspect", roll: false, geometry: g }
            if (!combat.validateRhGeometry(g.range, g.altitudeDifference))
                return { valid: false, reason: g.range < 4 ? "range" : "altitude", roll: false, geometry: g }
            const threshold = combat.getRhThreshold(guidance.missileFamily, g.range)
            if (!Number.isInteger(threshold)) return { valid: false, reason: "no_threshold", roll: false, geometry: g }
            return { valid: true, reason: null, roll: true, geometry: g, threshold, family: guidance.missileFamily }
        }
        function resolveRhRoll(threshold, roll) { return combat.resolveMissileRoll(threshold, roll) }

        module.exports = { ACTIVE_STATUS, TERMINAL_STATUSES, getActiveGuidanceByLauncher, isAircraftGuiding,
            getRhGeometry, getLegalRhTargets, validateRhLaunch, createRhGuidance, canAbortRhGuidance,
            abortRhGuidance, validateRhResolution, resolveRhRoll }

    })

    // ---------- modules/scenario-framework.js ----------
    __def("modules/scenario-framework.js", function (module, exports, __req) {
        "use strict"

        const geometry = __req("modules/map-geometry.js")
        const data = __req("data.js")

        function clone(value) { return JSON.parse(JSON.stringify(value)) }
        function sideRole(config, side) {
            if (!config?.roles || !config.roles[side]) throw new RangeError("Unknown scenario side: " + side)
            return config.roles[side]
        }
        // 剧本的初期配置约束。
        //
        // 书里每个剧本的「初期配置」写法差别很大：
        //   「全机在第 1 回合从地图 A 的任意边缘进入」
        //   「全机放置于地图 A 边缘 3 格以内。机头方向必须朝向地图指北针的 3 方向」
        //   「全机从地图 A 的左侧（格子 00XX 列）开始 5 格以内配置」
        //   「格子列 00XX~15XX 的任意格配置」
        //   「2 机放置在地图 A 中心同一格（大致）上」
        //   「必须距离 F-86 5 格以上」
        // 所以约束是**一组可组合的条件**，而不是一个 zone 枚举。
        // 下面这些都返回「候选格号的集合」，逐条求交。

        // zone 参数保留（"anywhere" / "edge"），老调用方还在用。
        // 新增的组合约束走 buildDeploymentPredicates，这里是它的基础集合。
        function allPaperHexes(zone = "anywhere") {
            const result = []
            for (let column = 1; column <= data.map_spec.columns; column++) {
                for (let row = 1; row <= data.map_spec.rows_per_map; row++) {
                    if (zone === "edge" && column !== 1 && column !== data.map_spec.columns && row !== 1 && row !== data.map_spec.rows_per_map) continue
                    result.push(geometry.formatPaperHex(column, row))
                }
            }
            return result
        }

        function parseHex(code) {
            const column = Number(code.slice(0, 2))
            const row = Number(code.slice(2, 4))
            return { column, row }
        }

        // 「任意边缘进入」：四条边上的完全格。半格不算 —— 那是图外。
        function isEdgeHex(code) {
            const { column, row } = parseHex(code)
            return column === 1 || column === data.map_spec.columns || row === 1 || row === data.map_spec.rows_per_map
        }

        function buildDeploymentPredicates(rule, unit, game) {
            const checks = []
            const zone = rule.zone || "anywhere"

            // zone: anywhere / edge / edge:left / edge:right / edge:top / edge:bottom
            // 「左侧（格子 00XX 列）」= 列 1；「右侧」= 最后一列。
            if (zone.startsWith("edge:")) {
                const side = zone.slice(5)
                checks.push(code => isEdgeHex(code))
                if (side === "left") checks.push(code => parseHex(code).column === 1)
                else if (side === "right") checks.push(code => parseHex(code).column === data.map_spec.columns)
                else if (side === "top") checks.push(code => parseHex(code).row === 1)
                else if (side === "bottom") checks.push(code => parseHex(code).row === data.map_spec.rows_per_map)
                if (side !== "left" && side !== "right" && side !== "top" && side !== "bottom")
                    throw new RangeError("Unknown deployment edge: " + side)
            } else if (zone !== "anywhere" && zone !== "edge") {
                throw new RangeError("Unknown deployment zone: " + zone)
            }

            // 「放置于地图A边缘3格以内」：离最近的地图边不超过 N 格。
            // 注意这和 zone:"edge" 不同 —— 后者只在边缘那一圈完全格上，
            // 而「边缘3格以内」是沿着四条边的一整条带。
            if (Number.isInteger(rule.edgeWithin)) {
                checks.push(code => {
                    const { column, row } = parseHex(code)
                    const distance = Math.min(column - 1, data.map_spec.columns - column, row - 1, data.map_spec.rows_per_map - row)
                    return distance <= rule.edgeWithin
                })
            }

            // 「格子列 00XX~15XX」这类列范围。用的是纸面列号（1 起）。
            if (Number.isInteger(rule.columnMin)) checks.push(code => parseHex(code).column >= rule.columnMin)
            if (Number.isInteger(rule.columnMax)) checks.push(code => parseHex(code).column <= rule.columnMax)
            if (Number.isInteger(rule.columnFromLeftWithin))
                checks.push(code => parseHex(code).column <= rule.columnFromLeftWithin)
            if (Number.isInteger(rule.columnFromRightWithin))
                checks.push(code => parseHex(code).column >= data.map_spec.columns - rule.columnFromRightWithin + 1)

            // 「地图 A 的中心位置」「边缘 3 格以内」这类以某点为圆心的范围。
            if (Number.isInteger(rule.centerWithin)) {
                const centerColumn = (data.map_spec.columns + 1) / 2
                const centerRow = (data.map_spec.rows_per_map + 1) / 2
                checks.push(code => {
                    const { column, row } = parseHex(code)
                    return geometry.hexDistance(geometry.paperHexToLogical(rule.mapIndex || 0, geometry.formatPaperHex(Math.round(centerColumn), Math.round(centerRow))),
                        geometry.paperHexToLogical(rule.mapIndex || 0, code)) <= rule.centerWithin
                })
            }

            return checks
        }

        function deploymentHexes(game, unit) {
            const rule = unit.deploymentRule || { mapIndex: 0, zone: "anywhere" }
            if (!Number.isInteger(rule.mapIndex) || rule.mapIndex < 0 || rule.mapIndex >= game.mapCount)
                throw new RangeError("Deployment mapIndex is outside the scenario maps")

            // "edge" 走 allPaperHexes 的快路径；"edge:left" 这类细分再叠谓词。
            const base = rule.zone === "edge" ? "edge" : "anywhere"
            const checks = buildDeploymentPredicates(rule, unit, game)

            return allPaperHexes(base).filter(code => {
                if (!checks.every(check => check(code))) return false

                const position = geometry.paperHexToLogical(rule.mapIndex, code)

                // 同格只能有一架
                if (game.aircraft.some(other => other.deployed && other.position && geometry.hexDistance(position, other.position) === 0)) return false

                // 「必须距离 XX 5 格以上」
                if (Number.isInteger(rule.minimumEnemyDistance)) {
                    const enemies = game.aircraft.filter(other => other.owner !== unit.owner && other.deployed && other.position)
                    if (!enemies.every(enemy => geometry.hexDistance(position, enemy.position) >= rule.minimumEnemyDistance)) return false
                }

                // 「与相邻飞机必须相距 3 格以内」「2 机同格」「2 机同向 3 格以内」
                // 软约束：第一架没有友机可参照，就直接通过。
                if (Number.isInteger(rule.friendlyWithin)) {
                    const friends = game.aircraft.filter(other => other !== unit && other.owner === unit.owner && other.deployed && other.position)
                    if (friends.length && !friends.every(friend => geometry.hexDistance(position, friend.position) <= rule.friendlyWithin)) return false
                }

                return true
            })
        }

        function rollTotal(spec, random) {
            if (!spec || !["shared_roll", "per_unit_roll"].includes(spec.mode)) throw new TypeError("Unknown altitude mode")
            if (!Number.isInteger(spec.dice) || spec.dice < 1 || !Number.isInteger(spec.sides) || spec.sides < 2 || !Number.isInteger(spec.modifier))
                throw new TypeError("Invalid altitude roll")
            let total = spec.modifier
            for (let i = 0; i < spec.dice; i++) total += random(spec.sides) + 1
            return total
        }
        function altitudeChoices(spec) {
            if (!Number.isInteger(spec.min) || !Number.isInteger(spec.max) || spec.min > spec.max) throw new TypeError("Invalid altitude choice range")
            return Array.from({ length: spec.max - spec.min + 1 }, (_, index) => spec.min + index)
        }
        const altitudeBounds = __req("data.js").altitude

        // 高度模式里有两类要**参照别的阵营的结果**：
        //   剧本 8  「在先初设的印度方飞机单位的高度上下 10 高度层内登场」
        //   剧本 11 F-104「掷 3 个骰子取最大值，但比解放军基准高度高的话变成与基准相同」
        // 所以分两遍：先算出各方的「基准高度」，再逐机分配 —— 否则引用方排在前面时会读不到。
        //
        // 基准高度 baseBySide[side] 的约定：该方**全机同高**时记那个值；
        // 每机各掷（per_unit_roll）或逐机自选时没有单一基准，记 null。
        const ALTI_MODE_NO_REF = ["shared_roll", "per_unit_roll", "choice", "fixed", "base_spread", "capped_roll"]

        function clampAltitude(value) {
            return Number.isInteger(value) ? Math.min(Math.max(altitudeBounds.min, value), altitudeBounds.max) : value
        }

        // 只管掷骰。rollTotal 会校验 mode，新模式的 spec 不该走它。
        function rollDice(spec, random) {
            let total = spec.modifier || 0
            for (let i = 0; i < (spec.dice || 0); i++) total += random(spec.sides) + 1
            return total
        }

        function diceMax(spec, random) {
            let best = 0
            for (let i = 0; i < spec.dice; i++) best = Math.max(best, random(spec.sides) + 1)
            return best + (spec.modifier || 0)
        }

        function resolveAltitudes(config, random) {
            const baseBySide = {}
            const resolved = new Map()

            function resolveOne(force, round, previousBase) {
                if (force.altitude.mode === "same_as_previous") {
                    if (!Number.isInteger(previousBase)) return null
                    return { base: previousBase }
                }
                const spec = force.altitude
                if (spec.mode === "shared_roll") return { base: rollTotal(spec, random) }
                if (spec.mode === "fixed") return { base: spec.level }
                // 「2D6+3 为基准高度（最小 5 最大 15）。各机高度在基准 ±1 以内。」
                if (spec.mode === "base_spread") {
                    const base = clampAltitude(Math.min(Math.max(rollDice(spec, random), spec.min), spec.max))
                    const spread = Number.isInteger(spec.spread) ? spec.spread : 0
                    const list = []
                    for (let offset = -spread; offset <= spread; offset++) {
                        const value = clampAltitude(base + offset)
                        if (!list.includes(value)) list.push(value)
                    }
                    return { base, choices: list.sort((a, b) => a - b) }
                }
                // 「掷 3 个骰子，最大的点数为初始高度层。但是比…基准高度高的话，变成与基准高度相同。」
                if (spec.mode === "capped_roll") {
                    let value = spec.take === "max" ? diceMax(spec, random) : rollTotal(spec, random)
                    if (spec.capBySide) {
                        if (round === 1 || !Number.isInteger(baseBySide[spec.capBySide])) return null   // 等第二轮
                        value = Math.min(value, baseBySide[spec.capBySide])
                    }
                    if (Number.isInteger(spec.min)) value = Math.max(value, spec.min)
                    if (Number.isInteger(spec.max)) value = Math.min(value, spec.max)
                    return { base: clampAltitude(value) }
                }
                if (spec.mode === "choice") {
                    if (spec.relativeTo) {
                        if (round === 1 || !Number.isInteger(baseBySide[spec.relativeTo])) return null
                        const ref = baseBySide[spec.relativeTo]
                        const spread = Number.isInteger(spec.spread) ? spec.spread : 0
                        const list = []
                        for (let value = ref - spread; value <= ref + spread; value++) {
                            const clamped = clampAltitude(value)
                            if (!list.includes(clamped)) list.push(clamped)
                        }
                        return { base: null, choices: list.sort((a, b) => a - b) }
                    }
                    return { base: null, choices: altitudeChoices(spec) }
                }
                // 「全机在同一高度」但拆成了几条 force（比如「2 架里只有 1 架挂弹」把一对拆成 1+1）。
                // 后一条跟随**紧邻的上一条**，而不是「同一方上一个基准」——
                // 剧本 10 里初设一对和增援一对各自掷各自的骰子，用同方基准会串味。
                if (spec.mode === "same_as_previous") {
                    if (round === 1 || !Number.isInteger(baseBySide.__previous)) return null
                    return { base: baseBySide.__previous }
                }
                if (spec.mode === "per_unit_roll") return { base: null }
                throw new TypeError("Unknown altitude mode: " + spec.mode)
            }

            // 两轮：第一轮算不依赖别人的，第二轮算要引用的
            for (const round of [1, 2]) {
                config.forces.forEach((force, index) => {
                    if (resolved.has(index)) return
                    // 「上一条的基准」= 自己前面最近一条已经有基准的 force
                    let previousBase = null
                    for (let k = index - 1; k >= 0; k--) {
                        const prev = resolved.get(k)
                        if (prev && Number.isInteger(prev.base)) { previousBase = prev.base; break }
                    }
                    const result = resolveOne(force, round, previousBase)
                    if (result === null) return
                    resolved.set(index, result)
                    if (Number.isInteger(result.base)) baseBySide[force.side] = result.base
                })
            }
            return { resolved, baseBySide }
        }

        function buildRoster(config, random, makeUnit) {
            if (!config || !Array.isArray(config.forces) || !config.forces.length) throw new TypeError("Scenario forces are required")
            const units = [], altitudeLog = []
            let nextId = 0
            const { resolved } = resolveAltitudes(config, random)
            for (let forceIndex = 0; forceIndex < config.forces.length; forceIndex++) {
                const force = config.forces[forceIndex]
                const owner = sideRole(config, force.side)
                if (!Number.isInteger(force.count) || force.count < 1) throw new TypeError("Force count must be positive")
                const plan = resolved.get(forceIndex)
                if (!plan) throw new TypeError("Altitude could not be resolved for force " + forceIndex)
                const choices = plan.choices || null
                // base_spread 是「基准 ±1 各机自选」-> 走 choices；
                // 其余有基准的模式（含 capped_roll「全机同高」）直接取那个值。
                const shared = Number.isInteger(plan.base) && force.altitude.mode !== "base_spread" ? plan.base : null
                const fixed = force.altitude.mode === "fixed" ? plan.base : null
                if (fixed !== null && (fixed < altitudeBounds.min || fixed > altitudeBounds.max))
                    console.warn("Scenario altitude " + fixed + " 超出高度表 " + altitudeBounds.min + "~" + altitudeBounds.max + "，已夹取")
                for (let index = 0; index < force.count; index++) {
                    let altitude = fixed !== null ? fixed
                        : choices ? choices[0]
                        : shared === null ? rollDice(force.altitude, random) : shared
                    if (Number.isInteger(altitude)) altitude = clampAltitude(altitude)
                    const unit = makeUnit(nextId++, owner, force.aircraftType, "0101", altitude, 0)
                    unit.position = null; unit.heading = null; unit.deployed = false
                    unit.scenarioSide = force.side; unit.forceIndex = index
                    // 同编队强制同高用：一个 force 一个 key
                    unit.forceKey = owner + "/" + force.aircraftType + "/" + forceIndex
                    unit.altitudeSameForForce = force.altitude.sameForForce === true
                    // 入场回合：书里写在「B. 初期配置」或「D. 增援」条里，两种写法都收。
                    // 只认 force.entryTurn 的话，「第 3 回合从地图 A 的任意边缘进入」
                    // 写进 deployment 就完全不生效，增援会第 1 回合就冒出来。
                    const rawEntryTurn = Number.isInteger(force.entryTurn) ? force.entryTurn
                        : Number.isInteger(force.deployment?.entryTurn) ? force.deployment.entryTurn : null
                    // 条件增援（剧本 10「己方首损后掷骰」）建队时不给入场回合，
                    // 等 beginTurn 里的 resolveConditionalEntries 掷出来。
                    unit.conditionalEntry = force.deployment?.conditionalEntry || null
                    unit.triggerMapIndex = Number.isInteger(force.deployment?.triggerMapIndex) ? force.deployment.triggerMapIndex : null
                    unit.entryTurn = rawEntryTurn === null ? (unit.conditionalEntry ? null : 1) : rawEntryTurn
                    unit.deploymentRule = clone(force.deployment)
                    unit.initialAltitudeOptions = choices ? [...choices] : null
                    if (force.variant) {
                        unit.scenarioAircraftId = force.variant.id || force.aircraftType
                        if (force.variant.nameZh) unit.name.zh = force.variant.nameZh
                        if (force.variant.nameEn) unit.name.en = force.variant.nameEn
                    }
                    unit.weapons = { hs: null, rh: null }; unit.ammo.hs = 0; unit.ammo.rh = 0
                    for (const kind of ["hs", "rh"]) if (force.weapons?.[kind]) {
                        unit.weapons[kind] = clone(force.weapons[kind]); unit.ammo[kind] = force.weapons[kind].quantity
                    }
                    if (force.overrides?.gunDisabled) { unit.gunClass = null; unit.gunAmmo = 0; unit.ammo.gun = 0 }
                    // 规则 9.0(2)：轰炸状态的飞机只能在飞行状态表中心 9 格活动、移动力减 1。
                    // 引擎里这个状态叫 misbombed，flight-state.js 的 restricted() 早就认它 ——
                    // 缺的只是没人把飞机设进去。
                    if (force.bomber === true) {
                        unit.damageState = "misbombed"; unit.bomber = true; unit.bombsDropped = false
                        // 剧本 8 的隐藏轰炸机：真假轰炸机都带这个标记，
                        // 但只有 scenarioConfig.hiddenBombers 列出的阵营会被整体压制。
                        if (force.hiddenBomber === true) unit.isHiddenBomber = true
                    }
                    units.push(unit); altitudeLog.push({ aircraftId: unit.id, side: force.side, altitude })
                }
            }
            return { units, altitudeLog }
        }
        // 脱离事件解析：从哪张图的哪条边飞出去的。
        //
        // exitEvent 的形状是 { from, to, heading }。方向不靠 heading 推 ——
        // heading 是六向里的一个，而"图的哪条边"要看的是相对位移，
        // 同一个 heading 在图角和图边可能对应不同的边。
        function exitInfo(event) {
            if (!event || !event.from || !event.to)
                return null
            let paper
            try { paper = geometry.logicalToPaperHex(event.from) } catch (error) { return null }
            const dq = event.to.q - event.from.q
            const globalRow = position => position.r - Math.ceil((-position.q) / 2) + 1
            const drow = globalRow(event.to) - globalRow(event.from)
            // ★ 左右标签 2026-10-15 对调过。
            //
            // q = -column，所以列 01 在最左、列 29 在最右。
            //   从列 01 出发、dq > 0（q 变大 = 列变小）= 往**左**出图 -> "left"
            //   从列 29 出发、dq < 0（q 变小 = 列变大）= 往**右**出图 -> "right"
            // 原来写反了，和 DIRECTION_VECTORS 是同一个镜像错误。
            // 症状：剧本 3 的胜利条件 { mapIndex: 2, edge: "right" } 永远判不出来。
            const edge = paper.column === 1 && dq > 0 ? "left"
                : paper.column === data.map_spec.columns && dq < 0 ? "right"
                : paper.row === 1 && drow < 0 ? "top"
                : paper.row === data.map_spec.rows_per_map && drow > 0 ? "bottom" : null
            return { mapIndex: paper.mapIndex, column: paper.column, row: paper.row, edge }
        }

        function matchesCondition(game, condition) {
            const role = sideRole(game.scenarioConfig, condition.side)
            const own = game.aircraft.filter(unit => unit.owner === role)
            const enemy = game.aircraft.filter(unit => unit.owner !== role)
            if (condition.type === "enemy_destroyed_at_least") return enemy.filter(unit => unit.status === "destroyed").length >= condition.count
            if (condition.type === "own_undamaged") return own.every(unit => unit.status !== "damaged" && unit.status !== "destroyed" && unit.damageState === "normal" && !unit.crashed)
            // 脱离的判定两个字段取或：commitPlan 现在会把它们一起写，但老存档里
            // extend 系列的脱离只写了 status —— 只认 exited 会漏掉那些单位。
            const hasLeftBoard = unit => (unit.exited || unit.status === "exited") && !unit.crashed && unit.status !== "destroyed"
            // 剧本 9 / 剧本 8：只有**轰炸武装状态**的飞机飞出去才算数。
            // 规则原文「安哥拉方宣告了扔掉轰炸武装后，无法从地图A左侧离开地图来得分了」
            // —— 原来这条没判，扔掉炸弹照样拿分、照样凑速胜 ✗
            const stillBombing = unit => unit.damageState === "misbombed" && unit.bombsDropped !== true
            const exitedMatching = (unit, condition) => {
                if (!hasLeftBoard(unit)) return false
                if (condition.undamaged && unit.damageState !== "normal") return false
                if (condition.bombing && !stillBombing(unit)) return false
                // 有些条件只管某个机型（剧本 2 的 F-105、剧本 9 的 MiG-17、剧本 8 的轰炸型 MiG-21）
                if (condition.aircraftType && unit.aircraftTypeId !== condition.aircraftType) return false
                if (!condition.edge && condition.mapIndex === undefined) return true
                const info = exitInfo(unit.exitEvent)
                if (!info) return false
                if (condition.mapIndex !== undefined && info.mapIndex !== condition.mapIndex) return false
                return !condition.edge || info.edge === condition.edge
            }
            if (condition.type === "own_exited_at_least")
                return own.filter(unit => exitedMatching(unit, condition)).length >= condition.count
            // 剧本 6「直到游戏结束为止，索马里一方都没有一架轰炸机从地图B右侧离开的话，
            // 那么不论VP如何，都判定埃塞俄比亚一方获胜」—— 这是**反向**条件：
            // 一架都没出去才算成立。原来只有 own_exited_at_least，这条根本表达不了。
            if (condition.type === "own_exited_none")
                return own.filter(unit => exitedMatching(unit, condition)).length === 0
            // ★ 新增三类条件 —— 规则书里好几条胜利条件引擎原来判不了：
            //
            //   enemy_hit_all            敌方**全部**被击落或损伤（"击落或损伤全机"）
            //                            —— 原来只有 enemy_destroyed_at_least（只数击落），
            //                            贝卡高原和巴基斯坦 1988 都是"击落**或损伤**全机" ✓
            //   own_losses_less_than     己方被击落**少于** N 架
            //                            —— 原来只有 own_undamaged（一架都不许损），
            //                            而规则原文是"不被击落**大于等于 2 架**"，2 架以内都算达标
            //   own_reached_column       己方无伤抵达某张地图的某一列
            //                            —— 81192 的"无伤穿越 B 图右侧往左数 5 格的领海基线"
            if (condition.type === "enemy_hit_all")
                return enemy.length > 0 && enemy.every(unit =>
                    unit.status === "destroyed" || unit.crashed || unit.status === "damaged" || unit.damageState === "damaged")

            if (condition.type === "own_losses_less_than") {
                const lost = own.filter(unit => unit.status === "destroyed" || unit.crashed).length
                return lost < condition.count
            }

            if (condition.type === "own_reached_column") {
                // 81192 的"美军无伤穿越 B 图右侧往左数 5 格的中国领海基线"。
                // 用 geometry.logicalToPaperHex 拿到列号（返回 {mapIndex, code, column, row}），
                // 列数从地图规格取，别写死。
                const columns = data.map_spec?.columns || data.map_spec?.map_columns || 29
                return own.some(unit => {
                    if (unit.status === "destroyed" || unit.crashed) return false
                    if (condition.undamaged && unit.damageState !== "normal") return false
                    if (condition.aircraftType && unit.aircraftTypeId !== condition.aircraftType) return false
                    if (!unit.position) return false
                    let paper = null
                    try { paper = geometry.logicalToPaperHex(unit.position) } catch (error) { return false }
                    if (!paper) return false
                    if (condition.mapIndex !== undefined && paper.mapIndex !== condition.mapIndex) return false
                    // columnFromRight：从右侧数第几列（"右侧往左数 5 格" -> 列号 >= 总数-5+1）
                    if (Number.isInteger(condition.columnFromRight))
                        return paper.column >= columns - condition.columnFromRight + 1
                    if (Number.isInteger(condition.columnFromLeft))
                        return paper.column <= condition.columnFromLeft
                    return true
                })
            }

            throw new RangeError("Unknown victory condition: " + condition.type)
        }
        // options.atEnd：是不是"整局结算"这一次调用。
        //
        // ★ 有些条件只在**结束那一刻**判，中途判会误触发。
        //   典型是剧本 6 的反向条件「直到游戏结束为止，索马里一架轰炸机都没从地图B右侧离开
        //   -> 埃塞俄比亚获胜」：开局就成立，而 commitPlan 里飞机一飞出地图就会调一次
        //   evaluateVictory —— 不区分的话，任何一架飞机飞出去都会当场判埃塞俄比亚赢 ✗
        //   所以这类条件标 onlyAtEnd，只有 finishScenario 那次调用才认。
        function evaluateVictory(game, options = {}) {
            const victory = game.scenarioConfig?.victory
            if (!victory) return null
            for (const entry of victory.conditions || []) {
                if (entry.onlyAtEnd === true && options.atEnd !== true) continue
                if ((entry.all || []).every(condition => matchesCondition(game, condition)))
                    return { result: entry.result, message: entry.message || null, condition: clone(entry) }
            }
            if (options.includeFallback !== false && victory.fallback === "draw") return { result: "draw", message: "平局", condition: null }
            return null
        }

        module.exports = { allPaperHexes, isEdgeHex, deploymentHexes, buildRoster, matchesCondition, evaluateVictory, exitInfo }

    })

    // ---------- modules/special-maneuvers.js ----------
    __def("modules/special-maneuvers.js", function (module, exports, __req) {
        "use strict"

        const geometry = __req("modules/map-geometry.js")

        const SPECIAL_MANEUVERS = Object.freeze({ IMMELMANN: "immelmann", SPLIT_S: "split_s", RUDDER_ROLL: "rudder_roll" })
        const REVERSAL_COLUMNS = Object.freeze(["left", "straight", "right"])
        const RUDDER_STATES = Object.freeze(["level_straight", "dive_straight"])
        const copy = value => JSON.parse(JSON.stringify(value))
        function healthy(a) { return !!a && a.status !== "damaged" && a.status !== "destroyed" && a.status !== "exited" && a.damageState !== "damaged" && a.damageState !== "misbombed" && !a.exited && !a.crashed }
        function reversalState(id, row) {
            if (typeof id !== "string") return false
            return REVERSAL_COLUMNS.some(column => id === row + "_" + column)
        }
        function planReady(plan) { return !!plan && (plan.completed || plan.movementRemaining === 0) && !plan.specialManeuverCompleted }
        function canPerformImmelmann(aircraft, plan) {
            return healthy(aircraft) && planReady(plan) && reversalState(plan.turnStartFlightStateId, "rapid_climb") && reversalState(plan.selectedFlightStateId, "rapid_climb")
        }
        function canPerformSplitS(aircraft, plan) {
            return healthy(aircraft) && planReady(plan) && reversalState(plan.turnStartFlightStateId, "rapid_dive") && reversalState(plan.selectedFlightStateId, "rapid_dive")
        }
        function canUseRudderRoll(aircraft, plan) {
            return healthy(aircraft) && !!plan && !plan.completed && RUDDER_STATES.includes(plan.turnStartFlightStateId) && RUDDER_STATES.includes(plan.selectedFlightStateId)
        }
        function getEligibleSpecialManeuvers(aircraft, plan) {
            const result = []
            if (canPerformImmelmann(aircraft, plan)) result.push(SPECIAL_MANEUVERS.IMMELMANN)
            if (canPerformSplitS(aircraft, plan)) result.push(SPECIAL_MANEUVERS.SPLIT_S)
            if (canUseRudderRoll(aircraft, plan)) result.push(SPECIAL_MANEUVERS.RUDDER_ROLL)
            return result
        }
        function getRudderRollDestination(position, heading, side) {
            if (side !== "left" && side !== "right") throw new RangeError("Rudder roll side must be left or right")
            const direction = side === "left" ? geometry.turnLeft(heading) : geometry.turnRight(heading)
            return { position: geometry.neighbor(position, direction), direction }
        }
        function applyEndOfMoveManeuver(aircraft, plan, maneuver) {
            const allowed = maneuver === SPECIAL_MANEUVERS.IMMELMANN ? canPerformImmelmann(aircraft, plan) :
                maneuver === SPECIAL_MANEUVERS.SPLIT_S ? canPerformSplitS(aircraft, plan) : false
            if (!allowed) throw new RangeError("Special maneuver is not eligible: " + maneuver)
            const next = copy(plan)
            next.heading = geometry.oppositeHeading(plan.heading)
            next.flightStateId = "level_straight"; next.selectedFlightStateId = "level_straight"
            next.specialManeuver = maneuver; next.specialManeuverCompleted = true; next.completed = true
            next.lastAction = "finish_with_" + maneuver
            next.visitedSteps.push({ type: next.lastAction, position: copy(next.position), heading: next.heading, altitude: next.altitude })
            return next
        }
        module.exports = { SPECIAL_MANEUVERS, REVERSAL_COLUMNS, RUDDER_STATES, reversalState, healthy,
            getEligibleSpecialManeuvers, canPerformImmelmann, canPerformSplitS, canUseRudderRoll,
            getRudderRollDestination, applyEndOfMoveManeuver }

    })

    // ---------- rules.src.js ----------
    __def("rules.js", function (module, exports, __req) {
        "use strict"

        const data = __req("data.js")

        // 单位编号在界面上从 1 开始（面板里是"蓝1 蓝2 红3 红4"），
        // 但 unit.id 是 0 起的。日志以前直接用 unit.id，于是出现「Blue #0」，
        // 和面板的「蓝1」对不上 ✗ —— 日志统一 +1，跟面板走。
        const ROLES = ["Blue", "Red"]
        const DEVELOPMENT_SCENARIO = "Development Sandbox"
        const KOREA_SCENARIO_ID = "korean-war-1950"
        const KOREA_SCENARIO_NAME = "朝鲜战争1950（练习用剧本2）"
        const PAKISTAN_SCENARIO_ID = "pakistan-air-war-1988"
        const PAKISTAN_SCENARIO_NAME = "巴基斯坦空战1988"
        const LINEBACKER_SCENARIO_ID = "linebacker"
        const LINEBACKER_SCENARIO_NAME = "后卫行动"
        const scenarioData = __req("data/scenarios.js")
        const DEVELOPMENT_PROMPT = "Development Sandbox：自建调试剧本。"
        const MODULE_VERSION = 4

        exports.roles = ROLES
        // 剧本列表直接来自 data/scenarios.js（剧本书 20 个剧本 + 调试用的 Development Sandbox）。
        // 以前是硬编码四个名字，每加一个剧本都要回来改这里。
        exports.scenarios = [...Object.values(scenarioData.scenarios).map(scenario => scenario.name), DEVELOPMENT_SCENARIO]
        exports.default_scenario = KOREA_SCENARIO_NAME

        // ---------------------------------------------------------------------------
        // 剧本可选规则
        //
        // 这三条在书里都不是默认规则：
        //   剧本 2 / 3 的「(7)(6) 剧本变体」—— 史实向的替换
        //   剧本 11 / 18 的王牌修正 —— 书上明确写「（双方合意才能使用）」
        // 所以它们必须在**建局选剧本时**就勾选，而不是默认开着。
        // 键名就是建局表单的字段名，setup() 里从这里读。
        // ---------------------------------------------------------------------------
        const SCENARIO_OPTIONS = {
            ["滚雷行动"]: [
                { key: "variant_no_gun", label: "F-4 不搭载机炮（史实向）",
                  note: "滚雷行动时美空军的 F-4 并没搭载 C 或 D 型机炮，机炮弹药设为 0。" },
                { key: "variant_mig19_to_mig17", label: "MiG-19 换成 MiG-17（史实向）",
                  note: "北越军的 MiG-19 并不是通常装备，换成只有机炮没有导弹的 MiG-17。" }
            ],
            [LINEBACKER_SCENARIO_NAME]: [
                { key: "variant_no_gun", label: "F-4 不搭载机炮（史实向）",
                  note: "美海军装备的 F-4 为 J 型，并没有搭载机炮，机炮弹药设为 0。" },
                { key: "variant_mig19_to_mig17", label: "MiG-19 换成 MiG-17（史实向）",
                  note: "同剧本 2，换成只有机炮没有导弹的 MiG-17。" }
            ],
            ["金门岛上空 1967"]: [
                { key: "optional_ace", label: "启用王牌飞行员（双方合意）",
                  note: "F-104 两架、J-6 一架是王牌。机炮攻击骰点 -1；成为 HS 或机炮目标时对手骰点 +1。" }
            ],
            ["击落戴维斯"]: [
                { key: "optional_ace", label: "启用王牌飞行员（双方合意）",
                  note: "戴维斯与张积慧各是王牌。机炮攻击骰点 -1；成为机炮目标时对手骰点 +1。" }
            ]
        }
        exports.scenario_options = SCENARIO_OPTIONS

        // 表单里勾了才是 true（express.urlencoded 的 checkbox 值会被 options_json_replacer 转成 true）
        function optionOn(options, key) {
            if (!options) return false
            const value = options[key]
            return value === true || value === "true" || value === "on" || value === 1 || value === "1"
        }

        // RTT commit 3357ce3 calls ready(scenario, options, players) before a game starts.
        // The stored options argument is normally a JSON string; this check is pure and
        // deliberately does not normalize or mutate any caller-owned value.
        // 把勾选的剧本选项翻译成 scenarioConfig 上的改动。
        // 在 newScenarioSetup 里调用 —— 那时 config 刚 clone 出来，还没建队。
        function applyScenarioOptions(game, options) {
            if (!options) return
            const config = game.scenarioConfig
            if (!config) return
            const applied = []

            if (optionOn(options, "variant_no_gun")) {
                // 书：「可以将 F-4 的机炮弹药设置为 0」
                for (const force of config.forces) {
                    if (force.aircraftType !== "f-4") continue
                    force.overrides = { ...(force.overrides || {}), gunDisabled: true }
                }
                applied.push("F-4 不搭载机炮")
            }

            if (optionOn(options, "variant_mig19_to_mig17")) {
                // 书：「MiG-19 换成 MiG-17（武装只有机炮没有导弹）」
                for (const force of config.forces) {
                    if (force.aircraftType !== "mig-19") continue
                    force.aircraftType = "mig-17"
                    force.weapons = {}
                }
                applied.push("MiG-19 换 MiG-17")
            }

            // 王牌：书里写「（双方合意才能使用）」，不勾就是普通剧本
            if (!optionOn(options, "optional_ace") && config.aces) {
                delete config.aces
            } else if (optionOn(options, "optional_ace")) {
                applied.push("启用王牌")
            }

            if (applied.length) game.log.push("启用可选规则：" + applied.join("、") + "。")
        }

        exports.ready = function (scenario, options, players) {
            if (!exports.scenarios.includes(scenario) || !Array.isArray(players) || players.length !== ROLES.length)
                return false
            let parsedOptions = options
            if (typeof options === "string") {
                try { parsedOptions = JSON.parse(options) }
                catch (error) { return false }
            }
            if (parsedOptions === null || parsedOptions === undefined) parsedOptions = {}
            if (typeof parsedOptions !== "object" || Array.isArray(parsedOptions)) return false
            const roles = players.map(player => player && player.role)
            return ROLES.every(role => roles.filter(value => value === role).length === 1)
        }

        function copy_options(options) {
            if (!options || typeof options !== "object" || Array.isArray(options))
                return {}

            try {
                return JSON.parse(JSON.stringify(options))
            } catch (error) {
                return {}
            }
        }

        exports.finish = function (state, result, message) {
            state.state = "game_over"
            state.active = "None"
            state.result = result
            state.victory = message
            if (Array.isArray(state.log) && typeof message === "string" && message)
                state.log.push(message)
            return state
        }

        exports.query = function (state, player, q, params) {
            void state
            void player
            void params

            if (q === "module_version")
                return MODULE_VERSION
            if (q === "data_schema_version")
                return data.schema_version
            return null
        }

        const combat = __req("modules/combat.js")
        exports.getGunThreshold = combat.getGunThreshold
        exports.getHsThreshold = combat.getHsThreshold
        exports.getRhThreshold = combat.getRhThreshold
        exports.resolveGunRoll = combat.resolveGunRoll
        exports.resolveMissileRoll = combat.resolveMissileRoll
        exports.validateHsGeometry = combat.validateHsGeometry
        exports.validateRhGeometry = combat.validateRhGeometry

        // RTT development sandbox turn-cycle implementation.
        const cards = __req("data/aircraft-cards.js")
        const geometry = __req("modules/map-geometry.js")
        const flightState = __req("modules/flight-state.js")
        const flight = __req("modules/flight-movement.js")
        const gun = __req("modules/gun-combat.js")
        const hs = __req("modules/hs-combat.js")
        const rh = __req("modules/rh-missile.js")
        const radar = __req("modules/radar.js")
        const special = __req("modules/special-maneuvers.js")
        const scenarioFramework = __req("modules/scenario-framework.js")
        // 「离开地图」的文案 —— 创建页剧本简报和局内剧本弹窗共用这一份，见 modules/edge-brief.js
        const edgeBrief = __req("modules/edge-brief.js")
        const PHASES = ["determine_order", "choose_flight_state", "move_aircraft", "post_move_attack", "choose_attack_target", "rh_resolution", "rh_launch", "end_turn"]
        const clone = value => JSON.parse(JSON.stringify(value))
        const byId = (game, id) => {
            const unit = game.aircraft.find(a => a.id === id)
            if (!unit) throw new RangeError("Unknown aircraft: " + id)
            return unit
        }
        const card = id => {
            const value = cards.find(c => c.id === id)
            if (!value) throw new RangeError("Unknown aircraft type: " + id)
            return value
        }
        function setPhase(game, phase) { game.phase = phase; game.state = phase }
        function makeUnit(id, owner, type, hex, altitude, heading) {
            const c = card(type)
            return { id, aircraftId: id, owner, aircraftTypeId: type, name: clone(c.names),
                position: geometry.paperHexToLogical(1, hex), altitude, heading,
                lastEntryDirection: null, lastEntryHeading: null,
                flightStateId: "level_straight", selectedFlightStateId: null,
                status: "normal", damageState: "normal", exited: false, crashed: false,
                gunClass: c.combat.gunClass, gunAmmo: c.combat.gunCount || 0, radarValue: c.combat.radarLock,
                hsCapacity: c.combat.missiles.hs?.count || 0,
                ammo: { gun: c.combat.gunCount || 0, hs: 0, rh: 0 },
                weapons: { hs: null, rh: null },
                attackUsedThisTurn: false, attackTypeUsed: null, readyForAttack: false,
                gunUsedThisTurn: false, readyForGunAttack: false, radarAttemptedThisTurn: false, actedThisTurn: false }
        }
        function determineInitiativeOrder(game) {
            const roleOrder = [game.player1Role || ROLES[0], game.player2Role || ROLES[1]]
            // 必须排除还没进场的单位：增援（entryTurn > 当前回合）的 position 是 null，
            // 混进行动顺序会在移动阶段炸 "position must be an axial coordinate object"。
            return game.aircraft.filter(a => a.deployed !== false && a.position &&
                !a.exited && !a.crashed && a.status !== "destroyed" && a.status !== "exited").slice().sort((a, b) =>
                a.altitude - b.altitude || roleOrder.indexOf(a.owner) - roleOrder.indexOf(b.owner) || a.id - b.id
            ).map(a => a.id)
        }
        // 按回合生效的剧本限制。
        //
        // 剧本 2：「美军所有军机到第 2 回合为止都可以进行回旋，但无法变更高度层。
        //          第 3 回合开始取消限制。」
        // 写成 { player2: { noAltitudeChangeUntilTurn: 3 } }。
        // 王牌修正（剧本 11 / 18）。
        //
        // 书：「王牌飞行员进行机炮攻击时骰点 -1。并且成为 HS 导弹和机炮攻击目标时，
        //      对手的骰点 +1。」「双方玩家自由选择王牌乘坐哪架飞机并秘密记录。
        //      玩家使用王牌修正时向对手公开。」
        //
        // 引擎负责**修正本身**和「哪些机型能出几个王牌」；
        // 「秘密记录 / 什么时候公开」是桌面上的信息博弈，这里不模拟 ——
        // 但只有该方自己会收到 declare_ace 选项，对面看不到。
        function aceQuota(game, side) {
            const table = game.scenarioConfig?.aces
            const value = table?.[side]
            return Number.isInteger(value) ? value : 0
        }

        function acesOf(game, side) {
            return game.aircraft.filter(unit => unit.scenarioSide === side && unit.isAce === true)
        }

        // 剧本级可选升级。
        //
        // 剧本 9：「※南非玩家可以选择 1 架搭载 2 枚 RH 导弹（法国产）」
        // 规则没写怎么选，所以做成部署阶段的一次性动作，一方只能用一次。
        // 剧本 8 的隐藏轰炸机。
        //
        // 书：「印度方在游戏开始前，秘密写下装备轰炸装备的飞机编号。
        //      游戏开始时所有飞机都搭载导弹（轰炸机的导弹为假的）。
        //      在印度方希望的时间点或者在剧本开始后执行最初的攻击时，印度方将其公开。
        //      到轰炸机公开为止，印度方全部的单位都受到轰炸机的限制，移动力 -1。
        //      因此印度方攻击时必须公开谁是轰炸机。」
        //
        // 机械部分是三件事：
        //   1. 开局**全队**吃轰炸限制（不是只有那两架）
        //   2. 真轰炸机自己一直挂着，且不能扔（剧本 8 的 bomberRules 已经这么写了）
        //   3. 公开之后，非轰炸机恢复正常
        // 「秘密记录」是桌面上的信息博弈，数字实现里双方看同一张棋盘，不做视图遮挡。
        function hiddenBomberSides(game) {
            const table = game.scenarioConfig?.hiddenBombers
            return Array.isArray(table) ? table : []
        }

        function revealBombers(game, side) {
            if (!hiddenBomberSides(game).includes(side) || game.flags.bombersRevealed?.[side]) return false
            game.flags.bombersRevealed = { ...(game.flags.bombersRevealed || {}), [side]: true }
            const units = game.aircraft.filter(unit => unit.scenarioSide === side)
            for (const unit of units) {
                if (unit.isHiddenBomber) continue
                // 非轰炸机解除限制；真轰炸机照旧挂着
                if (unit.status !== "damaged") unit.damageState = "normal"
            }
            const names = units.filter(unit => unit.isHiddenBomber).map(unit => "#" + (unit.id + 1) + " " + unit.name.zh)
            game.log.push(`${game.factions[units[0]?.owner]}公开轰炸机：${names.join("、")}。其余飞机解除轰炸限制。`)
            return true
        }

        function canRevealBombers(game, unit) {
            const side = unit.scenarioSide
            if (!hiddenBomberSides(game).includes(side)) return false
            if (game.flags.bombersRevealed?.[side]) return false
            return true
        }

        function upgradeSpecOf(unit) { return unit.deploymentRule?.optionalUpgrade || null }

        function canTakeUpgrade(game, unit) {
            const spec = upgradeSpecOf(unit)
            if (!spec || unit.upgradeTaken) return false
            if (unit.deployed) return false
            const used = game.aircraft.filter(other => other.scenarioSide === unit.scenarioSide && other.upgradeTaken).length
            const quota = Number.isInteger(spec.perSide) ? spec.perSide : 1
            return used < quota
        }

        function takeUpgrade(game, unit) {
            const spec = upgradeSpecOf(unit)
            unit.weapons[spec.kind] = { family: spec.family, quantity: spec.quantity }
            unit.ammo[spec.kind] = spec.quantity
            unit.upgradeTaken = true
            game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}选择加挂 ${spec.quantity} 枚 ${spec.kind.toUpperCase()} 导弹（${spec.family}）。`)
        }

        function canDeclareAce(game, unit) {
            if (aceQuota(game, unit.scenarioSide) < 1) return false
            if (unit.isAce) return true                    // 还能取消
            if (unit.aceLocked) return false               // 对面已经看过这张牌，不能再换
            return acesOf(game, unit.scenarioSide).length < aceQuota(game, unit.scenarioSide)
        }

        function declareAce(game, unit) {
            if (unit.isAce) { unit.isAce = false; game.log.push(`${game.factions[unit.owner]} 撤回 #${unit.id + 1} 的王牌身份。`); return }
            unit.isAce = true
            game.log.push(`${game.factions[unit.owner]} 指定 #${unit.id + 1} 为王牌飞行员。`)
        }

        // 王牌开火 -1
        function aceAttackModifier(game, attacker) {
            if (attacker?.isAce !== true) return 0
            attacker.aceLocked = true          // 书：「玩家使用王牌修正时向对手公开」-> 公开后不能再换人
            return -1
        }
        function aceTargetModifier(game, target) {
            if (target?.isAce !== true) return 0
            target.aceLocked = true
            return 1
        }
        // 打王牌 +1
        function aceTargetModifier(game, target) { return target?.isAce === true ? 1 : 0 }

        function turnRestrictionFor(game, unit) {
            const table = game.scenarioConfig?.turnRestrictions
            return table?.[unit.scenarioSide] || null
        }

        function profileOptions(unit, stateId, game) {
            const p = flight.getFlightProfile(unit.aircraftTypeId, stateId, unit.damageState)
            // 剧本 2 的「无法变更高度层」：把可选高度压成只剩 0（不变）。
            // 压在这里而不是压状态列表 —— 那样整架飞机都动不了，而书里
            // 说的是「可以回旋但不能变高度」，飞机照飞。
            const lock = game ? turnRestrictionFor(game, unit) : null
            const altitudeLocked = Number.isInteger(lock?.noAltitudeChangeUntilTurn) && game.turn < lock.noAltitudeChangeUntilTurn
            const altitude = altitudeLocked ? [0]
                : p.altitudeChangeOptions.filter(n => unit.altitude + n >= data.altitude.min && unit.altitude + n <= data.altitude.max)
            // 高度飞行包线过滤后可能为空（已经在最低/最高层）——
            // 那种情况给 0（高度不变）保住这一格，而不是整格剔掉 ✗
            const altitudeSafe = altitude.length ? altitude : [0]
            return { movement: [...p.movementOptions],
                altitude: altitudeSafe,
                turns: p.turnOptions.length ? [...p.turnOptions] : [0] }
        }
        function legalStates(game, unit) {
            const result = flightState.getReachableFlightStates(unit.flightStateId, unit, unit.damageState)
            if (result.status !== "ok") return []
            // 剧本 6：「第 2 回合开始，各个飞机单位可以解除轰炸武装，
            //          但在**该回合**不能采取爬升和急速爬升的飞行姿势。」
            const climbBlocked = game.scenarioConfig?.combatRules?.dropBombsBlocksClimb === true
                && unit.bombsDroppedThisTurn === true
            return result.states.filter(id => {
                if (climbBlocked && id.includes("climb")) return false
                // 只要求"能算出这一格的代价"，不要求每一项都非空 ——
                // 空缺（卡片上的 "-"）在 getFlightProfile 里已经统一成 0 ✓
                // 原来这里要求三个列表都非空，等于把"不适用"误判成"不可选" ✗
                try { const o = profileOptions(unit, id, game); return o.movement.length > 0 }
                catch (error) { console.error("[f16] 计算飞行状态 " + id + " 的代价失败：", error && error.message); return false }
            })
        }
        function beginSelection(game) {
            setPhase(game, "choose_flight_state")
            while (game.stateSelectionQueue.length) {
                const unit = byId(game, game.stateSelectionQueue[0])
                if (!unit.exited && !unit.crashed && unit.status !== "destroyed" && unit.status !== "exited") {
                    game.currentAircraftId = unit.id; game.active = unit.owner; return
                }
                game.stateSelectionQueue.shift()
            }
            beginMovement(game)
        }
        // ★ 合法性审查模式：**不问**"你要用多少"，直接按范围上限开局。
        //
        // 性能卡上「移动力 3~4」「高度层变化 1~2」这种是**范围**，
        // 规则 10.0(3) 说「只要在该范围内行动即可」—— 所以：
        //   - 额度取范围里绝对值最大的那个（4 / +2 / -2 …），相当于给足活动空间
        //   - 玩家在移动过程中自己决定走几格、爬几层
        //   - 什么时候能结束，由 canFinishFlightPlan 按**实际用量是否落在范围内**判
        //
        // 原来这里是"只有一个选项时才自动填"，于是每次行动前都要先问一遍
        // 移动力/高度/回旋 —— 那是**分配模式**，不是合法性审查模式，玩家不想要 ✗
        //
        // 取绝对值最大的那个：高度可能是负的（下降），直接 Math.max 会永远选到 -1。
        function widestOption(list) {
            let best = list[0]
            for (const v of list) if (Math.abs(v) > Math.abs(best)) best = v
            return best
        }

        function autoFill(p) {
            for (const key of ["movement", "altitude", "turns"])
                if (p[key] === null && p.options[key].length) p[key] = widestOption(p.options[key])
        }
        function makePlanIfReady(game) {
            const p = game.pendingSelections
            if (!p || p.movement === null || p.altitude === null || p.turns === null) return
            const unit = byId(game, p.aircraftId)
            // p.options.altitude 是 flightOptionsFor 给出的**有效**高度选项 ——
            // 剧本 2 的「不能变高度」会把它压成 [0]，卡面却是 [3]。
            // 必须把这一份传下去，否则 createFlightPlan 拿卡面校验会直接抛错 ✗
            game.pendingFlightPlan = flight.createFlightPlan(unit, p.flightStateId,
                { movementAllowance: p.movement, altitudeChange: p.altitude, turnAllowance: p.turns },
                { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game), altitudeOptions: p.options.altitude })
            game.pendingSelections = null
            // 不在这里写 unit.altitude：规则 10.1(2) 说高度变化与地图移动同时进行，
            // 计划里的 altitude 会随 altitude_step 逐步变化，结束时由 commitPlan 写回。
        }
        function beginUnitMovement(game) {
            while (game.movementQueue.length) {
                const unit = byId(game, game.movementQueue[0])
                if (unit.exited || unit.crashed || unit.status === "destroyed" || unit.status === "exited") { game.movementQueue.shift(); continue }
                if (!unit.selectedFlightStateId) throw new Error("Aircraft has no selected flight state")
                game.currentAircraftId = unit.id; game.active = unit.owner
                // 本次移动的起点与轨迹。日志只记"动作"（从哪到哪），
                // 逐步的"向前移动/左转/结束移动"不再单独入日志；
                // 轨迹留着给地图画航迹（保留最近两次）。
                game.moveTrace = { aircraftId: unit.id, fromPosition: clone(unit.position),
                    fromAltitude: unit.altitude, fromHeading: unit.heading, path: [], turns: 0 }
                game.pendingSelections = { aircraftId: unit.id, flightStateId: unit.selectedFlightStateId,
                    options: profileOptions(unit, unit.selectedFlightStateId, game), movement: null, altitude: null, turns: null }
                autoFill(game.pendingSelections); makePlanIfReady(game); return
            }
            beginRhResolutionPhase(game)
        }
        function beginMovement(game) {
            setPhase(game, "move_aircraft"); game.currentAircraftId = null; game.active = null
            beginUnitMovement(game)
        }
        // ---------------------------------------------------------------------------
        // 规则 3.2「地图不足时」
        //
        // 「飞机单位要飞出地图外那样导致地图不足时，可以使用未放置飞机的地图以作补充。」
        // 一副棋一共 3 张图（2.0 配件），所以能补的上限是 3 张。
        //
        // 补充只能**往下长** —— 三张图是竖着拼的（地图的行号跨图连续，见 map_spec.
        // stitching.numbered_rows_are_consistent），往下接一张就是行号继续往下排。
        // 左右两侧飞出去补不了图（那是列方向），那种情况规则 3.2 的第二句管：
        // 「可在不变换飞机相对位置的前提下，移动战斗单位进行调整」—— 等价于平移棋盘，
        // 本实现没做，飞出去的单位会被标记为脱离。
        // ---------------------------------------------------------------------------
        function boardMapCount(game) {
            return (game.mapCount || 1) + (game.boardExtension || 0)
        }

        // 按机体的落点判断需不需要补图。返回是否补了。
        // 落点是不是已经在棋盘外（棋盘 = 补完图之后的张数）
        function outsideBoard(game, position) {
            if (!position || !Number.isInteger(position.q) || !Number.isInteger(position.r))
                return false
            const column = -position.q
            if (column < 1 || column > data.map_spec.columns)
                return true
            const globalRow = position.r - Math.ceil(column / 2) + 1
            return globalRow < 1 || globalRow > boardMapCount(game) * data.map_spec.rows_per_map
        }

        function growBoardFor(game, position) {
            if (!position || game.boundaryRule !== "extend")
                return false
            const column = -position.q
            if (column < 1 || column > data.map_spec.columns)
                return false                       // 左右飞出，补图解决不了
            const globalRow = position.r - Math.ceil(column / 2) + 1
            const have = boardMapCount(game) * data.map_spec.rows_per_map
            if (globalRow <= have)
                return false
            const needed = Math.ceil(globalRow / data.map_spec.rows_per_map)
            const spare = data.map_spec.map_count - (game.mapCount || 1)
            const grow = Math.max(0, Math.min(needed - boardMapCount(game), spare - (game.boardExtension || 0)))
            if (grow <= 0)
                return false
            game.boardExtension = (game.boardExtension || 0) + grow
            game.log.push("按规则 3.2 补上 " + grow + " 张地图（现在棋盘 " + boardMapCount(game) + " 张）。")
            return true
        }

        // 条件增援。
        //
        // 剧本 10 写的是「双方都在己方有 1 架飞机被击落的回合结束时掷出 1 个骰子，
        // 骰点的回合数后有增援登场」—— 没有固定入场回合，得等触发条件成立。
        // 这种单位建队时 entryTurn 留空，每个回合开始检查一次：
        // 己方出现首损后掷骰，把结果换算成绝对回合数写回 entryTurn，
        // 后面就交给普通的「entryTurn <= 当前回合」逻辑。
        function resolveConditionalEntries(game) {
            for (const unit of game.aircraft) {
                if (!unit.conditionalEntry || Number.isInteger(unit.entryTurn)) continue
                if (unit.deployed || unit.status === "destroyed" || unit.exited || unit.crashed) continue
                const spec = unit.conditionalEntry
                if (spec === "enemy_entered_map") {
                    // 剧本 9：「南非方单位从地图 B 进入回合的**下一个回合**，
                    //          安哥拉的增援 MiG-23 从地图 C 的右侧格子登场。」
                    const target = Number.isInteger(unit.triggerMapIndex) ? unit.triggerMapIndex : 1
                    const arrived = game.aircraft.some(other => other.owner !== unit.owner
                        && other.position && Number.isInteger(other.entryTurn)
                        && unitMapIndex(game, other) === target)
                    if (!arrived) continue
                    unit.entryTurn = game.turn + 1
                    game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}增援：对方已进入地图 ${String.fromCharCode(65 + target)}，下回合登场。`)
                    continue
                }
                const own = game.aircraft.filter(other => other.owner === unit.owner)
                if (!own.some(other => other.status === "destroyed")) continue
                const roll = random(6, game) + 1
                unit.entryTurn = game.turn + roll
                game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}增援：己方已有损失，1D6=${roll} 回合后登场。`)
            }
        }

        // 剧本 17 的两套独立机制。
        //
        // 尾扰动格：EP-3C 左右侧后方 1 格、高度层 ±1 的格子。
        //   J-8II 闯入需掷 2D6，≤6 则飞机受损，之后每回合高度自动下降 6，
        //   需往领海基线方向（地图 B 边缘）撤退。地图内高度跌到 0 即坠海。
        // 碰撞判定：EP-3C 与 J-8II 同格时掷 2D6，≤8 则 J-8II 尾翼被撞掉坠海；
        //   美机亦受损，每回合高度自动下降 4。
        //
        // 「左右侧后方 1 格」直接用相对方位判 —— 距离 1 且方位是 rear_side，
        // 比手算六个邻居方向可靠。
        function hazardRules(game) { return game.scenarioConfig?.specialHazards || null }

        function forcedDescentOf(game, unit) {
            return Number.isInteger(unit.forcedDescent) ? unit.forcedDescent : 0
        }

        function crashIntoSea(game, unit, reason) {
            unit.crashed = true
            unit.status = "destroyed"; unit.damageState = "damaged"
            game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}${reason}，${unit.altitude} 高度坠海。`)
        }

        function applyForcedDescent(game) {
            for (const unit of game.aircraft) {
                const drop = forcedDescentOf(game, unit)
                if (drop <= 0) continue
                if (unit.status === "destroyed" || unit.crashed || unit.exited) continue
                unit.altitude = Math.max(0, unit.altitude - drop)
                game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}因受损自动下降 ${drop} 层，现高度 ${unit.altitude}。`)
                if (unit.altitude <= 0) crashIntoSea(game, unit, "高度归零")
            }
        }

        // 落格之后判定尾扰动 / 碰撞
        function checkHazards(game, mover) {
            const rules = hazardRules(game)
            if (!rules || !mover.position) return
            const others = game.aircraft.filter(other => other !== mover && other.owner !== mover.owner
                && other.status !== "destroyed" && !other.crashed && !other.exited && other.position)

            for (const other of others) {
                const distance = geometry.hexDistance(mover.position, other.position)
                // 碰撞：同格
                if (distance === 0 && rules.collision) {
                    const dice = [random(6, game) + 1, random(6, game) + 1]
                    const roll = dice[0] + dice[1]
                    game.log.push(`${mover.name.zh} #${mover.id + 1} 与 ${other.name.zh} #${other.id + 1} 同格，碰撞判定 2D6=${dice[0]}+${dice[1]}=${roll}/${rules.collision.threshold}。`)
                    if (roll <= rules.collision.threshold) {
                        crashIntoSea(game, mover, "尾翼被撞掉")
                        other.status = "damaged"; other.damageState = "damaged"
                        other.forcedDescent = Math.max(other.forcedDescent || 0, rules.collision.altitudeDropPerTurn)
                    }
                    continue
                }
                // 尾扰动：距离 1、方位是侧后方、高度在窗口内
                if (distance === 1 && rules.wakeTurbulence) {
                    const spec = rules.wakeTurbulence
                    if (spec.sourceAircraftType && other.aircraftTypeId !== spec.sourceAircraftType) continue
                    if (gun.classifyRelativeAspect(other, mover) !== "rear_side") continue
                    const window = Number.isInteger(spec.altitudeWindow) ? spec.altitudeWindow : 1
                    if (Math.abs(mover.altitude - other.altitude) > window) continue
                    const dice = [random(6, game) + 1, random(6, game) + 1]
                    const roll = dice[0] + dice[1]
                    game.log.push(`${mover.name.zh} #${mover.id + 1} 闯入 ${other.name.zh} #${other.id + 1} 的尾扰动格，2D6=${dice[0]}+${dice[1]}=${roll}/${spec.threshold}。`)
                    if (roll <= spec.threshold) {
                        mover.status = "damaged"; mover.damageState = "damaged"
                        mover.forcedDescent = Math.max(mover.forcedDescent || 0, spec.altitudeDropPerTurn)
                        game.log.push(`${mover.name.zh} #${mover.id + 1} 受尾扰动损伤，每回合自动下降 ${spec.altitudeDropPerTurn} 层。`)
                    }
                }
            }
        }

        function beginTurn(game) {
            applyForcedDescent(game)
            resolveConditionalEntries(game)
            const due = game.aircraft.filter(unit => unit.deployed === false
                && Number.isInteger(unit.entryTurn) && unit.entryTurn <= game.turn).map(unit => unit.id)
            if (due.length) {
                game.deploymentQueue = due; game.deploymentReturnPhase = "begin_turn"
                beginDeploymentUnit(game); return
            }
            setPhase(game, "determine_order"); game.active = null; game.currentAircraftId = null
            game.pendingFlightPlan = null; game.pendingSelections = null; game.pendingAttack = null
            for (const unit of game.aircraft) {
                unit.selectedFlightStateId = null; unit.actedThisTurn = false
                unit.attackUsedThisTurn = false; unit.attackTypeUsed = null; unit.readyForAttack = false
                unit.gunUsedThisTurn = false; unit.readyForGunAttack = false
                unit.radarAttemptedThisTurn = false
                unit.bombsDroppedThisTurn = false
            }
            game.initiativeOrder = determineInitiativeOrder(game)
            game.stateSelectionQueue = [...game.initiativeOrder]; game.movementQueue = [...game.initiativeOrder]
            game.rhResolutionQueue = []; game.rhLaunchQueue = []
            game.log.push(`回合 ${game.turn} 开始。`)
            game.log.push("行动顺序：" + game.initiativeOrder.map(id => byId(game, id).owner + " #" + (id + 1)).join(" → "))
            beginSelection(game)
        }
        function commitPlan(game) {
            const p = game.pendingFlightPlan
            if (!p || !p.completed) throw new Error("Flight plan is not complete")
            const unit = byId(game, p.aircraftId)
            const trace = (game.moveTrace && game.moveTrace.aircraftId === unit.id) ? game.moveTrace : null
            Object.assign(unit, { position: clone(p.position), altitude: p.altitude, heading: p.heading,
                lastEntryDirection: p.lastEntryDirection, lastEntryHeading: p.lastEntryDirection,
                flightStateId: p.flightStateId, selectedFlightStateId: null,
                exited: p.exited, crashed: p.crashed, actedThisTurn: true })
            // 规则 3.2 的第二句是「如果还是不够，可在不变换飞机相对位置的前提下，
            // 移动战斗单位进行调整」—— 也就是平移棋盘。本实现没做平移，
            // 所以 extend 模式下补不出图的情况（已经 3 张、或从左右边飞出去）
            // 退而求其次按脱离处理：单位从棋盘上移除，不然它停在画不出来的坐标上，
            // 界面上只显示「界外」，玩家完全看不到它。
            // ★ 越界不必再限定 extend：forbidden 下坐标理论上出不去，真出去了也该按脱离处理
            //   （剧本 10 特殊规则 4：「移动结束时如果飞机处于地图外侧则被除去」）。
            const outOfBoard = outsideBoard(game, p.position)
            const leftBoard = p.exited || outOfBoard
            if (leftBoard) {
                unit.status = "exited"
                // ★ status 和 exited 必须一起改。
                //   原来只改 status，于是 extend 模式下从左右侧（或补不出图时从上下侧）
                //   飞出去的单位 exited=false —— 而 exitScoring 与 own_exited_at_least 读的都是
                //   unit.exited，这种脱离永远拿不到分、也永远不触发胜利条件；
                //   侧边栏又按 exited 判"还在不在场"，于是飞机没了却显示「正常」✗
                unit.exited = true
                unit.exitEvent = clone(p.exitEvent) || (trace
                    ? { from: clone(trace.fromPosition), to: clone(p.position), heading: p.lastEntryDirection }
                    : null)
            }
            // 一条日志记完一次移动：从哪到哪、高度变化、回旋次数。
            // 前缀 [move] 供前端识别成"分栏标题"（侧边栏按每次移动分栏）。
            if (trace) {
                const boardMaps = boardMapCount(game)
                const from = paperHexOf(trace.fromPosition, boardMaps)
                const to = paperHexOf(p.position, boardMaps)
                const bits = []
                if (from && to && from !== to) bits.push(from + "→" + to)
                else if (to) bits.push("停留 " + to)
                // ★ 落点已在棋盘外时 to 是 null，原来两个分支都不进、bits 空掉，
                //   最后拼出「原地不动」—— 飞机明明飞出去了，日志说它没动 ✗
                else if (from) bits.push(from + "→地图外")
                if (trace.fromAltitude !== p.altitude) bits.push("高度 " + trace.fromAltitude + "→" + p.altitude)
                if (trace.turns) bits.push("回旋 " + trace.turns + " 次")
                if (p.exited) bits.push("飞出地图")
                else if (leftBoard) bits.push("飞出地图（棋盘补不出图，按脱离处理）")
                if (p.boundaryStuck) bits.push("前方是地图边界，剩余移动力消耗不掉")
                if (p.crashed) bits.push("坠毁")
                game.log.push("[move]" + unit.owner + " #" + (unit.id + 1) + " " + unit.name.zh + " " + (bits.join("，") || "原地不动") + "。")
                // 保留最近两次移动的航迹
                const trails = Array.isArray(unit.trails) ? unit.trails : []
                trails.push({ turn: game.turn, path: trace.path, from: clone(trace.fromPosition),
                    to: p.position ? clone(p.position) : null, exited: leftBoard })
                unit.trails = trails.slice(-2)
            }
            game.moveTrace = null
            cleanupRadarLocks(game)
            game.pendingFlightPlan = null; game.pendingSelections = null
            if (p.exited) {
                const victory = scenarioFramework.evaluateVictory(game, { includeFallback: false })
                if (victory) { finishScenario(game, victory); return }
            }
            unit.readyForAttack = !rh.isAircraftGuiding(game, unit.id); unit.readyForGunAttack = unit.readyForAttack
            if (!unit.exited && !unit.crashed && unit.status !== "destroyed" &&
                (rh.isAircraftGuiding(game, unit.id) || getAvailableAttackWeapons(game, unit.id).length)) {
                game.pendingAttack = null
                setPhase(game, "post_move_attack"); game.currentAircraftId = unit.id; game.active = unit.owner; return
            }
            finishGunWindow(game, unit)
        }
        function archiveGuidance(game, guidance) {
            game.rhGuidance = game.rhGuidance.filter(g => g.id !== guidance.id)
            game.rhHistory.push(guidance)

            // 锁定标记的处理放在**这一处** —— 判定命中/未命中、射程外自动取消、
            // 玩家主动中止，三条终态路径都汇到 archiveGuidance ✓
            // （之前只在 resolve 里处理，取消那条路就把标记留在地图上了 ✗）
            //
            // 规则 14.2(4)：中止导引 —— 「将锁定标记从目标单位上取下」✓ 两种规则都要取
            // 规则 14.2(6)：命中判定后 —— 「与是否命中无关，去除锁定标记」
            // 规则 15.1(1)：  但**可选规则**下，「目标若逃不出锁定范围，雷达锁定继续维持」
            //                 （继续挂着才能给机炮攻击 -1 的修正）
            const ended = guidance.status === "cancelled" || guidance.status === "aborted"
            if (ended || !game.optionalRadarRules) {
                clearRadarLock(game, guidance.launcherId, ended ? "rh_" + guidance.status : "rh_resolved")
            } else {
                cleanupRadarLocks(game)
            }
        }
        function cleanupRadarLocks(game) {
            const result = radar.cleanupRadarLocks(game)
            game.radarLocks = result.kept
            for (const lock of result.removed) {
                game.radarLockHistory.push(lock)
                game.log.push(`雷达锁定 ${lock.id} 解除：${lock.reason}。`)
            }
            return result
        }
        function cancelRhGuidance(game, guidanceId, reason) {
            const guidance = game.rhGuidance.find(g => g.id === guidanceId && g.status === "guiding")
            if (!guidance) return false
            archiveGuidance(game, { ...guidance, status: "cancelled", endedTurn: game.turn, reason })
            game.log.push(`RH导引 ${guidance.id} 自动解除：${reason}。`)
            return true
        }
        function advanceRhResolutionQueue(game) {
            while (game.rhResolutionQueue.length) {
                const id = game.rhResolutionQueue[0]
                const guidance = rh.getActiveGuidanceByLauncher(game, id)
                if (!guidance || guidance.launchedTurn !== game.turn - 1) { game.rhResolutionQueue.shift(); continue }
                const launcher = game.aircraft.find(a => a.id === id)
                if (!launcher) { cancelRhGuidance(game, guidance.id, "launcher_unavailable"); game.rhResolutionQueue.shift(); continue }
                const precheck = rh.validateRhResolution(game, guidance)
                if (!precheck.valid && ["launcher_unavailable", "target_unavailable"].includes(precheck.reason)) {
                    cancelRhGuidance(game, guidance.id, precheck.reason); game.rhResolutionQueue.shift(); continue
                }
                game.currentAircraftId = id; game.active = launcher.owner; return
            }
            beginRhLaunchPhase(game)
        }
        function beginRhResolutionPhase(game) {
            setPhase(game, "rh_resolution"); game.currentAircraftId = null; game.active = null
            const eligible = new Set(game.rhGuidance.filter(g => g.status === "guiding" && g.launchedTurn === game.turn - 1).map(g => g.launcherId))
            game.rhResolutionQueue = game.initiativeOrder.filter(id => eligible.has(id))
            for (const guidance of [...game.rhGuidance]) {
                if (guidance.status !== "guiding") continue
                // ① 本回合该判、但发射机不在行动顺序里（被击落/离场）—— 规则 14.2(6) 自动解除
                if (guidance.launchedTurn === game.turn - 1 && !game.rhResolutionQueue.includes(guidance.launcherId)) {
                    cancelRhGuidance(game, guidance.id, "launcher_unavailable")
                    continue
                }
                // ② ★ 过期导引兜底：RH 只存在一回合（规则 14.2：发射的**下一个回合**判定）。
                //    launchedTurn <= 当前回合-2 的既进不了判定队列（上面只挑 turn-1），
                //    也躲过了旧版那句只匹配 turn-1 的清理 —— 会永远挂着，
                //    让那架飞机永远 already_guiding、永远不能攻击 ✗
                //    正常流程每回合都跑判定阶段，掉不进这个空档；
                //    但只要有一回合被跳过（剧本结束、异常、存档恢复）就会漏，所以必须兜住 ✓
                if (guidance.launchedTurn < game.turn - 1) {
                    game.log.push(`RH导弹 ${guidance.id} 超过判定回合（发射于第 ${guidance.launchedTurn} 回合，现已第 ${game.turn} 回合），自动解除。`)
                    cancelRhGuidance(game, guidance.id, "expired")
                }
            }
            advanceRhResolutionQueue(game)
        }
        // 剧本 20：「美军麻雀3 RH导弹在发射后，如未击中目标，
        //          则选择前方另一在射程范围内目标进行额外的 1 次命中判定。」
        //
        // 补判用的是**同一枚导弹**，所以这里不能走 validateRhLaunch ——
        // 那一刻本机还在导引中，那个校验会以 already_guiding 拒掉。
        // 直接按几何挑：前方 + 高度差合格 + 射程内有标准值。
        function sparrow3AlternativeTarget(game, guidance, excludeId) {
            const launcher = byId(game, guidance.launcherId)
            for (const other of game.aircraft) {
                if (other.id === excludeId || other.owner === launcher.owner) continue
                if (other.status !== "normal" || other.exited || other.crashed || !other.position) continue
                const g = rh.getRhGeometry(game, launcher.id, other.id)
                if (!g || !g.targetAspectFromAttacker || g.targetAspectFromAttacker !== "front") continue
                if (!combat.validateRhGeometry(g.range, g.altitudeDifference)) continue
                const threshold = combat.getRhThreshold(guidance.missileFamily, g.range)
                if (!Number.isInteger(threshold)) continue
                return { target: other, threshold, geometry: g }
            }
            return null
        }

        function resolveRhGuidance(game, guidanceId, fixedDice) {
            const guidance = game.rhGuidance.find(g => g.id === guidanceId && g.status === "guiding")
            if (!guidance) throw new RangeError("Unknown active RH guidance")
            const check = rh.validateRhResolution(game, guidance)
            if (!check.valid) { cancelRhGuidance(game, guidance.id, check.reason); return { result: "cancelled", reason: check.reason } }
            const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
            const roll = dice[0] + dice[1], result = rh.resolveRhRoll(check.threshold, roll)
            const target = byId(game, guidance.targetId)
            if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForAttack = false; target.readyForGunAttack = false }
            // 麻雀3 补判：这枚没打中，换一个前方射程内的目标再判一次
            let extra = null
            if (result !== "destroyed" && game.scenarioConfig?.combatRules?.sparrow3Reroll === true) {
                const alternative = sparrow3AlternativeTarget(game, guidance, target.id)
                if (alternative) {
                    const extraDice = [random(6, game) + 1, random(6, game) + 1]
                    const extraRoll = extraDice[0] + extraDice[1]
                    const extraResult = rh.resolveRhRoll(alternative.threshold, extraRoll)
                    if (extraResult === "destroyed") {
                        alternative.target.status = "destroyed"; alternative.target.damageState = "damaged"
                        alternative.target.readyForAttack = false; alternative.target.readyForGunAttack = false
                    }
                    extra = { dice: extraDice, roll: extraRoll, threshold: alternative.threshold,
                        result: extraResult, targetId: alternative.target.id }
                    game.log.push(`麻雀3 补判：改打 ${alternative.target.name.zh} #${alternative.target.id + 1}，2D6=${extraDice[0]}+${extraDice[1]}=${extraRoll}/${alternative.threshold}，${extraResult === "destroyed" ? "击落" : "未命中"}。`)
                }
            }
            archiveGuidance(game, { ...guidance, status: result === "destroyed" ? "hit" : "missed", endedTurn: game.turn, reason: null, sparrow3Extra: extra })
            clear_undo(game)
            game.log.push(`RH导弹 ${guidance.id} 判定：距离${check.geometry.range}，2D6=${dice[0]}+${dice[1]}=${roll}/标准值${check.threshold}，${result === "destroyed" ? "命中并击落目标" : "未命中"}。`)
            return { dice, roll, result, threshold: check.threshold, geometry: check.geometry, sparrow3Extra: extra }
        }
        function advanceRhLaunchQueue(game) {
            while (game.rhLaunchQueue.length) {
                const id = game.rhLaunchQueue[0], launcher = byId(game, id)
                game.currentAircraftId = id; game.active = launcher.owner
                if (rh.isAircraftGuiding(game, id) || rh.getLegalRhTargets(game, id).length ||
                    (game.optionalRadarRules && radar.getRadarLockByLocker(game, id)) ||
                    (game.optionalRadarRules && radar.getLegalRadarTargets(game, id).length)) return
                game.rhLaunchQueue.shift()
            }
            endTurn(game)
        }
        function beginRhLaunchPhase(game) {
            setPhase(game, "rh_launch"); game.currentAircraftId = null; game.active = null
            game.rhLaunchQueue = [...game.initiativeOrder]
            advanceRhLaunchQueue(game)
        }
        // 剧本级的开火限制。书里这三条都是硬约束，不是建议：
        //   剧本 14「美军玩家只有在地图 C 才能主动使用导弹」
        //   剧本 17「J-8II 各装备 2 枚 PL8，禁止任何武装开火」
        //   剧本 6 「巴基斯坦方空空导弹基准值 -2」
        function scenarioCombatRules(game) {
            return game.scenarioConfig?.combatRules || {}
        }

        function unitMapIndex(game, unit) {
            if (!unit?.position) return 0
            // 注意别名：本文件里 map-geometry 是 geometry，直接写 logicalToPaperHex 会 ReferenceError
            const paper = geometry.logicalToPaperHex(unit.position)
            return Number.isInteger(paper?.mapIndex) ? paper.mapIndex : 0
        }

        // 剧本 12：「发射导弹时需要进行故障判定。对每枚导弹发射时，掷出 1 个骰子，
        //          如果为 6，那么该导弹失效，移除游戏。如果是其他点数，那么该导弹正常使用。」
        // 失效是**发射时**就确定的，所以借用一次就没了 —— 不返给发射方。
        function rollMissileMalfunction(game, attacker) {
            const face = scenarioCombatRules(game).missileMalfunction
            if (!Number.isInteger(face)) return { malfunctioned: false, dice: null }
            const dice = random(6, game) + 1
            if (dice !== face) return { malfunctioned: false, dice }
            game.log.push(`${attacker.owner} ${attacker.name.zh}的导弹故障判定 1D6=${dice} —— 导弹失效，移除游戏。`)
            return { malfunctioned: true, dice }
        }

        // 剧本 8：「攻击此飞机（轰炸机）时判定骰点 -1」
        function targetDefenseModifier(game, target) {
            const value = scenarioCombatRules(game).bomberDefenseModifier
            if (!Number.isInteger(value)) return 0
            return target?.damageState === "misbombed" ? value : 0
        }

        function assertMayFire(game, attacker, kind) {
            // 剧本 8：「在剧本开始后执行最初的攻击时，印度方将其公开」
            if (canRevealBombers(game, attacker)) revealBombers(game, attacker.scenarioSide)
            const rules = scenarioCombatRules(game)
            if (Array.isArray(rules.noFiring) && rules.noFiring.includes(attacker.scenarioSide))
                throw new RangeError("本剧本禁止该方开火")
            // 剧本 20「中国空军不得首先开火」—— 对方先动手之前不能打
            if (Array.isArray(rules.noFirstFire) && rules.noFirstFire.includes(attacker.scenarioSide)) {
                const enemyHasFired = game.aircraft.some(other => other.owner !== attacker.owner && other.attackUsedThisTurn)
                    || (game.flags.firstShotBy || null) !== null && game.flags.firstShotBy !== attacker.scenarioSide
                if (!enemyHasFired) throw new RangeError("本剧本该方不得首先开火")
            }
            if (kind !== "gun" && Array.isArray(rules.missileMapsOnly) && rules.missileMapsOnly.length) {
                // 剧本 14：「如果利比亚先向美机开火，那么美军就解除了导弹使用限制。」
                const lifted = rules.missileBanLiftedBy && game.flags.firstShotBy === rules.missileBanLiftedBy
                if (!lifted && !rules.missileMapsOnly.includes(unitMapIndex(game, attacker)))
                    throw new RangeError("本剧本该地图不能发射导弹")
            }
        }

        // 「基准值 -2」这类修正按发射方阵营算，加在判定骰点上。
        function scenarioRollModifier(game, attacker, kind) {
            const table = scenarioCombatRules(game).rollModifier || {}
            const value = table[attacker.scenarioSide]?.[kind]
            return Number.isInteger(value) ? value : 0
        }

        function fireRh(game, launcherId, targetId) {
            assertMayFire(game, byId(game, launcherId), "rh")
            const made = rh.createRhGuidance(game, launcherId, targetId)
            if (!made.valid) throw new RangeError("Illegal RH launch: " + made.reason)
            const launcher = byId(game, launcherId), target = byId(game, targetId)
            launcher.ammo.rh = Math.max(0, launcher.ammo.rh - 1)
            const malfunction = rollMissileMalfunction(game, launcher)
            if (malfunction.malfunctioned) {
                launcher.attackUsedThisTurn = true; launcher.attackTypeUsed = "rh"
                if (!game.flags.firstShotBy) game.flags.firstShotBy = launcher.scenarioSide
                return null
            }
            launcher.attackUsedThisTurn = true; launcher.attackTypeUsed = "rh"
            game.rhGuidance.push(made.guidance); game.nextRhGuidanceId++

            // 规则 14.2(2)：发射 RH 的飞机把**与自己番号相同的锁定标记**放在目标上。
            // 规则 15.1 明说「**基本规则**的 RH 发射阶段是**自动锁定成功**」——
            // 所以这一步和可选规则无关，发射成功就必须放标记 ✓
            // （可选规则下 attemptRadarLock 已经放过了，这里不重复建 ✗）
            if (!radar.getRadarLockByLocker(game, launcherId)) {
                game.radarLocks.push(radar.createRadarLock(game, launcherId, targetId))
                game.nextRadarLockId++
            }

            game.log.push(`${launcher.owner} ${launcher.name.zh}向${target.owner} ${target.name.zh}发射RH导弹（${made.guidance.missileFamily}），锁定标记#${launcherId + 1}已放置，开始导引；剩余RH ${launcher.ammo.rh}。`)
            // ★ 投了骰就要清撤销栈。
            //   上面 rollMissileMalfunction 已经掷过导弹故障判定，所以这里必须清 ——
            //   否则玩家可以发射后撤销、再发射，等于**重掷导弹故障** ✗
            //   fireGun / fireHs / attemptRadarLock / resolveRhGuidance 都有这一句，
            //   只有 fireRh 漏了 —— 是五个投骰动作里唯一的例外 ✓
            clear_undo(game)
            return made.guidance
        }
        function attemptRadarLock(game, lockerId, targetId, fixedDice) {
            const check = radar.validateRadarLockAttempt(game, lockerId, targetId)
            if (!check.valid) throw new RangeError("Illegal radar lock: " + check.reason)
            const locker = byId(game, lockerId), target = byId(game, targetId)
            const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
            const roll = dice[0] + dice[1], result = radar.resolveRadarRoll(check.radar.modified, roll)
            locker.radarAttemptedThisTurn = true
            if (result === "locked") { const lock = radar.createRadarLock(game, lockerId, targetId); game.radarLocks.push(lock); game.nextRadarLockId++ }
            clear_undo(game)
            game.log.push(`${locker.owner} ${locker.name.zh}尝试雷达锁定${target.owner} ${target.name.zh}：2D6=${dice[0]}+${dice[1]}=${roll}/修正雷达值${check.radar.modified}，${result === "locked" ? "锁定成功" : "锁定失败"}。`)
            return { dice, roll, result, radar: check.radar }
        }
        function clearRadarLock(game, lockerId, reason = "player_released") {
            const lock = radar.getRadarLockByLocker(game, lockerId)
            if (!lock) return false
            game.radarLocks = game.radarLocks.filter(item => item.id !== lock.id)
            game.radarLockHistory.push({ ...lock, status: "cleared", clearedTurn: game.turn, reason })
            // 措辞要区分两种情况 —— 日志里原来一律写"主动解除"，
            // 可判断定后自动取下标记时也走这里，读起来像玩家自己撤了 ✗
            const how = reason === "player_released" ? "主动解除雷达锁定。"
                : reason === "rh_resolved" ? "的RH导弹已判定，按规则 14.2(6) 取下锁定标记。"
                : reason === "rh_cancelled" ? "的RH导引中止，取下了锁定标记。"
                : "的雷达锁定解除（" + reason + "）。"
            game.log.push(`${byId(game, lockerId).owner} #${lockerId + 1}${how}`)
            return true
        }
        function finishGunWindow(game, unit) {
            unit.readyForAttack = false; unit.readyForGunAttack = false; game.pendingAttack = null
            game.movementQueue.shift(); game.currentAircraftId = null; game.active = null
            setPhase(game, "move_aircraft"); beginUnitMovement(game)
        }
        function random(range, game) {
            game.seed = (game.seed * 200105) % 34359738337
            return game.seed % range
        }
        function clear_undo(game) {
            game.undo = []; game.rollback = []; game.rollback_state = []
            game.flags.seal_undo_at = game.log.length
        }
        function fireGun(game, attackerId, targetId, fixedDice) {
            assertMayFire(game, byId(game, attackerId), "gun")
            const check = gun.validateGunAttack(game, attackerId, targetId)
            if (!check.valid) throw new RangeError("Illegal gun attack: " + check.reason)
            const attacker = byId(game, attackerId), target = byId(game, targetId)
            const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
            if (!Array.isArray(dice) || dice.length !== 2 || !dice.every(n => Number.isInteger(n) && n >= 1 && n <= 6))
                throw new RangeError("Gun dice must be two values from 1 to 6")
            const rawRoll = dice[0] + dice[1]
            const radarModifier = game.optionalRadarRules && radar.hasOwnRadarLock(game, attacker.id, target.id) ? -1 : 0
            // 剧本 11/18：王牌开火 -1，打王牌 +1（两者可以同时成立）
            const aceModifier = aceAttackModifier(game, attacker) + aceTargetModifier(game, target)
            const roll = rawRoll + radarModifier + aceModifier
            const result = gun.resolveGunDamage(check.threshold, roll, target.status)
            attacker.ammo.gun = Math.max(0, attacker.ammo.gun - 1); attacker.gunAmmo = attacker.ammo.gun
            attacker.attackUsedThisTurn = true; attacker.attackTypeUsed = "gun"; attacker.gunUsedThisTurn = true
            if (!game.flags.firstShotBy) game.flags.firstShotBy = attacker.scenarioSide
            if (result === "damaged") { target.status = "damaged"; target.damageState = "damaged" }
            if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForGunAttack = false }
            cleanupRadarLocks(game)
            clear_undo(game)
            const aspect = { front: "前方", rear_side: "后方侧面", rear: "后方" }[check.geometry.aspect]
            const outcome = { miss: "未命中", damaged: "损伤", destroyed: "击落" }[result]
            game.log.push(`${attacker.owner} ${attacker.name.zh}${attacker.isAce ? "（王牌）" : ""}向${target.owner} ${target.name.zh}${target.isAce ? "（王牌）" : ""}发动航炮攻击：距离${check.geometry.range}，${aspect}，${check.gunClass}级航炮，2D6=${dice[0]}+${dice[1]}=${rawRoll}${radarModifier ? "，自身雷达锁定修正-1" : ""}/有效值${roll}/标准值${check.threshold}，${outcome}；剩余弹药${attacker.ammo.gun}。`)
            return { dice, rawRoll, radarModifier, roll, result, threshold: check.threshold, geometry: check.geometry }
        }
        function getAvailableAttackWeapons(game, attackerId) {
            const result = []
            if (gun.getLegalGunTargets(game, attackerId).length) result.push("gun")
            if (hs.getLegalHsTargets(game, attackerId).length) result.push("hs")
            return result
        }
        function fireHs(game, attackerId, targetId, fixedDice) {
            assertMayFire(game, byId(game, attackerId), "hs")
            const check = hs.validateHsAttack(game, attackerId, targetId)
            if (!check.valid) throw new RangeError("Illegal HS attack: " + check.reason)
            const attacker = byId(game, attackerId), target = byId(game, targetId)
            const dice = fixedDice || [random(6, game) + 1, random(6, game) + 1]
            if (!Array.isArray(dice) || dice.length !== 2 || !dice.every(n => Number.isInteger(n) && n >= 1 && n <= 6))
                throw new RangeError("HS dice must be two values from 1 to 6")
            const malfunction = rollMissileMalfunction(game, attacker)
            const scenarioModifier = scenarioRollModifier(game, attacker, "hs")
            const allAspectPenalty = Number.isInteger(check.allAspectPenalty) ? check.allAspectPenalty : 0
            const defenseModifier = targetDefenseModifier(game, target)
            // 剧本 11/18：「成为 HS 导弹…攻击目标时，对手的骰点 +1」
            const aceModifier = aceAttackModifier(game, attacker) + aceTargetModifier(game, target)
            const roll = malfunction.malfunctioned ? -Infinity
                : dice[0] + dice[1] + scenarioModifier + allAspectPenalty + defenseModifier + aceModifier
            const result = combat.resolveMissileRoll(check.threshold, roll)
            attacker.ammo.hs = Math.max(0, attacker.ammo.hs - 1)
            attacker.attackUsedThisTurn = true; attacker.attackTypeUsed = "hs"
            if (!game.flags.firstShotBy) game.flags.firstShotBy = attacker.scenarioSide
            if (result === "destroyed") { target.status = "destroyed"; target.damageState = "damaged"; target.readyForAttack = false; target.readyForGunAttack = false }
            cleanupRadarLocks(game)
            clear_undo(game)
            game.log.push(`${attacker.owner} ${attacker.name.zh}向${target.owner} ${target.name.zh}发射HS导弹（${check.family}${allAspectPenalty ? "，非后方发射+3" : ""}）：射程${check.geometry.range}，高度差${check.geometry.altitudeDifference}，目标在前方/攻击机在目标后方，2D6=${dice[0]}+${dice[1]}=${roll}/标准值${check.threshold}，${result === "destroyed" ? "命中并击落" : "未命中"}；剩余HS ${attacker.ammo.hs}。`)
            return { dice, roll, scenarioModifier, allAspectPenalty, result, threshold: check.threshold, geometry: check.geometry, family: check.family }
        }
        function calculateScenarioScore(game) {
            const scoring = game.scenarioConfig?.scoring || { destroyed: 3, damaged: 1 }
            // 剧本书里很多剧本是**双方分值不同**的，例如「伊朗一方每击落 1 架敌机得 4 分，
            // 沙特一方得 2 分」。scoring.perSide 按得分方覆盖，缺省回落到对称值。
            const valueFor = (awardedTo, status) => {
                const per = scoring.perSide?.[awardedTo]
                const table = per ? { destroyed: per.destroyed ?? scoring.destroyed, damaged: per.damaged ?? scoring.damaged } : scoring
                return status === "destroyed" ? table.destroyed : status === "damaged" ? table.damaged : 0
            }
            const scores = { player1: 0, player2: 0 }, breakdown = []
            for (const unit of game.aircraft) {
                const awardedTo = unit.owner === game.player1Role ? "player2" : "player1"
                const value = valueFor(awardedTo, unit.status)
                scores[awardedTo] += value
                breakdown.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
                    status: unit.status, points: value, awardedTo })
            }
            // 脱离分：从地图上飞出去也是得分手段。
            //
            // 剧本 9「安哥拉方 MiG-17 轰炸武装从地图 A 的左侧移出，每 1 架获得 2 分」
            // 剧本 11「无损伤的 J-6 从地图 C 方向每脱出 1 架得 5 分，损伤状态的得 3 分」
            // 这类分数按「哪一方 + 哪个机型 + 从哪张图的哪条边出去」来定，
            // 归不到 destroyed / damaged 那两项里，所以单列一张表。
            const config = game.scenarioConfig
            for (const rule of config?.exitScoring || []) {
                const role = config.roles?.[rule.side]
                if (!role) continue
                for (const unit of game.aircraft) {
                    if (unit.owner !== role) continue
                    // 两个字段取或：commitPlan 现在会一起写，但老存档里 extend 系列的脱离只写了 status
                    if (!(unit.exited || unit.status === "exited") || unit.crashed || unit.status === "destroyed") continue
                    // 剧本 9 / 剧本 6：只有**轰炸武装状态**的飞机飞出去才算分。规则原文是
                    // 「安哥拉方宣告了扔掉轰炸武装后，无法从地图A左侧离开地图来得分了」
                    // —— 原来这条没判，扔掉炸弹照样拿 2 分、照样能凑"2 机脱离速胜" ✗
                    if (rule.bombing && !(unit.damageState === "misbombed" && unit.bombsDropped !== true)) continue
                    if (rule.aircraftType && unit.aircraftTypeId !== rule.aircraftType) continue
                    const info = scenarioFramework.exitInfo(unit.exitEvent)
                    if (!info) continue
                    if (rule.mapIndex !== undefined && info.mapIndex !== rule.mapIndex) continue
                    if (rule.edge && info.edge !== rule.edge) continue
                    // 危险：单位飞出去之后 status 被改成 "exited"，
                    // 损伤与否只能看 damageState（commitPlan 保留了这个字段）
                    const hurt = unit.damageState === "damaged"
                    const points = hurt ? (rule.damaged ?? 0) : (rule.undamaged ?? 0)
                    if (!points) continue
                    scores[rule.side] += points
                    breakdown.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
                        status: "exited", points, awardedTo: rule.side,
                        exit: { mapIndex: info.mapIndex, edge: info.edge, damaged: hurt },
                        note: rule.note || null })
                }
            }
            // 末回合之后的掷骰计分（剧本 11）。骰子只在 finishScenario 里掷一次，
            // 结果记在 game.endOfGameRolls 上 —— 这里只负责把已经掷出来的分数算进去。
            for (const rolled of game.endOfGameRolls || []) {
                scores[rolled.awardedTo] += rolled.points
                breakdown.push({ aircraftId: rolled.aircraftId, owner: rolled.owner, aircraftTypeId: rolled.aircraftTypeId,
                    status: "fuel_out", points: rolled.points, awardedTo: rolled.awardedTo, note: rolled.note || null })
            }
            return { scores, breakdown }
        }
        // 剧本 11 金门：「最后回合结束后留在地图上的 J-6 每一架掷出 1 个骰子，
        // 点数 1 或者 2 的话台湾地区武装得 2 分。这表示飞机油料耗尽坠毁。」
        //
        // ★ 只能在**结算的那一刻**掷，不能放进 calculateScenarioScore ——
        //   那个函数也被实时比分用（newView -> calculateScenarioScore），
        //   每渲染一次视图就掷一轮骰子，game.seed 会被推着乱跑，
        //   同一局前后两次读到的比分都不一样。
        function applyEndOfGameRolls(game) {
            if (game.endOfGameRolls) return
            const list = game.scenarioConfig?.endOfGameRolls
            if (!Array.isArray(list) || !list.length) { game.endOfGameRolls = []; return }
            const results = []
            for (const rule of list) {
                const role = game.scenarioConfig.roles?.[rule.side]
                if (!role) continue
                for (const unit of game.aircraft) {
                    if (unit.owner !== role) continue
                    if (rule.aircraftType && unit.aircraftTypeId !== rule.aircraftType) continue
                    // 「留在地图上」= 没被击落、没坠毁、没脱离
                    if (unit.status === "destroyed" || unit.crashed || unit.exited || unit.status === "exited" || !unit.position) continue
                    const roll = random(6, game) + 1
                    if (roll > rule.successAtMost) continue
                    const awardRole = game.scenarioConfig.roles[rule.awardTo]
                    const awardName = (awardRole && game.factions[awardRole]) || rule.awardTo
                    results.push({ aircraftId: unit.id, owner: unit.owner, aircraftTypeId: unit.aircraftTypeId,
                        roll, points: rule.points, awardedTo: rule.awardTo,
                        note: (rule.note || "") + "：掷出 " + roll + " 点" })
                    game.log.push(game.factions[unit.owner] + " " + unit.name.zh + " #" + (unit.id + 1) +
                        " 末回合后仍留在地图上，掷出 " + roll + " 点（油尽坠毁），" + awardName + " 得 " + rule.points + " 分。")
                }
            }
            game.endOfGameRolls = results
        }
        function checkScenarioEnd(game) {
            return !!game.scenarioConfig && game.turn >= game.turnLimit && game.phase === "end_turn"
        }
        function finishScenario(game, predetermined = null) {
            // 先掷末回合后的骰子（会写进 game.log），再算分 —— 顺序反了这笔分进不去
            applyEndOfGameRolls(game)
            const score = calculateScenarioScore(game)
            game.scores = score.scores; game.scoreBreakdown = score.breakdown
            const evaluated = predetermined || scenarioFramework.evaluateVictory(game, { atEnd: true })
            if (evaluated) { game.result = evaluated.result; game.victory = evaluated.message || (evaluated.result === "draw" ? "平局" : game.factions[game[evaluated.result + "Role"]] + "获胜") }
            else {
                game.result = score.scores.player1 === score.scores.player2 ? "draw" : score.scores.player1 > score.scores.player2 ? "player1" : "player2"
                game.victory = game.result === "draw" ? "平局" : (game.result === "player1" ? game.factions[game.player1Role] : game.factions[game.player2Role]) + "获胜"
            }
            game.log.push(`最终比分：${game.factions[game.player1Role]} ${score.scores.player1} : ${score.scores.player2} ${game.factions[game.player2Role]}。`)
            game.log.push(game.victory + "。")
            setPhase(game, "game_over"); game.active = "None"; game.currentAircraftId = null
            game.pendingFlightPlan = null; game.pendingSelections = null
            return game
        }
        function checkImmediateScenarioVictory(game) {
            if (!game.scenarioConfig?.victory?.timing?.includes("immediate")) return false
            const result = scenarioFramework.evaluateVictory(game, { includeFallback: false })
            if (!result) return false
            finishScenario(game, result); return true
        }
        function endTurn(game) {
            setPhase(game, "end_turn"); game.log.push(`回合 ${game.turn} 结束。`)
            game.initiativeOrder = []; game.stateSelectionQueue = []; game.movementQueue = []
            game.currentAircraftId = null; game.pendingFlightPlan = null; game.pendingSelections = null
            if (checkScenarioEnd(game)) { finishScenario(game); return }
            game.turn++; beginTurn(game)
        }
        // 逻辑坐标 -> 纸面格号。越界（飞出地图）返回 null 而不是抛错。
        // 格号统一带图号，形如 A0118。
        //
        // 规则 3.1 是三张相同的地图，各自从 0101 编到 2918 —— 光看 "0118" 分不清是哪张图。
        // 剧本原文也是这么说的（「地图C的右侧格子（XX18列）」「地图A的左侧（格子00XX列）」），
        // 所以凡是报给玩家的格号都要带上图号。
        // mapCount 可选：传了就顺带挡住"越出棋盘上界"的坐标。
        //
        // logicalToPaperHex 是按行数推算图号的，来者不拒 —— 棋盘只有 3 张，
        // 它照样能把第 4 张推出来，于是报给玩家一个根本不存在的「D1505」。
        // 棋盘是竖着拼的，超出总行数的落点一律算棋盘外。
        function paperHexOf(position, mapCount) {
            if (!position) return null
            try {
                const paper = geometry.logicalToPaperHex(position)
                if (Number.isInteger(mapCount) && mapCount >= 1 && paper.mapIndex >= mapCount) return null
                const mapId = String.fromCharCode(65 + paper.mapIndex)
                return mapId + paper.code
            } catch (error) { return null }
        }
        // 只要格号、不要图号的地方用它（目前没有调用方，留着给需要定位到具体 DOM 格的场景）
        function paperCodeOf(position) {
            if (!position) return null
            try { return geometry.logicalToPaperHex(position).code } catch (error) { return null }
        }
        function allPaperHexes() {
            const result = []
            for (let column = 1; column <= data.map_spec.columns; column++)
                for (let row = 1; row <= data.map_spec.rows_per_map; row++)
                    result.push(geometry.formatPaperHex(column, row))
            return result
        }
        const MAP_A_HEXES = allPaperHexes()
        function deploymentHexes(game, unit) {
            if (game.scenarioConfig?.forces) return scenarioFramework.deploymentHexes(game, unit)
            return [...MAP_A_HEXES]
        }
        function beginDeploymentUnit(game) {
            while (game.deploymentQueue.length && byId(game, game.deploymentQueue[0]).deployed) game.deploymentQueue.shift()
            if (!game.deploymentQueue.length) {
                game.currentAircraftId = null; game.active = null
                const resume = game.deploymentReturnPhase; game.deploymentReturnPhase = null
                if (resume === "begin_turn" || game.scenarioConfig) beginTurn(game)
                return
            }
            const unit = byId(game, game.deploymentQueue[0])
            game.currentAircraftId = unit.id; game.active = unit.owner; game.pendingDeploymentHex = null
            setPhase(game, "deploy_hex")
        }
        function newScenarioSetup(seed, scenario, options) {
            // 先 clone 再改：剧本选项（换机型、去机炮）要同时影响
            // scenarioConfig 和 buildRoster 看到的那份数据，
            // 改原始对象会污染 module 级缓存，改 clone 又喂不到 buildRoster。
            const config = clone(scenarioData.getScenario(scenario))
            if (!config) throw new RangeError("Unknown formal scenario: " + scenario)
            const game = { seed: Number.isFinite(seed) ? seed : 0, scenario: config.name,
                // 不要再 clone 一次：applyScenarioOptions 改的是 scenarioConfig，
                // 而 buildRoster 拿的是外层 config —— 两份各自克隆的话，
                // 换机型、去机炮只改到一份，roster 完全看不到。
                scenarioId: config.id, scenarioConfig: config, options: copy_options(options),
                log: [], undo: [], rollback: [], rollback_state: [], state: "deploy_hex", phase: "deploy_hex",
                active: null, result: null, victory: null, flags: {}, turn: 1, roles: [...ROLES],
                player1Role: config.roles.player1, player2Role: config.roles.player2,
                factions: { [config.roles.player1]: config.sides.player1.faction, [config.roles.player2]: config.sides.player2.faction },
                turnLimit: config.turnLimit, mapCount: config.maps.length, boundaryRule: config.boundaryRules.default,
                boardExtension: 0,
                aircraft: [], initiativeOrder: [], stateSelectionQueue: [], movementQueue: [],
                deploymentQueue: [], deploymentReturnPhase: "begin_turn", currentAircraftId: null, pendingDeploymentHex: null,
                pendingFlightPlan: null, pendingSelections: null, pendingAttack: null, optionalRadarRules: options?.optionalRadarRules === true,
                rhGuidance: [], rhHistory: [], nextRhGuidanceId: 1, rhResolutionQueue: [], rhLaunchQueue: [],
                radarLocks: [], radarLockHistory: [], nextRadarLockId: 1,
                scores: { player1: 0, player2: 0 }, scoreBreakdown: [] }
            // 剧本可选规则要在建队**之前**应用 —— 换机型、去机炮都会影响 roster
            applyScenarioOptions(game, options)
            const roster = scenarioFramework.buildRoster(config, range => random(range, game), makeUnit)
            // 注意 null：条件增援建队时 entryTurn 是 null，而 null <= 1 在 JS 里是 true，
        // 直接比大小会让它们第 1 回合就排队。显式判空。
                game.aircraft = roster.units
                // 剧本 8：「到轰炸机公开为止，印度方**全部**的单位都受到轰炸机的限制，移动力 -1」
                // 所以开局压的是整队，不是只有那两架。
                for (const side of (config.hiddenBombers || [])) {
                    for (const unit of game.aircraft.filter(u => u.scenarioSide === side)) {
                        if (unit.status !== "damaged") unit.damageState = "misbombed"
                        unit.bomber = true
                    }
                }
                game.flags.bombersRevealed = {}
                // 部署顺序。
                //
                // 书里有 5 个剧本写了「某方**先**初设」：
                //   剧本 8「巴基斯坦方在**先初设的**印度方…高度上下 10 层内登场」
                //   剧本 9「安哥拉方先行配置」           （默认就是它先）
                //   剧本 12「台湾地区武装先进行初设」
                //   剧本 13「巴基斯坦空军先进行初设」
                //   剧本 15「厄立特里亚空军先进行初设」
                // 先摆的不只是仪式感 —— 剧本 8 巴方的高度选项是**照着印方算出来的**，
                // 如果印方后摆，玩家先看到一组不存在的数字。
                // （高度本身在 buildRoster 阶段就按 order 解过了，这里管的是 UI 的摆子次序。）
                const deployFirst = config.deployFirst || null
                const due = game.aircraft.filter(unit => Number.isInteger(unit.entryTurn) && unit.entryTurn <= 1)
                if (deployFirst) {
                    due.sort((a, b) => {
                        const rank = unit => unit.scenarioSide === deployFirst ? 0 : 1
                        return rank(a) - rank(b)
                    })
                }
                game.deploymentQueue = due.map(unit => unit.id)
            for (const entry of roster.altitudeLog) {
                const unit = byId(game, entry.aircraftId)
                game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}初始高度：${entry.altitude}。`)
            }
            beginDeploymentUnit(game); return game
        }
        function newKoreaSetup(seed, options) { return newScenarioSetup(seed, KOREA_SCENARIO_ID, options) }
        function newSetup(seed, scenario, options) {
            if (scenarioData.getScenario(scenario)) return newScenarioSetup(seed, scenario, options)
            const game = { seed: Number.isFinite(seed) ? seed : 0,
                scenario: scenario === DEVELOPMENT_SCENARIO ? scenario : DEVELOPMENT_SCENARIO,
                options: copy_options(options), log: [], undo: [], rollback: [], rollback_state: [],
                state: "determine_order", phase: "determine_order", active: null,
                result: null, victory: null, flags: {}, turn: 1, roles: [...ROLES],
                mapCount: 3, boundaryRule: "forbidden", boardExtension: 0,
                aircraft: [makeUnit(0, "Blue", "f-86", "1510", 10, 3), makeUnit(1, "Red", "su-27", "1517", 12, 0)],
                initiativeOrder: [], stateSelectionQueue: [], movementQueue: [],
                currentAircraftId: null, pendingFlightPlan: null, pendingSelections: null, pendingAttack: null,
                optionalRadarRules: options?.optionalRadarRules === true, rhGuidance: [], rhHistory: [], nextRhGuidanceId: 1,
                rhResolutionQueue: [], rhLaunchQueue: [], radarLocks: [], radarLockHistory: [], nextRadarLockId: 1 }
            beginTurn(game); return game
        }
        function add(actions, name, values) {
            if (Array.isArray(values)) { if (values.length) actions[name] = [...new Set(values)] }
            else actions[name] = 1
        }
        // 轰炸武装能不能扔、什么时候能扔，各剧本不一样：
        //   剧本 2「美军玩家随时可以解除轰炸状态…但如果要解除，必须二机同时进行」
        //   剧本 6「第 2 回合开始，各个飞机单位可以解除轰炸武装」
        //   剧本 9「安哥拉方可以在遭到最初攻击的之后任意回合的回合开始时将轰炸武装扔掉」
        //   剧本 8 没写 -> 不能扔
        function bomberRulesOf(game) {
            return game.scenarioConfig?.bomberRules || { canDrop: false }
        }

        function canDropBombs(game, unit) {
            const rules = bomberRulesOf(game)
            if (rules.canDrop !== true) return false
            if (unit.damageState !== "misbombed" || unit.bombsDropped) return false
            if (Number.isInteger(rules.fromTurn) && game.turn < rules.fromTurn) return false
            if (rules.afterFirstHit === true) {
                const own = game.aircraft.filter(other => other.owner === unit.owner)
                if (!own.some(other => other.status === "destroyed")) return false
            }
            return game.phase === "choose_flight_state"
        }

        function dropBombs(game, unit) {
            const rules = bomberRulesOf(game)
            const targets = rules.together === true
                ? game.aircraft.filter(other => other.owner === unit.owner && other.damageState === "misbombed" && !other.bombsDropped)
                : [unit]
            for (const target of targets) {
                // 已经受损的保持受损 —— 扔炸弹治不好损伤
                target.damageState = target.status === "damaged" ? "damaged" : "normal"
                target.bomber = false; target.bombsDropped = true; target.bombsDroppedThisTurn = true
            }
            game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}${targets.length > 1 ? "等 " + targets.length + " 机" : ""}扔掉炸弹，解除轰炸武装。`)
        }

        function legalActions(game, player) {
            if (player !== game.active || !ROLES.includes(player) || game.currentAircraftId === null) return null
            const unit = byId(game, game.currentAircraftId); if (unit.owner !== player) return null
            const actions = {}
            if (game.phase === "deploy_hex") {
                add(actions, "deploy_hex", deploymentHexes(game, unit))
                if (canDeclareAce(game, unit)) add(actions, "declare_ace", 1)
                if (canTakeUpgrade(game, unit)) add(actions, "take_upgrade", 1)
            } else if (canRevealBombers(game, unit)) {
                // 公开轰炸机不挑阶段，随时可以 —— 书：「在印度方希望的时间点」
                add(actions, "reveal_bombers", 1)
            }
            else if (game.phase === "deploy_altitude") {
                // 「2 机都在同一高度登场」（剧本 8 巴方、剧本 6 埃塞 F-5E）：
                // 同一编队的第一架选完，后面的只能跟着选同一个值。
                const locked = game.flags.forceAltitude?.[unit.forceKey]
                add(actions, "deploy_altitude", locked !== undefined ? [locked] : (unit.initialAltitudeOptions || []))
            }
            else if (game.phase === "deploy_heading") {
                // 剧本里写死机头朝向的（「机头朝向指北针 3 方向」），只给那一个选项 ——
                // 给全部六个再让玩家"自己选对"是把书上的约束交给玩家记。
                // 1-6 是纸面航向编号。
                const fixedHeading = unit.deploymentRule?.fixedHeading
                if (Number.isInteger(fixedHeading)) {
                    add(actions, "deploy_heading", [fixedHeading])
                } else {
                    // ★ 只列**朝该方向走一格仍然在已启用地图内**的航向。
                    //
                    //   原来无条件给 1-6 —— 飞机停在最上排时，朝北(1)会直接走出地图，
                    //   玩家却照样能选，选完部署下去就是一个越界状态。
                    //   （多张地图拼图时是否越界要看总的 boardMapCount，
                    //     相邻地图上的格子是合法的，不能只看单张地图的边。）
                    //
                    //   但不能给空：万一六个方向全越界（理论上不该发生），
                    //   退回全部六个让玩家自己判断，总好过把人卡死。
                    const mapCount = boardMapCount(game)
                    // 位置从 **pendingDeploymentHex** 取，不是 unit.position ——
                    // 部署阶段飞机还没真正落到盘上，unit.position 是 null，
                    // 拿它算会一路 catch 成"全部越界"，过滤形同虚设。
                    // pendingDeploymentHex 是纸面码（如 "0101"），先转成轴向坐标。
                    let placed = null
                    if (typeof game.pendingDeploymentHex === "string") {
                        const mapIndex = Number.isInteger(game.pendingDeploymentMapIndex) ? game.pendingDeploymentMapIndex : 0
                        try { placed = geometry.paperHexToLogical(mapIndex, game.pendingDeploymentHex) } catch (error) { placed = null }
                    }
                    if (!placed && unit.position) placed = unit.position
                    // ★ 纸面编号 1-6 与内部编号不是同一套：
                    //     纸面 1..5 -> 内部 1..5，纸面 6 -> 内部 0
                    //   直接把纸面号喂给 neighbor() 会把"纸面 6"查成"内部 6"（不存在）——
                    //   于是正中部署格的第六个方向被误删，而前五个因为恰好同号看着正常。
                    //   必须过 paperHeadingToInternal ✓
                    const legal = [1, 2, 3, 4, 5, 6].filter(paper => {
                        if (!placed) return true      // 位置未知时不筛，交给后续阶段
                        try {
                            const internal = geometry.paperHeadingToInternal(paper)
                            return geometry.isInsideNumberedMap(geometry.neighbor(placed, internal), mapCount)
                        } catch (error) {
                            return false
                        }
                    })
                    add(actions, "deploy_heading", legal.length ? legal : [1, 2, 3, 4, 5, 6])
                }
            }
            else if (game.phase === "choose_flight_state") {
                add(actions, "flight_state", legalStates(game, unit))
                if (canDropBombs(game, unit)) add(actions, "drop_bombs", 1)
            }
            else if (game.phase === "move_aircraft" && game.pendingSelections) {
                const p = game.pendingSelections
                if (p.movement === null) add(actions, "movement_value", p.options.movement)
                else if (p.altitude === null) add(actions, "altitude_change", p.options.altitude)
                else if (p.turns === null) add(actions, "turn_value", p.options.turns)
            } else if (game.phase === "move_aircraft" && game.pendingFlightPlan) {
                const result = flight.getLegalFlightActions(game.pendingFlightPlan, { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) })
                // 计划阶段的 altitude_change 是"吃掉一点额度"，和选阶段那个"选变化量"不是一回事。
                // 同名会让前端没法区分（一个是有参选择、一个是无参按钮），所以改名 altitude_step。
                for (const a of result.actions)
                    add(actions, a.type === "finish" ? "finish_move" : a.type === "altitude_change" ? "altitude_step" : a.type)
                if (result.actions.some(a => a.type === "finish")) {
                    const ready = { ...game.pendingFlightPlan, completed: true }
                    for (const maneuver of special.getEligibleSpecialManeuvers(unit, ready)) {
                        if (maneuver === "immelmann") add(actions, "finish_with_immelmann")
                        if (maneuver === "split_s") add(actions, "finish_with_split_s")
                    }
                }
            } else if (game.phase === "post_move_attack") {
                add(actions, "attack_weapon", getAvailableAttackWeapons(game, unit.id))
                add(actions, "skip_attack")
            } else if (game.phase === "choose_attack_target" && game.pendingAttack) {
                const targets = game.pendingAttack.weapon === "gun" ? gun.getLegalGunTargets(game, unit.id) : hs.getLegalHsTargets(game, unit.id)
                add(actions, "attack_target", targets); add(actions, "skip_attack")
            } else if (game.phase === "rh_resolution") {
                add(actions, "resolve_rh"); add(actions, "abort_rh_guidance")
            } else if (game.phase === "rh_launch") {
                add(actions, "rh_target", rh.getLegalRhTargets(game, unit.id))
                if (game.optionalRadarRules) add(actions, "radar_target", radar.getLegalRadarTargets(game, unit.id))
                    // 规则 14.2(4)：随时可以中止 RH 导引 —— 中止就把锁定标记取下来。
                // 基础规则下这个标记是发射时自动放的，同样要能取 ✗
                if (radar.getRadarLockByLocker(game, unit.id)) add(actions, "clear_radar_lock")
                add(actions, "skip_rh_launch")
            }
            if (rh.canAbortRhGuidance(game, player, unit.id)) add(actions, "abort_rh_guidance")
            // 有可撤销的记录就给按钮（1 = 无参动作）
            if (Array.isArray(game.undo) && game.undo.length > 0) actions.undo = 1
            return Object.keys(actions).length ? actions : null
        }
        // 平台的快照（game_snap）把 log 换成"当时的条数"以省空间，
        // 而快照预览 on_snap 会拿这份状态直接调 view —— 那时 game.log 是个数字。
        // 直接 [...game.log] 会抛 "game.log is not iterable"，整个快照面板打不开。
        function gameLogOf(game) {
            return Array.isArray(game.log) ? [...game.log] : []
        }

        // 规则 6.0 的飞机性能卡：某个飞行状态下这一格的「移动力 / 高度变化 / 回旋次数」。
        // 操作面板要能直接标注"点这个操作会得到什么"，所以必须下发给前端。
        function profileOfUnit(unit) {
            if (!unit || !unit.flightStateId)
                return null
            try {
                const cell = flight.getFlightProfile(unit.aircraftTypeId, unit.flightStateId, unit.damageState)
                return { movement: cell.movementOptions, altitudeChange: cell.altitudeChangeOptions,
                    turns: cell.turnOptions, turnDirection: cell.turnDirection }
            } catch (error) {
                return null
            }
        }

        // 当前行动飞机的完整 5x5 性能矩阵，供选飞行状态时逐格标注结果。
        function performanceOfCurrent(game) {
            const current = game.aircraft.find(unit => unit.id === game.currentAircraftId)
            if (!current)
                return null
            const matrix = {}
            for (const row of flightState.ROWS) {
                for (const column of flightState.COLUMNS) {
                    const id = flightState.getFlightState(row, column)
                    try {
                        const cell = flight.getFlightProfile(current.aircraftTypeId, id, current.damageState)
                        matrix[id] = { movement: cell.movementOptions, altitudeChange: cell.altitudeChangeOptions,
                            turns: cell.turnOptions, turnDirection: cell.turnDirection }
                    } catch (error) { /* 该机型在这一格没有数据 */ }
                }
            }
            return { aircraftId: current.id, aircraftTypeId: current.aircraftTypeId,
                name: current.name, flightStateId: current.flightStateId,
                selectedFlightStateId: current.selectedFlightStateId || null,
                current: profileOfUnit(current), matrix }
        }

        // 目标选择阶段的候选目标明细。
        //
        // view.actions 里 attack_target / rh_target / radar_target 的值只是一串飞机编号，
        // 前端拿不到射程、方位、判定值 —— 玩家看不出该打谁。
        // 这里把规则算好的几何量一并下发，前端直接渲染成目标卡片。
        // 单个攻击目标的下发条目（射程 / 高度差 / 方位 / 判定值）。
        // 抽出来是因为 post_move_attack 阶段要把三种武器各列一遍，不能再内联一份。
        function targetEntry(game, current, id, kind) {
            const target = byId(game, id)
            if (!target) return null
            const entry = { id, owner: target.owner, aircraftTypeId: target.aircraftTypeId,
                name: target.name, altitude: target.altitude, heading: target.heading,
                position: target.position, status: target.status, damageState: target.damageState,
                hex: paperHexOf(target.position), weapon: kind }
            try {
                if (kind === "gun") {
                    const g = gun.getGunAttackGeometry(game, current.id, id)
                    const check = gun.validateGunAttack(game, current.id, id)
                    if (g) { entry.range = g.range; entry.altitudeDifference = g.altitudeDifference
                        entry.aspect = g.aspect
                        entry.threshold = g.threshold !== undefined ? g.threshold : (check && check.threshold) }
                } else if (kind === "hs") {
                    const g = hs.getHsAttackGeometry(game, current.id, id)
                    const check = hs.validateHsAttack(game, current.id, id)
                    if (g) { entry.range = g.range; entry.altitudeDifference = g.altitudeDifference
                        entry.aspect = g.attackerAspectFromTarget
                        entry.threshold = check && check.threshold }
                } else {
                    const check = rh.validateRhLaunch(game, current.id, id)
                    entry.range = geometry.hexDistance(current.position, target.position)
                    entry.altitudeDifference = Math.abs(current.altitude - target.altitude)
                    entry.threshold = check && check.threshold
                    entry.locked = !!(check && check.guidance)
                }
            } catch (error) { /* 几何算不出来就不带这些字段 */ }
            return entry
        }

        function attackTargetsOf(game) {
            const phase = game.phase
            if (!["post_move_attack", "choose_attack_target", "rh_launch"].includes(phase))
                return null
            const current = game.aircraft.find(unit => unit.id === game.currentAircraftId)
            if (!current)
                return null
            const actions = legalActions(game, game.active) || {}
            // ★ post_move_attack：移动刚结束，玩家还没选武器 ——
            //   这时候最需要知道"我到底够得着谁"。原来这个阶段直接返回 null ✗、
            //   界面上什么都不显示，玩家只能凭感觉猜，或者把每种武器都点一遍。
            //   现在把**三种武器各自**的合法目标一次列全，allWeapons 标记它，
            //   前端据此显示成「能打：航炮 xxx / HS xxx / RH xxx」。
            if (phase === "post_move_attack") {
                const groups = []
                const gunIds = actions.attack_weapon && actions.attack_weapon.includes("gun") ? gun.getLegalGunTargets(game, current.id) : []
                const hsIds = actions.attack_weapon && actions.attack_weapon.includes("hs") ? hs.getLegalHsTargets(game, current.id) : []
                for (const [weapon, ids] of [["gun", gunIds], ["hs", hsIds]]) {
                    if (!ids.length) continue
                    groups.push({ weapon, kind: weapon, targets: ids.map(id => targetEntry(game, current, id, weapon)) })
                }
                if (!groups.length) return { kind: "none", attackerId: current.id, targets: [], allWeapons: true, groups: [] }
                return { kind: "preview", attackerId: current.id, allWeapons: true, groups,
                    targets: groups.reduce((acc, g) => acc.concat(g.targets), []) }
            }
            const kind = phase === "choose_attack_target"
                ? (game.pendingAttack && game.pendingAttack.weapon === "gun" ? "gun" : "hs")
                : "rh"
            const ids = phase === "choose_attack_target" ? actions.attack_target
                : (actions.rh_target || actions.radar_target)
            if (!Array.isArray(ids))
                return null

            const list = []
            for (const id of ids) {
                const entry = targetEntry(game, current, id, kind)
                if (entry) list.push(entry)
            }
            return { kind, attackerId: current.id, targets: list }
        }

        function newView(game, player, isReplay) {
            void isReplay
            const actions = legalActions(game, player)
            // ★ 实时比分。calculateScenarioScore 原来只在剧本结束时调一次（finishScenario），
            //   于是对局中 view.scores 一直是 empty —— 打掉一架敌机，面板上的比分纹丝不动 ✗
            //   玩家以为"击落没给分"。这里每次都算一遍：纯读、无副作用，代价可以忽略。
            const liveScore = calculateScenarioScore(game)
            // 条件胜利的**实时进度**：没有分数制的剧本（贝卡高原、81192…）靠条件判胜负，
            // 但界面原来只显示"比分 0 : 0"，玩家看不出离胜利还差多少 ✗
            // 这里把每条条件当前满不满足一并下发，前端直接渲染成进度。
            const victoryProgress = (() => {
                const victory = game.scenarioConfig?.victory
                if (!victory || !Array.isArray(victory.conditions)) return null
                return victory.conditions.map(entry => ({
                    result: entry.result || null,
                    message: entry.message || null,
                    met: (entry.all || []).every(condition => {
                        try { return scenarioFramework.matchesCondition(game, condition) } catch (error) { return false }
                    }),
                    parts: (entry.all || []).map(condition => {
                        let met = false
                        try { met = scenarioFramework.matchesCondition(game, condition) } catch (error) { met = false }
                        return { type: condition.type, side: condition.side || null,
                            count: condition.count ?? null, aircraftType: condition.aircraftType || null, met }
                    })
                }))
            })()
            let prompt = player === game.active ? "执行当前阶段。" : `等待 ${game.active || "系统"} 行动。`
            if (player === game.active && game.phase === "deploy_hex") prompt = "选择当前飞机的部署格。"
            if (player === game.active && game.phase === "deploy_altitude") prompt = "选择当前飞机的初始高度。"
            if (player === game.active && game.phase === "deploy_heading") prompt = "选择纸面航向1–6。"
            if (player === game.active && game.phase === "choose_flight_state") prompt = "选择飞行状态。"
            if (player === game.active && game.pendingSelections)
                prompt = actions?.movement_value ? "选择移动力。" : actions?.altitude_change ? "选择高度变化。" : "选择转向次数。"
            if (player === game.active && game.pendingFlightPlan) {
                const bits = []
                if (actions?.move_forward || actions?.rudder_roll_left || actions?.rudder_roll_right) bits.push("移动")
                if (actions?.turn_left || actions?.turn_right) bits.push("回旋")
                if (actions?.altitude_step) bits.push("改高度")
                if (actions?.finish_move) bits.push("结束")
                // 原来没有动作时只说「没有合法行动；等待规则裁定。」✗
                // 玩家看不出为什么 —— 是没移动力了？没回旋次数了？还是高度到头了？
                // 把剩余数值一起打出来，一眼就知道卡在哪 ✓
                if (bits.length) {
                    prompt = "逐步执行：" + bits.join(" / ") + "。"
                } else {
                    const p = game.pendingFlightPlan
                    const left = []
                    if (Number.isInteger(p.movementRemaining)) left.push("移动力 " + p.movementRemaining)
                    if (Number.isInteger(p.turnsRemaining)) left.push("回旋 " + p.turnsRemaining)
                    if (Number.isInteger(p.altitudeRemaining)) left.push("高度变化 " + p.altitudeRemaining)
                    prompt = "没有可执行的动作（剩余 " + (left.length ? left.join(" / ") : "—") + "）" +
                        "。需要满足飞行计划的最终值才能结束。"
                }
            }
            if (player === game.active && game.phase === "post_move_attack") prompt = "选择攻击武器或放弃攻击。"
            if (player === game.active && game.phase === "choose_attack_target") prompt = "选择合法攻击目标或放弃攻击。"
            if (player === game.active && game.phase === "rh_resolution") prompt = "继续锁定并判定，或放弃锁定解除这枚导弹。"
            if (player === game.active && game.phase === "rh_launch") prompt = "选择RH目标或放弃发射。"
            const aircraft = game.aircraft.map(unit => clone({ id: unit.id, owner: unit.owner,
                aircraftTypeId: unit.aircraftTypeId, name: unit.name, position: unit.position,
                altitude: unit.altitude, heading: unit.heading, flightStateId: unit.flightStateId,
                selectedFlightStateId: unit.selectedFlightStateId, damageState: unit.damageState,
                exited: unit.exited, crashed: unit.crashed, status: unit.status, deployed: unit.deployed !== false,
                gunClass: unit.gunClass, gunAmmo: unit.gunAmmo, radarValue: unit.radarValue, ammo: unit.ammo, weapons: unit.weapons,
                attackUsedThisTurn: unit.attackUsedThisTurn, attackTypeUsed: unit.attackTypeUsed,
                // 高度表要标出"这架本回合已经动过了"（规则 8.0 的行动顺序推进）
                actedThisTurn: unit.actedThisTurn === true,
                trails: unit.trails || [],
                profile: profileOfUnit(unit) }))
            const movement = game.pendingFlightPlan ? clone({ aircraftId: game.pendingFlightPlan.aircraftId,
                flightStateId: game.pendingFlightPlan.flightStateId,
                movementAllowance: game.pendingFlightPlan.movementAllowance,
                movementRemaining: game.pendingFlightPlan.movementRemaining,
                altitudeChange: game.pendingFlightPlan.altitudeChange,
                turnAllowance: game.pendingFlightPlan.turnAllowance, turnsRemaining: game.pendingFlightPlan.turnsRemaining,
                turnDirection: game.pendingFlightPlan.turnDirection, position: game.pendingFlightPlan.position,
                // 移动进行中的高度：高度表要用它实时更新标记位置
                altitude: game.pendingFlightPlan.altitude,
                altitudeChange: game.pendingFlightPlan.altitudeChange,
                altitudeRemaining: game.pendingFlightPlan.altitudeRemaining,
                heading: game.pendingFlightPlan.heading, exited: game.pendingFlightPlan.exited,
                completed: game.pendingFlightPlan.completed, turnStartFlightStateId: game.pendingFlightPlan.turnStartFlightStateId,
                selectedFlightStateId: game.pendingFlightPlan.selectedFlightStateId,
                specialManeuver: game.pendingFlightPlan.specialManeuver,
                specialManeuverCompleted: game.pendingFlightPlan.specialManeuverCompleted,
                lastEntryDirection: game.pendingFlightPlan.lastEntryDirection }) : null
            const status = game.pendingFlightPlan && flight.getLegalFlightActions(game.pendingFlightPlan,
                { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) }).status
            return { state: game.state, phase: game.phase, active: game.active, prompt,
                log: gameLogOf(game), actions, turn: game.turn, currentAircraftId: game.currentAircraftId,
                initiativeOrder: [...game.initiativeOrder], aircraft, movement,
                factions: clone(game.factions || {}), player1Role: game.player1Role || ROLES[0], player2Role: game.player2Role || ROLES[1],
                // 实时比分（见 newView 开头的说明）。结算后 finishScenario 会写进 game.scores，
                // 但那时已经 game_over，界面读的就是这一份 liveScore。
                scores: liveScore.scores,
                scoreBreakdown: liveScore.breakdown,
                victoryProgress,
                // 剧本描述弹窗要用的那份数据。只挑界面要显示的字段 ——
                // scenarioConfig 里还有 roles/victory 之类引擎内部结构，没必要过网。
                scenarioBrief: game.scenarioConfig ? {
                    number: game.scenarioConfig.number === undefined ? null : game.scenarioConfig.number,
                    name: game.scenarioConfig.name, turnLimit: game.scenarioConfig.turnLimit,
                    maps: clone(game.scenarioConfig.maps),
                    boundaryRule: game.scenarioConfig.boundaryRules.default,
                    sides: clone(game.scenarioConfig.sides),
                    // ★ roles 必须下发。它是 { player1: "Red", player2: "Blue" } 的映射 ——
                    //   2026-10-16 按"美系=蓝 / 苏系=红"重排过一批剧本之后，
                    //   弹窗里只写「叙利亚军 vs 以色列军」，玩家看不出自己操作哪一方 ✗
                    //   （原来注释里写"roles 之类引擎内部结构没必要过网"，那是界面还不需要的时候。）
                    roles: clone(game.scenarioConfig.roles || {}),
                    forces: game.scenarioConfig.forces.map(force => clone({
                        side: force.side, aircraftType: force.aircraftType, count: force.count,
                        altitude: force.altitude, deployment: force.deployment, variant: force.variant || null
                    })),
                    // 「离开地图」：边界怎么处理 + 这个剧本专属的脱出计分/胜利条款。
                    // 文案由 modules/edge-brief.js 统一生成，和创建页的剧本简报是同一份。
                    edgeBrief: edgeBrief.buildEdgeBrief(game.scenarioConfig, {
                        aircraftName: id => { const card = cards.find(c => c.id === id); return card && card.names ? (card.names.zh || card.names.en) : id }
                    }),
                    victoryText: game.scenarioConfig.victoryText || null,
                    specialRules: game.scenarioConfig.specialRules || null,
                    historical: game.scenarioConfig.historical || null,
                    // 计分表。规则书每个剧本的 (5) 里那串"击落一架得几分、造成损伤得几分"，
                    // 以前完全没往界面上送，弹窗里根本看不到 ✗
                    scoring: game.scenarioConfig.scoring ? clone(game.scenarioConfig.scoring) : null,
                    // 结构化的胜利/失败条件。victoryText 是给人读的整段话，
                    // 这一份是引擎真正在判的东西 —— 两边都摊出来，玩家才能对上账。
                    victoryConditions: game.scenarioConfig.victory ? clone(game.scenarioConfig.victory.conditions || []) : [],
                    victoryFallback: game.scenarioConfig.victory ? (game.scenarioConfig.victory.fallback || null) : null
                } : null,
                scenario: game.scenario || null,
                // 规则 3.2 补上的地图也要画出来。棋盘是竖着拼的，往下接一张即可。
                mapLayout: (function () {
                    const base = clone(game.scenarioConfig?.maps
                        || Array.from({ length: game.mapCount || 1 }, (unused, index) => ({ id: String.fromCharCode(65 + index), mapIndex: index })))
                    for (let index = base.length; index < boardMapCount(game); index++)
                        base.push({ id: String.fromCharCode(65 + index), mapIndex: index })
                    return base
                })(),
                breakdown: clone(game.scoreBreakdown || []), optionalRadarRules: game.optionalRadarRules === true,
                rhGuidance: clone(game.rhGuidance || []), rhCurrentAircraftId: ["rh_resolution", "rh_launch"].includes(game.phase) ? game.currentAircraftId : null,
                radarLocks: clone(game.radarLocks || []),
                  performance: performanceOfCurrent(game),
                  attackTargets: attackTargetsOf(game),
                // 选纸面航向时，前端要拿这个格号算出周围 6 个邻格来做点击选择
                pendingDeploymentHex: game.pendingDeploymentHex || null,
                // 部署格所在的图号。规则 12.x 的部署是"某架飞机在某一张图上"，
                // 图号来自 unit.deploymentRule.mapIndex，不是从格号推出来的。
                pendingDeploymentMapIndex: (function () {
                    const unit = game.aircraft.find(a => a.id === game.currentAircraftId)
                    return unit && unit.deploymentRule && Number.isInteger(unit.deploymentRule.mapIndex)
                        ? unit.deploymentRule.mapIndex : 0
                })(),
                blocked: status === "no_legal_actions", result: game.result, victory: game.victory }
        }
        function normalize(arg) { return typeof arg === "string" && /^-?\d+$/.test(arg) ? Number(arg) : arg }
        function offered(actions, verb, arg) {
            if (!actions || !(verb in actions)) throw new RangeError("Action is not legal in this phase: " + verb)
            const values = actions[verb]
            if (Array.isArray(values) && !values.includes(arg)) throw new RangeError("Action argument was not offered")
            if (values === 1 && arg !== null && arg !== undefined) throw new RangeError("Action takes no argument")
        }
        // ---------------------------------------------------------------------------
        // 撤销（平台约定：模块自己维护 state.undo 这个栈，平台只管把 "undo" 当普通动作转进来）
        //
        // 粒度按用户要求定在**投骰子**上：
        //   掷过骰子的动作是一个"提交点"，之前的记录全部作废 —— 这样撤销不会变成重掷 ✗
        //   判定靠 game.seed：random() 每取一次数就改 seed，所以 seed 变了就是投过骰子。
        //
        // 平台侧（server.js L4353）在存快照时会把 state.undo 摘掉单独传，
        // 所以栈本身不会被塞进每个快照里，不会指数膨胀 ✓
        // ---------------------------------------------------------------------------
        const UNDO_LIMIT = 20
        // 快照里的日志只留尾巴。日志是唯一会无限长起来的东西，
        // 全量复制会让每个快照越来越大；恢复时按 logLength 截回当时的长度即可。
        const UNDO_LOG_KEEP = 40

        function snapshotForUndo(game) {
            const save = JSON.parse(JSON.stringify(game, (key, value) =>
                (key === "undo" || key === "rollback" || key === "rollback_state") ? undefined : value))
            save.logLength = Array.isArray(game.log) ? game.log.length : 0
            save.log = Array.isArray(game.log) ? game.log.slice(-UNDO_LOG_KEEP) : []
            return save
        }

        function pushUndo(game) {
            if (!Array.isArray(game.undo)) game.undo = []
            game.undo.push(snapshotForUndo(game))
            while (game.undo.length > UNDO_LIMIT) game.undo.shift()
        }

        function popUndo(game) {
            if (!Array.isArray(game.undo) || !game.undo.length) return false
            const save = game.undo.pop()
            const stack = game.undo
            const fullLog = Array.isArray(game.log) ? game.log : []
            const logLength = save.logLength
            delete save.logLength
            delete save.log
            // ★ 必须**整体替换**，不能 Object.assign ✗
            //
            //   Object.assign 只覆盖快照里有的键 —— 快照生成之后**新增**的键会留在
            //   game 上，于是恢复出的是一个"半旧半新"的状态。
            //   典型症状：撤销跨过回合边界（比如蓝方撤掉红方的一次移动）之后，
            //   currentAircraftId 还指着蓝机，而 game.active 已经回到红方 ——
            //   模块里那句
            //       if (player !== game.active || … || game.currentAircraftId === null) return null
            //   直接返回 null，界面上就是「没有合法行动；等待规则裁定。」✗
            //
            //   先把快照里没有的键删掉，再整体覆盖 —— 这样恢复出来才是那一刻的真状态 ✓
            for (const key of Object.keys(game)) {
                if (key === "undo") continue
                if (!Object.prototype.hasOwnProperty.call(save, key)) delete game[key]
            }
            Object.assign(game, save)
            // 日志截回当时的长度：快照里只有尾巴，拿它整段替换会把更早的记录丢掉
            game.log = fullLog.slice(0, Number.isInteger(logLength) ? logLength : fullLog.length)
            game.undo = stack
            return true
        }

        function newAction(game, player, verb, arg) {
            if (verb === "undo") {
                if (!popUndo(game)) throw new RangeError("没有可以撤销的操作")
                game.log.push(`${player} 撤销了上一次操作。`)
                return game
            }
            const seedBefore = game.seed
            pushUndo(game)
            let next
            try {
                next = dispatchAction(game, player, verb, arg)
            } catch (error) {
                game.undo.pop()            // 动作没生效，撤掉这次快照
                throw error
            }
            // 掷过骰子 -> 这是提交点，之前的记录不能再撤（否则等于重掷）
            if (next.seed !== seedBefore) {
                next.undo = []
                next.log.push("掷骰判定 —— 此前的操作已不可撤销。")
            }
            return next
        }

        function dispatchAction(game, player, verb, arg) {
            if (!game || typeof game !== "object") throw new TypeError("Game state is required")
            if (!ROLES.includes(player)) throw new RangeError("Unknown player: " + player)
            if (player !== game.active) throw new RangeError("It is not this player's turn")
            if (verb !== "deploy_hex") arg = normalize(arg)
            offered(legalActions(game, player), verb, arg)
            const unit = byId(game, game.currentAircraftId)
            if (unit.owner !== player) throw new RangeError("Current aircraft belongs to another player")
            if (verb === "abort_rh_guidance") {
                const stopped = rh.abortRhGuidance(game, unit.id)
                if (!stopped.valid) throw new RangeError("Cannot abort RH guidance")
                archiveGuidance(game, stopped.guidance); game.log.push(`${unit.owner} #${unit.id + 1} 主动中止RH导引。`)
                if (game.phase === "rh_resolution") { game.rhResolutionQueue.shift(); advanceRhResolutionQueue(game) }
                return game
            } else if (game.phase === "rh_resolution") {
                resolveRhGuidance(game, rh.getActiveGuidanceByLauncher(game, unit.id).id)
                if (checkImmediateScenarioVictory(game)) return game
                game.rhResolutionQueue.shift(); advanceRhResolutionQueue(game); return game
            } else if (game.phase === "rh_launch") {
                if (verb === "radar_target") {
                    const result = attemptRadarLock(game, unit.id, arg)
                    if (result.result === "failed") { game.rhLaunchQueue.shift(); advanceRhLaunchQueue(game) }
                    return game
                }
                if (verb === "clear_radar_lock") { clearRadarLock(game, unit.id); return game }
                if (verb === "rh_target") fireRh(game, unit.id, arg)
                game.rhLaunchQueue.shift(); advanceRhLaunchQueue(game); return game
            } else if (verb === "reveal_bombers") {
                if (!canRevealBombers(game, unit)) throw new RangeError("Bombers cannot be revealed now")
                revealBombers(game, unit.scenarioSide)
            } else if (verb === "take_upgrade") {
                if (!canTakeUpgrade(game, unit)) throw new RangeError("Upgrade cannot be taken now")
                takeUpgrade(game, unit)
            } else if (verb === "declare_ace") {
                if (!canDeclareAce(game, unit)) throw new RangeError("Ace cannot be declared now")
                declareAce(game, unit)
            } else if (verb === "deploy_hex") {
                game.pendingDeploymentHex = arg; setPhase(game, unit.initialAltitudeOptions ? "deploy_altitude" : "deploy_heading")
            } else if (verb === "deploy_altitude") {
                unit.altitude = arg
                // 记下这个编队选了多高，后面同编队的飞机只给这一个值
                if (unit.altitudeSameForForce) {
                    game.flags.forceAltitude = { ...(game.flags.forceAltitude || {}), [unit.forceKey]: arg }
                }
                setPhase(game, "deploy_heading")
            } else if (verb === "deploy_heading") {
                if (!game.pendingDeploymentHex) throw new RangeError("Deployment hex must be selected first")
                unit.position = geometry.paperHexToLogical(unit.deploymentRule?.mapIndex || 0, game.pendingDeploymentHex)
                unit.heading = geometry.paperHeadingToInternal(arg); unit.deployed = true
                // 格号带图号：三张图的格号都是 01-18 各自独立，光写 0101 分不清是哪张图
                        const fixedHeading = unit.deploymentRule?.fixedHeading
                        game.log.push(`${game.factions[unit.owner]} ${unit.name.zh} #${unit.id + 1}部署于${paperHexOf(unit.position)}，航向${arg}${Number.isInteger(fixedHeading) ? "（剧本指定）" : ""}。`)
                game.deploymentQueue.shift(); game.pendingDeploymentHex = null; beginDeploymentUnit(game)
            } else if (verb === "drop_bombs") {
                if (!canDropBombs(game, unit)) throw new RangeError("Bombs cannot be dropped now")
                // 扔完不结束阶段 —— 玩家正要拿新的可达状态去选飞行状态
                dropBombs(game, unit)
            } else if (verb === "drop_bombs") {
                if (!canDropBombs(game, unit)) throw new RangeError("Bombs cannot be dropped now")
                // 扔完不结束阶段 —— 玩家正要拿新的可达状态去选飞行状态
                dropBombs(game, unit)
            } else if (verb === "flight_state") {
                unit.selectedFlightStateId = arg; game.log.push(`${player} #${unit.id + 1} 选择 ${arg}。`)
                game.stateSelectionQueue.shift(); game.currentAircraftId = null; game.active = null; beginSelection(game)
            } else if (["movement_value", "altitude_change", "turn_value"].includes(verb)) {
                const key = verb === "movement_value" ? "movement" : verb === "altitude_change" ? "altitude" : "turns"
                game.pendingSelections[key] = arg; autoFill(game.pendingSelections); makePlanIfReady(game)
            } else if (game.phase === "post_move_attack") {
                if (verb === "skip_attack") finishGunWindow(game, unit)
                else { game.pendingAttack = { weapon: arg }; setPhase(game, "choose_attack_target") }
            } else if (game.phase === "choose_attack_target") {
                if (verb === "skip_attack") { finishGunWindow(game, unit); return game }
                if (game.pendingAttack.weapon === "gun") fireGun(game, unit.id, arg)
                else if (game.pendingAttack.weapon === "hs") fireHs(game, unit.id, arg)
                else throw new RangeError("Unknown attack weapon")
                if (checkImmediateScenarioVictory(game)) return game
                finishGunWindow(game, unit)
            } else {
                if (verb === "finish_with_immelmann" || verb === "finish_with_split_s") {
                    const maneuver = verb === "finish_with_immelmann" ? "immelmann" : "split_s"
                    game.pendingFlightPlan = special.applyEndOfMoveManeuver(unit, { ...game.pendingFlightPlan, completed: true }, maneuver)
                    game.log.push(`${player} #${unit.id + 1} 完成${maneuver === "immelmann" ? "殷麦曼回旋" : "分裂S"}，航向反转180度。`)
                } else {
                    const type = verb === "finish_move" ? "finish" : verb === "altitude_step" ? "altitude_change" : verb
                    game.pendingFlightPlan = flight.applyFlightAction(game.pendingFlightPlan, { type },
                        { boundaryRule: game.boundaryRule, mapCount: boardMapCount(game) })
                    // 规则 3.2：飞出去就补地图。要在下一步动作之前补，
                    // 否则下一次 getLegalFlightActions 拿到的还是旧棋盘。
                    growBoardFor(game, game.pendingFlightPlan.position)
                    // 剧本 17：落格之后判尾扰动 / 碰撞。放在这里而不是 flight-movement 里 ——
                    // 那边是纯函数（只动 plan，拿不到 game）。
                    if (type === "move_forward" || type === "rudder_roll_left" || type === "rudder_roll_right") {
                        const moving = { ...unit, position: game.pendingFlightPlan.position, altitude: game.pendingFlightPlan.altitude }
                        checkHazards(game, moving)
                        // 判定可能改了 altitude / crashed，回写
                        unit.altitude = Math.min(unit.altitude, moving.altitude)
                        if (moving.crashed) { game.pendingFlightPlan.crashed = true; game.pendingFlightPlan.completed = true }
                    }
                    // 逐步动作不单独入日志（只记最终结果），但要记进轨迹供地图画航迹。
                    const trace = game.moveTrace
                    if (trace && trace.aircraftId === unit.id) {
                        if (type === "move_forward" || type === "rudder_roll_left" || type === "rudder_roll_right") {
                            const step = game.pendingFlightPlan.position
                            if (step) trace.path.push({ q: step.q, r: step.r })
                        } else if (type === "turn_left" || type === "turn_right") {
                            trace.turns += 1
                        }
                    }
                }
                if (game.pendingFlightPlan.completed) commitPlan(game)
            }
            return game
        }

        exports.setup = newSetup
        exports.view = newView
        exports.action = newAction
        exports.getLegalGunTargets = gun.getLegalGunTargets
        exports.validateGunAttack = gun.validateGunAttack
        exports.getGunAttackGeometry = gun.getGunAttackGeometry
        exports.classifyGunAspect = gun.classifyGunAspect
        exports.getLegalHsTargets = hs.getLegalHsTargets
        exports.validateHsAttack = hs.validateHsAttack
        exports.getHsAttackGeometry = hs.getHsAttackGeometry
        exports.getActiveGuidanceByLauncher = rh.getActiveGuidanceByLauncher
        exports.isAircraftGuiding = rh.isAircraftGuiding
        exports.getLegalRhTargets = rh.getLegalRhTargets
        exports.validateRhLaunch = rh.validateRhLaunch
        exports.createRhGuidance = rh.createRhGuidance
        exports.canAbortRhGuidance = rh.canAbortRhGuidance
        exports.abortRhGuidance = rh.abortRhGuidance
        exports.validateRhResolution = rh.validateRhResolution
        exports.resolveRhRoll = rh.resolveRhRoll
        exports.getRadarLockByLocker = radar.getRadarLockByLocker
        exports.hasOwnRadarLock = radar.hasOwnRadarLock
        exports.calculateModifiedRadarValue = radar.calculateModifiedRadarValue
        exports.validateRadarLockAttempt = radar.validateRadarLockAttempt
        exports.getLegalRadarTargets = radar.getLegalRadarTargets
        exports.resolveRadarRoll = radar.resolveRadarRoll
        exports.cleanupRadarLocks = cleanupRadarLocks
        exports.SPECIAL_MANEUVERS = special.SPECIAL_MANEUVERS
        exports.getEligibleSpecialManeuvers = special.getEligibleSpecialManeuvers
        exports.canPerformImmelmann = special.canPerformImmelmann
        exports.canPerformSplitS = special.canPerformSplitS
        exports.canUseRudderRoll = special.canUseRudderRoll
        exports.getRudderRollDestination = special.getRudderRollDestination
        exports.applyEndOfMoveManeuver = special.applyEndOfMoveManeuver
        exports.calculateScenarioScore = calculateScenarioScore
        exports.checkScenarioEnd = checkScenarioEnd
        exports.finishScenario = finishScenario
        exports.evaluateScenarioVictory = scenarioFramework.evaluateVictory
        exports.checkImmediateScenarioVictory = checkImmediateScenarioVictory
        exports._test = Object.freeze({ PHASES, determineInitiativeOrder, legalStates, fireGun, fireHs, fireRh, resolveRhGuidance, attemptRadarLock, clearRadarLock,
            beginRhResolutionPhase, advanceRhResolutionQueue, beginRhLaunchPhase, advanceRhLaunchQueue, cancelRhGuidance, clear_undo, getAvailableAttackWeapons,
            deploymentHexes, beginDeploymentUnit, newScenarioSetup, KOREA_SCENARIO_ID, PAKISTAN_SCENARIO_ID, LINEBACKER_SCENARIO_ID, DEVELOPMENT_SCENARIO })

    })

    var __api = __req("rules.js")
    if (typeof module !== "undefined" && module.exports) module.exports = __api
    else if (typeof window !== "undefined") window.rules = __api
})()
