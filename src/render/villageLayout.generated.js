export const layoutConfig={
  "generatedAt": "2026-02-07T00:21:57.063Z",
  "meta": {
    "version": 1,
    "seed": 1337,
    "unit": 1
  },
  "world": {
    "width": 32,
    "depth": 26,
    "base_height": 0.82,
    "skirt_height": 0.58
  },
  "camera": {
    "fov": 44,
    "x": 0,
    "y": 13.1,
    "z": 18.7,
    "follow": 0.11,
    "min_z": 17.9,
    "max_z": 19.8,
    "look_y": 1.2
  },
  "hero": {
    "start": [
      0,
      0,
      1.8
    ],
    "speed": 7.8
  },
  "roads": {
    "main_step": 2.08,
    "main_span": 5,
    "ring_offset": 4.7,
    "branch_offsets": [
      -2.4,
      2.4
    ],
    "curb_enabled": true
  },
  "zones": {
    "skills": {
      "anchor": [
        -8.8,
        0,
        -2.8
      ],
      "district": "west",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "forest": {
      "anchor": [
        0,
        0,
        -10.1
      ],
      "district": "north",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "training": {
      "anchor": [
        8.9,
        0,
        -2.9
      ],
      "district": "east",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "pets": {
      "anchor": [
        7.4,
        0,
        7.2
      ],
      "district": "southeast",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "forge": {
      "anchor": [
        0.6,
        0,
        10.3
      ],
      "district": "south",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "guilds": {
      "anchor": [
        -7.7,
        0,
        7.2
      ],
      "district": "southwest",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    },
    "events": {
      "anchor": [
        -9.5,
        0,
        1.3
      ],
      "district": "west",
      "marker_offset": [
        0,
        1.6,
        0
      ]
    }
  },
  "dressing": {
    "tree_density": 0.72,
    "prop_density": 0.66,
    "edge_density": 0.74,
    "max_props": 72
  },
  "theme": {
    "palette": {
      "ground": "#2a4d34",
      "ground_skirt": "#1b2d22",
      "road": "#55606d",
      "accent": "#c99a3e"
    },
    "lighting": {
      "exposure": 1.14,
      "hemi_intensity": 0.74,
      "ambient_intensity": 0.54,
      "sun_intensity": 1.08,
      "fill_intensity": 0.44,
      "rim_intensity": 0.34,
      "day_tint": "#ffffff"
    },
    "material": {
      "roughness_bias": 0.86,
      "metalness_bias": 0.05,
      "toon_emissive": 0.17
    }
  }
};
export default layoutConfig;
