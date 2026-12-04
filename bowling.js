import * as THREE from 'three';

// Shared scene contract settings
const BALL_START = { x: 0.65, y: 0.25, z: 6 };
const BALL_RADIUS = 0.25;
const PIN_START_Z = -13;
const PIN_SPACING = 0.65;
const ROLL_SPEED = 9;
const LANE_END_Z = -16.5;

// Module state
let ball = null;
let decoBall = null;
let isRolling = false;

export function createBowling(scene) {
    const bowling = new THREE.Group();

    // 1. Main bowling ball (own material so clicking only changes the ball's color)
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
    const ballMat = new THREE.MeshPhongMaterial({
        color: 0xd003990,
        shininess: 80
    });
    ball = new THREE.Mesh(ballGeo, ballMat);
    ball.name = 'bowlingBall';
    ball.position.set(BALL_START.x, BALL_START.y, BALL_START.z);
    ball.castShadow = true;

    // Three dark finger holes so rolling spin is visible
    const holeGeo = new THREE.SphereGeometry(0.025, 12, 12);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x161925 });
    const holePositions = [
        [-0.04, 0.22, 0.07],
        [0.04, 0.22, 0.07],
        [0, 0.20, -0.10]
    ];
    for (const [hx, hy, hz] of holePositions) {
        const hole = new THREE.Mesh(holeGeo, holeMat);
        hole.position.set(hx, hy, hz);
        hole.raycast = () => {}; // Let clicks hit bowlingBall directly
        ball.add(hole);
    }

    bowling.add(ball);

    // 2. Ten bowling pins in a 1-2-3-4 triangle
    const pinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.3 });
    const pinRedMat = new THREE.MeshStandardMaterial({ color: 0xd62839, roughness: 0.3 });

    for (let r = 0; r < 4; r++) {
        for (let c = 0; c <= r; c++) {
            const pin = createPin(pinWhiteMat, pinRedMat);
            const x = (c - r / 2) * PIN_SPACING;
            const z = PIN_START_Z - r * PIN_SPACING;
            pin.position.set(x, 0, z);
            bowling.add(pin);
        }
    }

    // 3. Decorative rotating ball (permanent animation, off to the left of the lane)
    decoBall = new THREE.Group();
    decoBall.position.set(-3.5, 1.8, -4);

    const decoSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3, metalness: 0.4 })
    );
    decoSphere.castShadow = true;

    const decoRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.04, 16, 32),
        new THREE.MeshBasicMaterial({ color: 0xf4f4f4 })
    );
    decoRing.rotation.x = Math.PI / 3;

    decoBall.add(decoSphere, decoRing);
    bowling.add(decoBall);

    // 4. Keyboard controls (Space = roll, B = reset)
    window.addEventListener('keydown', (event) => {
        if (event.code === 'Space') {
            event.preventDefault();
            if (ball.position.z > LANE_END_Z) {
                isRolling = true;
            }
        } else if (event.key.toLowerCase() === 'r') {
            resetBall();
        }
    });

    scene.add(bowling);
    return bowling;
}

// Build one bowling pin with its base resting at y = 0
function createPin(whiteMat, redMat) {
    const pin = new THREE.Group();

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.52, 16), whiteMat);
    body.position.y = 0.26;
    body.castShadow = true;

    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.08, 16), redMat);
    stripe.position.y = 0.56;
    stripe.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), whiteMat);
    head.position.y = 0.67;
    head.castShadow = true;

    pin.add(body, stripe, head);
    return pin;
}

function resetBall() {
    isRolling = false;
    ball.position.set(BALL_START.x, BALL_START.y, BALL_START.z);
    ball.rotation.set(0, 0, 0);
}

export function updateBowling(bowling, delta) {
    // Permanent animation: spin decorative ball continuously
    if (decoBall) {
        decoBall.rotation.y += 1.5 * delta;
        decoBall.rotation.x += 0.5 * delta;
    }

    // Roll ball toward -Z until the end of the lane
    if (isRolling && ball) {
        const distance = ROLL_SPEED * delta;
        ball.position.z -= distance;
        ball.rotation.x -= distance / BALL_RADIUS;

        if (ball.position.z <= LANE_END_Z) {
            ball.position.z = LANE_END_Z;
            isRolling = false;
        }
    }
}
