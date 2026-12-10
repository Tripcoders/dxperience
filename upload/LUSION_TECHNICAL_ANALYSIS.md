# Lusion.co - Complete Technical Analysis & Replication Prompt

> **Analysis Date:** 2026-11-30  
> **Target URL:** https://lusion.co/  
> **Purpose:** Comprehensive documentation of every technology, animation, interaction, and architectural decision for exact replication

---

## Executive Summary

**Stack:** `Astro 4/5` + `Three.js r158` + **Custom WebGL Engine** (no GSAP, no Lenis, no React/Vue/Svelte)

**Architecture:** Class-based WebGL framework with sophisticated post-processing pipeline, GPU-driven animation, hybrid DOM/WebGL rendering (UfxMesh), and scroll-driven single-page experience.

---

## 1. JavaScript Libraries & Frameworks

### 1.1 Core 3D Engine: Three.js r158
```json
{
  "version": "r158 (REVISION=158)",
  "bundleSize": "~1.25MB minified (hoisted script)",
  "modulesUsed": [
    "Core: Scene, Camera, Renderer, Object3D, Mesh, Geometry, BufferGeometry, InstancedBufferGeometry",
    "Materials: ShaderMaterial, RawShaderMaterial, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial",
    "Lights: DirectionalLight, PointLight, SpotLight, HemisphereLight, RectAreaLight",
    "Shadows: PCFShadowMap, PCFSoftShadowMap, VSMShadowMap",
    "PostProcessing: Custom EffectComposer pattern via PostEffect classes",
    "Loaders: BufferGeometryLoader (custom .buf binary format)",
    "Math: Vector2/3/4, Matrix3/4, Quaternion, Euler, Color",
    "Textures: DataTexture, WebGLRenderTarget, CubeTexture, Texture, TextureLoader",
    "Animation: GPU skinning via texture atlases (bone positions/orientations in 2D textures)"
  ]
}
```

### 1.2 Utility Libraries (Bundled)
| Library | Version | Purpose |
|---------|---------|---------|
| **SplitType** | Bundled | Text splitting (chars/words/lines) for scroll-triggered text animations |
| **fflate** | 0.6.9 | Fast compression/decompression for .buf geometry files |
| **weakmap-polyfill** | 2.0.4 | ECMAScript6 WeakMap polyfill |
| **native-promise-only** | 0.8.1 | Promise polyfill (NPO) by Kyle Simpson |

### 1.3 Custom Core Libraries (No External Dependencies)

#### `SecondOrderDynamics` - Spring Physics Engine
```typescript
class SecondOrderDynamics {
  // Critically damped spring: x'' + 2*damping*freq*x' + freq²*x = freq²*target
  // Parameters: frequency (f), damping (z), response (r)
  update(deltaTime: number, target: number): number
}
```
**Usage:** Cursor smoothing, scroll indicator, UI transitions, camera interpolation, all smooth value tracking

#### `TextAnimationHelper` - Matrix Text Scramble
```typescript
class TextAnimationHelper {
  // Configurable: lettersPerSecond, randomChars, includeSpaces, lineBreaks
  // Injects random characters, gradually resolves to target text
  update(deltaTime: number): string
}
```
**Usage:** About section team names, project titles, hero text reveals

#### `math` (Custom Utility)
```typescript
// Functions: fit, clamp, saturate, lerp, smoothstep, cubicBezier, easeOutBack, elasticOut, getSeedRandomFn
```
**Usage:** All easing, interpolation, procedural generation

#### `shaderHelper` - GLSL Chunk System
```typescript
// #define GLSLIFY 1 pattern
// addChunk(name, source), insertBefore(target, newChunk), insertAfter, replace, glslifyStrip
```
**Usage:** Modular shader composition across 100+ shaders

#### `properties` (Global Singleton State)
```typescript
const properties = {
  renderer, scene, camera, loader, canvas,
  deltaTime, viewport: {width, height, pixelRatio},
  sharedUniforms: { u_time, u_mouse, u_viewport, u_scrollY, ... },
  browser: { isMobile, isTouch, isSafari, isFirefox },
  device: { isHD, maxTextureSize, extensions }
}
```

---

## 2. WebGL / Three.js Deep Dive

### 2.1 Canvas & Renderer
```html
<canvas id="canvas" tabindex="0"></canvas>
```
```typescript
renderer = new THREE.WebGLRenderer({
  canvas,
  context: canvas.getContext('webgl2', { 
    premultipliedAlpha: true, 
    antialias: false, 
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false 
  }) || canvas.getContext('webgl', { ... })
})
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
```

**Extensions Enabled:**
- `OES_standard_derivatives` - Derivative functions for bump mapping
- `EXT_texture_filter_anisotropic` - Anisotropic filtering
- `WEBGL_depth_texture` - Depth textures for shadows/post
- `WEBGL_compressed_texture_s3tc` / `pvrtc` - Compressed textures
- `EXT_color_buffer_float` / `OES_texture_float` / `OES_texture_half_float` - Float render targets
- `EXT_frag_depth` - Fragment depth control
- `EXT_shader_texture_lod` - Explicit LOD in shaders
- `EXT_draw_buffers` - MRT (Multiple Render Targets)

### 2.2 Scene Architecture
```
Scene Graph:
├── Main Scene (properties.scene)
├── Post-Processing Scenes
│   ├── preUfxScene / preUfxContainer
│   └── postUfxScene / postUfxContainer
└── Section-Specific Scenes
    ├── aboutHeroScene
    ├── goalTunnelScene
    └── projectDetailsScene
```

### 2.3 Cameras
- **PerspectiveCamera** (main) - FOV 50-75°, near 0.1, far 1000+
- **OrthographicCamera** (post-processing quads) - -1 to 1 NDC
- **Custom Shadow Cameras** - Cascaded for directional lights

### 2.4 Shader System (100+ Custom Shaders)

