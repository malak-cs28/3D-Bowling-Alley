# Final discussion preparation — Team 4

## Live demo order (about 3 minutes)
1. Show the textured alley and third-person view. Press W/A/S/D to navigate.
2. Press V to inspect; orbit with left drag, pan with right drag, zoom with wheel. Click a visible rack ball to change its color. Press C to return.
3. Press P; move left/right with A/D. Press R to switch to angle adjustment. Hold Space and release for a throw.
4. Explain ball trajectory, pin collisions, settling, gutter and pit. Point out the live 3D scoreboard and HUD.
5. Show second attempt with pins still down, then the next round with pins reset. A strike skips the second attempt. Show Game Over and Play Again. Press M to verify sound toggle.

## Individual preparation — practice independently before the evaluation
- Malak (main.js, interaction.js, scoring.js): initialize scene and shadows; explain NDC conversion and nearest visible raycast hit; explain game states and scoring difference. Practice adding a clickable light switch or modifying round count and score display coherently.
- Fady (environment.js / camera): explain geometry, texture wrapping, lighting response, room and gutter dimensions, pit and CanvasTexture scoreboard. Practice adding a textured prop or extending the scoreboard.
- Jomana (player.js): explain parent/child limb pivots, local movement, Box3 collisions, aiming limits, charge and throw animation. Practice adding an animation or an interaction with a prop.
- Mohamed (bowling.js): explain LatheGeometry, ball velocity, frame delta and substeps, distance collisions, damping, pin toppling and gutter. Practice changing ball friction or adding a moving obstacle with collision.

Everyone should understand the render loop, camera, lights/shadows, raycasting, material types and texture loading. The instructor's guidelines require every student to perform an independently assigned major modification during the live practical; the demonstration alone does not satisfy that component.
