# 3D Bowling Alley Challenge

**Nile University | CSCI452 - 3D Computer Graphics and Visualization | Fall 2026 | Team 4 | Phase 2**

An interactive, third-person Three.js bowling game set in a neon-lit indoor alley.
Explore the room, select aiming position and direction, charge a throw, knock down pins, and complete three rounds. The game combines real-time rendering, hierarchical character animation, collision detection, procedural sound effects, and a digital scoreboard.

## Team
| Member | Main contribution |
|---|---|
| Malak Mohamed Abdelhamid (231000786) | Scene core, lighting, interaction, scoring, rounds, restart, integration |
| Fady Ragaie | Environment, lane/gutters, pit, scoreboard, camera modes |
| Jomana Mohsn | Articulated player, movement, aiming, force and throwing animation |
| Mohamed Hesham | Bowling objects, pin collisions, falling physics and ball trajectory |

## How to run

The project uses plain HTML, CSS and native JavaScript ES modules. Three.js **r170 (0.170.0)**, OrbitControls and the MIT license are included in `vendor/three/`. No build tool, Vite, database, npm install, API key or internet connection is required after downloading the project. A modern desktop browser with WebGL 2 support and a local HTTP server are required.

1. Clone the **same repository used for Phase 1** (or extract the submission ZIP to a folder).

   ```powershell
   git clone https://github.com/malak-cs28/3D-Bowling-Alley.git
   cd 3D-Bowling-Alley
   ```

   If using the ZIP, open a terminal in the extracted folder that contains `index.html`. Make sure the final Phase 2 revision is checked out when using Git.
2. Verify that `assets/textures/wood.jpg` and `vendor/three/build/three.module.js` exist.
3. Start **one** local server:
   - **VS Code Live Server:** install the Live Server extension if needed, open the project folder, right-click `index.html`, and choose **Open with Live Server**.
   - **Python 3:** run `python -m http.server 8000` (or `py -m http.server 8000` on Windows), then open `http://localhost:8000`.
   - **Node.js:** optionally use `npx serve .` (may require internet the first time).
4. Open the server URL in Chrome or Edge. Do not double-click the HTML file using `file://`; browsers restrict ES-module requests from that protocol.

There are no environment variables or additional configuration steps. Sound starts after the first keyboard or mouse interaction. If WebGL fails, enable browser hardware acceleration and check the browser console (F12).

## Controls

| Input | Action |
|---|---|
| W / Up Arrow | Walk forward |
| S / Down Arrow | Walk backward |
| A / Left Arrow, D / Right Arrow | Turn left/right in exploration |
| P | Enter aiming (teleports to the approach) or cancel it before release |
| A / D or Left / Right Arrow while aiming | Slide along the foul line; in rotation mode, adjust the throw angle |
| R while aiming | Toggle lateral positioning / rotation |
| Hold Space | Charge oscillating throw power; meter changes green to yellow to red |
| Release Space | Swing the player's arm and release the bowling ball |
| V | Toggle inspection camera when not aiming/throwing; in-progress rolls still advance |
| Left mouse drag in inspection | Orbit |
| Right mouse drag in inspection | Pan |
| Mouse wheel in inspection | Zoom (distance 3 to 20 units, room limits apply) |
| C | Return to third-person gameplay camera |
| Left-click a visible ball | Recolor a rack, decorative, held or rolling ball using raycasting; click without dragging |
| M or Sound button | Mute/unmute procedural effects |
| N or Play Again | Restart after Game Over |

Start with P, adjust the position and angle, hold/release Space, then wait for the pins to settle. Press P again for the next throw. Clicking the held ball changes the color of that throw.

## Game rules
- Ten pins in a 1-2-3-4 triangular formation.
- Three rounds, up to two throws per round.
- One point per newly knocked pin. Fallen pins remain down for the second throw.
- Strike: all ten pins knocked on throw one; the round ends immediately.
- Spare: all remaining pins knocked on throw two.
- Reset the pins between rounds, not between attempts. After round three, show the final score and Play Again.
- The maximum score is 30. This is a simplified arcade scoring system, **not** official ten-pin bonus scoring.

## Project structure