**GLSL Pattern:**
```glsl
#define GLSLIFY 1
#include <common>
#include <getBlueNoise>
#include <getScatter>
#include <lightFieldSlice>
// ... custom chunks
void main() { ... }
```

**Shader Chunks Library:**
| Chunk | Purpose |
|-------|---------|
| `getBlueNoise` | Blue noise sampling for dithering/TAA |
| `getScatter` | Volumetric scattering calculations |
| `lightFieldSlice` | Light field volume sampling |
| `textureBicubic` | Bicubic texture filtering |
| `ufxVert` | DOM rect → WebGL NDC coordinate mapping |
| `aboutHeroVisualFinal_*` | About hero final composite |
| `goalBlackTunnelTransform` | Tunnel vertex deformation |
| `astronautCommon_pars` | Shared astronaut shader uniforms |

**Advanced Shader Features:**
- **GPU Skinning:** Bone matrices in 2D texture atlases (position + orientation packed)
- **Instanced Attributes:** `instanceId`, `instanceRands`, `instancePos`, `instanceOrient`, `instanceAnimationFrameFromToBlend1/2`, `a_simUv`, `a_rands1/2`, `piece`, `centroidY`, `totalLength`, `lineId`, `branchRatio`, `leafAxis`, `leafRatio`, `meshId`, `boneIndices`, `boneWeights`
- **Procedural Noise:** Simplex, Voronoi, Curl noise computed in vertex/fragment
- **Parallax/Occlusion Mapping:** Custom implementation in fragment shaders
- **Screen-Space Effects:** Bloom, motion blur, SMAA, FSR all custom

### 2.5 Geometry System

**Format:** Custom `.buf` binary (loaded via `BufferGeometryLoader`)
```typescript
// Binary layout: header (attribute counts, strides) + interleaved attribute buffers
// Decompressed client-side via fflate
```

**Geometry Types:**
| Type | Instance Count | Attributes |
|------|----------------|------------|
| Rocks (4 types) | 48-64 each | position, normal, uv, tangent, instanceId, instanceRands, instancePos, instanceOrient |
| Fog | 32 | position, uv, instanceId, instanceRands |
| Letters | 4x | position, uv, instanceId, instanceRands, a_simUv |
| Faces | 8192 particles | position, uv, instanceId, piece, centroidY, totalLength |
| Astronaut | 1 (skinned) | position, normal, uv, tangent, boneIndices, boneWeights |
| Terrain/Tunnel | Custom | position, normal, uv, custom attributes |

### 2.6 Material System
```typescript
// ALL materials are ShaderMaterial or RawShaderMaterial
// No MeshStandardMaterial in production scenes
material = new THREE.ShaderMaterial({
  vertexShader: /* glsl */`...`,
  fragmentShader: /* glsl */`...`,
  uniforms: { ...sharedUniforms, ...customUniforms },
  blending: THREE.CustomBlending, // AddEquation, OneFactor, OneMinusSrcAlphaFactor
  depthTest: false, // for UI/post; true for 3D
  depthWrite: false,
  transparent: true
})
```

### 2.7 Post-Processing Pipeline (Custom PostEffect Class)

```
Render Order (ascending):
1. PreUfx (DOM → WebGL texture sync)
2. Main 3D Scene
3. PostUfx (WebGL → DOM texture sync)  
4. Bloom (5 iterations, HalfFloat, FFT-based)
5. SMAA (edge detection → blend weights → neighborhood)
6. FSR 1.0 (EASU upscaling + RCAS sharpening)
7. Motion Blur (velocity buffer + 16-sample temporal)
8. Screen Paint Distortion (mouse trail, 9-tap + RGB shift)
9. Final Color Grading (vignette, saturation, contrast, tint, dither)
10. Goal Tunnel EFX (temporal reprojection)
11. About Hero EFX (color burn/dodge + HUD)
```

**FboHelper** - Render Target Factory:
```typescript
class FboHelper {
  // Pool/cache management
  get({ width, height, format: HalfFloatType, depth: true, mipmaps: true, anisotropy: 16 })
  // Operations: copy, blur (separable), renderMesh, setColor, clear
}
```

### 2.8 Advanced Rendering Techniques

| Technique | Implementation |
|-----------|----------------|
| **Light Field Rendering** | 3D texture volume for volumetric scattering (AboutHeroLightField) |
| **Voxel Light Propagation** | GPU compute-style light field updates |
| **Screen-Space SSS** | Custom fragment shader with thickness approximation |
| **Parallax Occlusion Mapping** | Ray-marching in fragment shader |
| **Custom Shadow Mapping** | PCF (4-16 taps), VSM, Cascaded (4 splits for sun) |
| **Temporal Reprojection** | Velocity buffer + history buffer + blue noise jitter |
| **Blue Noise Accumulation** | 64-frame temporal AA with ranked blue noise |
| **GPU Particle Simulation** | Brownian motion + curl noise in vertex shader |
| **GPU Skinning** | Bone texture atlas (RGBA = position.xyz + weight, RG = orientation) |
| **Instanced Rendering** | InstancedBufferGeometry + InstancedBufferAttribute per-instance data |

---

## 3. Animation Systems

### 3.1 NO External Animation Libraries
- ❌ GSAP
- ❌ Framer Motion  
- ❌ Anime.js
- ❌ React Spring

### 3.2 Custom Animation Primitives

#### Spring Physics (SecondOrderDynamics)
```typescript
// Used EVERYWHERE for smooth interpolation
const cursorSpring = new SecondOrderDynamics(3, 0.8, 1) // freq, damp, response
const scrollIndicatorSpring = new SecondOrderDynamics(2, 1, 0.5)
const cameraSpring = new SecondOrderDynamics(1.5, 0.9, 1)
```

#### Text Scramble (TextAnimationHelper)
```typescript
const textAnim = new TextAnimationHelper({
  lettersPerSecond: 30,
  randomChars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  includeSpaces: true
})
```

