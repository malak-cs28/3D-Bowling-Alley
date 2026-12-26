import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createEnvironment } from './environment.js';
import {
    createPlayer,
    updatePlayer,
    followPlayer,
    controlBall,
    resetAimingStatus,
    isKeyJustPressed,
    clearFrameInputs,
} from './player.js';
import { createBowling, updateBowling } from './bowling.js';
import { setupInteraction } from './interaction.js';


// 1. Scene
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x101426);


// 2. Third-Person Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 5, 12);


// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Enable Shadows
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);


// 4. OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.target.set(0, 1, -5);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.enableRotate = true;
controls.enablePan = false;

// Zoom Limits
controls.minDistance = 5;
controls.maxDistance = 30;

// Prevent camera from going below the floor
controls.maxPolarAngle = Math.PI / 2;

controls.update();


// 5. Reset Camera
window.addEventListener('keydown', function (event) {

    if (event.key.toLowerCase() === 'c') {

        camera.position.set(0, 5, 12);

        controls.target.set(0, 1, -5);

        controls.update();
    }

});


// 6. Ambient Light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.6
);

scene.add(ambientLight);


// 7. Directional Light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 10, 5);

directionalLight.target.position.set(0, 0, -5);

directionalLight.castShadow = true;

// Shadow Quality
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;

// Shadow Camera Area
directionalLight.shadow.camera.left = -15;
directionalLight.shadow.camera.right = 15;
directionalLight.shadow.camera.top = 20;
directionalLight.shadow.camera.bottom = -20;

directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;

directionalLight.shadow.normalBias = 0.02;

scene.add(directionalLight);
scene.add(directionalLight.target);


// 8. Spotlight Above Bowling Pins
const spotLight = new THREE.SpotLight(
    0xffffff,
    80
);

spotLight.position.set(0, 6, -13);

// Direct spotlight towards the pins
spotLight.target.position.set(0, 0, -13);

spotLight.angle = Math.PI / 5;
spotLight.penumbra = 0.4;
spotLight.decay = 2;
spotLight.distance = 20;

spotLight.castShadow = true;

// Spotlight Shadow Quality
spotLight.shadow.mapSize.width = 1024;
spotLight.shadow.mapSize.height = 1024;

spotLight.shadow.camera.near = 0.5;
spotLight.shadow.camera.far = 20;

spotLight.shadow.normalBias = 0.02;

scene.add(spotLight);
scene.add(spotLight.target);


// 9. Create Environment
createEnvironment(scene);


// 10. Create Player
const player = createPlayer(scene);

// 11. Create Bowling Objects
const bowling = createBowling(scene);


// 12. Setup Interaction
setupInteraction(scene, camera, renderer);


// 14. Clock
const clock = new THREE.Clock();

//setting up bowling mode controls
let lanePos = new THREE.Vector3(0, 0, 7);
let aiming = false;

// 15. Animation Loop
function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const oldPosition = player.position.clone();
    const oldRotation = player.rotation.y;


    //Update Bowling Mode Controls
    if (isKeyJustPressed('p') && !aiming) {
        aiming = true;
        player.position.copy(lanePos);
    }
    else if (isKeyJustPressed('p') && aiming) {
        aiming = false;
        resetAimingStatus();
    }
    //because im either aiming or walking normally, not both
    if (aiming) {
        aiming = controlBall(player, delta);
    } else {
        updatePlayer(player, delta);
    }


    followPlayer(camera, controls, player, oldPosition, oldRotation);

    // Update Bowling Objects
    updateBowling(bowling, delta);

    // Update Camera Controls
    controls.update();

    // Render Scene
    renderer.render(scene, camera);

    // inside your game loop, after all input checks
    clearFrameInputs();

}

animate();


// 16. Window Resize
window.addEventListener('resize', function () {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});