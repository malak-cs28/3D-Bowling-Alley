# 3D Bowling Alley Challenge

**Course:** CSCI452 – 3D Computer Graphics and Visualization (Fall 2026)  
**Institution:** Nile University  
**Phase:** Phase 1 Submission  

An interactive 3D bowling alley environment built with **Three.js (WebGL)**. The application features a neon-lit indoor bowling alley, an articulated third-person player character with collision detection, a 10-pin bowling setup with roll/reset mechanics, continuous decorative animations, dynamic lighting and shadows, and raycasting-based object interaction.

---

## Project Structure

```text
3d-bowling-alley/
├── index.html                  # Main HTML entry point and Three.js ES module import map
├── style.css                   # Full-viewport styling and background configuration
├── main.js                     # Scene, camera, renderer, OrbitControls, lighting, shadows, and render loop
├── environment.js              # Bowling alley room, wood-textured lane, markings, neon lights, benches, and ball rack
├── player.js                   # Articulated 3D character, walking/idle animations, movement, and Box3 collision detection
├── bowling.js                  # Bowling ball with finger holes, 10 composite pins, roll/reset controls, and rotating display
├── interaction.js              # Raycasting click detection for interactive bowling ball color customization
├── assets/
│   └── textures/
│       └── wood.jpg            # External wood grain texture mapped onto the bowling lane and approach area
└── README.md                   # Project documentation, setup guide, and controls
```

---

## Dependencies & Requirements

* **Three.js (`v0.170.0`)**: Loaded directly via ES Module CDN (`https://cdn.jsdelivr.net/npm/three@0.170.0/`) using `<script type="importmap">` in `index.html`. No `npm install` or build bundler is required.
* **OrbitControls**: Imported from `three/addons/controls/OrbitControls.js`.
* **Local HTTP Server**: Because the project uses ES6 modules (`type="module"`) and loads an external texture (`./assets/textures/wood.jpg`), opening `index.html` directly via `file://` will trigger browser CORS restrictions. You must serve the folder over `http://localhost`.
* **Supported Browsers**: Any modern WebGL2-compatible browser (Chrome, Edge, Firefox, Safari).

---

## Setup & Run Instructions

1. **Clone or Download the Repository**
   ```bash
   git clone https://github.com/malak-cs28/3D-Bowling-Alley
   cd https://github.com/malak-cs28/3D-Bowling-Alley
   ```
2. **Verify Assets**
   Ensure the wood texture file exists at `./assets/textures/wood.jpg`.
3. **Start a Local Server** (choose any one method below):
   * **Option A — VS Code Live Server:**
     1. Open the project folder in Visual Studio Code.
     2. Install the **Live Server** extension.
     3. Right-click `index.html` and select **Open with Live Server**.
   * **Option B — Python HTTP Server:**
     ```bash
     python -m http.server 8000
     ```
     Then open `http://localhost:8000` in your browser.
   * **Option C — Node.js `npx serve`:**
     ```bash
     npx serve .
     ```
     Then open the local URL shown in your terminal.

---

## Controls & User Interaction

| Input | Action |
| :--- | :--- |
| **`W` / `Up Arrow`** | Move player character forward |
| **`S` / `Down Arrow`** | Move player character backward |
| **`A` / `Left Arrow`** | Rotate player character left |
| **`D` / `Right Arrow`** | Rotate player character right |
| **`Spacebar`** | Roll the bowling ball down the lane toward the pins |
| **`R`** | Reset the bowling ball back to its starting position (`z = 6`) |
| **Left-Click on Bowling Ball** | Raycasting interaction: changes the main bowling ball to a random color |
| **Mouse Left-Drag** | Orbit / rotate the camera around the target |
| **Mouse Right-Drag** | Pan the camera across the scene |
| **Mouse Scroll Wheel** | Zoom camera in and out (clamped between `5` and `30` units) |
| **`C`** | Reset camera position and OrbitControls target to default view |

---

## Technical Features Implemented (Phase 1)

* **Geometries (6 built-in types):** `BoxGeometry`, `SphereGeometry`, `CylinderGeometry`, `TorusGeometry`, `PlaneGeometry`, and `CircleGeometry`.
* **Materials (4 types):** `MeshStandardMaterial`, `MeshPhongMaterial`, `MeshLambertMaterial`, and `MeshBasicMaterial`.
* **Texture Mapping:** External `wood.jpg` texture loaded via `THREE.TextureLoader` with `SRGBColorSpace` and `RepeatWrapping` on the lane and approach area.
* **Lighting & Shadows:** `AmbientLight`, shadow-casting `DirectionalLight` (`2048x2048` soft shadow map), and a `SpotLight` (`1024x1024` shadow map) illuminating the 10-pin triangle.
* **Continuous Animation:** Off-lane decorative bowling ball and neon `TorusGeometry` ring continuously rotating around both the X and Y axes inside `requestAnimationFrame()`.
* **Raycasting & Collision:** `THREE.Raycaster` handles mouse clicks on `bowlingBall`, while `THREE.Box3` bounding boxes keep the player inside the room and prevent walking through benches, racks, and props.

<img width="1920" height="1080" alt="Screenshot 2026-12-06 120657" src="https://github.com/user-attachments/assets/c5bc24bd-4a03-48fc-95da-cdeaa5b760c4" />
<img width="1920" height="1080" alt="Screenshot 2026-12-06 120711" src="https://github.com/user-attachments/assets/94fd4af0-9378-429a-9071-8e49bae1609c" />
<img width="1917" height="1077" alt="Screenshot 2026-12-06 120803" src="https://github.com/user-attachments/assets/ea95907f-2712-45e2-bf52-95afdcd66ac9" />
<img width="1920" height="1080" alt="Screenshot 2026-12-06 120628" src="https://github.com/user-attachments/assets/3043b180-0177-4e1b-b970-a9b278582f3b" />
