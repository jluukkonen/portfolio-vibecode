// YouTube Comment Miner (Refactored for Corpus Forge)
// Mode: Client-Side API Only

class CommentMiner {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.comments = [];
        this.videoInfo = {};
        this.isMining = false;
    }

    initializeElements() {
        this.urlInput = document.getElementById('youtube-url');
        this.apiKeyInput = document.getElementById('api-key');
        this.sortSelect = document.getElementById('sort-order');
        this.maxResultsInput = document.getElementById('max-results');
        this.extractBtn = document.getElementById('extract-btn');

        this.progressSection = document.getElementById('progress-section');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        this.fetchedCount = document.getElementById('fetched-count');

        this.resultSection = document.getElementById('result-section');
        this.commentLog = document.getElementById('comment-log');
        this.resultActions = document.getElementById('result-actions');
        this.placeholderState = document.getElementById('placeholder-state');

        this.downloadBtn = document.getElementById('download-csv-btn');
        this.copyBtn = document.getElementById('copy-json-btn');
    }

    bindEvents() {
        console.log('BINDING_EVENTS...');
        this.extractBtn.addEventListener('click', () => {
            console.log('BUTTON_CLICKED');
            this.startMining();
        });
        this.downloadBtn.addEventListener('click', () => this.exportCSV());
        this.copyBtn.addEventListener('click', () => this.copyJSON());
    }

    async startMining() {
        if (this.isMining) return;

        const url = this.urlInput.value.trim();
        const apiKey = this.apiKeyInput.value.trim();
        const order = this.sortSelect.value;
        const maxLimit = parseInt(this.maxResultsInput.value) || 200;

        this.log(`> INIT: Input Validation... [URL Length: ${url.length}]`);

        const isValid = this.isValidYouTubeUrl(url);
        if (!url || !isValid) {
            this.log(`ERROR: Invalid URL (Valid: ${isValid}). Check format.`, true);
            this.isMining = false;
            this.updateUIState(false);
            return;
        }
        if (!apiKey) {
            this.log('ERROR: API Key Missing.', true);
            this.isMining = false;
            this.updateUIState(false);
            return;
        }

        this.log(`> VALIDATION_SUCCESS. STARTING_MINING...`);
        this.isMining = true;
        this.comments = [];
        this.updateUIState(true);
        this.showProgress();

        try {
            this.log(`> TARGET: ${url}`);
            const videoId = this.extractVideoId(url);
            this.log(`> VIDEO_ID: ${videoId}`);

            // 1. Get Metadata
            await this.updateProgress(5, 'FETCHING_METADATA...');
            this.videoInfo = await this.getVideoInfo(videoId, apiKey);
            this.log(`> METADATA: ${this.videoInfo.title} (${this.videoInfo.channelTitle})`);

            // 2. Loop for Comments
            await this.fetchCommentsLoop(videoId, apiKey, order, maxLimit);

            // 3. Complete
            await this.updateProgress(100, 'MINING_COMPLETE');
            this.log(`> MINING_COMPLETE. Total Extracted: ${this.comments.length}`);

            this.resultActions.style.display = 'flex';

        } catch (error) {
            this.log(`> FATAL_ERROR: ${error.message}`, true);
            console.error(error);
        } finally {
            this.isMining = false;
            this.updateUIState(false);
        }
    }

    async fetchCommentsLoop(videoId, apiKey, order, maxLimit) {
        let nextPageToken = null;
        let totalFetched = 0;

        this.log(`> INITIATING_MINING_SEQUENCE [Limit: ${maxLimit}]...`);

        do {
            const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet,replies&videoId=${videoId}&key=${apiKey}&maxResults=100&order=${order}${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;

            const response = await fetch(url);

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || `API_ERROR_${response.status}`);
            }

            const data = await response.json();
            const items = data.items || [];

            if (items.length === 0) break;

            // Process Items
            items.forEach(item => {
                const top = item.snippet.topLevelComment.snippet;
                const commentObj = {
                    id: item.id,
                    author: top.authorDisplayName,
                    text: top.textDisplay,
                    likes: top.likeCount,
                    published: top.publishedAt,
                    isReply: false
                };
                this.comments.push(commentObj);

                // Replies
                if (item.replies) {
                    item.replies.comments.forEach(reply => {
                        const r = reply.snippet;
                        this.comments.push({
                            id: reply.id,
                            author: r.authorDisplayName,
                            text: r.textDisplay,
                            likes: r.likeCount,
                            published: r.publishedAt,
                            isReply: true,
                            parentId: item.id
                        });
                    });
                }
            });

            totalFetched = this.comments.length;
            this.fetchedCount.innerText = totalFetched;

            // Update Progress Bar (Visual estimate)
            const percent = Math.min(95, Math.floor((totalFetched / maxLimit) * 100));
            await this.updateProgress(percent, `MINING_BATCH_${Math.ceil(totalFetched / 100)}...`);

            // Log Sample
            const lastComment = this.comments[this.comments.length - 1];
            this.log(`> [${lastComment.published.substring(11, 19)}] ${lastComment.author}: ${lastComment.text.substring(0, 40)}...`);

            nextPageToken = data.nextPageToken;

        } while (nextPageToken && totalFetched < maxLimit && this.isMining);
    }

    isValidYouTubeUrl(url) {
        return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/.test(url);
    }

    extractVideoId(url) {
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
        return match ? match[1] : null;
    }

    async getVideoInfo(videoId, apiKey) {
        const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`);
        if (!res.ok) throw new Error('METADATA_FETCH_FAILED');
        const data = await res.json();
        return data.items[0].snippet;
    }

    // UI Helpers
    updateUIState(mining) {
        this.extractBtn.disabled = mining;
        this.extractBtn.innerHTML = mining ?
            '<span class="animate-pulse">MINING_IN_PROGRESS...</span>' :
            '<span>> INITIATE_MINING</span><span class="group-hover:translate-x-1 transition-transform">→</span>';

        if (mining) {
            this.placeholderState.classList.add('hidden');
            this.resultSection.classList.remove('hidden');
            this.progressSection.classList.remove('hidden');
        }
    }

    showProgress() {
        this.progressSection.classList.remove('hidden');
    }

    async updateProgress(percent, text) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.innerText = text;
        // await new Promise(r => setTimeout(r, 100));
    }

    log(msg, isError = false) {
        if (!this.commentLog) return console.error('Log container missing', msg);

        const div = document.createElement('div');
        div.className = `font-mono text-xs ${isError ? 'text-red-400' : 'text-white/60'} border-l-2 ${isError ? 'border-red-500' : 'border-neonPurple/30'} pl-2 py-1`;
        div.innerText = msg;
        this.commentLog.appendChild(div);

        // Force scroll with slight delay to ensure render
        setTimeout(() => {
            this.commentLog.scrollTop = this.commentLog.scrollHeight;
        }, 10);
    }

    // Export
    exportCSV() {
        if (this.comments.length === 0) return;

        const headers = ['ID', 'Author', 'Likes', 'Date', 'Type', 'Text'];
        const rows = this.comments.map(c => [
            c.id,
            `"${c.author.replace(/"/g, '""')}"`,
            c.likes,
            c.published,
            c.isReply ? 'Reply' : 'Comment',
            `"${c.text.replace(/"/g, '""').replace(/\n/g, ' ')}"`
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `comments_${this.videoInfo.title.substring(0, 10)}.csv`;
        a.click();
    }

    copyJSON() {
        const json = JSON.stringify(this.comments, null, 2);
        navigator.clipboard.writeText(json).then(() => alert('JSON copied to clipboard!'));
    }
}

// Initialize
window.addEventListener('load', () => {
    // Initialize Command Palette if available
    if (window.CommandPalette) new window.CommandPalette();

    // Initialize Miner
    new CommentMiner();
});
