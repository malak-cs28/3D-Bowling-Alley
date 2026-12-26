import * as THREE from 'three';

const CONFIG = {
    MOVE_SPEED: 3,   // units per second
    TURN_SPEED: 2.5, // radians per second
};

const keys = { w: false, a: false, s: false, d: false, ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };


function setupControls() {
    const setKey = (e, pressed) => {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (k in keys) keys[k] = pressed;
    };
    window.addEventListener("keydown", (e) => setKey(e, true));
    window.addEventListener("keyup", (e) => setKey(e, false));
}

function createMesh(geometry, material, position) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

export function createPlayer(scene) {

    const player = new THREE.Group();
    ////i want the total body height to be 2, and width to be 1.5 => (1 torso, 0.25 arms)

    const clothesMaterial = new THREE.MeshStandardMaterial({ color: 0x00CEC8 });
    const pantsMaterial = new THREE.MeshStandardMaterial({ color: 0x274AB3 });
    const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xe0ac69 });
    const shoesMaterial = new THREE.MeshStandardMaterial({ color: 0x3b3b3b });
    const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x613b21 });

    // Head
    const head = createMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2), skinMaterial, new THREE.Vector3(0, 1.8, 0));
    player.add(head);
    //hair
    const hair = createMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1), hairMaterial, new THREE.Vector3(0, 1.95, 0));
    player.add(hair);
    //head bottom
    const headBottom = createMesh(new THREE.SphereGeometry(0.2), skinMaterial, new THREE.Vector3(0, 1.7, 0));
    player.add(headBottom);

    // Neck
    const neck = createMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1), skinMaterial, new THREE.Vector3(0, 1.55, 0));
    player.add(neck);

    // Body
    const body = createMesh(new THREE.BoxGeometry(0.8, 0.7, 0.4), clothesMaterial, new THREE.Vector3(0, 1.15, 0));
    player.add(body);

    //Sleeve
    //const sleeveGeometry = new THREE.BoxGeometry(0.25, 0.75, 0.25);
    const sleeveGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.25);
    //left sleeve
    const leftSleeve = createMesh(sleeveGeometry, clothesMaterial, new THREE.Vector3(-0.52, 1.375, 0));
    player.add(leftSleeve);

    //right sleeve
    const rightSleeve = createMesh(sleeveGeometry, clothesMaterial, new THREE.Vector3(0.52, 1.375, 0));
    player.add(rightSleeve);

    // Arms
    //const armGeometry = new THREE.BoxGeometry(0.25, 0.75, 0.25);
    const armGeometry = new THREE.CylinderGeometry(0.1, 0.1,0.6);
    // Left Arm
    const leftArm = createMesh(armGeometry, skinMaterial, new THREE.Vector3(-0.52, 1.1, 0));
    player.add(leftArm);
    // Right Arm
    const rightArm = createMesh(armGeometry, skinMaterial, new THREE.Vector3(0.52, 1.1, 0));
    player.add(rightArm);

    //pelvis
    const pelvisGeometry = new THREE.BoxGeometry(0.8, 0.2, 0.4);
    const pelvis = createMesh(pelvisGeometry, pantsMaterial, new THREE.Vector3(0, 0.7, 0));
    player.add(pelvis);

    // Legs
    const legGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.30);
    //Left leg
    const leftLeg = createMesh(legGeometry, pantsMaterial, new THREE.Vector3(-0.25, 0.4, 0));
    player.add(leftLeg);
    //Right leg
    const rightLeg = createMesh(legGeometry, pantsMaterial, new THREE.Vector3(0.25, 0.4, 0));
    player.add(rightLeg);

    //shoes
    const shoeGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.4);
    const leftShoe = createMesh(shoeGeometry, shoesMaterial, new THREE.Vector3(-0.25, 0.1, 0));
    player.add(leftShoe);
    const rightShoe = createMesh(shoeGeometry, shoesMaterial, new THREE.Vector3(0.25, 0.1, 0));
    player.add(rightShoe);

    
    //hands
    const handGeometry = new THREE.SphereGeometry(0.1);
    const rightHand = createMesh(handGeometry, skinMaterial, new THREE.Vector3(0.52, 0.8, 0));
    player.add(rightHand);
    const leftHand = createMesh(handGeometry, skinMaterial, new THREE.Vector3(-0.52, 0.8, 0));
    player.add(leftHand);
    /////////////////////////////////////
    const fullLeftLeg = new THREE.Group();
    const fullRightLeg = new THREE.Group();
    fullLeftLeg.position.y = 0.6;   // hip height
    fullRightLeg.position.y = 0.6;
    player.add(fullLeftLeg, fullRightLeg);
    fullLeftLeg.attach(leftLeg);    // attach keeps the part where it is
    fullLeftLeg.attach(leftShoe);
    fullRightLeg.attach(rightLeg);
    fullRightLeg.attach(rightShoe);
    /////////////////////
    const fullLeftArm = new THREE.Group();
    const fullRightArm = new THREE.Group();
    fullLeftArm.position.set(-0.52, 1.5, 0);   // left shoulder
    fullRightArm.position.set(0.52, 1.5, 0);   // right shoulder
    player.add(fullLeftArm, fullRightArm);
    fullLeftArm.attach(leftSleeve);
    fullLeftArm.attach(leftArm);
    fullLeftArm.attach(leftHand);
    fullRightArm.attach(rightSleeve);
    fullRightArm.attach(rightArm);
    fullRightArm.attach(rightHand);
    ///////////////////////////////////
    player.userData = { leftLeg: fullLeftLeg, rightLeg: fullRightLeg, leftArm: fullLeftArm, rightArm: fullRightArm, walkCycle: 0, idleTime: 0 };    player.position.set(0, 0, 7);
    scene.add(player);
    setupControls();
    return player;
}

