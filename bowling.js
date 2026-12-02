import * as THREE from 'three';

export function createBowling(scene) {

    const bowling = new THREE.Group();

    // Bowling ball
    // Bowling pins

    scene.add(bowling);

    return bowling;
}

export function updateBowling(bowling, delta) {

    // Ball movement and animation

}