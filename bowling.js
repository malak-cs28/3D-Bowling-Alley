import * as THREE from 'three';
import { playEffect, setRollingSound } from './sound.js';
const PIN_RADIUS = 0.135;
const BALL_RADIUS = 0.25;
const PIN_START_Z = -13;
const PIN_SPACING = 0.65;
const LANE_END_Z = -17;
const PIT_END_Z = -18.55;
const PHYSICS_STEP = 1 / 120;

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
let ballCurve = 0;
let fallingIntoPit = false;
let pitFallVelocity = 0;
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
    ballMesh.userData.colorSelectable = true;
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
            pin.userData = {
                startPos: new THREE.Vector3(x, 0, z),
                hit: false,
                velX: 0,
                velZ: 0,
                fallAngle: 0,
                fallSpeed: 0,
                fallAxis: new THREE.Vector3(-1, 0, 0)
            };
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
    decoSphere.name = 'displayBall';
    decoSphere.userData.colorSelectable = true;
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
function knockPin(pin, dirX, dirZ, impactSpeed) {
    const data = pin.userData;
    data.hit = true;
    playEffect('pin', Math.min(1, impactSpeed / 7));

    // Add slight random angle scatter (about 14 degrees) and speed variation
    const angle = Math.atan2(dirZ, dirX) + (Math.random() - 0.5) * 0.5;
    const speed = impactSpeed * (0.8 + Math.random() * 0.4);

    data.velX = Math.cos(angle) * speed;
    data.velZ = Math.sin(angle) * speed;
    data.fallSpeed = Math.min(7.5, Math.max(2.5, speed * 1.1));

    // Tip the pin in the direction of travel: up cross dir = (dirZ, 0, -dirX)
    data.fallAxis.set(data.velZ, 0, -data.velX).normalize();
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
    // Small time steps prevent fast pins from skipping collision checks.
    const steps = Math.max(1, Math.ceil(delta / PHYSICS_STEP));
    for (let i = 0; i < steps; i++) updatePins(delta / steps);
}

function updatePins(delta) {
    for (const pin of pins) {
        const data = pin.userData;
        if (!data.hit) continue;

        const speed = Math.hypot(data.velX, data.velZ);

        // Tip the pin along its own impact axis
        if (data.fallAngle < Math.PI / 2) {
            data.fallAngle = Math.min(data.fallAngle + data.fallSpeed * delta, Math.PI / 2);
            pin.setRotationFromAxisAngle(data.fallAxis, data.fallAngle);
            pin.position.y = (data.fallAngle / (Math.PI / 2)) * PIN_RADIUS;
        }

        // Slide pin with friction until it settles
        if (speed > 0.05) {
            pin.position.x += data.velX * delta;
            pin.position.z += data.velZ * delta;

            // Keep pins inside the lane/gutter bounds and before the back wall
            pin.position.x = THREE.MathUtils.clamp(pin.position.x, -2.35, 2.35);
            pin.position.z = Math.max(pin.position.z, LANE_END_Z - 0.5);

            const damping = Math.exp(-3.5 * delta);
            data.velX *= damping;
            data.velZ *= damping;

            // Chain reaction: only knock neighbors if this pin still has enough momentum
            if (speed > 1.4) {
                for (const other of pins) {
                    if (other === pin || other.userData.hit) continue;

                    const dx = other.position.x - pin.position.x;
                    const dz = other.position.z - pin.position.z;
                    const d = Math.hypot(dx, dz);

                    if (d < PIN_RADIUS * 2.1) {
                        knockPin(other, dx, dz, speed * 0.6);
                        // Lose momentum after hitting another pin
                        data.velX *= 0.5;
                        data.velZ *= 0.5;
                    }
                }
            }
        }
    }
}