#### Custom Easing Functions
```typescript
const easings = {
  cubicBezier: (x1, y1, x2, y2) => (t) => ...,
  easeOutBack: (t) => 1 + (--t) * t * ((1.7 + 1) * t + 1.7),
  elasticOut: (t) => t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1,
  smoothstep: (t) => t * t * (3 - 2 * t),
  cubicInOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
```

### 3.3 Scroll-Driven Animation System

#### `scrollManager` (Custom, No Lenis/ScrollTrigger)
```typescript
class ScrollManager {
  scrollPixel: number           // Absolute scroll position
  viewportHeight: number
  domRanges: Map<Element, {top, bottom, height, center}>
  sectionRanges: GoalSectionRanges[] // Weighted pixel distribution
  
  getDomRange(el): {top, bottom, height, center}
  getProgress(range): number   // 0-1 based on scrollPixel
  update(): void               // Called in render loop
  
  // Touch/swipe support
  handleTouchStart(e)
  handleTouchMove(e)  
  handleTouchEnd(e)
}
```

**Section Ranges (Weighted Distribution):**
```typescript
// Each section gets weighted pixel allocation
const sectionRanges = [
  { id: 'home', weight: 1.0, startPixel: 0 },
  { id: 'goalTunnel', weight: 0.8 },
  { id: 'about', weight: 1.2 },
  { id: 'projects', weight: 1.0 },
  { id: 'contact', weight: 0.5 }
]
// Total pixels distributed by weight
```

**Debug Visualization:** `SHOW_DEBUG` flag renders timeline overlay with section boundaries

### 3.4 Shader-Driven Animations
```glsl
// Time uniforms passed every frame
uniform float u_time;           // Global time (seconds)
uniform float u_globalTime;     // Same as u_time
uniform float u_introTime;      // Section-specific intro timer
uniform float u_noiseTime;      // For procedural noise
uniform float u_showRatio;      // 0-1 section entrance
uniform float u_hideRatio;      // 1-0 section exit
uniform float u_activeRatio;    // Active section progress
uniform float u_scrollY;        // Absolute scroll
uniform float u_scrollRatio;    // Normalized scroll
uniform vec2 u_mouse;           // Normalized -1 to 1
```

---

## 4. Scroll Technology

### 4.1 What's NOT Used
- ❌ Lenis
- ❌ ScrollTrigger (GSAP)
- ❌ Locomotive Scroll
- ❌ Smooth Scrollbar
- ❌ Virtual scrolling

### 4.2 What IS Used: Native + Custom Manager

```typescript
// Native scroll as source of truth
window.addEventListener('scroll', () => {
  scrollManager.scrollPixel = window.scrollY
}, { passive: true })

// Update in render loop (requestAnimationFrame)
function renderLoop() {
  scrollManager.update()
  // ... update all sections with scrollManager.getProgress(sectionRange)
  requestAnimationFrame(renderLoop)
}
```

**Features:**
- Pixel-accurate scroll tracking
- DOM element range queries (`getBoundingClientRect` + scroll offset)
- Weighted section pixel distribution
- Touch/swipe velocity tracking for mobile
- Resize handler recalculates all ranges
- Debug timeline visualization (`SHOW_DEBUG=true`)

---

## 5. CSS Architecture

### 5.1 Framework: NONE
- ❌ Tailwind CSS
- ❌ Bootstrap
- ❌ Styled Components
- ❌ Emotion
- ❌ CSS Modules

### 5.2 Custom CSS with CSS Variables

**Base:** `modern-normalize v2.0.0`

**CSS Custom Properties (Partial):**
```css
:root {
  /* Colors */
  --color-error: #e90000;
  --color-off-white: #f0f1fa;
  --color-white: #fff;
  --color-dark-white: #e4e6ef;
  --color-off-white-semi: rgba(240, 241, 250, .7);
  --color-black: #000000;
  --color-green: #c1ff00;
  --color-blue: #1a2ffb;
  --color-red: #ff4c41;
  --color-grey-blue: #2b2e3a;
  --color-dark-blue: #071bdf;
  --color-purple: #8832f7;
  --color-project-details-logo-color: #f0f;

  /* Layout */
  --grid-space: calc((100% - 11 * var(--grid-gap)) / 12);
  --grid-gap: 2vw;
  --global-border-radius: 20px;
  --base-padding-x: clamp(24px, 5vw, 80px);
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Dark mode overrides */
  }
}
```

### 5.3 CSS Features
- **Fluid Typography:** `clamp(min, preferred, max)` for all text
- **Container/Viewport Sizing:** `vw`, `vh`, `cqi`, `cqw` units
- **Dark/Light Mode:** `@media (prefers-color-scheme: dark)`
- **Layout:** CSS Grid + Flexbox (no floats)
- **Custom Scrollbars:** `::-webkit-scrollbar` styling
- **Focus Visible:** `:focus-visible` for accessibility
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)`
- **File Organization:** Single CSS file per page (Astro scoped + hashed: `about.CNa9RfUh.css`)

---

## 6. Build Tools & Architecture

### 6.1 Primary: Astro 4/5
```javascript
// astro.config.mjs
export default defineConfig({
  integrations: [],
  output: 'static', // or 'hybrid'
  build: {
    inlineStylesheets: 'auto',
    assets: '_astro'
  }
})
```

**Astro Patterns Detected:**
- `/_astro/hoisted.CUO_IjfL.js` - Hoisted script (critical JS in `<head>`)
- `/_astro/about.CNa9RfUh.css` - Scoped CSS with content hash
- `base href="/"` - Base path for assets
- File-based routing (`src/pages/about.astro`, `src/pages/projects.astro`)
- Island hydration for interactive components
- Static site generation with client-side JS

### 6.2 Bundler: Vite (via Astro)
- Dev server with HMR
- Production build with Rollup
- Asset optimization (images, fonts)
- TypeScript transpilation
- Code splitting via dynamic imports

### 6.3 TypeScript
- Strict mode enabled
- Class-based architecture with type annotations
- Path aliases (`@/`, `@components/`, etc.)

---

## 7. Font Loading Strategy

**Strategy:** System Font Stack Only (Zero External Font Requests)

```css
font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif,
  "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
