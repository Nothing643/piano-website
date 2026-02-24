// Piano 4 - Cosmic Symphony
// Spacey synth pad with layered detuned oscillators, shimmer reverb, and slow filter sweep
document.addEventListener('DOMContentLoaded', () => {
    const keys = document.querySelectorAll('.key');

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioContext = null;
    let spaceReverbBuffer = null;

    const freqMap = {
        'c4': 261.63, 'c#4': 277.18, 'd4': 293.66, 'd#4': 311.13,
        'e4': 329.63, 'f4': 349.23, 'f#4': 369.99, 'g4': 392.00,
        'g#4': 415.30, 'a4': 440.00, 'a#4': 466.16, 'b4': 493.88,
        'c5': 523.25
    };

    // Create a vast space reverb
    function createSpaceReverb(ctx) {
        const rate = ctx.sampleRate;
        const duration = 5;
        const length = rate * duration;
        const impulse = ctx.createBuffer(2, length, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                const t = i / rate;
                // Slow build-up then long tail for "space" feel
                const envelope = Math.pow(t / 0.3, 0.5) * Math.exp(-t * 0.5);
                data[i] = (Math.random() * 2 - 1) * envelope * 0.5;
            }
        }
        return impulse;
    }

    async function unlockAudio() {
        if (!audioContext) {
            audioContext = new AudioContext();
            spaceReverbBuffer = createSpaceReverb(audioContext);
        }
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }
    }

    async function playNote(note) {
        await unlockAudio();

        const freq = freqMap[note] || 440;
        const now = audioContext.currentTime;

        // Space reverb
        const convolver = audioContext.createConvolver();
        convolver.buffer = spaceReverbBuffer;
        const reverbGain = audioContext.createGain();
        reverbGain.gain.value = 0.45;
        convolver.connect(reverbGain);
        reverbGain.connect(audioContext.destination);

        const dryGain = audioContext.createGain();
        dryGain.gain.value = 0.55;
        dryGain.connect(audioContext.destination);

        const masterGain = audioContext.createGain();
        masterGain.gain.value = 0.6;
        masterGain.connect(dryGain);
        masterGain.connect(convolver);

        // Unison sawtooth pad (5 detuned oscillators for thick, cosmic sound)
        const detuneValues = [-15, -7, 0, 7, 15];
        const panValues = [-0.6, -0.3, 0, 0.3, 0.6];
        const oscillators = [];

        detuneValues.forEach((detune, i) => {
            const osc = audioContext.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            osc.detune.value = detune;

            const panner = audioContext.createStereoPanner();
            panner.pan.value = panValues[i];

            const gain = audioContext.createGain();
            // Slow cosmic attack, long sustain, gradual fade
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.15);   // Slow attack
            gain.gain.linearRampToValueAtTime(0.06, now + 1.0);     // Sustain
            gain.gain.exponentialRampToValueAtTime(0.001, now + 4.0); // Long release

            // Sweeping low-pass filter
            const filter = audioContext.createBiquadFilter();
            filter.type = 'lowpass';
            filter.Q.value = 1.5;
            filter.frequency.setValueAtTime(freq * 1.5, now);
            filter.frequency.linearRampToValueAtTime(freq * 6, now + 0.8);
            filter.frequency.exponentialRampToValueAtTime(freq * 2, now + 3.0);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(panner);
            panner.connect(masterGain);

            osc.start(now);
            osc.stop(now + 5);
            oscillators.push(osc);
        });

        // Shimmer layer: octave-up sine that fades in
        const shimmer = audioContext.createOscillator();
        shimmer.type = 'sine';
        shimmer.frequency.value = freq * 2;
        shimmer.detune.value = 3;

        const shimmerGain = audioContext.createGain();
        shimmerGain.gain.setValueAtTime(0, now);
        shimmerGain.gain.linearRampToValueAtTime(0.05, now + 0.5);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

        shimmer.connect(shimmerGain);
        shimmerGain.connect(masterGain);
        shimmer.start(now);
        shimmer.stop(now + 4);

        // Sub bass sine for depth
        const sub = audioContext.createOscillator();
        sub.type = 'sine';
        sub.frequency.value = freq * 0.5;

        const subGain = audioContext.createGain();
        subGain.gain.setValueAtTime(0, now);
        subGain.gain.linearRampToValueAtTime(0.12, now + 0.1);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);

        sub.connect(subGain);
        subGain.connect(masterGain);
        sub.start(now);
        sub.stop(now + 4);

        // Sparkle noise (cosmic dust)
        const sparkleLen = audioContext.sampleRate * 0.3;
        const sparkleBuf = audioContext.createBuffer(2, sparkleLen, audioContext.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const data = sparkleBuf.getChannelData(ch);
            for (let i = 0; i < sparkleLen; i++) {
                // Random crackles simulating cosmic particles
                data[i] = Math.random() < 0.05 ? (Math.random() * 2 - 1) * 0.4 : 0;
            }
        }
        const sparkle = audioContext.createBufferSource();
        sparkle.buffer = sparkleBuf;

        const sparkleFilter = audioContext.createBiquadFilter();
        sparkleFilter.type = 'highpass';
        sparkleFilter.frequency.value = 3000;

        const sparkleGain = audioContext.createGain();
        sparkleGain.gain.setValueAtTime(0.08, now);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        sparkle.connect(sparkleFilter);
        sparkleFilter.connect(sparkleGain);
        sparkleGain.connect(masterGain);
        sparkle.start(now);
        sparkle.stop(now + 0.3);
    }

    // Click handlers
    keys.forEach(key => {
        key.addEventListener('click', () => {
            const note = key.dataset.note;
            playNote(note);
            key.classList.add('active');
            setTimeout(() => key.classList.remove('active'), 200);
        });
        key.addEventListener('mousedown', (e) => e.preventDefault());
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        const keyMap = {
            'a': 'c4', 'w': 'c#4', 's': 'd4', 'e': 'd#4',
            'd': 'e4', 'f': 'f4', 't': 'f#4', 'g': 'g4',
            'y': 'g#4', 'h': 'a4', 'u': 'a#4', 'j': 'b4',
            'k': 'c5'
        };
        const note = keyMap[e.key.toLowerCase()];
        if (note) {
            const keyElement = document.querySelector(`[data-note="${note}"]`);
            if (keyElement) {
                playNote(note);
                keyElement.classList.add('active');
                setTimeout(() => keyElement.classList.remove('active'), 200);
            }
        }
    });
});
