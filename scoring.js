// Simplified bowling scoring: three rounds, at most two throws per round.
// No traditional strike/spare bonus points; maximum score is 30.
export const MAX_ROUNDS = 3;
export const MAX_ATTEMPTS = 2;
export const TOTAL_PINS = 10;

export function scoreAttempt(state, fallenPins) {
    const fallen = Math.max(0, Math.min(TOTAL_PINS, Math.floor(fallenPins)));
    const newPoints = Math.max(0, fallen - state.previousFallenPins);
    const strike = fallen === TOTAL_PINS && state.attempt === 1;
    const spare = fallen === TOTAL_PINS && state.attempt === MAX_ATTEMPTS;
    const roundFinished = fallen === TOTAL_PINS || state.attempt === MAX_ATTEMPTS;
    const gameOver = roundFinished && state.round === MAX_ROUNDS;
    const nextRound = roundFinished && !gameOver;
    return {
        score: state.score + newPoints,
        round: nextRound ? state.round + 1 : state.round,
        attempt: nextRound ? 1 : roundFinished ? state.attempt : state.attempt + 1,
        previousFallenPins: nextRound ? 0 : fallen,
        gameOver,
        resetPins: nextRound,
        newPoints,
        resultMessage: (strike ? 'STRIKE! ' : spare ? 'SPARE! ' : '') + `+${newPoints} points`
    };
}
