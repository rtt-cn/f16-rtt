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
