
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import {
    createEnvironment,
    createScoreboard,
    updateScoreboard
} from './environment.js';

import {
    createPlayer,
    updatePlayer,
    followPlayer,
    controlBall,
    resetAimingStatus,
    isKeyJustPressed,
    clearFrameInputs,
    getForcePercent,
    isRotationMode,
    animatePlayerThrow,
    getLastForce
} from './player.js';

import {
    createBowling,
    updateBowling,
    startBallRoll,
    animateBallRoll,
    resetPins,
    getFallenPinsCount,
    arePinsSettled
} from './bowling.js';

import { setupInteraction } from './interaction.js';
import { toggleMute, playEffect } from './sound.js';
import { MAX_ROUNDS, MAX_ATTEMPTS, TOTAL_PINS, scoreAttempt } from './scoring.js';


// Game state
let score = 0;
let round = 1;
let attempt = 1;
let previousFallenPins = 0;
let gameOver = false;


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

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);


// Power bar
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
    display: 'none',
    pointerEvents: 'none'
});

const powerBarFill = document.createElement('div');

Object.assign(powerBarFill.style, {
    width: '0%',
    height: '100%',
    backgroundColor: '#00ff88'
});

powerBarContainer.appendChild(powerBarFill);
document.body.appendChild(powerBarContainer);


// 4. OrbitControls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.target.set(0, 1, -5);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

let freeInspection = false;

controls.enableZoom = true;
controls.enableRotate = true;
controls.enablePan = true;

controls.enabled = false;

controls.minDistance = 3;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2;

controls.update();


