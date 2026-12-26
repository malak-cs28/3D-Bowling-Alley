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
    getForcePercent,
    animatePlayerThrow,
    getLastForce
} from './player.js';
import {
    createBowling,
    updateBowling,
    startBallRoll,
    animateBallRoll
} from './bowling.js';
import { setupInteraction } from './interaction.js';


// 1. Scene
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x101426);


// 2. Third-Person Camera perspective
const camera = new THREE.PerspectiveCamera(
    60, //fov
    window.innerWidth / window.innerHeight, //ratio
    0.1, //near cilpping
    1000 //far clipping
);

camera.position.set(0, 5, 12);


// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true //smooth edges
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Enable Shadows
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

//adding force bar, only visible in aim mode
const powerBarContainer = document.createElement('div');
Object.assign(powerBarContainer.style, {
    position: 'fixed',
    bottom: '40px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '260px',
    height: '20px',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    border: '2px solid #ffffff',
    borderRadius: '10px',
    overflow: 'hidden',
    display: 'none', // hidden when not aiming
    pointerEvents: 'none',
});

const powerBarFill = document.createElement('div');
Object.assign(powerBarFill.style, {
    width: '0%',
    height: '100%',
    backgroundColor: '#00ff88',
});

powerBarContainer.appendChild(powerBarFill);
document.body.appendChild(powerBarContainer);

// 4. OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.target.set(0, 1, -5);

//smooth movement
controls.enableDamping = true;
controls.dampingFactor = 0.05;


//mouse movement
controls.enableZoom = true;
controls.enableRotate = true;
controls.enablePan = true;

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
let throwing = false;
let rolling = false;

let randomColor = new THREE.Color().setHSL(Math.random(), 0.7, 0.5);

// 15. Animation Loop
function updatePowerBar(isAiming)
{
    if (isAiming) {
    const percent = getForcePercent(); // 0 to 1
    powerBarContainer.style.display = 'block';
    powerBarFill.style.width = `${percent * 100}%`;

    // Color shifts green -> yellow -> red as force increases
    if (percent < 0.5) {
        powerBarFill.style.backgroundColor = '#00ff88';
    }
    else if (percent < 0.85) {
        powerBarFill.style.backgroundColor = '#ffd000';
    }
    else {
        powerBarFill.style.backgroundColor = '#ff3b3b';
        }
    }
    else {
        powerBarContainer.style.display = 'none';
        powerBarFill.style.width = '0%';
    }
}
function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const oldPosition = player.position.clone();
    const oldRotation = player.rotation.y;


    //Update Bowling Mode Controls
    if(!throwing && !rolling)
    { 
        if (isKeyJustPressed('p') && !aiming) {
            aiming = true;
            player.position.copy(lanePos);
            player.rotation.set(0, 0, 0);
            randomColor = new THREE.Color().setHSL(Math.random(), 0.7, 0.5);
        }
        else if (isKeyJustPressed('p') && aiming) {
            aiming = false;
            resetAimingStatus();
            player.userData.ball.visible = false;
        }
    }
    //because im either aiming or walking normally, not both
    if (aiming)
    {
        aiming = controlBall(player, delta, randomColor);
        updatePowerBar(true);
        if (!aiming) {
            throwing = true;
        }
    }
    else if (throwing)
    {
        updatePowerBar(false);
        throwing = animatePlayerThrow(player, delta);
        if (!throwing)
        {
            startBallRoll(player, getLastForce(), randomColor);
            rolling = true;
        }
    }
    else if (rolling)
    {
        rolling = animateBallRoll(delta);
    }
    else
    {

        updatePowerBar(false);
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