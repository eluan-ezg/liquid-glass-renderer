# Parameters

Every key of `params` for `LiquidGlass.create().render()` and `LiquidGlass.mount()`. Defaults are in `LiquidGlass.DEFAULTS`. Tune them live in the [playground](https://eluan-ezg.github.io/liquid-glass-playground/).

**Material**

| Key | Control | Range | Default |
|---|---|---|---|
| `glass` | Glass type | bk7, pmma, pc, water, sf11, diamond | bk7 |
| `ior` | Refractive index | 1 to 2.5 | 1.517 |
| `abbe` | Abbe number | 10 to 90 | 64.2 |
| `frost` | Frost | 0 to 40 px | 0 |

**Colour**

| Key | Control | Range | Default |
|---|---|---|---|
| `tint` | Tint colour | colour | #ffffff |
| `tintStrength` | Tint strength | 0 to 1 | 0 |
| `saturation` | Saturation | -1 to 1 | 0 |
| `brightness` | Brightness | -0.5 to 0.5 | 0 |

**Light**

| Key | Control | Range | Default |
|---|---|---|---|
| `lightAngle` | Light angle | -180 to 180 ° | -135 |
| `lightElevation` | Light elevation | 5 to 85 ° | 40 |
| `specular` | Edge glint | 0 to 2 | 0.5 |
| `hardness` | Glint sharpness | 4 to 200 | 60 |
| `backLight` | Counter reflection | 0 to 1 | 0.2 |
| `rim` | Rim line | 0 to 1.5 | 0.3 |
| `fresnel` | Fresnel reflection | 0 to 2 × | 1 |

**Surface and shadow**

| Key | Control | Range | Default |
|---|---|---|---|
| `profile` | Edge profile | arc, squircle, bevel, dome | arc |
| `bezel` | Edge width | 2 to 80 px | 18 |
| `thickness` | Thickness | 1 to 80 px | 14 |
| `wave` | Wave | 0 to 1 | 0 |
| `grain` | Grain | 0 to 1 | 0 |
| `shadow` | Shadow | 0 to 1 | 0.35 |
| `shadowSoft` | Shadow softness | 0 to 80 px | 24 |
| `caustic` | Caustic | 0 to 1 | 0 |

**Refraction**

| Key | Control | Range | Default |
|---|---|---|---|
| `gap` | Gap to background | 0 to 80 px | 12 |
| `dispersion` | Dispersion | 0 to 60 × | 0 |
| `prismOrigin` | Prism starts | entry, rim, uniform | entry |
| `prismRun` | Run-in | 4 to 400 px | 60 |
| `prismGrowth` | Growth | 0 to 1 | 0 |
| `wedge` | Wedge angle | 0 to 30 ° | 0 |
| `samples` | Spectral samples | 1 to 16 | 8 |

**Tiles**

| Key | Control | Range | Default |
|---|---|---|---|
| `tileSize` | Tile size | 0 to 80 px | 0 |
| `tileShape` | Tile shape | square, round | square |
| `tileGap` | Tile gap | 0 to 8 px | 0 |
| `tileBulge` | Tile bulge | 0 to 1.5 | 0.6 |

**Fluted glass**

| Key | Control | Range | Default |
|---|---|---|---|
| `flutes` | Fluted | 0 to 1.5 | 0 |
| `flutePeriod` | Rib spacing | 3 to 60 px | 10 |
| `fluteAngle` | Rib angle | 0 to 180 ° | 90 |
| `fluteProfile` | Rib profile | round, sharp | round |

**Drops**

| Key | Control | Range | Default |
|---|---|---|---|
| `drops` | Drops | 0 to 1.5 | 0 |
| `dropSize` | Largest drop | 6 to 90 px | 24 |
| `dropDensity` | Density | 0.05 to 1 | 0.7 |
| `dropClusters` | Clustering | 0 to 1 | 0.6 |

**Scratches**

| Key | Control | Range | Default |
|---|---|---|---|
| `scratches` | Scratches | 0 to 1.5 | 0 |
| `scratchClusters` | Clusters | 0 to 1 | 0.4 |
| `scratchDensity` | Lines per cluster | 0 to 1 | 0.5 |
| `scratchSpread` | Direction spread | 0 to 1 | 0.25 |
| `scratchFade` | End fade | 0 to 1 | 0.5 |
| `scratchBlur` | Blur | 0 to 3 px | 0.4 |

**Fog and pixels**

| Key | Control | Range | Default |
|---|---|---|---|
| `fog` | Fogged | 0 to 1 | 0 |
| `fogPatches` | Fog patches | 0 to 1 | 0.5 |
| `pixelate` | Pixelated | 0 to 40 px | 0 |

**Legibility**

| Key | Control | Range | Default |
|---|---|---|---|
| `dim` | Dimming | 0 to 1 | 0 |
| `textColor` | Text colour | light, dark | light |
| `textShadow` | Text shadow | 0 to 1 | 0.25 |

Object values (shape, size, corner radius, rotation, position, merge) live on each shape. `superN` sets the exponent of the squircle.
