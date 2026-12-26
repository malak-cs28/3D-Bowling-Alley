import * as THREE from 'three';

const BALL_RADIUS = 0.25;
const PIN_START_Z = -13;
const PIN_SPACING = 0.65;
const LANE_END_Z = -16.5;

const LANE_HALF_WIDTH = 2.0;
const GUTTER_CENTER_X = 2.25;
const GUTTER_TOP_Y = -0.2;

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
let elapsedTime = 0;

const ballVelocity = new THREE.Vector3();
let inGutter = false;

export function createBowling(scene) {
    const bowling = new THREE.Group();
    bowling.name = 'bowlingGroup';

    // 1. Main bowling ball (hidden until thrown by the player)
    ball = createBall();
    bowling.add(ball);

    // 2. Ten bowling pins arranged in a 1-2-3-4 triangle
    pins = createPinsFormation(bowling);

    // 3. Decorative rotating bowling display (off-lane)
    decoDisplay = createDecorativeDisplay();
    bowling.add(decoDisplay);

    scene.add(bowling);
    return bowling;
}

function createBall() {
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
    const ballMat = new THREE.MeshPhongMaterial({
        color: COLORS.ball,
        specular: 0x555555,
        shininess: 90
    });

    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.name = 'bowlingBall';
    ballMesh.castShadow = true;
    ballMesh.visible = false;

    addFingerHoles(ballMesh, BALL_RADIUS, 0.022);

    return ballMesh;
}

function addFingerHoles(parentBall, radius, holeRadius) {
    const holeGeo = new THREE.CylinderGeometry(holeRadius, holeRadius, 0.008, 16);
    const holeMat = new THREE.MeshStandardMaterial({
        color: COLORS.ballHole,
        roughness: 0.9
    });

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
        hole.raycast = () => { };
        parentBall.add(hole);
    }
}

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

function createPinsFormation(parentGroup) {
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
        new THREE.TorusGeometry(0.54, 0.03, 16, 48),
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

export function updateBowling(bowling, delta) {
    elapsedTime += delta;

    if (decoDisplay) {
        decoDisplay.rotation.y += 1.2 * delta;
        decoDisplay.position.y = 1.8 + Math.sin(elapsedTime * 2) * 0.12;
    }
    if (decoOuterRing) {
        decoOuterRing.rotation.z -= 1.8 * delta;
    }
}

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

        ball.position.x = Math.sign(ball.position.x) * GUTTER_CENTER_X;
        ball.position.y = GUTTER_TOP_Y + BALL_RADIUS;

        const speed = ballVelocity.length();
        ballVelocity.set(0, 0, -speed);
    }

    // Stop when it reaches the end of the lane
    if (ball.position.z <= LANE_END_Z) {
        ball.visible = false;
        return false;
    }

    return true;
}