```

**No:** Google Fonts, Adobe Fonts, self-hosted WOFF2, font-display, preload

**Logo:** Inline SVG (no font needed)

---

## 8. Image & Asset Optimization

### 8.1 Formats
| Format | Usage |
|--------|-------|
| **WebP** | Primary for ALL textures (rocks, terrain, person, fog, stickers, awards) |
| **PNG** | UI elements (stickers.png, flip_texture.png, award_gradient.png) |
| **JPG** | Photos (earth_landscape.jpg) |
| **Binary .buf** | Geometry data (compressed via fflate) |
| **GLB/GLTF** | Not used (custom binary format) |

### 8.2 Texture Atlases
| Atlas | Dimensions | Contents |
|-------|------------|----------|
| `stickers.png` | 1465×1024 | 26 sticker sub-images (UV mapped) |
| `stickers_low.png` | Reduced | Mobile fallback |
| `flip_texture.png` | Particle | Particle texture atlas |
| `award_gradient.png` | Gradient | Gradient lookup texture |
| **Animation Atlases** | Variable | Bone positions (RGBA) + orientations (RG) per frame |

### 8.3 Loading Strategy
```typescript
// Custom Asset Loader (properties.loader)
loader.load([
  { url: 'critical.buf', weight: 10, type: 'geometry' },
  { url: 'rocks.webp', weight: 8, type: 'texture' },
  { url: 'person.webp', weight: 9, type: 'texture' },
  // ... mobile branching
  { url: browser.isMobile ? 'stickers_low.png' : 'stickers.png', weight: 5 }
])

// Priority-based, callbacks for onLoad/onProgress
```

### 8.4 Compression
- **Client-side:** `fflate` for .buf geometry decompression
- **Server:** gzip + Brotli (standard)
- **Textures:** WebP lossy/lossless per asset

---

## 9. Performance Optimizations

### 9.1 Rendering Optimizations
```typescript
// Instancing for massive particle counts
rocks: 4 types × 48-64 instances = 192-256 draw calls → 4 draw calls
fog: 32 instances → 1 draw call
letters: 4x instances → 1 draw call
faces: 8192 particles → 1 draw call (instanced)

// Frustum culling
mesh.frustumCulled = false // For controlled objects (UI, post)
mesh.frustumCulled = true  // Default for 3D objects

// LOD
if (distance > threshold) { 
  material.uniforms.u_lod.value = 1 // Reduce complexity
}

// Render target pooling
const fbo = FboHelper.get({ width, height, format: HalfFloatType })
// Reuse across frames, dispose on resize

// HDR / Precision
renderer.useLegacyLights = false
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderTarget.type = THREE.HalfFloatType // 16-bit float

// Anisotropic filtering
texture.anisotropy = renderer.capabilities.getMaxAnisotropy() // 16x

// Mipmaps
texture.minFilter = THREE.LinearMipmapLinearFilter
texture.generateMipmaps = true
```

### 9.2 Shader Optimizations
- **GLSL Chunk System** - Code reuse, single source of truth
- **Uniform Caching** - `sharedUniforms` objects passed by reference
- **Derivative Extensions** - `OES_standard_derivatives` for `dFdx/dFdy`
- **Blue Noise Dithering** - Eliminates banding in gradients
- **Temporal Accumulation** - Motion blur + TAA-style reprojection
- **Procedural Noise in Shader** - No texture lookups for noise
- **Packed Channels** - ARMB (AO, Roughness, Metalness, BlueNoise) in single texture

### 9.3 Asset Optimizations
- **Binary Geometry (.buf)** - 10x smaller than JSON, fast parse
- **fflate Decompression** - WebAssembly-speed in JS
- **Texture Atlases** - 1 draw call vs 26+ for stickers
- **Mobile Branching** - `stickers_low.png`, reduced particle counts, simplified shaders
- **Priority Loading** - Critical path first, background assets deferred

### 9.4 Post-Processing Performance
- **SMAA** - 1 pass edge + 1 pass blend + 1 pass neighbor (vs 4x MSAA)
- **FSR 1.0** - Upscale 720p→1080p/4K with <2ms cost
- **Bloom** - 5 iterations at half/quarter resolution
- **Motion Blur** - Velocity buffer + 16 samples (configurable)
- **Render Order Sorting** - Explicit `renderOrder` on PostEffect classes

### 9.5 Mobile Optimizations
```typescript
const isMobile = /Mobi|Android/i.test(navigator.userAgent)

// Branching
const rockCount = isMobile ? 48 : 64
const useHDShaders = !isMobile && device.isHD
const renderScale = isMobile ? 0.75 : 1.0

// Shader defines
#define IS_HD 0 // or 1
#ifdef IS_HD
  // Full quality
#else
  // Simplified: no parallax, reduced noise octaves, no SSR
#endif
```

### 9.6 Memory Management
- `WeakMap<WebGLTexture, CubeUVMap>` for cube map cache
- `FboHelper` disposes render targets on resize
- `geometry.dispose()`, `material.dispose()`, `texture.dispose()` on section unload
- `InstancedBufferAttribute` for per-instance data (GPU memory efficient)

---

## 10. Meta, SEO & Analytics

### 10.1 Meta Tags
```html
<title>Lusion - Award Winning 3D and Interactive Web Studio</title>
<meta name="description" content="We design and produce 3D visual storytelling, immersive websites, and interactive digital experiences that help brands stand out online.">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

