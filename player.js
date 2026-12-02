import * as THREE from 'three';

export function createPlayer(scene) {

    const player = new THREE.Group();

    // Head
    // Body
    // Arms
    // Legs

    player.position.set(0, 0, 7);

    scene.add(player);

    return player;
}

export function updatePlayer(player, delta) {

    // Player movement and animation

}