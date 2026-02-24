// Piano 2 - Neon Electric Piano
// FM synthesis electric piano (Rhodes-style) with bright neon character,
// tremolo, and stereo chorus for a vibrant, electrified sound
document.addEventListener('DOMContentLoaded', () => {
    const keys = document.querySelectorAll('.key');

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioContext = null;

    const freqMap = {
        'c4': 261.63, 'c#4': 277.18, 'd4': 293.66, 'd#4': 311.13,
        'e4': 329.63, 'f4': 349.23, 'f#4': 369.99, 'g4': 392.00,
        'g#4': 415.30, 'a4': 440.00, 'a#4': 466.16, 'b4': 493.88,
        'c5': 523.25
    };

    async function unlockAudio() {
        if (!audioContext) {
            audioContext = new AudioContext();
        }
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }
    }

    async function playNote(note) {
        await unlockAudio();

        const freq = freqMap[note] || 440;
        const now = audioContext.currentTime;

        // ── Master output with soft compression ──
        const compressor = audioContext.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 12;
        compressor.ratio.value = 4;
        compressor.connect(audioContext.destination);

        const masterGain = audioContext.createGain();
        masterGain.gain.value = 0.65;
        masterGain.connect(compressor);

        // ── Tremolo (classic electric piano vibrato) ──
        const tremoloGain = audioContext.createGain();
        tremoloGain.gain.value = 1.0;
        tremoloGain.connect(masterGain);

        const tremoloLFO = audioContext.createOscillator();
        tremoloLFO.type = 'sine';
        tremoloLFO.frequency.value = 5.5; // Tremolo rate
        const tremoloDepth = audioContext.createGain();
        tremoloDepth.gain.value = 0.12; // Subtle tremolo
        tremoloLFO.connect(tremoloDepth);
        tremoloDepth.connect(tremoloGain.gain);
        tremoloLFO.start(now);
        tremoloLFO.stop(now + 3);

        // ── FM Synthesis: Electric Piano Core ──
        // Carrier: sine wave at fundamental frequency
        // Modulator: sine wave that modulates carrier's frequency
        // This creates the bell-like, metallic timbre of electric pianos

        // --- Voice 1: Main FM tine (center) ---
        const modulator1 = audioContext.createOscillator();
        modulator1.type = 'sine';
        modulator1.frequency.value = freq * 14; // High modulation ratio for bell-like tone

        const modGain1 = audioContext.createGain();
        // Modulation depth decays = bright attack fading to warm body
        modGain1.gain.setValueAtTime(freq * 2.5, now);
        modGain1.gain.exponentialRampToValueAtTime(freq * 0.3, now + 0.15);
        modGain1.gain.exponentialRampToValueAtTime(freq * 0.05, now + 1.5);

        const carrier1 = audioContext.createOscillator();
        carrier1.type = 'sine';
        carrier1.frequency.value = freq;

        modulator1.connect(modGain1);
        modGain1.connect(carrier1.frequency);

        const envGain1 = audioContext.createGain();
        envGain1.gain.setValueAtTime(0, now);
        envGain1.gain.linearRampToValueAtTime(0.35, now + 0.005);  // Snappy attack
        envGain1.gain.exponentialRampToValueAtTime(0.18, now + 0.12);
        envGain1.gain.exponentialRampToValueAtTime(0.08, now + 0.6);
        envGain1.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

        carrier1.connect(envGain1);
        envGain1.connect(tremoloGain);

        // --- Voice 2: Detuned left (chorus effect) ---
        const modulator2 = audioContext.createOscillator();
        modulator2.type = 'sine';
        modulator2.frequency.value = freq * 14;

        const modGain2 = audioContext.createGain();
        modGain2.gain.setValueAtTime(freq * 2.0, now);
        modGain2.gain.exponentialRampToValueAtTime(freq * 0.2, now + 0.15);
        modGain2.gain.exponentialRampToValueAtTime(freq * 0.03, now + 1.2);

        const carrier2 = audioContext.createOscillator();
        carrier2.type = 'sine';
        carrier2.frequency.value = freq;
        carrier2.detune.value = -10; // Slightly flat

        modulator2.connect(modGain2);
        modGain2.connect(carrier2.frequency);

        const envGain2 = audioContext.createGain();
        envGain2.gain.setValueAtTime(0, now);
        envGain2.gain.linearRampToValueAtTime(0.15, now + 0.005);
        envGain2.gain.exponentialRampToValueAtTime(0.07, now + 0.12);
        envGain2.gain.exponentialRampToValueAtTime(0.03, now + 0.6);
        envGain2.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

        const panL = audioContext.createStereoPanner();
        panL.pan.value = -0.4;
        carrier2.connect(envGain2);
        envGain2.connect(panL);
        panL.connect(tremoloGain);

        // --- Voice 3: Detuned right (chorus effect) ---
        const modulator3 = audioContext.createOscillator();
        modulator3.type = 'sine';
        modulator3.frequency.value = freq * 14;

        const modGain3 = audioContext.createGain();
        modGain3.gain.setValueAtTime(freq * 2.0, now);
        modGain3.gain.exponentialRampToValueAtTime(freq * 0.2, now + 0.15);
        modGain3.gain.exponentialRampToValueAtTime(freq * 0.03, now + 1.2);

        const carrier3 = audioContext.createOscillator();
        carrier3.type = 'sine';
        carrier3.frequency.value = freq;
        carrier3.detune.value = 10; // Slightly sharp

        modulator3.connect(modGain3);
        modGain3.connect(carrier3.frequency);

        const envGain3 = audioContext.createGain();
        envGain3.gain.setValueAtTime(0, now);
        envGain3.gain.linearRampToValueAtTime(0.15, now + 0.005);
        envGain3.gain.exponentialRampToValueAtTime(0.07, now + 0.12);
        envGain3.gain.exponentialRampToValueAtTime(0.03, now + 0.6);
        envGain3.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

        const panR = audioContext.createStereoPanner();
        panR.pan.value = 0.4;
        carrier3.connect(envGain3);
        envGain3.connect(panR);
        panR.connect(tremoloGain);

        // --- Bark layer: adds the signature electric piano "tock" ---
        const barkOsc = audioContext.createOscillator();
        barkOsc.type = 'square';
        barkOsc.frequency.value = freq * 2;

        const barkFilter = audioContext.createBiquadFilter();
        barkFilter.type = 'bandpass';
        barkFilter.frequency.value = freq * 4;
        barkFilter.Q.value = 5;

        const barkGain = audioContext.createGain();
        barkGain.gain.setValueAtTime(0, now);
        barkGain.gain.linearRampToValueAtTime(0.08, now + 0.002);
        barkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        barkOsc.connect(barkFilter);
        barkFilter.connect(barkGain);
        barkGain.connect(tremoloGain);

        // --- Start all oscillators ---
        [carrier1, modulator1, carrier2, modulator2, carrier3, modulator3, barkOsc].forEach(osc => {
            osc.start(now);
            osc.stop(now + 3);
        });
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
