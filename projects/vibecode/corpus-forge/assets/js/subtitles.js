// YouTube Subtitle Extractor (Refactored for Corpus Forge + OAuth)
// Mode: OAuth 2.0 Client-Side

class SubtitleExtractor {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.subtitles = [];
        this.videoInfo = {};
        this.auth = null;
        this.mode = 'proxy'; // 'proxy' or 'oauth'
        this.checkBackendStatus();
    }

    initializeElements() {
        this.youtubeUrlInput = document.getElementById('youtube-url');
        this.clientIdInput = document.getElementById('client-id');
        this.authBtn = document.getElementById('auth-btn');
        this.authStatus = document.getElementById('auth-status');

        // Mode Switch
        this.modeProxyBtn = document.getElementById('mode-proxy');
        this.modeOauthBtn = document.getElementById('mode-oauth');
        this.configProxy = document.getElementById('config-proxy');
        this.configOauth = document.getElementById('config-oauth');
        this.backendDot = document.getElementById('backend-status-dot');
        this.backendText = document.getElementById('backend-status-text');

        this.languageSelect = document.getElementById('language-select');
        this.templateSelect = document.getElementById('html-template');
        this.extractBtn = document.getElementById('extract-btn');
        this.progressSection = document.getElementById('progress-section');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        this.resultSection = document.getElementById('result-section');
        this.subtitleText = document.getElementById('subtitle-text');
        this.previewBtn = document.getElementById('preview-btn');
        this.downloadBtn = document.getElementById('download-btn');
        this.copyBtn = document.getElementById('copy-btn');
        this.previewModal = document.getElementById('preview-modal');
        this.closePreview = document.getElementById('close-preview');
        this.placeholderState = document.getElementById('placeholder-state');
        this.resultActions = document.getElementById('result-actions');
    }

    bindEvents() {
        this.modeProxyBtn.addEventListener('click', () => this.setMode('proxy'));
        this.modeOauthBtn.addEventListener('click', () => this.setMode('oauth'));

        this.authBtn.addEventListener('click', () => this.handleAuthClick());
        this.extractBtn.addEventListener('click', () => this.extractSubtitles());
        this.previewBtn.addEventListener('click', () => this.showPreview());
        this.downloadBtn.addEventListener('click', () => this.downloadHTML());
        this.copyBtn.addEventListener('click', () => this.copyHTML());
        this.closePreview.addEventListener('click', () => this.hidePreview());

        // Close modal when clicking outside
        this.previewModal.addEventListener('click', (e) => {
            if (e.target === this.previewModal) {
                this.hidePreview();
            }
        });

        // Toggle Copy Button Text
        this.copyTriggered = false;

        // Restore Client ID from storage
        const storedId = localStorage.getItem('vibecode_client_id');
        if (storedId && this.clientIdInput) this.clientIdInput.value = storedId;
    }

    setMode(mode) {
        this.mode = mode;
        if (mode === 'proxy') {
            this.modeProxyBtn.classList.replace('bg-black/40', 'bg-neonPurple/20');
            this.modeProxyBtn.classList.replace('text-white/50', 'text-white');
            this.modeProxyBtn.classList.add('border-neonPurple');

            this.modeOauthBtn.classList.replace('bg-neonPurple/20', 'bg-black/40');
            this.modeOauthBtn.classList.replace('text-white', 'text-white/50');
            this.modeOauthBtn.classList.remove('border-neonPurple');

            this.configProxy.classList.remove('hidden');
            this.configOauth.classList.add('hidden');
        } else {
            this.modeOauthBtn.classList.replace('bg-black/40', 'bg-neonPurple/20');
            this.modeOauthBtn.classList.replace('text-white/50', 'text-white');
            this.modeOauthBtn.classList.add('border-neonPurple');

            this.modeProxyBtn.classList.replace('bg-neonPurple/20', 'bg-black/40');
            this.modeProxyBtn.classList.replace('text-white', 'text-white/50');
            this.modeProxyBtn.classList.remove('border-neonPurple');

            this.configOauth.classList.remove('hidden');
            this.configProxy.classList.add('hidden');
        }
    }

    async checkBackendStatus() {
        try {
            const res = await fetch('http://localhost:8000/health');
            if (res.ok) {
                this.backendDot.className = 'w-2 h-2 rounded-full bg-neonGreen shadow-[0_0_8px_#00ff9d]';
                this.backendText.innerText = 'Backend: Online (Port 8000)';
                this.backendText.classList.add('text-neonGreen');
            }
        } catch (e) {
            this.backendDot.className = 'w-2 h-2 rounded-full bg-red-500';
            this.backendText.innerText = 'Backend: Offline (Run server.py)';
            this.backendText.classList.add('text-red-400');
        }
    }

    async handleAuthClick() {
        const clientId = this.clientIdInput.value.trim();
        if (!clientId) {
            this.showError('ERROR: Client ID Required for OAuth.');
            return;
        }

        localStorage.setItem('vibecode_client_id', clientId);

        if (!this.auth) {
            this.auth = new AuthHandler({
                clientId: clientId,
                onSignIn: (token) => {
                    this.authStatus.innerText = 'Status: Authenticated ✅';
                    this.authStatus.className = 'text-[10px] text-neonGreen text-center';
                    this.authBtn.innerText = 'Authenticated';
                    this.authBtn.disabled = true;
                    this.authBtn.className = 'w-full bg-neonGreen/20 border border-neonGreen/50 text-neonGreen font-mono py-2 rounded mb-2 cursor-default';
                }
            });
            try {
                await this.auth.init();
            } catch (e) {
                this.showError('Auth Init Failed: ' + e);
                return;
            }
        }

        this.auth.signIn();
    }

    async extractSubtitles() {
        const url = this.youtubeUrlInput.value.trim();
        const language = this.languageSelect.value;
        const template = this.templateSelect.value;

        if (!url) {
            this.showError('ERROR: NO_URL_DETECTED');
            return;
        }

        if (!this.isValidYouTubeUrl(url)) {
            this.showError('ERROR: INVALID_YOUTUBE_URL');
            return;
        }

        try {
            this.showProgress();
            this.extractBtn.disabled = true;
            this.extractBtn.innerHTML = '<span class="animate-pulse">PROCESSING...</span>';

            if (this.mode === 'proxy') {
                await this.extractViaProxy(url, language);
            } else {
                if (!this.auth || !this.auth.getToken()) {
                    throw new Error('AUTH_REQUIRED. Please Sign In.');
                }
                // Extract video ID from URL
                const videoId = this.extractVideoId(url);
                const token = this.auth.getToken();

                // Get video information
                await this.updateProgress(20, 'FETCHING_METADATA...');
                await this.extractRealSubtitles(videoId, language, token);
            }

            // Generate View
            this.displaySubtitles();
            await this.updateProgress(100, 'COMPLETE');
            setTimeout(() => this.hideProgress(), 1000);

        } catch (error) {
            this.showError('FAILED: ' + error.message);
            this.hideProgress();
        } finally {
            this.extractBtn.disabled = false;
            this.extractBtn.innerHTML = `<span>> INITIATE_EXTRACTION</span><span class="group-hover:translate-x-1 transition-transform">→</span>`;
        }
    }

    async extractViaProxy(url, language) {
        await this.updateProgress(30, 'CONNECTING_TO_PROXY...');

        const response = await fetch('http://localhost:8000/api/transcript', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, language })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || 'PROXY_ERROR');
        }

        await this.updateProgress(70, 'RECEIVING_DATA_STREAM...');
        const data = await response.json();
        this.subtitles = data.transcript;
        this.videoInfo = { title: `Video ${data.videoId}` }; // Basic info from proxy
    }


    isValidYouTubeUrl(url) {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
        return youtubeRegex.test(url);
    }

    extractVideoId(url) {
        const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
        const match = url.match(regex);
        return match ? match[1] : null;
    }

    async extractRealSubtitles(videoId, language, token) {
        console.log(`[CORE] Starting extraction for ${videoId} in ${language}`);

        // 1. Get Video Metadata
        this.videoInfo = await this.getVideoInfo(videoId, token);

        await this.updateProgress(40, 'SCANNING_TRACKS...');

        // 2. Get Subtitle Tracks
        const subtitleTracks = await this.getSubtitleTracks(videoId, token);

        // 3. Select Track
        const selectedTrack = this.selectBestSubtitleTrack(subtitleTracks, language);
        if (!selectedTrack) throw new Error(`NO_TRACK_FOUND_FOR_${language.toUpperCase()}`);

        await this.updateProgress(60, 'DOWNLOADING_PAYLOAD...');

        // 4. Download Caption Data
        const subtitleData = await this.downloadSubtitles(selectedTrack.id, token);

        await this.updateProgress(80, 'PARSING_DATA...');

        // 5. Parse
        this.subtitles = this.parseRawSubtitle(subtitleData);

        if (this.subtitles.length === 0) throw new Error('EMPTY_PAYLOAD');
    }

    async getVideoInfo(videoId, token) {
        // Fetch real metadata from YouTube API
        const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${videoId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error(`API_ERROR_${response.status}`);
        const data = await response.json();

        if (!data.items || data.items.length === 0) throw new Error('VIDEO_NOT_FOUND');
        const snippet = data.items[0].snippet;
        const duration = data.items[0].contentDetails.duration; // PT1H2M...

        return {
            title: snippet.title,
            duration: this.parseISO8601Duration(duration),
            language: snippet.defaultAudioLanguage || 'en',
            description: snippet.description
        };
    }

    async getSubtitleTracks(videoId, token) {
        const response = await fetch(`https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${videoId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error(`API_ERROR_${response.status}`);
        const data = await response.json();

        if (!data.items || data.items.length === 0) throw new Error('NO_CAPTIONS_AVAILABLE');

        return data.items.map(item => ({
            id: item.id,
            language: item.snippet.language,
            name: item.snippet.name || item.snippet.language,
            format: item.snippet.trackKind === 'ASR' ? 'asr' : 'std'
        }));
    }

    selectBestSubtitleTrack(tracks, preferredLanguage) {
        if (preferredLanguage === 'auto') {
            const englishTrack = tracks.find(t => t.language === 'en');
            return englishTrack || tracks[0];
        }

        const exactMatch = tracks.find(t => t.language === preferredLanguage);
        if (exactMatch) return exactMatch;

        return tracks[0]; // Fallback
    }

    async downloadSubtitles(captionId, token) {
        // Use GAPI Request to handle CORS correctly 
        try {
            const response = await gapi.client.request({
                'path': `https://www.googleapis.com/youtube/v3/captions/${captionId}`,
                'params': { 'tfmt': 'sbv' },
                'headers': { 'Authorization': `Bearer ${token}` }
            });
            // GAPI returns the body in response.body
            return response.body;
        } catch (e) {
            console.error('GAPI Download Failed:', e);
            throw new Error(`DOWNLOAD_FAILED_${e.result?.error?.code || 'UNKNOWN'}`);
        }
    }

    parseRawSubtitle(text) {
        // Simple SBV/SRT parser for Demo
        // SBV format: 
        // 0:00:00.000,0:00:05.000
        // Caption text line

        const lines = text.split('\n');
        const subs = [];
        let currentSub = null;

        // Very basic regex for SBV timestamps
        const timeRegex = /(\d+:\d+:\d+\.\d+),(\d+:\d+:\d+\.\d+)/;

        for (let line of lines) {
            line = line.trim();
            if (!line) continue;

            const match = line.match(timeRegex);
            if (match) {
                if (currentSub) subs.push(currentSub);
                currentSub = { start: match[1], end: match[2], text: '' };
            } else if (currentSub) {
                currentSub.text += line + ' ';
            }
        }
        if (currentSub) subs.push(currentSub);

        // Fallback for empty parse (if format differ)
        if (subs.length === 0) return [{ start: '00:00', end: '00:00', text: text }];

        return subs;
    }

    parseISO8601Duration(duration) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 'Unknown';
        const hours = parseInt(match[1]) || 0;
        const minutes = parseInt(match[2]) || 0;
        const seconds = parseInt(match[3]) || 0;
        if (hours > 0) return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    formatTime(seconds) {
        // Just pass through if string (SBV)
        if (typeof seconds === 'string') return seconds.split('.')[0];
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    // UI Updates
    showError(msg) {
        // alert(msg); // Removed: Alerts can be blocked or annoying
        console.error(msg);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'font-mono text-xs text-red-400 border-l-2 border-red-400 pl-2 py-2 mb-2 bg-red-900/10';
        errorDiv.innerText = msg;

        // Ensure result section is visible to show error
        this.resultSection.classList.remove('hidden');
        this.placeholderState.classList.add('hidden');

        // Add to top of subtitle text area
        this.subtitleText.insertBefore(errorDiv, this.subtitleText.firstChild);
    }

    showProgress() {
        this.progressSection.classList.remove('hidden');
    }

    hideProgress() {
        this.progressSection.classList.add('hidden');
    }

    async updateProgress(percent, text) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.innerText = text;
        return new Promise(r => setTimeout(r, 400)); // Visual delay
    }

    displaySubtitles() {
        const html = this.subtitles.map(sub => `
            <div class="mb-4 font-mono text-xs hover:bg-white/5 p-2 rounded transition-colors group">
                <span class="text-neonGreen mr-4 opacity-50 group-hover:opacity-100">[${sub.start}]</span>
                <span class="text-white/80">${sub.text}</span>
            </div>
        `).join('');

        this.subtitleText.innerHTML = html;
        this.placeholderState.classList.add('hidden');
        this.resultSection.classList.remove('hidden');
        this.resultActions.style.display = 'flex';
    }

    // Export Logic
    generateHTML(template) {
        const title = this.videoInfo.title || 'Extracted Subtitles';
        return `<html><body><h1>${title}</h1><pre>${this.subtitles.map(s => `[${s.start}] ${s.text}`).join('\n')}</pre></body></html>`;
    }

    downloadHTML() {
        const content = this.generateHTML(this.templateSelect.value);
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'subtitles.html';
        a.click();
    }

    // Stub
    showPreview() { }
    hidePreview() { }
    copyHTML() { }

    // Cleaned up duplicate logic

}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Just init, Auth handles itself on click
    new SubtitleExtractor();
});
