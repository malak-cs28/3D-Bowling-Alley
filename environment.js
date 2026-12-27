import * as THREE from 'three';

export function createEnvironment(scene) {

    // Load wood texture

    const textureLoader = new THREE.TextureLoader();

    const woodTexture = textureLoader.load(
        './assets/textures/wood.jpg'
    );

    woodTexture.colorSpace = THREE.SRGBColorSpace;

    woodTexture.wrapS = THREE.RepeatWrapping;
    woodTexture.wrapT = THREE.RepeatWrapping;

    woodTexture.center.set(0.5, 0.5);
    woodTexture.rotation = Math.PI / 2;
    woodTexture.repeat.set(6, 1);


    // 1. Bowling lane

    const laneGeometry = new THREE.BoxGeometry(4, 0.3, 24);

    const laneMaterial = new THREE.MeshStandardMaterial({
        map: woodTexture,
        roughness: 0.4
    });

    const lane = new THREE.Mesh(
        laneGeometry,
        laneMaterial
    );

    lane.position.set(0, -0.15, -5);

    lane.receiveShadow = true;

    scene.add(lane);


    // 2. Approach area

    const approachGeometry = new THREE.BoxGeometry(4, 0.3, 4);

    // Load a second texture so the approach can use independent tiling.
    const approachTexture = textureLoader.load('./assets/textures/wood.jpg');
    approachTexture.colorSpace = THREE.SRGBColorSpace;
    approachTexture.wrapS = THREE.RepeatWrapping;
    approachTexture.wrapT = THREE.RepeatWrapping;
    approachTexture.center.set(0.5, 0.5);
    approachTexture.rotation = Math.PI / 2;

    approachTexture.repeat.set(1, 1);

    const approachMaterial = new THREE.MeshStandardMaterial({
        map: approachTexture,
        roughness: 0.4
    });

    const approach = new THREE.Mesh(
        approachGeometry,
        approachMaterial
    );

    approach.position.set(0, -0.15, 9);

    approach.receiveShadow = true;

    scene.add(approach);


    // 3. Gutters

    const gutterGeometry = new THREE.BoxGeometry(0.5, 0.1, 24);

    const gutterMaterial = new THREE.MeshStandardMaterial({
        color: 0x374151
    });


    // Left gutter

    const leftGutter = new THREE.Mesh(
        gutterGeometry,
        gutterMaterial
    );

    leftGutter.position.set(-2.25, -0.25, -5);

    leftGutter.receiveShadow = true;

    scene.add(leftGutter);


    // Right gutter

    const rightGutter = new THREE.Mesh(
        gutterGeometry,
        gutterMaterial
    );

    rightGutter.position.set(2.25, -0.25, -5);

    rightGutter.receiveShadow = true;

    scene.add(rightGutter);


    // Phase 2: Gutter edges

    const edgeGeometry = new THREE.BoxGeometry(0.05, 0.2, 24);

    const edgeMaterial = new THREE.MeshStandardMaterial({
        color: 0x64748b
    });

    for (const x of [-2.475, -2.025, 2.025, 2.475]) {

        const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);

        edge.position.set(x, -0.1, -5);

        edge.receiveShadow = true;

        scene.add(edge);
    }


    // 4. Floor

    const floorGeometry = new THREE.PlaneGeometry(12, 32);

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x252a3a
    });

    const floor = new THREE.Mesh(
        floorGeometry,
        floorMaterial
    );

    floor.rotation.x = -Math.PI / 2;

    floor.position.set(0, -0.31, -1);

    floor.receiveShadow = true;

    scene.add(floor);

    // Phase 2: Ball pit

    const pitMaterial = new THREE.MeshStandardMaterial({
        color: 0x252a3a
    });

    // Pit bottom
    const pit = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.1, 2),
        pitMaterial
    );

    pit.position.set(0, -0.9, -18);
    pit.receiveShadow = true;

    scene.add(pit);

    // Back cushion
    const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(5, 1.5, 0.2),
        pitMaterial
    );

    cushion.position.set(0, -0.15, -18.8);

    scene.add(cushion);

    // Side floors beside the pit
    for (const x of [-4.25, 4.25]) {

        const sideFloor = new THREE.Mesh(
            new THREE.PlaneGeometry(3.5, 2),
            floorMaterial
        );

        sideFloor.rotation.x = -Math.PI / 2;

        sideFloor.position.set(x, -0.31, -18);

        sideFloor.receiveShadow = true;

        scene.add(sideFloor);
    }


    // 5. Walls

    const wallMaterial = new THREE.MeshLambertMaterial({
        color: 0x101426
    });


    // Side walls geometry

    const sideWallGeometry = new THREE.BoxGeometry(0.2, 7, 34);


    // Left wall

    const leftWall = new THREE.Mesh(
        sideWallGeometry,
        wallMaterial
    );

    leftWall.position.set(-6, 3.19, -2);

    leftWall.receiveShadow = true;

    scene.add(leftWall);


    // Right wall

    const rightWall = new THREE.Mesh(
        sideWallGeometry,
        wallMaterial
    );

    rightWall.position.set(6, 3.19, -2);

    rightWall.receiveShadow = true;

    scene.add(rightWall);


    // Front and rear walls geometry

    const endWallGeometry = new THREE.BoxGeometry(12, 7, 0.2);


    // Front wall

    const frontWall = new THREE.Mesh(
        endWallGeometry,
        wallMaterial
    );

    frontWall.position.set(0, 3.19, -19);

    frontWall.receiveShadow = true;

    scene.add(frontWall);


    // Rear wall

    const rearWall = new THREE.Mesh(
        endWallGeometry,
        wallMaterial
    );

    rearWall.position.set(0, 3.19, 15);

    rearWall.receiveShadow = true;

    scene.add(rearWall);


    // 6. Ceiling

    const ceilingGeometry = new THREE.BoxGeometry(12, 0.2, 34);

    const ceiling = new THREE.Mesh(
        ceilingGeometry,
        wallMaterial
    );

    ceiling.position.set(0, 6.79, -2);

    scene.add(ceiling);


    // 7. Wood texture
    // Already loaded and applied above


    // 8. Lane markings

    const markingMaterial = new THREE.MeshBasicMaterial({
        color: 0x252525
    });


    // Foul line

    const foulLineGeometry = new THREE.PlaneGeometry(4, 0.08);

    const foulLine = new THREE.Mesh(
        foulLineGeometry,
        markingMaterial
    );

    foulLine.rotation.x = -Math.PI / 2;

    foulLine.position.set(0, 0.01, 7);

    scene.add(foulLine);


    // Aiming arrows

    const arrowGeometry = new THREE.CircleGeometry(0.09, 3);

    for (let i = -3; i <= 3; i++) {

        const arrow = new THREE.Mesh(
            arrowGeometry,
            markingMaterial
        );

        arrow.rotation.x = -Math.PI / 2;
        arrow.rotation.z = Math.PI / 2;

        arrow.position.set(
            i * 0.45,
            0.01,
            1 + Math.abs(i) * 0.3
        );

        scene.add(arrow);
    }


    // Approach dots

    const dotGeometry = new THREE.CircleGeometry(0.045, 16);

    for (let i = -3; i <= 3; i++) {

        const dot = new THREE.Mesh(
            dotGeometry,
            markingMaterial
        );

        dot.rotation.x = -Math.PI / 2;

        dot.position.set(
            i * 0.45,
            0.01,
            9
        );

        scene.add(dot);
    }


    // 9. Neon decorations

    const neonMaterial = new THREE.MeshBasicMaterial({
        color: 0x7c3aed
    });

    const neonGeometry = new THREE.BoxGeometry(0.08, 0.12, 33);


    // Left neon strip

    const leftNeon = new THREE.Mesh(
        neonGeometry,
        neonMaterial
    );

    leftNeon.position.set(-5.85, 3, -2);

    scene.add(leftNeon);


    // Right neon strip

    const rightNeon = new THREE.Mesh(
        neonGeometry,
        neonMaterial
    );

    rightNeon.position.set(5.85, 3, -2);

    scene.add(rightNeon);


    // Front wall neon strips

    const frontNeonGeometry = new THREE.BoxGeometry(
        11.8,
        0.12,
        0.08
    );


    // Upper neon strip

    const upperNeon = new THREE.Mesh(
        frontNeonGeometry,
        neonMaterial
    );

    upperNeon.position.set(0, 5.5, -18.85);

    scene.add(upperNeon);


    // Lower neon strip

    const lowerNeon = new THREE.Mesh(
        frontNeonGeometry,
        neonMaterial
    );

    lowerNeon.position.set(0, 3, -18.85);

    scene.add(lowerNeon);


    // Cyan lane neon strips

    const cyanMaterial = new THREE.MeshBasicMaterial({
        color: 0x00d9ff
    });

    const laneNeonGeometry = new THREE.BoxGeometry(
        0.06,
        0.08,
        24
    );


    // Left lane neon

    const leftLaneNeon = new THREE.Mesh(
        laneNeonGeometry,
        cyanMaterial
    );

    leftLaneNeon.position.set(-2.54, -0.15, -5);

    scene.add(leftLaneNeon);


    // Right lane neon

    const rightLaneNeon = new THREE.Mesh(
        laneNeonGeometry,
        cyanMaterial
    );

    rightLaneNeon.position.set(2.54, -0.15, -5);

    scene.add(rightLaneNeon);


    // Ceiling light fixtures

    const ceilingLightMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });

    const ceilingLightGeometry = new THREE.BoxGeometry(
        3,
        0.08,
        0.25
    );

    for (let i = 0; i < 7; i++) {

        const ceilingLight = new THREE.Mesh(
            ceilingLightGeometry,
            ceilingLightMaterial
        );

        ceilingLight.position.set(
            0,
            6.6,
            -16 + i * 4
        );

        scene.add(ceilingLight);
    }


    // 10. Benches and ball rack

    const seatMaterial = new THREE.MeshStandardMaterial({
        color: 0x7c3aed
    });

    const legMaterial = new THREE.MeshStandardMaterial({
        color: 0x374151
    });

    const seatGeometry = new THREE.BoxGeometry(0.8, 0.15, 2.5);

    const legGeometry = new THREE.BoxGeometry(0.12, 0.6, 0.12);


    // Create two benches

    for (let side = -1; side <= 1; side += 2) {

        const bench = new THREE.Group();


        // Bench seat

        const seat = new THREE.Mesh(
            seatGeometry,
            seatMaterial
        );

        seat.position.y = 0.675;

        seat.castShadow = true;
        seat.receiveShadow = true;

        bench.add(seat);


        // Four bench legs

        for (let x = -1; x <= 1; x += 2) {

            for (let z = -1; z <= 1; z += 2) {

                const leg = new THREE.Mesh(
                    legGeometry,
                    legMaterial
                );

                leg.position.set(
                    x * 0.3,
                    0.3,
                    z * 1.1
                );

                leg.castShadow = true;
                leg.receiveShadow = true;

                bench.add(leg);
            }
        }


        // Position the entire bench

        bench.position.set(
            side * 4.5,
            -0.31,
            10
        );

        scene.add(bench);
    }


    // Ball rack

    const rackGeometry = new THREE.BoxGeometry(0.9, 0.8, 2.6);

    const rackMaterial = new THREE.MeshStandardMaterial({
        color: 0x374151
    });

    const rack = new THREE.Mesh(
        rackGeometry,
        rackMaterial
    );

    rack.position.set(3.8, 0.09, 5);

    rack.castShadow = true;
    rack.receiveShadow = true;

    scene.add(rack);


    // Decorative bowling balls

    const decorativeBallGeometry = new THREE.SphereGeometry(
        0.25,
        32,
        32
    );

    const ballColors = [
        0xd62839,
        0x2563eb,
        0x16a34a,
        0xeab308
    ];

    for (let i = 0; i < 4; i++) {

        const decorativeBallMaterial = new THREE.MeshPhongMaterial({
            color: ballColors[i],
            shininess: 80
        });

        const decorativeBall = new THREE.Mesh(
            decorativeBallGeometry,
            decorativeBallMaterial
        );

        decorativeBall.position.set(
            3.8,
            0.74,
            4.1 + i * 0.6
        );

        decorativeBall.name = 'rackBall';
        decorativeBall.userData.colorSelectable = true;
        decorativeBall.castShadow = true;
        decorativeBall.receiveShadow = true;

        scene.add(decorativeBall);
    }

}


// Phase 2: Digital scoreboard

export function createScoreboard(scene) {

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 256;

    const ctx = canvas.getContext("2d");

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 2.5),
        new THREE.MeshBasicMaterial({
            map: texture
        })
    );

    screen.position.set(0, 4.8, -18.7);

    scene.add(screen);

    return { ctx, texture };
}


export function updateScoreboard(scoreboard, score, round, attempt) {

    const ctx = scoreboard.ctx;

    // Background
    ctx.fillStyle = "#080e1c";
    ctx.fillRect(0, 0, 512, 256);

    // Title
    ctx.fillStyle = "#38d9ff";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";

    ctx.fillText("BOWLING SCORE", 256, 50);

    // Labels
    ctx.fillStyle = "#ffffff";
    ctx.font = "24px Arial";

    ctx.fillText("SCORE", 90, 110);
    ctx.fillText("ROUND", 256, 110);
    ctx.fillText("ATTEMPT", 420, 110);

    // Values
    ctx.font = "bold 64px Arial";

    ctx.fillText(score, 90, 195);
    ctx.fillText(round, 256, 195);
    ctx.fillText(attempt, 420, 195);

    // Refresh screen texture
    scoreboard.texture.needsUpdate = true;
}