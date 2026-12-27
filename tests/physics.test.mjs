import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'three') {
            return nextResolve(new URL('../vendor/three/build/three.module.js', import.meta.url).href, context);
        }
        return nextResolve(specifier, context);
    }
});

// Physics and keyboard logic can be tested headlessly without a WebGL context.
const listeners = {};
globalThis.window = {
    addEventListener(type, callback) { (listeners[type] ??= []).push(callback); }
};
const THREE = await import('../vendor/three/build/three.module.js');
const bowling = await import('../bowling.js');
const playerModule = await import('../player.js');
const originalRandom = Math.random;
const scene = new THREE.Scene();
const group = bowling.createBowling(scene);
const player = playerModule.createPlayer(scene);
const ball = group.getObjectByName('bowlingBall');
function simulate(force, x = 0, angle = 0) {
    player.position.set(x, 0, 7);
    player.rotation.y = angle;
    bowling.startBallRoll(player, force, new THREE.Color(0xff0000));
    let elapsed = 0, rolling = true;
    while (rolling && elapsed < 20) {
        rolling = bowling.animateBallRoll(1 / 60);
        bowling.updateBowling(group, 1 / 60);
        elapsed += 1 / 60;
    }
    assert.equal(rolling, false, 'roll must terminate');
    assert.equal(ball.visible, false);
    while (!bowling.arePinsSettled() && elapsed < 30) {
        bowling.updateBowling(group, 1 / 60);
        elapsed += 1 / 60;
    }
    assert.ok(bowling.arePinsSettled(), 'pins must settle');
    return bowling.getFallenPinsCount();
}
test('ten pins, centered throw, persistent knockdown, reset', () => {
    Math.random = () => 0.5;
    try {
        bowling.resetPins();
        assert.equal(bowling.getFallenPinsCount(), 0);
        const count = simulate(10);
        assert.ok(count > 0 && count <= 10, 'center shot must hit pins');
        assert.ok(simulate(10) >= count, 'second throw preserves fallen pins');
        bowling.resetPins();
        assert.equal(bowling.getFallenPinsCount(), 0);
    } finally { Math.random = originalRandom; }
});
test('gutter ball cannot score and reaches the pit', () => {
    Math.random = () => 0.5;
    try {
        bowling.resetPins();
        assert.equal(simulate(7, 1.6, -Math.PI / 4), 0);
        assert.ok(ball.position.z < -17);
        assert.ok(ball.position.y <= -0.6);
    } finally { Math.random = originalRandom; }
});
test('aim movement is frame-rate independent and bounded', () => {
    const color = new THREE.Color(0xff0000);
    const fire = (type, key) => listeners[type].forEach(fn => fn({ key, repeat: false, preventDefault() {} }));
    player.position.x = 0;
    player.rotation.y = 0;
    playerModule.resetAimingStatus();
    fire('keydown', 'd');
    for (let i = 0; i < 60; i++) playerModule.controlBall(player, 1 / 60, color);
    assert.ok(Math.abs(player.position.x - 0.6) < 1e-6);
    for (let i = 0; i < 300; i++) playerModule.controlBall(player, 1 / 60, color);
    assert.equal(player.position.x, 1.65);
    fire('keyup', 'd');
    playerModule.clearFrameInputs();
    fire('keydown', 'r');
    playerModule.controlBall(player, 1 / 60, color);
    playerModule.clearFrameInputs();
    assert.equal(playerModule.isRotationMode(), true);
    fire('keydown','a');
    for (let i = 0; i < 300; i++) playerModule.controlBall(player, 1 / 60, color);
    assert.equal(player.rotation.y, Math.PI / 4);
    fire('keyup','a');
    playerModule.clearFrameInputs();
});
