// Original procedural sound effects (no music files or external audio assets).
// AudioContext starts only after a user gesture, following browser autoplay rules.
let context, master, rollSource, rollGain;
let muted = false;
let noise;

function unlock() {
    try {
        if (!context) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            context = new AudioContext();
            master = context.createGain();
            master.gain.value = muted ? 0 : 0.45;
            master.connect(context.destination);
            noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
            const samples = noise.getChannelData(0);
            for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        }
        if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { /* Audio is optional; gameplay must remain available. */ }
}
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);

export function toggleMute() {
    muted = !muted;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.45, context.currentTime, 0.02);
    return muted;
}

export function playEffect(type, intensity = 1) {
    if (!context || context.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    const volume = context.createGain();
    const now = context.currentTime;
    const duration = type === 'pin' ? 0.16 : type === 'pit' ? 0.26 : 0.10;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'pin' ? 2000 : 420, now);
    volume.gain.setValueAtTime(Math.max(0.02, intensity * 0.55), now);
    volume.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter).connect(volume).connect(master);
    source.start(now);
    source.stop(now + duration);
}

export function setRollingSound(active) {
    if (!context || context.state !== 'running') return;
    if (active && !rollSource) {
        rollSource = context.createBufferSource();
        rollSource.buffer = noise;
        rollSource.loop = true;
        const filter = context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 190;
        rollGain = context.createGain();
        rollGain.gain.value = 0.12;
        rollSource.connect(filter).connect(rollGain).connect(master);
        rollSource.start();
    } else if (!active && rollSource) {
        const now = context.currentTime;
        rollGain.gain.setTargetAtTime(0, now, 0.04);
        rollSource.stop(now + 0.15);
        rollSource = null;
    }
}