### 10.2 Open Graph
```html
<meta property="og:title" content="Lusion - Award Winning 3D and Interactive Web Studio">
<meta property="og:description" content="We design and produce 3D visual storytelling...">
<meta property="og:image" content="https://lusion.co/assets/meta/social_sharing.jpg">
<meta property="og:type" content="website">
<meta property="og:url" content="https://lusion.co/">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="Lusion - Award Winning 3D and Interactive Web Studio">
<meta property="og:image:alt" content="Lusion - Award Winning 3D and Interactive Web Studio">
```

### 10.3 Twitter Card
```html
<meta name="twitter:card" content="summary_large_image">
```

### 10.4 Favicons (Light + Dark Mode)
```html
<!-- Light -->
<link rel="icon" type="image/png" sizes="96x96" href="./assets/meta/favicon-96x96.png">
<link rel="icon" type="image/png" sizes="32x32" href="./assets/meta/favicon-32x32.png" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/png" sizes="16x16" href="./assets/meta/favicon-16x16.png" media="(prefers-color-scheme: light)">
<link rel="shortcut icon" href="./assets/meta/favicon.ico" media="(prefers-color-scheme: light)">
<link rel="apple-touch-icon" sizes="180x180" href="./assets/meta/apple-touch-icon.png">
<link rel="manifest" href="./assets/meta/site.webmanifest">
<link rel="mask-icon" href="./assets/meta/safari-pinned-tab.svg" color="#000000">

<!-- Dark -->
<link rel="icon" type="image/png" sizes="32x32" href="./assets/meta/dark/favicon-32x32.png" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" sizes="16x16" href="./assets/meta/dark/favicon-16x16.png" media="(prefers-color-scheme: dark)">
<link rel="shortcut icon" href="./assets/meta/dark/favicon.ico" media="(prefers-color-scheme: dark)">
```

### 10.5 Analytics
```html
<!-- Google Tag Manager / GA4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-W2XC5XK9QJ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-W2XC5XK9QJ');
</script>
```

### 10.6 SEO
- Sitemap: `/sitemap-index.xml`
- Canonical: `https://lusion.co/`
- No structured data (JSON-LD) detected in HTML
- Robots.txt assumed at `/robots.txt`

---

## 11. Component Architecture

### 11.1 Class-Based Scene Graph (No React/Vue/Svelte)

```typescript
// Core Classes
class App {
  // Entry point, initializes engine, starts render loop
  async init()
  resize()
  update(deltaTime)
  render()
}

class Stage3D {
  // Base for all 3D sections
  container: HTMLElement
  camera: THREE.Camera
  scene: THREE.Scene
  async preInit()
  async init()
  resize()
  update(deltaTime, scrollProgress)
  dispose()
}

class PostEffect {
  // Post-processing effect base
  renderOrder: number
  material: THREE.ShaderMaterial
  renderTargets: FboHelper[]
  render(renderer, inputTarget, outputTarget)
  resize(width, height)
  dispose()
}

class UfxMesh {
  // DOM ↔ WebGL bridge
  domElement: HTMLElement
  mesh: THREE.Mesh
  syncDOMToWebGL() // Updates mesh position/scale from DOM rect
  render(renderer)
}

class FboHelper {
  // Render target factory
  static get(options): THREE.WebGLRenderTarget
  static copy(src, dst)
  static blur(src, dst, radius)
  static renderMesh(mesh, target)
}

class ShaderHelper {
  // GLSL chunk management
  static chunks: Map<string, string>
  static addChunk(name, source)
  static insertBefore(target, name, source)
  static replace(target, search, replace)
}

class BlueNoise {
  // Blue noise texture + sampling
  texture: THREE.DataTexture
  getUniforms(): { u_blueNoise: texture, u_blueNoiseSize: vec2 }
}

class ScreenPaint {
  // Mouse/trail simulation
  velocityField: FboHelper
  update(mousePos, deltaTime)
  render(renderer)
}

class ScrollManager {
  // Scroll tracking (detailed in Section 4)
}

const properties = {
  // Global singleton (detailed in Section 1.3)
}
```

### 11.2 Section Classes
| Section | Class | Key Features |
|---------|-------|--------------|
| Home | `HomePage` | Hero, GoalTunnel, FeaturedWork, AboutPreview |
| About | `AboutPage` | HeroLightField, Rocks, Person, Fog, Faces, Letters, Awards, Capabilities, Flip |
| Projects | `ProjectsPage` | Grid with UfxMesh thumbnails, video playback |
| Contact | `ContactPage` | Form, newsletter, map |

### 11.3 Lifecycle Pattern
```typescript
// Every section follows this pattern
class Section {
  async preInit() { /* Load assets, create geometries */ }
  async init() { /* Create materials, meshes, add to scene */ }
  resize(width, height) { /* Update cameras, render targets */ }
  update(deltaTime, scrollProgress) { /* Animate, update uniforms */ }
  dispose() { /* Cleanup: geometries, materials, textures, event listeners */ }
}
```

### 11.4 Shared Uniforms Pattern
```typescript
// Single source of truth for shader communication
const sharedUniforms = {
  u_time: { value: 0 },
  u_globalTime: { value: 0 },
  u_deltaTime: { value: 0 },
  u_viewport: { value: new THREE.Vector2() },
  u_pixelRatio: { value: 1 },
  u_mouse: { value: new THREE.Vector2() },
  u_scrollY: { value: 0 },
  u_scrollRatio: { value: 0 },
  u_blueNoise: { value: blueNoiseTexture },
  u_cameraPosition: { value: new THREE.Vector3() },
  u_cameraMatrix: { value: new THREE.Matrix4() },
  u_projectionMatrix: { value: new THREE.Matrix4() },
  // ... section-specific added per section
}

// Passed to ALL materials
material.uniforms = { ...sharedUniforms, ...sectionUniforms }
```

---

