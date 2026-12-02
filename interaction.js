import * as THREE from 'three';

export function setupInteraction(scene, camera, renderer) {

    // Create Raycaster
    const raycaster = new THREE.Raycaster();

    // Store Mouse Coordinates
    const mouse = new THREE.Vector2();


    // Mouse Click Event
    renderer.domElement.addEventListener('click', function (event) {

        const rect = renderer.domElement.getBoundingClientRect();

        // Convert Mouse Coordinates
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;


        // Create Ray from Camera
        raycaster.setFromCamera(mouse, camera);


        // Detect Intersected Objects
        const intersects = raycaster.intersectObjects(
            scene.children,
            true
        );


        // Check if an Object was Clicked
        if (intersects.length > 0) {

            const selectedObject = intersects[0].object;


            // Change Bowling Ball Color
            if (selectedObject.name === 'bowlingBall') {

                selectedObject.material.color.setHex(
                    Math.floor(Math.random() * 0x1000000)
                );

            }

        }

    });

}