\# 3D Bowling Alley Challenge



\*\*Course:\*\* CSC1452 – Computer Graphics (Fall 2026)  

\*\*Institution:\*\* Nile University  

\*\*Phase:\*\* Phase 1 Submission  



An interactive 3D bowling alley environment built with \*\*Three.js (WebGL)\*\*. The application features a neon-lit indoor bowling alley, an articulated third-person player character with collision detection, a 10-pin bowling setup with roll/reset mechanics, continuous decorative animations, dynamic lighting and shadows, and raycasting-based object interaction.



\---



\## Project Structure



```text

3d-bowling-alley/

├── index.html                  # Main HTML entry point and Three.js ES module import map

├── style.css                   # Full-viewport styling and background configuration

├── main.js                     # Scene, camera, renderer, OrbitControls, lighting, shadows, and render loop

├── environment.js              # Bowling alley room, wood-textured lane, markings, neon lights, benches, and ball rack

├── player.js                   # Articulated 3D character, walking/idle animations, movement, and Box3 collision detection

├── bowling.js                  # Bowling ball with finger holes, 10 LatheGeometry pins, roll/reset controls, and floating display

├── interaction.js              # Raycasting click detection for interactive bowling ball color customization

├── assets/

│   └── textures/

│       └── wood.jpg            # External wood grain texture mapped onto the bowling lane and approach area

└── README.md                   # Project documentation, setup guide, and controls

```



\---



\## Dependencies \& Requirements



\* \*\*Three.js (`v0.170.0`)\*\*: Loaded directly via ES Module CDN (`https://cdn.jsdelivr.net/npm/three@0.170.0/`) using `<script type="importmap">` in `index.html`. No `npm install` or build bundler is required.

\* \*\*OrbitControls\*\*: Imported from `three/addons/controls/OrbitControls.js`.

\* \*\*Local HTTP Server\*\*: Because the project uses ES6 modules (`type="module"`) and loads an external texture (`./assets/textures/wood.jpg`), opening `index.html` directly via `file://` will trigger browser CORS restrictions. You must serve the folder over `http://localhost`.

\* \*\*Supported Browsers\*\*: Any modern WebGL2-compatible browser (Chrome, Edge, Firefox, Safari).



\---



\## Setup \& Run Instructions



1\. \*\*Clone or Download the Repository\*\*

&#x20;  ```bash

&#x20;  git clone <your-github-repository-url>

&#x20;  cd <repository-folder-name>

&#x20;  ```

2\. \*\*Verify Assets\*\*

&#x20;  Ensure the wood texture file exists at `./assets/textures/wood.jpg`.

3\. \*\*Start a Local Server\*\* (choose any one method below):

&#x20;  \* \*\*Option A — VS Code Live Server:\*\*

&#x20;    1. Open the project folder in Visual Studio Code.

&#x20;    2. Install the \*\*Live Server\*\* extension.

&#x20;    3. Right-click `index.html` and select \*\*Open with Live Server\*\*.

&#x20;  \* \*\*Option B — Python HTTP Server:\*\*

&#x20;    ```bash

&#x20;    python -m http.server 8000

&#x20;    ```

&#x20;    Then open `http://localhost:8000` in your browser.

&#x20;  \* \*\*Option C — Node.js `npx serve`:\*\*

&#x20;    ```bash

&#x20;    npx serve .

&#x20;    ```

&#x20;    Then open the local URL shown in your terminal.



\---



\## Controls \& User Interaction



| Input | Action |

| :--- | :--- |

| \*\*`W` / `Up Arrow`\*\* | Move player character forward |

| \*\*`S` / `Down Arrow`\*\* | Move player character backward |

| \*\*`A` / `Left Arrow`\*\* | Rotate player character left |

| \*\*`D` / `Right Arrow`\*\* | Rotate player character right |

| \*\*`Spacebar`\*\* | Roll the bowling ball down the lane toward the pins |

| \*\*`R`\*\* | Reset the bowling ball back to its starting position (`z = 6`) |

| \*\*Left-Click on Bowling Ball\*\* | Raycasting interaction: changes the main bowling ball to a random color |

| \*\*Mouse Left-Drag\*\* | Orbit / rotate the camera around the target |

| \*\*Mouse Right-Drag\*\* | Pan the camera across the scene |

| \*\*Mouse Scroll Wheel\*\* | Zoom camera in and out (clamped between `5` and `30` units) |

| \*\*`C`\*\* | Reset camera position and OrbitControls target to default view |



\---



\## Technical Features Implemented (Phase 1)



\* \*\*Geometries (7 built-in types):\*\* `BoxGeometry`, `SphereGeometry`, `CylinderGeometry`, `LatheGeometry`, `TorusGeometry`, `PlaneGeometry`, and `CircleGeometry`.

\* \*\*Materials (4 types):\*\* `MeshStandardMaterial`, `MeshPhongMaterial`, `MeshLambertMaterial`, and `MeshBasicMaterial`.

\* \*\*Texture Mapping:\*\* External `wood.jpg` texture loaded via `THREE.TextureLoader` with `SRGBColorSpace` and `RepeatWrapping` on the lane and approach area.

\* \*\*Lighting \& Shadows:\*\* `AmbientLight`, shadow-casting `DirectionalLight` (`2048x2048` soft shadow map), and a `SpotLight` (`1024x1024` shadow map) illuminating the 10-pin triangle.

\* \*\*Continuous Animation:\*\* Off-lane floating decorative bowling ball and counter-rotating neon torus rings animated smoothly via `delta` time in `requestAnimationFrame()`.

\* \*\*Raycasting \& Collision:\*\* `THREE.Raycaster` handles mouse clicks on `bowlingBall`, while `THREE.Box3` bounding boxes keep the player inside the room and prevent walking through benches, racks, and props.

