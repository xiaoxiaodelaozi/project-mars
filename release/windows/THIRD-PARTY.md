# 火星计划 · Project Mars
## Graphics and engine credits
Three.js r180 and the bundled Three.js add-ons are used under the MIT license. The full license appears in the HTML build and in THREE-LICENSE.txt in the distribution. See [Three.js](https://threejs.org/).

### Environmental materials
The following texture inputs are adapted from [Poly Haven assets under CC0](https://polyhaven.com/license). Source photographs or maps were resampled, converted to WebP and combined in real-time shaders.

- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) supplies the sky and reflection environment.
- [Metal Plate](https://polyhaven.com/a/metal_plate) and [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) supply metal wear and relief detail.
- [Fabric Pattern 07](https://polyhaven.com/a/fabric_pattern_07) supplies the woven detail on pressure suits.
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) provides rock and cliff detail.
- [Red Laterite Soil Stones](https://polyhaven.com/a/red_laterite_soil_stones) provides soil and normal maps used to shade the rover route.

### Planetary data
The game uses resized, color-graded planetary maps. Geography is presented in a fictional setting. Scale, orbital positions, lighting, atmospheric effects and travel time are artistic choices.

- Earth surface data derived from NASA Earth Observatory, [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/), June 2004 base map, MODIS data. Clouds, light and atmosphere are procedurally rendered in the game. [NASA image and media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/).
- Mars surface data derived from USGS Astrogeology Science Center and NASA Ames, [Mars Viking Colorized Global Mosaic 232m](https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m), reduced global JPEG. [USGS credits and reuse](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits).

No review, sponsorship or endorsement by NASA, USGS or Poly Haven is implied.

### Desktop
The Windows edition includes an Electron runtime and its Chromium libraries. See LICENSE and LICENSES.chromium.html alongside ProjectMars.exe. The web edition does not distribute Electron.

### Development
The translation build uses [OpenCC-JS](https://github.com/nk2028/opencc-js) for conversion of Simplified Chinese into Traditional Chinese with manual overrides. The conversion library is a development dependency. The distribution embeds the resulting strings only. No online translation service is required.
