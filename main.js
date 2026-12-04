
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createEnvironment } from './environment.js';
import { createPlayer, updatePlayer } from './player.js';
import { createBowling, updateBowling } from './bowling.js';
import { setupInteraction } from './interaction.js';


// 1. Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101426);


// 2. Camera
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
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);


// 4. OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.target.set(0, 1, -5);
controls.enableDamping = true;


// 5. Ambient Light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.6
);

scene.add(ambientLight);


// 6. Directional Light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(5, 10, 5);
directionalLight.castShadow = true;

scene.add(directionalLight);


// 7. Create Environment
createEnvironment(scene);


// 8. Create Player
const player = createPlayer(scene);


// 9. Create Bowling Objects
const bowling = createBowling(scene);


// 10. Setup Interaction
setupInteraction(scene, camera, renderer);


// 11. Temporary Test Cube
//const geometry = new THREE.BoxGeometry(1, 1.25, 1);

//const material = new THREE.MeshStandardMaterial({
//    color: 0x7c3aed
//});

//const cube = new THREE.Mesh(geometry, material);

//cube.position.set(0, 1, 7);

//scene.add(cube);


// 12. Clock
const clock = new THREE.Clock();


// 13. Animation Loop
function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    //cube.rotation.y += 0.01;

    updatePlayer(player, delta);

    updateBowling(bowling, delta);

    controls.update();

    renderer.render(scene, camera);
}

animate();


// 14. Window Resize
window.addEventListener('resize', function () {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});