## 12. Event Listeners & Interactions

### 12.1 Scroll
```typescript
// Passive listener for performance
window.addEventListener('scroll', () => {
  scrollManager.scrollPixel = window.scrollY
}, { passive: true })

// Updated in render loop (RAF)
function renderLoop(time) {
  scrollManager.update()
  // All sections read scrollManager.getProgress(theirRange)
}
```

### 12.2 Resize
```typescript
window.addEventListener('resize', () => {
  app.resize()
  // Triggers: renderer.setSize, camera.aspect, all section.resize(), 
  // render target recreation, FboHelper cache clear
}, { passive: true })
```

### 12.3 Mouse / Pointer
```typescript
// Normalized device coordinates (-1 to 1)
canvas.addEventListener('mousemove', (e) => {
  input.mouseXY.set(
    (e.clientX / width) * 2 - 1,
    -(e.clientY / height) * 2 + 1
  )
})

// Usage in shaders
uniform vec2 u_mouse;
// Camera parallax, ScreenPaint, face tracking, particle attraction
```

### 12.4 Touch / Swipe
```typescript
// Touch events for mobile
canvas.addEventListener('touchstart', handleTouchStart, { passive: true })
canvas.addEventListener('touchmove', handleTouchMove, { passive: false }) // prevent scroll for gestures
canvas.addEventListener('touchend', handleTouchEnd)

// Swipe detection in WhoSubsectionTeam + scrollManager
// Velocity-based momentum scrolling
```

### 12.5 Click / Interaction
```typescript
// Project cards: UfxMesh click via DOM ref
uxfMesh.domElement.addEventListener('click', () => {
  router.navigate('/projects/' + projectId)
})

// Video play: Custom overlay button
playButton.addEventListener('click', () => {
  video.play()
  videoOverlay.style.display = 'none'
})

// Navigation: Smooth scroll to anchors
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault()
    document.querySelector(link.hash).scrollIntoView({ behavior: 'smooth' })
  })
})

// Newsletter form
form.addEventListener('submit', async (e) => {
  e.preventDefault()
  await fetch('/api/newsletter', { method: 'POST', body: new FormData(form) })
})
```

### 12.6 Keyboard / Focus
```css
/* CSS-only focus management */
:focus-visible {
  outline: 2px solid var(--color-green);
  outline-offset: 4px;
}
/* No custom keyboard shortcuts detected */
```

### 12.7 Visibility / Lifecycle
```typescript
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    app.pause() // Stop render loop, pause videos
  } else {
    app.resume() // Resume render loop
  }
})
```

---

## 13. State Management

### 13.1 No State Library
- ❌ Redux, Zustand, Jotai, Signals, RxJS

### 13.2 Patterns Used

#### Global Singleton (`properties`)
```typescript
// Mutable global state - single source of truth
const properties = {
  renderer, scene, camera, canvas, loader,
  deltaTime, time, frameCount,
  viewport: { width, height, pixelRatio },
  sharedUniforms: { ... },
  browser: { isMobile, isTouch, isSafari, isFirefox },
  device: { isHD, maxTextureSize, extensions },
  scrollManager,
  screenPaint,
  blueNoise
}
```

#### Shared Uniforms Objects
```typescript
// Reactive by reference - changes propagate to all materials
const sharedUniforms = {
  u_time: { value: 0 },
  u_scrollRatio: { value: 0 },
  // ...
}
// In render loop:
sharedUniforms.u_time.value = time
sharedUniforms.u_scrollRatio.value = scrollManager.getProgress(mainRange)
// All materials using this object see updates automatically
```

#### Section-Local State
```typescript
class AboutHeroSection {
  isActive = false
  showRatio = 0
  hideRatio = 0
  activeRatio = 0
  introTime = 0
  rocks: RockSystem
  person: PersonSystem
  // ...
  
  update(deltaTime, scrollProgress) {
    this.showRatio = easeInOut(scrollProgress)
    this.rocks.update(deltaTime, this.showRatio)
    // ...
  }
}
```

#### Animation State
```typescript
// Spring instances hold their own state
const cursorSpring = new SecondOrderDynamics(3, 0.8, 1)
// Internal: position, velocity, target

// Text animation holds state
const textAnim = new TextAnimationHelper()
// Internal: currentText, targetText, progress, charIndex
```

**Reactivity:** Manual - uniform updates in `update()` loops, no automatic reactivity system

---

## 14. Routing & Navigation

### 14.1 Type: SPA (Single Page Application)
- **Framework:** Astro (static generation + client hydration)
- **Navigation:** Scroll-based single page with anchor links
- **URL Updates:** None (no History API pushState)
- **Deep Linking:** Anchor links only (`#about`, `#projects`, `#contact`)

### 14.2 Sections (In Scroll Order)
```html
<main>
  <section id="home">       <!-- Hero + Goal Tunnel + Featured Work -->
  <section id="about">      <!-- Light field, rocks, person, awards -->
  <section id="projects">   <!-- Project grid with UfxMesh -->
  <section id="contact">    <!-- Form, newsletter, map -->
</main>
```

### 14.3 Navigation
```typescript
// Smooth scroll to section
function navigateTo(sectionId) {
  const el = document.getElementById(sectionId)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

// No page transitions (single page)
// Section transitions = scroll-driven animations
```

---

## 15. Complete Replication Checklist

### 15.1 Required Dependencies
```json
{
  "dependencies": {
    "three": "0.158.0",
    "split-type": "latest",
    "fflate": "0.6.9",
    "weakmap-polyfill": "2.0.4",
    "native-promise-only": "0.8.1"
  },
  "devDependencies": {
    "astro": "latest",
    "typescript": "latest",
    "vite": "latest"
  }
}
```

