import * as THREE from 'three';

export function createPlayer(scene) {

    const player = new THREE.Group();
    ////i want the total body height to be 2, and width to be 1.5 => (1 torso, 0.25 arms)

    const material = new THREE.MeshStandardMaterial({ color: 0x4f86f7 });
    // Head
    const head = new THREE.Mesh( new THREE.CylinderGeometry(0.25, 0.25, 0.5),material);
    head.position.set(0, 2.1, 0);
    player.add(head);

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.4),material);
    body.position.set(0, 1.25, 0);
    player.add(body);

    // Arms
    const armLen = 1;
    const armWid = 0.25;
    //const armGeometry = new THREE.BoxGeometry(0.25, 0.75, 0.25);
    const armGeometry = new THREE.CylinderGeometry(0.125, 0.15,1);
    // Left Arm
    const leftArm = new THREE.Mesh( armGeometry,material);
    leftArm.position.set(-0.625, 1.25, 0);
    player.add(leftArm);
    // Right Arm
    const rightArm = new THREE.Mesh(armGeometry,material);
    rightArm.position.set(0.625, 1.25, 0);
    player.add(rightArm);


    // Legs
    const legGeometry = new THREE.BoxGeometry(0.40, 0.75, 0.30);
    //Left leg
    const leftLeg = new THREE.Mesh(legGeometry, material);
    leftLeg.position.set(-0.3, 0.375, 0);
    player.add(leftLeg);

    //Right leg
    const rightLeg = new THREE.Mesh( legGeometry,material);
    rightLeg.position.set(0.3, 0.375, 0);
    player.add(rightLeg);


    player.position.set(0, 0.01, 7);
    player.castShadow = true;
    scene.add(player);

    return player;
}

export function updatePlayer(player, delta) {

    // Player movement and animation

}