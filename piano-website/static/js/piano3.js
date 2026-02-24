// Piano 3 - Forest Melodies
// Nature-inspired sounds: water droplets, wind chimes, wooden xylophone,
// bird-like chirps, and gentle wind — unmistakably organic and earthy
document.addEventListener('DOMContentLoaded', () => {
    const keys = document.querySelectorAll('.key');

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioContext = null;
    let forestReverbBuf = null;

    const freqMap = {
        'c4': 261.63, 'c#4': 277.18, 'd4': 293.66, 'd#4': 311.13,
        'e4': 329.63, 'f4': 349.23, 'f#4': 369.99, 'g4': 392.00,
        'g#4': 415.30, 'a4': 440.00, 'a#4': 466.16, 'b4': 493.88,
        'c5': 523.25
    };

    function createForestReverb(ctx) {
        const rate = ctx.sampleRate;
        const len = rate * 3.5;
        const buf = ctx.createBuffer(2, len, rate);
        for (let ch = 0; ch < 2; ch++) {
            const d = buf.getChannelData(ch);
            for (let i = 0; i < len; i++) {
                const t = i / rate;
                d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 1.2) * 0.4;
            }
        }
        return buf;
    }

    async function unlockAudio() {
        if (!audioContext) {
            audioContext = new AudioContext();
            forestReverbBuf = createForestReverb(audioContext);
        }
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }
    }

    async function playNote(note) {
        await unlockAudio();

        const freq = freqMap[note] || 440;
        const now = audioContext.currentTime;

        // ── Reverb (forest echo) ──
        const conv = audioContext.createConvolver();
        conv.buffer = forestReverbBuf;
        const wetGain = audioContext.createGain();
        wetGain.gain.value = 0.4;
        conv.connect(wetGain);
        wetGain.connect(audioContext.destination);

        const dryGain = audioContext.createGain();
        dryGain.gain.value = 0.6;
        dryGain.connect(audioContext.destination);

        const master = audioContext.createGain();
        master.gain.value = 0.75;
        master.connect(dryGain);
        master.connect(conv);

        // ═══════════════════════════════════════════
        // LAYER 1: Water Droplet
        // Sharp sine "plop" with quick pitch bend down
        // ═══════════════════════════════════════════
        const dropOsc = audioContext.createOscillator();
        dropOsc.type = 'sine';
        dropOsc.frequency.setValueAtTime(freq * 3, now);
        dropOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.06);

        const dropGain = audioContext.createGain();
        dropGain.gain.setValueAtTime(0, now);
        dropGain.gain.linearRampToValueAtTime(0.30, now + 0.002);
        dropGain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
        dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        // Bandpass to make it sound "wet"
        const dropFilter = audioContext.createBiquadFilter();
        dropFilter.type = 'bandpass';
        dropFilter.frequency.value = freq * 2;
        dropFilter.Q.value = 3;

        dropOsc.connect(dropFilter);
        dropFilter.connect(dropGain);
        dropGain.connect(master);

        dropOsc.start(now);
        dropOsc.stop(now + 0.7);

        // ═══════════════════════════════════════════
        // LAYER 2: Wooden Xylophone / Marimba body
        // Triangle wave with fast decay — woody & warm
        // ═══════════════════════════════════════════
        const woodOsc = audioContext.createOscillator();
        woodOsc.type = 'triangle';
        woodOsc.frequency.value = freq;

        const woodGain = audioContext.createGain();
        woodGain.gain.setValueAtTime(0, now);
        woodGain.gain.linearRampToValueAtTime(0.25, now + 0.004);
        woodGain.gain.exponentialRampToValueAtTime(0.10, now + 0.15);
        woodGain.gain.exponentialRampToValueAtTime(0.04, now + 0.8);
        woodGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

        // Low-pass for warmth
        const woodLP = audioContext.createBiquadFilter();
        woodLP.type = 'lowpass';
        woodLP.frequency.value = freq * 3;
        woodLP.Q.value = 0.7;

        woodOsc.connect(woodLP);
        woodLP.connect(woodGain);
        woodGain.connect(master);

        woodOsc.start(now);
        woodOsc.stop(now + 3);

        // ═══════════════════════════════════════════
        // LAYER 3: Wind Chime shimmer
        // High-frequency sine cluster that rings out
        // ═══════════════════════════════════════════
        const chimeRatios = [4.17, 5.43, 6.71, 8.12]; // Inharmonic for metallic chime
        chimeRatios.forEach((ratio, idx) => {
            const chime = audioContext.createOscillator();
            chime.type = 'sine';
            chime.frequency.value = freq * ratio;

            const cGain = audioContext.createGain();
            const startTime = now + 0.01 + idx * 0.015; // Staggered
            cGain.gain.setValueAtTime(0, startTime);
            cGain.gain.linearRampToValueAtTime(0.025, startTime + 0.003);
            cGain.gain.exponentialRampToValueAtTime(0.008, startTime + 0.2);
            cGain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.0 + idx * 0.3);

            // Pan chimes across stereo for width
            const pan = audioContext.createStereoPanner();
            pan.pan.value = -0.6 + (idx * 0.4);

            chime.connect(cGain);
            cGain.connect(pan);
            pan.connect(master);

            chime.start(startTime);
            chime.stop(startTime + 1.5 + idx * 0.3);
        });

        // ═══════════════════════════════════════════
        // LAYER 4: Bird chirp (short FM blip on attack)
        // Quick frequency sweep upward — like a small bird
        // ═══════════════════════════════════════════
        const birdOsc = audioContext.createOscillator();
        birdOsc.type = 'sine';
        birdOsc.frequency.setValueAtTime(freq * 2, now);
        birdOsc.frequency.exponentialRampToValueAtTime(freq * 4.5, now + 0.03);
        birdOsc.frequency.exponentialRampToValueAtTime(freq * 3, now + 0.06);

        const birdGain = audioContext.createGain();
        birdGain.gain.setValueAtTime(0, now);
        birdGain.gain.linearRampToValueAtTime(0.06, now + 0.005);
        birdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        birdOsc.connect(birdGain);
        birdGain.connect(master);

        birdOsc.start(now);
        birdOsc.stop(now + 0.1);

        // ═══════════════════════════════════════════
        // LAYER 5: Gentle wind / breath noise
        // Filtered noise that swells briefly
        // ═══════════════════════════════════════════
        const windLen = audioContext.sampleRate * 0.4;
        const windBuf = audioContext.createBuffer(2, windLen, audioContext.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const wd = windBuf.getChannelData(ch);
            for (let i = 0; i < windLen; i++) {
                wd[i] = (Math.random() * 2 - 1);
            }
        }
        const wind = audioContext.createBufferSource();
        wind.buffer = windBuf;

        const windBP = audioContext.createBiquadFilter();
        windBP.type = 'bandpass';
        windBP.frequency.value = 800 + Math.random() * 600;
        windBP.Q.value = 0.4;

        const windGain = audioContext.createGain();
        windGain.gain.setValueAtTime(0, now);
        windGain.gain.linearRampToValueAtTime(0.025, now + 0.08);
        windGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        wind.connect(windBP);
        windBP.connect(windGain);
        windGain.connect(master);

        wind.start(now);
        wind.stop(now + 0.4);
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
