import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAttempt } from '../scoring.js';

const initial = () => ({ score: 0, round: 1, attempt: 1, previousFallenPins: 0 });
test('miss advances the attempt without scoring', () => {
    const result = scoreAttempt(initial(), 0);
    assert.equal(result.score, 0);
    assert.equal(result.attempt, 2);
    assert.equal(result.resetPins, false);
});
test('second throw counts only additional pins', () => {
    const first = scoreAttempt(initial(), 4);
    const second = scoreAttempt(first, 7);
    assert.equal(second.newPoints, 3);
    assert.equal(second.score, 7);
    assert.equal(second.round, 2);
    assert.equal(second.resetPins, true);
});
test('strike ends a round immediately', () => {
    const result = scoreAttempt(initial(), 10);
    assert.equal(result.score, 10);
    assert.equal(result.round, 2);
    assert.equal(result.attempt, 1);
    assert.match(result.resultMessage, /STRIKE/);
});
test('spare completes round without double counting', () => {
    const result = scoreAttempt(scoreAttempt(initial(), 6), 10);
    assert.equal(result.score, 10);
    assert.equal(result.newPoints, 4);
    assert.match(result.resultMessage, /SPARE/);
});
test('three strikes yield 30 and game over', () => {
    let state = initial();
    for (let i = 0; i < 3; i++) state = scoreAttempt(state, 10);
    assert.equal(state.score, 30);
    assert.equal(state.gameOver, true);
    assert.equal(state.round, 3);
});
test('six misses yield 0 and game over', () => {
    let state = initial();
    for (let i = 0; i < 6; i++) state = scoreAttempt(state, 0);
    assert.equal(state.score, 0);
    assert.equal(state.gameOver, true);
    assert.equal(state.attempt, 2);
});
test('final spare ends the game without resetting the pins', () => {
    const state = { score: 25, round: 3, attempt: 2, previousFallenPins: 5 };
    const result = scoreAttempt(state, 10);
    assert.equal(result.score, 30);
    assert.equal(result.gameOver, true);
    assert.equal(result.resetPins, false);
});
