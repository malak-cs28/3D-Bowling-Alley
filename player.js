import * as THREE from 'three';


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


    //const head = new THREE.Mesh( new THREE.CylinderGeometry(0.25, 0.25, 0.5),material);
    //head.position.set(0, 2.1, 0);
    player.add(head);


    //hair
    const hair = createMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1), hairMaterial, new THREE.Vector3(0, 1.95, 0));
    player.add(hair);
    ////head top
    //const headTop = createMesh(new THREE.SphereGeometry(0.2), skinMaterial, new THREE.Vector3(0, 1.9, 0));
    //player.aHEdd(headTop);



    //head bottom
    const headBottom = createMesh(new THREE.SphereGeometry(0.2), skinMaterial, new THREE.Vector3(0, 1.7, 0));
    player.add(headBottom);

    // Neck
    const neck = createMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1), skinMaterial, new THREE.Vector3(0, 1.55, 0));
    //const head = new THREE.Mesh( new THREE.CylinderGeometry(0.25, 0.25, 0.5),material);
    //head.position.set(0, 2.1, 0);
    player.add(neck);




    // Body
    const body = createMesh(new THREE.BoxGeometry(0.8, 0.7, 0.4), clothesMaterial, new THREE.Vector3(0, 1.15, 0));
    //const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.4), clothesMaterial);
    //body.position.set(0, 1.25, 0);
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
    //const leftArm = new THREE.Mesh(armGeometry, clothesMaterial);
    //leftArm.position.set(-0.625, 1.25, 0);
    player.add(leftArm);
    // Right Arm
    const rightArm = createMesh(armGeometry, skinMaterial, new THREE.Vector3(0.52, 1.1, 0));
    //const rightArm = new THREE.Mesh(armGeometry, clothesMaterial);
    //rightArm.position.set(0.625, 1.25, 0);
    player.add(rightArm);

    //pelvis
    const pelvisGeometry = new THREE.BoxGeometry(0.8, 0.2, 0.4);
    const pelvis = createMesh(pelvisGeometry, pantsMaterial, new THREE.Vector3(0, 0.7, 0));
    player.add(pelvis);


    // Legs
    const legGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.30);
    //Left leg
    const leftLeg = new THREE.Mesh(legGeometry, pantsMaterial);
    leftLeg.position.set(-0.25, 0.4, 0);
    player.add(leftLeg);
    //Right leg
    const rightLeg = new THREE.Mesh(legGeometry, pantsMaterial);
    rightLeg.position.set(0.25, 0.4, 0);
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

    /////////////////////
    player.position.set(0, 0, 7);
    player.castShadow = true;
    scene.add(player);

    return player;
}

export function updatePlayer(player, delta) {

    // Player movement and animation

}