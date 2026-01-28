class AudioSystem {
    constructor() {
        this.ctx = null;
        this.isEnabled = false;
        this.masterGain = null;
        this.ambientOsc = null; // For the hum

        this.init();
    }

    init() {
        this.injectUI();
    }

    injectUI() {
        const btn = document.createElement('button');
        btn.id = 'audio-toggle';
        btn.className = 'fixed bottom-8 right-8 z-40 bg-black/50 backdrop-blur-md border border-white/10 text-white/50 hover:text-white p-3 rounded-full transition-all duration-300 hover:scale-110';
        btn.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clip-rule="evenodd" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
        `;
        btn.title = "Enable Audio Context";
        document.body.appendChild(btn);

        btn.addEventListener('click', () => this.toggleAudio());
    }

    toggleAudio() {
        if (!this.isEnabled) {
            this.enable();
        } else {
            this.disable();
        }
    }

    async enable() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.1; // Low volume
            this.masterGain.connect(this.ctx.destination);
        }

        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }

        this.isEnabled = true;
        this.updateIcon('on');
        this.startAmbience();
        this.attachHoverSounds();
    }

    disable() {
        this.isEnabled = false;
        this.updateIcon('off');
        this.stopAmbience();
        if (this.ctx) this.ctx.suspend();
    }

    updateIcon(state) {
        const btn = document.getElementById('audio-toggle');
        if (state === 'on') {
            btn.innerHTML = `
                <svg class="w-5 h-5 text-vividAzure" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
            `;
            btn.classList.add('border-vividAzure/50');
        } else {
            btn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clip-rule="evenodd" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
            `;
            btn.classList.remove('border-vividAzure/50');
        }
    }

    startAmbience() {
        // Synthesizing "Brown Noise" approximate (Server Hum)
        const bufferSize = this.ctx.sampleRate * 2; // 2 seconds buffer
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Simple brown noise generation
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            data[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = data[i];
            data[i] *= 3.5; // Gain compensation
        }

        this.ambientNode = this.ctx.createBufferSource();
        this.ambientNode.buffer = buffer;
        this.ambientNode.loop = true;

        // Lowpass filter to make it "rumbly"
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 150; // Deep rumble

        const ambientGain = this.ctx.createGain();
        ambientGain.gain.value = 0.15; // Subtle

        this.ambientNode.connect(filter);
        filter.connect(ambientGain);
        ambientGain.connect(this.masterGain);

        this.ambientNode.start();
    }

    stopAmbience() {
        if (this.ambientNode) {
            this.ambientNode.stop();
            this.ambientNode = null;
        }
    }

    // Hightech blip sound
    playHoverSound() {
        if (!this.isEnabled || !this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    attachHoverSounds() {
        const interactiveElements = document.querySelectorAll('a, button, .project-card');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => this.playHoverSound());
        });
    }
}

// Make global
window.AudioSystem = AudioSystem;
