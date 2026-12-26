import * as THREE from 'three';

// Shared scene contract constants (Team 4 Phase 1 Guide)
//const BALL_START = { x: 0, y: 0.45, z: 6 };
const BALL_RADIUS = 0.25;
const PIN_START_Z = -13;
const PIN_SPACING = 0.65;
//const ROLL_SPEED = 9;
const LANE_END_Z = -16.5;

// Palette colors
const COLORS = {
    ball: 0xd62839,
    ballHole: 0x161925,
    pinWhite: 0xf4f4f4,
    pinRed: 0xd62839,
    accent: 0x7c3aed
};

// Module state
let ball = null;
let pins = [];
let decoDisplay = null;
let decoOuterRing = null;
//let isRolling = false;
let elapsedTime = 0;
//let controlsBound = false;

/**
 * Creates all bowling objects (ball, 10 pins, decorative display) and binds keyboard controls.
 * @param {THREE.Scene} scene
 * @returns {THREE.Group}
 */
export function createBowling(scene) {
    const bowling = new THREE.Group();
    bowling.name = 'bowlingGroup';

    // 1. Main bowling ball (named 'bowlingBall' with its own material for raycasting)
    ball = createBall();
    bowling.add(ball);

    // 2. Ten bowling pins arranged in a 1-2-3-4 triangle
    pins = createPinsFormation(bowling);

    // 3. Decorative rotating bowling display (permanent animation, off-lane)
    decoDisplay = createDecorativeDisplay();
    bowling.add(decoDisplay);

    // 4. Keyboard controls (Space = roll, B = reset)
    //setupControls();

    scene.add(bowling);
    return bowling;
}

/**
 * Builds the main bowling ball mesh with finger holes.
 */
function createBall() {
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
    const ballMat = new THREE.MeshPhongMaterial({
        color: COLORS.ball,
        specular: 0x555555,
        shininess: 90
    });

    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.name = 'bowlingBall';
    //ballMesh.position.set(BALL_START.x, BALL_START.y, BALL_START.z);
    ballMesh.castShadow = true;
    ballMesh.visible = false; // Hide the ball until the player rolls it

    // Add three finger holes so rolling rotation is clearly visible
    addFingerHoles(ballMesh, BALL_RADIUS, 0.022);

    return ballMesh;
}

/**
 * Attaches three dark finger holes to a spherical ball mesh without blocking raycasts on the ball.
 */
function addFingerHoles(parentBall, radius, holeRadius) {
    const holeGeo = new THREE.CylinderGeometry(holeRadius, holeRadius, 0.008, 16);
    const holeMat = new THREE.MeshStandardMaterial({
        color: COLORS.ballHole,
        roughness: 0.9
    });

    // Two finger holes and one thumb hole on the upper surface
    const holeDirs = [
        new THREE.Vector3(-0.18, 0.94, 0.28).normalize(),
        new THREE.Vector3(0.18, 0.94, 0.28).normalize(),
        new THREE.Vector3(0.0, 0.88, -0.47).normalize()
    ];

    const up = new THREE.Vector3(0, 1, 0);
    for (const dir of holeDirs) {
        const hole = new THREE.Mesh(holeGeo, holeMat);
        hole.position.copy(dir).multiplyScalar(radius - 0.001);
        hole.quaternion.setFromUnitVectors(up, dir);
        // Let clicks pass through to the parent 'bowlingBall' mesh
        hole.raycast = () => {};
        parentBall.add(hole);
    }
}

/**
 * Builds a single bowling pin using LatheGeometry for a realistic curved silhouette.
 * Base sits flat at local y = 0.
 */
function createPin(geometries, materials) {
    const pin = new THREE.Group();

    const body = new THREE.Mesh(geometries.body, materials.white);
    body.castShadow = true;

    const lowerStripe = new THREE.Mesh(geometries.lowerStripe, materials.red);
    lowerStripe.position.y = 0.5175;
    lowerStripe.castShadow = true;

    const upperStripe = new THREE.Mesh(geometries.upperStripe, materials.red);
    upperStripe.position.y = 0.5625;
    upperStripe.castShadow = true;

    pin.add(body, lowerStripe, upperStripe);
    return pin;
}

/**
 * Creates 10 bowling pins in rows of 1, 2, 3, and 4 starting at (0, 0, -13).
 */
function createPinsFormation(parentGroup) {
    // Smooth bowling pin silhouette (height 0.78, max radius 0.135, flat base at y = 0)
    const pinProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.085, 0.0),
        new THREE.Vector2(0.115, 0.12),
        new THREE.Vector2(0.135, 0.26),
        new THREE.Vector2(0.12, 0.38),
        new THREE.Vector2(0.072, 0.50),
        new THREE.Vector2(0.062, 0.58),
        new THREE.Vector2(0.088, 0.68),
        new THREE.Vector2(0.072, 0.75),
        new THREE.Vector2(0.0, 0.78)
    ];

    const sharedGeometries = {
        body: new THREE.LatheGeometry(pinProfile, 24),
        lowerStripe: new THREE.CylinderGeometry(0.07, 0.0735, 0.025, 24),
        upperStripe: new THREE.CylinderGeometry(0.0645, 0.0675, 0.025, 24)
    };

    const sharedMaterials = {
        white: new THREE.MeshStandardMaterial({
            color: COLORS.pinWhite,
            roughness: 0.25,
            metalness: 0.05
        }),
        red: new THREE.MeshStandardMaterial({
            color: COLORS.pinRed,
            roughness: 0.3,
            metalness: 0.05
        })
    };

    const createdPins = [];
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c <= r; c++) {
            const x = (c - r / 2) * PIN_SPACING;
            const z = PIN_START_Z - r * PIN_SPACING;
            const pin = createPin(sharedGeometries, sharedMaterials);
            pin.position.set(x, 0, z);
            parentGroup.add(pin);
            createdPins.push(pin);
        }
    }

    return createdPins;
}

