import * as THREE from 'three';

// Select only visible balls, while respecting occlusion by other scene objects.
export function setupInteraction(scene, camera, renderer) {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const canvas = renderer.domElement;
    let start = null;

    canvas.addEventListener('pointerdown', event => {
        if (event.button === 0) start = { x: event.clientX, y: event.clientY };
    });
    canvas.addEventListener('pointercancel', () => { start = null; });
    canvas.addEventListener('click', event => {
        // Orbiting the camera should not accidentally recolor a ball.
        if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) {
            start = null;
            return;
        }
        start = null;
        const rect = canvas.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const hit = raycaster.intersectObjects(scene.children, true).find(({ object }) => {
            // Raycaster can return hidden meshes; reject hidden ancestors too.
            for (let node = object; node; node = node.parent) {
                if (!node.visible) return false;
            }
            return true;
        });
        if (!hit) return;

        const selected = hit.object;
        if (selected.userData.colorSelectable && selected.material.color) {
            selected.material.color.setHSL(Math.random(), 0.75, 0.52);
        }
    });
}