export function startBallRoll(player, force, color) {
    if (!ball) return;

    inGutter = false;
    fallingIntoPit = false;
    pitFallVelocity = 0;
    // Random left (-1) or right (+1) curve, scaled by throw force
    const curveDir = Math.random() < 0.5 ? -1 : 1;
    const forceFactor = force / 10; // 0 to 1
    ballCurve = curveDir * (0.25 + Math.random() * 0.45) * forceFactor;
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
    setRollingSound(true);
}

export function animateBallRoll(delta) {
    if (!ball || !ball.visible) return false;
    const steps = Math.max(1, Math.ceil(delta / PHYSICS_STEP));
    for (let i = 0; i < steps; i++) {
        if (!stepBall(delta / steps)) return false;
    }
    return true;
}

function stepBall(delta) {
    // Let the ball visibly drop into the recessed pit beyond the lane.
    if (fallingIntoPit) {
        pitFallVelocity += 9.8 * delta;
        ball.position.y -= pitFallVelocity * delta;
        ball.position.z = Math.max(PIT_END_Z, ball.position.z - 2 * delta);
        if (ball.position.y <= -0.6) {
            ball.visible = false;
            playEffect('pit');
            setRollingSound(false);
            return false;
        }
        return true;
    }
    if (!inGutter) {
        ballVelocity.x += ballCurve * delta;
    }
    ball.position.addScaledVector(ballVelocity, delta);
    const ballSpeed = ballVelocity.length();

    // Gutter throws cannot score.
    for (const pin of pins) {
        if (inGutter || Math.abs(ball.position.x) > LANE_HALF_WIDTH || pin.userData.hit) continue;

        const dx = pin.position.x - ball.position.x;
        const dz = pin.position.z - ball.position.z;
        const distance = Math.hypot(dx, dz);

        if (distance < BALL_RADIUS + PIN_RADIUS) {
            // Blend push-away vector with the ball's forward direction
            const nx = dx / (distance || 1);
            const nz = dz / (distance || 1);
            const dirX = nx * 0.65 + (ballVelocity.x / ballSpeed) * 0.35;
            const dirZ = nz * 0.65 + (ballVelocity.z / ballSpeed) * 0.35;

            knockPin(pin, dirX, dirZ, ballSpeed * 0.5);

            // Ball loses a bit of speed on each impact (slow throws lose steam)
            ballVelocity.multiplyScalar(0.92);
        }
    }
    // Rotate around the world-space axis perpendicular to the actual travel direction.
    const axis = new THREE.Vector3(ballVelocity.z, 0, -ballVelocity.x).normalize();
    ball.rotateOnWorldAxis(axis, ballVelocity.length() * delta / BALL_RADIUS);

    // Detect entering the left or right gutter
    if (!inGutter && Math.abs(ball.position.x) > LANE_HALF_WIDTH) {
        inGutter = true;
        ballCurve = 0;
        ball.position.x = Math.sign(ball.position.x) * GUTTER_CENTER_X;
        ball.position.y = GUTTER_TOP_Y + BALL_RADIUS;

        const speed = ballVelocity.length();
        ballVelocity.set(0, 0, -speed);
    }

    // Stop when it reaches the end of the lane
    if (ball.position.z <= LANE_END_Z) {
        fallingIntoPit = true;
        setRollingSound(false);
    }

    return true;
}
export function resetPins() {
    for (const pin of pins) {
        pin.position.copy(pin.userData.startPos);
        pin.quaternion.identity();
        pin.userData.hit = false;
        pin.userData.velX = 0;
        pin.userData.velZ = 0;
        pin.userData.fallAngle = 0;
        pin.userData.fallSpeed = 0;
    }
}
export function getFallenPinsCount() {
    return pins.filter((pin) => pin.userData.hit).length;
}

// Check if all knocked pins have finished moving
export function arePinsSettled() {
    return pins.every((pin) => {
        const data = pin.userData;

        if (!data.hit) return true;

        const speed = Math.hypot(data.velX, data.velZ);

        return data.fallAngle >= Math.PI / 2
            && speed <= 0.05;
    });
}