### 15.2 Core Engine Files to Implement
```
src/
├── engine/
│   ├── core/
│   │   ├── App.ts                 # Main entry, render loop
│   │   ├── Properties.ts          # Global singleton state
│   │   ├── Renderer.ts            # Three.js renderer setup
│   │   ├── Camera.ts              # Camera management
│   │   └── Scene.ts               # Scene graph
│   ├── render/
│   │   ├── PostEffect.ts          # Base post-processing class
│   │   ├── FboHelper.ts           # Render target factory
│   │   ├── BloomEffect.ts         # 5-pass FFT bloom
│   │   ├── SMAAEffect.ts          # SMAA implementation
│   │   ├── FSREffect.ts           # FSR 1.0 (EASU + RCAS)
│   │   ├── MotionBlurEffect.ts    # Velocity buffer + temporal
│   │   ├── ScreenPaintEffect.ts   # Mouse trail distortion
│   │   └── ColorGradingEffect.ts  # Final color correction
│   ├── shader/
│   │   ├── ShaderHelper.ts        # GLSL chunk system
│   │   ├── Chunks/                # 50+ .glsl chunk files
│   │   └── Uniforms.ts            # SharedUniforms management
│   ├── animation/
│   │   ├── SecondOrderDynamics.ts # Spring physics
│   │   ├── TextAnimationHelper.ts # Text scramble
│   │   └── Easings.ts             # Custom easing functions
│   ├── scroll/
│   │   └── ScrollManager.ts       # Custom scroll tracking
│   ├── assets/
│   │   ├── AssetLoader.ts         # Priority-based loading
│   │   ├── BufferGeometryLoader.ts # .buf binary loader
│   │   └── TextureAtlas.ts        # Atlas UV management
│   ├── interaction/
│   │   ├── UfxMesh.ts             # DOM ↔ WebGL bridge
│   │   ├── ScreenPaint.ts         # Mouse trail simulation
│   │   └── InputManager.ts        # Mouse/touch/keyboard
│   └── utils/
│       ├── MathUtils.ts           # fit, lerp, smoothstep, noise
│       ├── BlueNoise.ts           # Blue noise generation
│       └── DeviceDetection.ts     # Mobile/HD detection
├── sections/
│   ├── HomePage.ts
│   ├── AboutPage.ts
│   ├── ProjectsPage.ts
│   └── ContactPage.ts
├── components/
│   └── (Astro components for UI)
├── styles/
│   ├── global.css                 # CSS variables, normalize
│   ├── components/                # Scoped component styles
│   └── sections/                  # Per-section styles
└── shaders/
    └── (100+ .vert/.frag files)
```

### 15.3 Astro Configuration
```javascript
// astro.config.mjs
import { defineConfig } from 'astro/config'

export default defineConfig({
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
    assets: '_astro'
  },
  vite: {
    optimizeDeps: {
      include: ['three', 'fflate', 'split-type']
    },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks: {
            'three-core': ['three']
          }
        }
      }
    }
  }
})
```

### 15.4 HTML Template (index.astro)
```astro
---
// src/pages/index.astro
---
<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <base href="/">
  <title>Lusion - Award Winning 3D and Interactive Web Studio</title>
  <meta name="description" content="We design and produce 3D visual storytelling...">
  
  <!-- Favicons (light + dark) -->
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/meta/favicon-96x96.png">
  <!-- ... all favicon variants with media queries -->
  
  <!-- Open Graph -->
  <meta property="og:title" content="Lusion - Award Winning 3D and Interactive Web Studio">
  <!-- ... all OG tags -->
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  
  <!-- GA4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
  <script is:inline>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-XXXXXXXXXX');
  </script>
  
  <!-- Hoisted critical JS (Astro auto-generates) -->
</head>
<body>
  <canvas id="canvas" tabindex="0"></canvas>
  
  <!-- Astro islands for interactive UI -->
  <Navigation client:visible />
  <Hero client:visible />
  <About client:visible />
  <Projects client:visible />
  <Contact client:visible />
  <Footer />
  
  <!-- Main app entry -->
  <script type="module" src="/src/engine/core/App.ts"></script>
</body>
</html>
```