export function updatePlayer(player, delta) {

    // Player movement and animation
    const data = player.userData;
    let isMoving = false;
    const previousPosition = player.position.clone();
    // Rotate
    if (keys.a || keys.ArrowLeft) player.rotation.y += CONFIG.TURN_SPEED * delta;
    if (keys.d || keys.ArrowRight) player.rotation.y -= CONFIG.TURN_SPEED * delta;

    // Move forward / backward in the direction the player faces
    if (keys.w || keys.ArrowUp) {
        player.translateZ(-CONFIG.MOVE_SPEED * delta);
        isMoving = true;
    }
    if (keys.s || keys.ArrowDown) {
        player.translateZ(CONFIG.MOVE_SPEED * delta);
        isMoving = true;
    }

    // cant leave the room, clamp the position to the room bounds
    player.position.x = THREE.MathUtils.clamp(player.position.x, -5.5, 5.5);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -16, 14);


    // A box around the player, starting just above the floor
    const playerBox = new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(player.position.x, 1.05, player.position.z),
        new THREE.Vector3(1, 1.8, 1)
    );

    // Check every mesh in the scene that isn't part of the player
    const obstacleBox = new THREE.Box3();
    player.parent.traverse((object) => {
        if (!object.isMesh) return;

        let part = object;
        while (part && part !== player) part = part.parent;
        if (part === player) return;

        obstacleBox.setFromObject(object);
        if (playerBox.intersectsBox(obstacleBox)) {
            player.position.x = previousPosition.x;
            player.position.z = previousPosition.z;
        }
    });

    if (isMoving) {
        player.position.y = 0;
        data.walkCycle += 10 * delta;
        const swing = Math.sin(data.walkCycle) * 0.5;
        data.leftLeg.rotation.x = swing;
        data.rightLeg.rotation.x = -swing;
        data.leftArm.rotation.set(-swing, 0, 0);
        data.rightArm.rotation.set(swing, 0, 0);
    } else {
        data.idleTime += delta;
        const sway = (Math.sin(data.idleTime * 2) + 1) * 0.04;
        data.leftLeg.rotation.x = 0;
        data.rightLeg.rotation.x = 0;
        ///
        //player.position.y = (Math.sin(data.idleTime * 2) + 1) * 0.01;
        data.leftArm.rotation.set(0, 0, -sway);
        data.rightArm.rotation.set(0, 0, sway);
    }

}
export function followPlayer(camera, controls, player) {

    // Camera offset behind the player
    const offset = new THREE.Vector3(0, 3, 5);

    // Follow player rotation
    offset.applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
    );

    // Follow player position
    camera.position.copy(player.position).add(offset);

    // Look at the player
    controls.target.copy(player.position);
    controls.target.y += 1.5;

}