/**
 * Builds an off-lane floating decorative bowling ball with neon rings for continuous animation.
 */
function createDecorativeDisplay() {
    const display = new THREE.Group();
    display.position.set(-3.5, 1.8, -4);

    const decoSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 32, 32),
        new THREE.MeshStandardMaterial({
            color: COLORS.accent,
            roughness: 0.25,
            metalness: 0.5
        })
    );
    decoSphere.castShadow = true;
    addFingerHoles(decoSphere, 0.38, 0.032);

    const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(.54, 0.03, 16, 48),
        new THREE.MeshBasicMaterial({ color: COLORS.pinWhite })
    );
    innerRing.rotation.x = Math.PI / 3;

    decoOuterRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.02, 16, 48),
        new THREE.MeshBasicMaterial({ color: COLORS.accent })
    );
    decoOuterRing.rotation.x = -Math.PI / 3;
    decoOuterRing.rotation.y = Math.PI / 4;

    display.add(decoSphere, innerRing, decoOuterRing);
    return display;
}

/**
 * Binds keyboard controls for rolling (Space) and resetting (B).
 */
//function setupControls() {
//    if (controlsBound) return;
//    controlsBound = true;

//    window.addEventListener('keydown', (event) => {
//        if (event.code === 'Space') {
//            event.preventDefault();
//            if (ball && ball.position.z > LANE_END_Z) {
//                isRolling = true;
//            }
//        } else if (event.key.toLowerCase() === 'r') {
//            resetBall();
//        }
//    });
//}

/**
 * Resets the bowling ball back to its starting position and stops rolling.
 */
//function resetBall() {
//    if (!ball) return;
//    isRolling = false;
//    ball.position.set(BALL_START.x, BALL_START.y, BALL_START.z);
//    ball.rotation.set(0, 0, 0);
//}

/**
 * Updates bowling animations every frame using delta time (seconds).
 * @param {THREE.Group} bowling
 * @param {number} delta
 */
export function updateBowling(bowling, delta) {
    elapsedTime += delta;

    // Permanent animation: decorative display spins and gently hovers
    if (decoDisplay) {
        decoDisplay.rotation.y += 1.2 * delta;
        decoDisplay.position.y = 1.8 + Math.sin(elapsedTime * 2) * 0.12;
    }
    if (decoOuterRing) {
        decoOuterRing.rotation.z -= 1.8 * delta;
    }

    // Roll the ball toward -Z and rotate around X to match travel
    //if (isRolling && ball) {
    //    const distance = ROLL_SPEED * delta;
    //    ball.position.z -= distance;
    //    ball.rotation.x -= distance / BALL_RADIUS;

    //    if (ball.position.z <= LANE_END_Z) {
    //        ball.position.z = LANE_END_Z;
    //        isRolling = false;
    //    }
    //}
}
/////////////////
const LANE_HALF_WIDTH = 2.0;
const GUTTER_CENTER_X = 2.25;
const GUTTER_TOP_Y = -0.2;

const ballVelocity = new THREE.Vector3();
let inGutter = false;
export function startBallRoll(player, force, color) {
    if (!ball) return;
    inGutter = false;
    const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
    );

    ball.position.set(
        player.position.x + dir.x * 0.7,
        BALL_RADIUS,
        player.position.z + dir.z * 0.7
    );
    ball.rotation.set(0, 0, 0);
    if (color) ball.material.color.copy(color);
    ball.visible = true;

    const speed = Math.max(4, force * 1.6);
    ballVelocity.copy(dir).multiplyScalar(speed);
}

export function animateBallRoll(delta) {
    if (!ball) return false;

    ball.position.addScaledVector(ballVelocity, delta);
    ball.rotation.x -= (ballVelocity.length() * delta) / BALL_RADIUS;

    // Detect entering the left or right gutter
    if (!inGutter && Math.abs(ball.position.x) > LANE_HALF_WIDTH) {
        inGutter = true;

        // Snap to gutter center and drop down onto the gutter surface
        ball.position.x = Math.sign(ball.position.x) * GUTTER_CENTER_X;
        ball.position.y = GUTTER_TOP_Y + BALL_RADIUS;

        // Redirect velocity straight down the gutter (-Z)
        const speed = ballVelocity.length();
        ballVelocity.set(0, 0, -speed);
    }

    // Stop when it reaches the end of the lane
    if (ball.position.z <= LANE_END_Z) {
        ball.visible = false;
        return false; // done rolling -> unfreezes player in main.js
    }
    return true; // still rolling
}