| File / folder | Purpose |
|---|---|
| `index.html` | Entry point and local import map |
| `style.css` | Full-screen layout and readable overlay controls |
| `main.js` | Scene, perspective camera, lighting, OrbitControls, animation loop, state transitions and HUD |
| `environment.js` | Wooden approach/lane, room, gutters, ball pit, benches, decorative rack and CanvasTexture scoreboard |
| `player.js` | Hierarchical avatar, Box3 obstacles, movement, input, aiming, charging and arm swing |
| `bowling.js` | Ball/pin geometry, continuous display, curved rolling, collision response, falling/sliding pins and pit drop |
| `interaction.js` | Visible-object mouse raycasting and ball color changes |
| `scoring.js` | Pure scoring and round/attempt rules |
| `sound.js` | Original browser-generated rolling, pin-impact and pit effects |
| `assets/textures/wood.jpg` | External wood-grain image, optimized for texture loading |
| `vendor/three/` | Three.js r170, OrbitControls and upstream MIT license |
| `tests/` | Scoring, input and physics regression tests (Node.js 24+) |
| `package.json` | Optional test script only; no npm dependencies |
| `documentation/` | Phase 1 and final Phase 2 report, submission/demo notes |
| `screenshots/` | Project screenshots (Phase 1 archival images are labeled separately) |

## Computer graphics implementation

| Requirement | Evidence |
|---|---|
| Scene, camera and renderer | `THREE.Scene`, `PerspectiveCamera`, `WebGLRenderer` |
| Rendering loop | `requestAnimationFrame`, `THREE.Clock`, bounded delta time |
| OrbitControls | Free-inspection orbit, pan and zoom, separate from third-person camera |
| Geometry variety (7) | Box, Sphere, Cylinder, Lathe, Torus, Plane, Circle geometries |
| Materials (4) | MeshStandardMaterial, MeshPhongMaterial, MeshLambertMaterial, MeshBasicMaterial |
| Lights (3) | AmbientLight, DirectionalLight, SpotLight |
| Shadows | PCFSoftShadowMap, light shadow maps, mesh castShadow/receiveShadow |
| Palette | Hexadecimal colors: navy, warm wood, purple, cyan and red highlights |
| Image texture | TextureLoader, SRGBColorSpace and RepeatWrapping on wood |
| Continuous animation | Floating ball and rotating rings in `updateBowling` |
| Raycasting | Pointer coordinates converted to NDC, Raycaster.setFromCamera and nearest visible intersection |
| Collision | Box3 for avatar obstacles; 2D distance checks and damped pin motion for bowling |
| Dynamic texture | CanvasTexture redraws score, round and attempt |
| Hierarchical transformations | Character limbs attached to shoulder and hip pivot groups |

## Testing

Optional automated tests require **Node.js 24+**. Run:
```powershell
npm test
```
No package installation is necessary. The tests cover misses, additional pins, strikes, spares, game completion, centered shots, pin persistence, gutter behavior and bounded frame-rate-independent aiming. They run headlessly without WebGL. **Final verification:** 10/10 automated tests passed. A real Chromium WebGL session completed six throws across three rounds, scored 16/30, showed Game Over, and restarted correctly. Walking, inspection controls and rack-ball raycasting were also exercised. The sound toggle was verified; audible output should be checked on your own speakers.

For an interactive smoke test:
1. Walk, turn, and test a bench/wall boundary.
2. Enter inspection (V), orbit/pan/zoom, click a visible rack ball, and return (C).
3. Aim (P), switch R modes, charge/release, and watch the ball and pin response.
4. Throw twice in a round; verify no double scoring and that the pin deck resets only at a new round.
5. Complete three rounds and restart. Check the score, overlays, sound and console.

## Screenshots

Final Phase 2 screenshots from a real running browser:

![Third-person gameplay](screenshots/phase2-gameplay.png)

![Power and aiming mode](screenshots/phase2-aiming.png)

![Free inspection camera](screenshots/phase2-inspection.png)

![Completed game](screenshots/phase2-game-over.png)

Additional final captures: [scoreboard](screenshots/phase2-score.png), [raycast](screenshots/phase2-raycasting.png), [camera](screenshots/phase2-camera.png).

Phase 1 development reference (not a claim about the final UI):

![Initial alley](screenshots/phase1/Screenshot%202026-12-06%20121253.png)

![Initial third-person scene](screenshots/phase1/Screenshot%202026-12-06%20121313.png)

![Initial lane view](screenshots/phase1/Screenshot%202026-12-06%20121327.png)

## Credits and implementation limits
The team created the game scene, player, physics and gameplay code. Three.js r170 and OrbitControls are external MIT-licensed dependencies, included with their license; upstream project: https://github.com/mrdoob/three.js. The original supplied wood texture has been retained and downsized. Its original source/license was not recorded in the supplied project; confirm attribution with the teammate who supplied it before submission.

Pin physics is an arcade approximation, not a general rigid-body physics engine. Random spin/scatter makes successive shots vary. The application is intended for desktop keyboard and mouse.