// 5. Switch Camera Mode
window.addEventListener('keydown', function (event) {

    if (event.repeat) return;

    if (event.key.toLowerCase() === 'm') {
        const muted = toggleMute();
        soundButton.textContent = muted ? 'Sound off · M' : 'Sound on · M';
    }

    if (event.key.toLowerCase() === 'v' && !gameOver && !aiming && !throwing) {

        freeInspection = !freeInspection;
        controls.enabled = freeInspection;

        console.log(
            freeInspection ? 'Inspection Mode' : 'Gameplay Mode'
        );
    }

    if (event.key.toLowerCase() === 'c' && !gameOver) {

        freeInspection = false;
        controls.enabled = false;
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

directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;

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
spotLight.target.position.set(0, 0, -13);

spotLight.angle = Math.PI / 5;
spotLight.penumbra = 0.4;
spotLight.decay = 2;
spotLight.distance = 20;

spotLight.castShadow = true;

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


// 13. Clock
const clock = new THREE.Clock();


// Bowling states
const lanePos = new THREE.Vector3(0, 0, 7);

let aiming = false;
let throwing = false;
let rolling = false;
let settling = false;

let randomColor = new THREE.Color().setHSL(
    Math.random(), 0.7, 0.5
);


// 14. Update Power Bar
function updatePowerBar(isAiming) {

    if (isAiming) {

        const percent = getForcePercent();

        powerBarContainer.style.display = 'block';
        powerBarFill.style.width = `${percent * 100}%`;

        if (percent < 0.5) {
            powerBarFill.style.backgroundColor = '#00ff88';
        } else if (percent < 0.85) {
            powerBarFill.style.backgroundColor = '#ffd000';
        } else {
            powerBarFill.style.backgroundColor = '#ff3b3b';
        }

    } else {

        powerBarContainer.style.display = 'none';
        powerBarFill.style.width = '0%';
    }
}


// 15. Create Scoreboard
const scoreboard = createScoreboard(scene);

updateScoreboard(scoreboard, score, round, attempt);


// 16. Gameplay Instructions
const instructions = document.createElement('div');

Object.assign(instructions.style, {
    position: 'fixed',
    top: '20px',
    left: '20px',
    padding: '14px 18px',
    backgroundColor: 'rgba(10, 14, 30, 0.85)',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    fontSize: '13px',
    lineHeight: '1.8',
    border: '1px solid #555b80',
    borderRadius: '10px',
    pointerEvents: 'none',
    zIndex: '10'
});

instructions.innerHTML = `
    <strong style="color:#b9a7ff">BOWLING CONTROLS</strong><br>
    WASD - Walk<br>
    P - Enter / Exit Aiming<br>
    A / D - Adjust Position<br>
    R - Toggle Rotation<br>
    Hold Space - Charge Power<br>
    Release Space - Throw<br>
    V - Inspection Camera<br>
    C - Gameplay Camera<br>
    Click a ball - Change color<br>
    M - Toggle sound
`;

document.body.appendChild(instructions);
instructions.id = 'controls-panel';

const soundButton = document.createElement('button');
soundButton.id = 'sound-toggle';
soundButton.textContent = 'Sound on · M';
soundButton.addEventListener('click', () => {
    const muted = toggleMute();
    soundButton.textContent = muted ? 'Sound off · M' : 'Sound on · M';
});
document.body.appendChild(soundButton);

const scoreHUD = document.createElement('div');
scoreHUD.id = 'score-hud';
document.body.appendChild(scoreHUD);
function refreshScoreHUD() {
    scoreHUD.textContent = `Score ${score}/${MAX_ROUNDS * TOTAL_PINS}  |  Round ${round}/${MAX_ROUNDS}  |  Throw ${attempt}/${MAX_ATTEMPTS}`;
}
refreshScoreHUD();


// 17. Game Status Message
const statusMessage = document.createElement('div');

Object.assign(statusMessage.style, {
    position: 'fixed',
    top: '25px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '12px 24px',
    backgroundColor: 'rgba(10, 14, 30, 0.9)',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    fontSize: '18px',
    fontWeight: 'bold',
    textAlign: 'center',
    border: '1px solid #8b5cf6',
    borderRadius: '10px',
    pointerEvents: 'none',
    zIndex: '10'
});

document.body.appendChild(statusMessage);
statusMessage.id = 'game-status';
statusMessage.setAttribute('role', 'status');

function showStatus(message) {
    if (statusMessage.textContent !== message) statusMessage.textContent = message;
}

showStatus('Round 1 | Attempt 1 - Press P to aim');


// 18. Game Over Screen
const gameOverScreen = document.createElement('div');

Object.assign(gameOverScreen.style, {
    position: 'fixed',
    inset: '0',
    backgroundColor: 'rgba(5, 8, 20, 0.85)',
    display: 'none',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif',
    zIndex: '100'
});

const gameOverTitle = document.createElement('h1');

gameOverTitle.textContent = 'GAME OVER';

Object.assign(gameOverTitle.style, {
    fontSize: '48px',
    color: '#b9a7ff',
    marginBottom: '15px'
});

const finalScoreText = document.createElement('h2');

Object.assign(finalScoreText.style, {
    fontSize: '30px',
    marginBottom: '10px'
});

const gameOverMessage = document.createElement('p');

Object.assign(gameOverMessage.style, {
    fontSize: '18px',
    color: '#ccccdd',
    marginBottom: '25px'
});

const restartButton = document.createElement('button');

restartButton.textContent = 'Play Again';

Object.assign(restartButton.style, {
    padding: '14px 35px',
    fontSize: '18px',
    fontWeight: 'bold',
    backgroundColor: '#7c3aed',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
});

const restartHint = document.createElement('p');

restartHint.textContent = 'Or press N to restart';

Object.assign(restartHint.style, {
    fontSize: '14px',
    color: '#aaaabb'
});

gameOverScreen.appendChild(gameOverTitle);
gameOverScreen.appendChild(finalScoreText);
gameOverScreen.appendChild(gameOverMessage);
gameOverScreen.appendChild(restartButton);
gameOverScreen.appendChild(restartHint);

document.body.appendChild(gameOverScreen);


// 19. End Game
function endGame() {

    gameOver = true;

    aiming = false;
    throwing = false;
    rolling = false;
    settling = false;

    updatePowerBar(false);

    finalScoreText.textContent =
        `Final Score: ${score} / ${MAX_ROUNDS * TOTAL_PINS}`;

    if (score === MAX_ROUNDS * TOTAL_PINS) {
        gameOverMessage.textContent = 'Perfect Game!';
    } else if (score >= 20) {
        gameOverMessage.textContent = 'Great Bowling!';
    } else {
        gameOverMessage.textContent = 'Try Again and Beat Your Score!';
    }

    showStatus('Game Over');

    gameOverScreen.style.display = 'flex';
    refreshScoreHUD();
}


// 20. Restart Game
function restartGame() {

    if (!gameOver) return;

    score = 0;
    round = 1;
    attempt = 1;
    previousFallenPins = 0;

    gameOver = false;

    aiming = false;
    throwing = false;
    rolling = false;
    settling = false;

    resetPins();
    resetAimingStatus();

    player.position.copy(lanePos);
    player.rotation.set(0, 0, 0);

    player.userData.ball.visible = false;

    freeInspection = false;
    controls.enabled = false;

    updatePowerBar(false);

    updateScoreboard(
        scoreboard,
        score,
        round,
        attempt
    );

    gameOverScreen.style.display = 'none';
    refreshScoreHUD();

    showStatus('Round 1 | Attempt 1 - Press P to aim');

    followPlayer(camera, controls, player);
}

restartButton.addEventListener('click', restartGame);

window.addEventListener('keydown', function (event) {

    if (event.repeat) return;

    if (event.key.toLowerCase() === 'n' && gameOver) {
        restartGame();
    }
});


// 21. Scoring and Round Management
function finishAttempt() {
    const result = scoreAttempt(
        { score, round, attempt, previousFallenPins },
        getFallenPinsCount()
    );

    console.log(`Round ${round}, Attempt ${attempt}: ${result.resultMessage} | Total Score: ${result.score}`);
    ({ score, round, attempt, previousFallenPins } = result);

    // Reset the pin deck only when starting a new round.
    if (result.resetPins) resetPins();

    updateScoreboard(scoreboard, score, round, attempt);
    refreshScoreHUD();

    if (result.gameOver) {
        endGame();
        return;
    }
    showStatus(`${result.resultMessage} | Press P for next throw`);
}


// 22. Animation Loop
function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05); // avoid large jumps after a tab stalls

    // Gameplay Mode
    if (!freeInspection || rolling || settling) {

        // Enter or exit aiming mode
        if (
            !throwing &&
            !rolling &&
            !settling &&
            !gameOver &&
            !freeInspection
        ) {

            if (isKeyJustPressed('p') && !aiming) {

                aiming = true;

                player.position.copy(lanePos);
                // Neutral stance before aiming, regardless of the last walk frame.
                for (const limb of [player.userData.leftLeg, player.userData.rightLeg, player.userData.leftArm, player.userData.rightArm]) limb.rotation.set(0, 0, 0);
                player.rotation.set(0, 0, 0);

                randomColor = new THREE.Color().setHSL(
                    Math.random(), 0.7, 0.5
                );

                showStatus(
                    `Round ${round} | Attempt ${attempt} - Aiming`
                );

            } else if (isKeyJustPressed('p') && aiming) {

                aiming = false;

                resetAimingStatus();

                player.userData.ball.visible = false;

                showStatus(
                    `Round ${round} | Attempt ${attempt} - Press P to aim`
                );
            }
        }

        // Aiming state
        if (aiming) {

            aiming = controlBall(
                player,
                delta,
                randomColor
            );

            updatePowerBar(aiming);
            if (aiming) showStatus(isRotationMode() ? 'Aiming: rotate with A/D · R to slide' : 'Aiming: slide with A/D · R to rotate');

            if (!aiming) {

                throwing = true;

                showStatus('Throwing...');
            }

        // Throwing state
        } else if (throwing) {

            updatePowerBar(false);

            throwing = animatePlayerThrow(
                player,
                delta
            );

            if (!throwing) {

                startBallRoll(
                    player,
                    getLastForce(),
                    randomColor
                );

                rolling = true;
                playEffect('release');

                showStatus('Ball rolling...');
            }

        // Rolling state
        } else if (rolling) {

            rolling = animateBallRoll(delta);

            if (!rolling) {

                settling = true;

                showStatus('Waiting for pins...');
            }

        // Wait for pin physics to finish
        } else if (settling) {

            if (arePinsSettled()) {

                settling = false;

                finishAttempt();
            }

        // Normal player movement
        } else if (!gameOver && !freeInspection) {

            updatePowerBar(false);

            updatePlayer(player, delta);
        }

        if (!freeInspection) followPlayer(camera, controls, player);

    // Free Inspection Mode
    } else {

        updatePowerBar(false);

    }
    if (freeInspection) controls.update();

    // Continuous bowling animations and pin physics
    updateBowling(bowling, delta);

    // Keep camera inside the room
    camera.position.x = THREE.MathUtils.clamp(
        camera.position.x, -5.5, 5.5
    );

    camera.position.y = THREE.MathUtils.clamp(
        camera.position.y, 0.2, 6.3
    );

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z, -18.5, 14.5
    );

    // Keep camera target inside the room
    controls.target.x = THREE.MathUtils.clamp(
        controls.target.x, -5.5, 5.5
    );

    controls.target.y = THREE.MathUtils.clamp(
        controls.target.y, 0.2, 6.3
    );

    controls.target.z = THREE.MathUtils.clamp(
        controls.target.z, -18.5, 14.5
    );

    camera.lookAt(controls.target);

    renderer.render(scene, camera);

    clearFrameInputs();
}

animate();


// 23. Window Resize
window.addEventListener('resize', function () {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