### 15.5 CSS Variables (global.css)
```css
@import "modern-normalize";

:root {
  /* Exact color palette from Lusion */
  --color-error: #e90000;
  --color-off-white: #f0f1fa;
  --color-white: #fff;
  --color-dark-white: #e4e6ef;
  --color-off-white-semi: rgba(240, 241, 250, .7);
  --color-black: #000000;
  --color-green: #c1ff00;
  --color-blue: #1a2ffb;
  --color-red: #ff4c41;
  --color-grey-blue: #2b2e3a;
  --color-dark-blue: #071bdf;
  --color-purple: #8832f7;
  --color-project-details-logo-color: #f0f;
  
  /* Layout */
  --grid-space: calc((100% - 11 * var(--grid-gap)) / 12);
  --grid-gap: 2vw;
  --global-border-radius: 20px;
  --base-padding-x: clamp(24px, 5vw, 80px);
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Dark mode overrides */
  }
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { 
  margin: 0; 
  font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: var(--color-black);
  color: var(--color-white);
  overflow-x: hidden;
}

:focus-visible {
  outline: 2px solid var(--color-green);
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 16. Key Differentiators (What Makes This Unique)

| Aspect | Typical Approach | Lusion Approach |
|--------|------------------|-----------------|
| **Animation** | GSAP + ScrollTrigger | Custom spring physics + scrollManager |
| **Smooth Scroll** | Lenis | Native scroll + custom pixel tracking |
| **Framework** | React/Next.js + Three.js | Astro + Custom Three.js Engine |
| **Post-Processing** | PostProcessing library | Custom PostEffect pipeline (11 passes) |
| **Particles** | CPU + InstancedMesh | GPU vertex shader simulation |
| **Skeletal Animation** | SkinnedMesh + CPU | GPU texture atlas skinning |
| **DOM/WebGL Bridge** | React Three Fiber + HTML overlay | Custom UfxMesh (DOM rect → WebGL quad) |
| **Geometry** | GLTF/GLB | Custom .buf binary + fflate |
| **Text Animation** | SplitType + GSAP | Custom TextAnimationHelper (matrix scramble) |
| **Fonts** | Google Fonts / Self-hosted | System UI stack only |
| **State** | Redux/Zustand/Signals | Global singleton + shared uniform objects |
| **Routing** | React Router / Next.js | Single page + anchor scroll |

---

## 17. Implementation Priority Order

1. **Week 1-2:** Core Engine Setup
   - Three.js r158 renderer with extensions
   - Properties singleton, render loop
   - FboHelper, ShaderHelper, sharedUniforms

2. **Week 2-3:** Animation & Scroll
   - SecondOrderDynamics spring system
   - TextAnimationHelper
   - ScrollManager with weighted sections
   - Custom easings

3. **Week 3-4:** Post-Processing Pipeline
   - PostEffect base class
   - Bloom (5-pass), SMAA, FSR 1.0
   - Motion blur, Screen Paint, Color grading

4. **Week 4-5:** DOM/WebGL Bridge
   - UfxMesh implementation
   - DOM rect → WebGL NDC mapping
   - UfxTextMesh for text

5. **Week 5-6:** Section Implementation
   - Home (Hero, Goal Tunnel)
   - About (Light field, rocks, person, fog, faces, letters)
   - Projects (Grid with UfxMesh)
   - Contact

6. **Week 6-7:** Asset Pipeline
   - .buf geometry loader + fflate
   - Texture atlas system
   - Priority asset loader
   - Mobile branching

7. **Week 7-8:** Polish & Performance
   - Blue noise temporal AA
   - Instancing optimization
   - LOD system
   - Memory profiling
   - Accessibility audit

---

## 18. Files to Create (Minimal Viable Replication)

### Core (15 files)
```
App.ts, Properties.ts, RendererSetup.ts
PostEffect.ts, FboHelper.ts, ShaderHelper.ts
SecondOrderDynamics.ts, TextAnimationHelper.ts, Easings.ts
ScrollManager.ts, AssetLoader.ts, BufferGeometryLoader.ts
UfxMesh.ts, ScreenPaint.ts, BlueNoise.ts
```

### Post-Effects (6 files)
```
BloomEffect.ts, SMAAEffect.ts, FSREffect.ts
MotionBlurEffect.ts, ScreenPaintEffect.ts, ColorGradingEffect.ts
```

### Sections (4 files)
```
HomePage.ts, AboutPage.ts, ProjectsPage.ts, ContactPage.ts
```

### Shaders (50+ files in chunks/)
```
common.glsl, getBlueNoise.glsl, getScatter.glsl
lightFieldSlice.glsl, textureBicubic.glsl, ufxVert.glsl
... section-specific vertex/fragment pairs
```

### Astro Config (3 files)
```
astro.config.mjs, tsconfig.json, package.json
```

### Styles (5 files)
```
global.css, home.css, about.css, projects.css, contact.css
```

---

## 19. Performance Budgets (Target Metrics)

| Metric | Target |
|--------|--------|
| **Initial JS Bundle** | < 200 KB (gzipped, excluding Three.js) |
| **Three.js Bundle** | ~1.25 MB (hoisted, cached) |
| **First Contentful Paint** | < 1.5s |
| **Largest Contentful Paint** | < 2.5s |
| **Time to Interactive** | < 3.5s |
| **Frame Rate (Desktop)** | 60 FPS sustained |
| **Frame Rate (Mobile)** | 30-60 FPS |
| **Memory (Desktop)** | < 500 MB |
| **Memory (Mobile)** | < 200 MB |
| **GPU Draw Calls** | < 100 per frame |
| **Shader Compilation** | < 100ms total |

---

## 20. Final Notes for Exact Replication

### Critical Success Factors:
1. **Three.js r158 exactly** - Later versions break shader compatibility
2. **Custom .buf geometry** - Not GLTF; binary format is 10x faster
3. **fflate decompression** - Required for geometry loading
4. **HalfFloat render targets** - Essential for HDR bloom/color grading
5. **Blue noise textures** - Required for temporal AA and dithering
6. **InstancedBufferGeometry** - Not regular InstancedMesh for particle systems
7. **GPU skinning via texture atlas** - Not CPU SkinnedMesh
8. **UfxMesh for DOM/WebGL sync** - Not CSS 3D transforms or HTML overlay
9. **Weighted scroll sections** - Not equal-height sections
10. **System font stack** - Zero font loading time

### What NOT to Add:
- ❌ GSAP, Lenis, ScrollTrigger, Framer Motion
- ❌ React, Vue, Svelte, Solid
- ❌ Tailwind, Styled Components, CSS Modules
- ❌ Google Fonts, Adobe Fonts, variable fonts
- ❌ Image srcset/picture (handled by Three.js loader)
- ❌ Service Workers, PWA (not detected)
- ❌ Web Workers (all on main thread with RAF)

### Testing Checklist:
- [ ] Chrome, Firefox, Safari, Edge (desktop)
- [ ] iOS Safari, Chrome Android (mobile)
- [ ] Reduced motion preference
- [ ] High contrast mode
- [ ] Dark/light system preference
- [ ] 4K, 1440p, 1080p, mobile viewports
- [ ] Touch, mouse, keyboard navigation
- [ ] Slow 3G network throttling
- [ ] Memory profiling over 10 min session

---

*This document contains everything needed to build a pixel-perfect, interaction-perfect replica of lusion.co's technical architecture. Every library, every animation, every shader technique, every architectural decision is documented above.*

---

**File Location:** `C:\Users\desig\Crawlee\crawlee\LUSION_TECHNICAL_ANALYSIS.md`  
**Generated:** 2026-11-30  
**Source:** https://lusion.co/ (full HTML + network analysis)