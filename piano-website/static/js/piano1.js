// Piano 1 - Classic Grand Piano
// Rich, warm acoustic piano sound with harmonics and reverb
document.addEventListener('DOMContentLoaded', () => {
    const keys = document.querySelectorAll('.key');

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioContext = null;
    let reverbBuffer = null;

    const freqMap = {
        'c4': 261.63, 'c#4': 277.18, 'd4': 293.66, 'd#4': 311.13,
        'e4': 329.63, 'f4': 349.23, 'f#4': 369.99, 'g4': 392.00,
        'g#4': 415.30, 'a4': 440.00, 'a#4': 466.16, 'b4': 493.88,
        'c5': 523.25
    };

    // Generate impulse response for reverb
    function createReverbImpulse(ctx, duration, decay) {
        const rate = ctx.sampleRate;
        const length = rate * duration;
        const impulse = ctx.createBuffer(2, length, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = impulse.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
            }
        }
        return impulse;
    }

    async function unlockAudio() {
        if (!audioContext) {
            audioContext = new AudioContext();
            reverbBuffer = createReverbImpulse(audioContext, 2.5, 3.5);
        }
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }
    }

    async function playNote(note) {
        await unlockAudio();

        const freq = freqMap[note] || 440;
        const now = audioContext.currentTime;

        // Master gain for this note
        const masterGain = audioContext.createGain();

        // Reverb send
        const convolver = audioContext.createConvolver();
        convolver.buffer = reverbBuffer;
        const reverbGain = audioContext.createGain();
        reverbGain.gain.value = 0.15;

        // Dry/wet mix
        const dryGain = audioContext.createGain();
        dryGain.gain.value = 0.85;

        masterGain.connect(dryGain);
        masterGain.connect(convolver);
        convolver.connect(reverbGain);
        dryGain.connect(audioContext.destination);
        reverbGain.connect(audioContext.destination);

        // Harmonics for a rich piano timbre (fundamental + overtones)
        const harmonics = [
            { ratio: 1,   gain: 0.45, type: 'sine' },       // Fundamental
            { ratio: 2,   gain: 0.20, type: 'sine' },       // 2nd harmonic
            { ratio: 3,   gain: 0.10, type: 'sine' },       // 3rd harmonic
            { ratio: 4,   gain: 0.06, type: 'sine' },       // 4th harmonic
            { ratio: 5,   gain: 0.03, type: 'sine' },       // 5th harmonic
            { ratio: 6,   gain: 0.015, type: 'sine' },      // 6th harmonic
        ];

        const oscillators = [];
        harmonics.forEach(h => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();

            osc.type = h.type;
            osc.frequency.value = freq * h.ratio;

            // Slight detune for warmth on higher harmonics
            if (h.ratio > 1) {
                osc.detune.value = (Math.random() - 0.5) * 4;
            }

            // Piano envelope: quick attack, moderate decay, gentle sustain, long release
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(h.gain, now + 0.008);          // Fast attack
            gain.gain.exponentialRampToValueAtTime(h.gain * 0.5, now + 0.15); // Quick initial decay
            gain.gain.exponentialRampToValueAtTime(h.gain * 0.2, now + 0.8);  // Sustain fade
            gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);         // Release

            osc.connect(gain);
            gain.connect(masterGain);

            osc.start(now);
            osc.stop(now + 3);
            oscillators.push(osc);
        });

        // Hammer strike noise for realism
        const noiseLength = audioContext.sampleRate * 0.04;
        const noiseBuffer = audioContext.createBuffer(1, noiseLength, audioContext.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseLength; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * 0.3;
        }
        const noiseSource = audioContext.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        const noiseFilter = audioContext.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = freq * 3;
        noiseFilter.Q.value = 2;

        const noiseGain = audioContext.createGain();
        noiseGain.gain.setValueAtTime(0.08, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(masterGain);
        noiseSource.start(now);
        noiseSource.stop(now + 0.06);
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

