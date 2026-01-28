class CommandPalette {
    constructor() {
        this.isOpen = false;
        this.selectedIndex = 0;

        // Dynamic path prefix based on current location depth
        this.prefix = this.getPathPrefix();

        this.commands = [
            // Top Level Navigation
            { id: 'home', label: '/home', desc: 'Go to Top', isTopLevel: true, action: () => window.location.href = this.prefix + 'index.html' },
            { id: 'projects', label: '/projects', desc: 'Browse Projects', isTopLevel: true, action: () => window.location.href = this.prefix + 'index.html#projects' },
            { id: 'vibecode', label: '/vibecode', desc: 'Vibecode Labs (Hub)', isTopLevel: true, action: () => window.location.href = this.prefix + 'projects/vibecode/index.html' },
            { id: 'system-override', label: '/vibecode/system-override', desc: 'GAME: System Override', isTopLevel: false, action: () => window.location.href = this.prefix + 'projects/vibecode/system-override/index.html' },
            { id: 'essays', label: '/essays', desc: 'Read Essays', isTopLevel: true, action: () => window.location.href = this.prefix + 'essays.html' },

            // Vibecode Experiments
            { id: 'sentiment', label: '/vibecode/sentiment', desc: 'Sentiment Satellite', isTopLevel: false, action: () => window.location.href = this.prefix + 'essays/sentiment/index.html' },
            { id: 'corpus', label: '/vibecode/corpus', desc: 'Corpus Forge Toolkit', isTopLevel: false, action: () => window.location.href = this.prefix + 'projects/vibecode/corpus-forge/index.html' },
            { id: 'subs', label: '/vibecode/corpus/subs', desc: '> Subtitle Extractor', isTopLevel: false, action: () => window.location.href = this.prefix + 'projects/vibecode/corpus-forge/subtitles.html' },
            { id: 'comments', label: '/vibecode/corpus/comments', desc: '> Comment Miner', isTopLevel: false, action: () => window.location.href = this.prefix + 'projects/vibecode/corpus-forge/comments.html' },

            // Interactive Projects
            { id: 'r-bit', label: '/projects/r-bit', desc: 'R-bit Concept Showcase', isTopLevel: false, action: () => window.location.href = this.prefix + 'projects/r-bit/index.html' },
            { id: 'void', label: '/void', desc: 'Signal Lost (404)', isTopLevel: false, action: () => window.location.href = this.prefix + '404.html' },

            // Academic Essays
            { id: 'neuro-sla', label: '/essays/neuro-sla', desc: 'Emergent Neurotechnologies', isTopLevel: false, action: () => window.location.href = this.prefix + 'essays/ai-companion/index.html' },
            { id: 'genai', label: '/essays/genai', desc: 'GenAI & Self-Efficacy', isTopLevel: false, action: () => window.location.href = this.prefix + 'essays/genai-self-efficacy/index.html' },
            { id: 'confidence', label: '/essays/confidence', desc: 'Confidence & Competence', isTopLevel: false, action: () => window.location.href = this.prefix + 'essays/confidence/index.html' },
        ];
        this.filteredCommands = [];

        this.init();
    }

    // Heuristic to determine "Root" depth relative to current page
    getPathPrefix() {
        const path = window.location.pathname;

        // Local "file://" protocol support (looks for 'portfolio-vibecode')
        if (path.includes('portfolio-vibecode/')) {
            const relativePart = path.split('portfolio-vibecode/')[1];
            if (!relativePart) return ''; // root

            // "projects/r-bit/index.html" -> 2 slashes -> needed "../../"
            const depth = (relativePart.match(/\//g) || []).length;
            if (depth === 0) return '';

            return '../'.repeat(depth);
        }

        // Production / Github Pages support
        // We assume the site structure is flat enough that we can infer depth.
        // /projects/r-bit/ -> depth 2
        // /essays/genai.../ -> depth 2
        // /essays.html -> depth 0 (relative to root)

        // Remove leading/trailing slashes for cleaner counting
        const cleanPath = path.replace(/^\/|\/$/g, '');

        if (cleanPath === '' || cleanPath.endsWith('.html')) {
            // If it's a file at root (e.g. /index.html) or just /, depth is 0
            if (!cleanPath.includes('/')) return '';
        }

        // Count slashes to guess depth
        // e.g. "projects/r-bit" -> 1 slash, but we are inside it, so we need to go up 2 levels
        // Logic: if we are serving from a folder, we are "in" it.
        const segments = cleanPath.split('/').filter(s => s && !s.endsWith('.html'));
        const depth = segments.length;

        if (depth > 0) {
            return '../'.repeat(depth);
        }

        return '';
    }

    init() {
        this.injectHTML();
        this.bindEvents();
    }

    injectHTML() {
        const modal = document.createElement('div');
        modal.id = 'cmd-palette';
        modal.className = 'fixed inset-0 z-50 flex items-start justify-center pt-[20vh] opacity-0 pointer-events-none transition-opacity duration-200';
        modal.innerHTML = `
            <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" id="cmd-backdrop"></div>
            <div class="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl overflow-hidden transform scale-95 transition-all duration-200" id="cmd-container">
                <div class="flex items-center px-4 py-3 border-b border-white/5">
                    <span class="text-vividAzure mr-3">❯</span>
                    <input type="text" placeholder="Type a command..." class="w-full bg-transparent border-none text-white focus:outline-none font-mono text-lg" id="cmd-input" autocomplete="off">
                    <span class="text-xs text-white/40 font-mono border border-white/10 px-2 py-1 rounded">ESC</span>
                </div>
                <div class="max-h-[300px] overflow-y-auto py-2" id="cmd-list">
                    <!-- Items injected here -->
                </div>
                <div class="px-4 py-2 bg-white/5 border-t border-white/5 text-[10px] text-white/40 font-mono flex justify-between">
                    <span>Navigation: ↑↓</span>
                    <span>Select: ↵</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Add styles if not present in Tailwind
        if (!document.getElementById('cmd-styles')) {
            const style = document.createElement('style');
            style.id = 'cmd-styles';
            style.textContent = `
                .cmd-item { @apply flex items-center justify-between px-4 py-3 cursor-pointer text-white/70 hover:bg-white/5 transition-colors font-mono; }
                .cmd-item.selected { background: rgba(45, 140, 255, 0.1); color: #fff; border-left: 2px solid #2D8CFF; }
            `;
            document.head.appendChild(style);
        }
    }

    bindEvents() {
        document.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                this.toggle();
            }
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });

        const input = document.getElementById('cmd-input');
        input.addEventListener('input', (e) => this.filterCommands(e.target.value));

        input.addEventListener('keydown', (e) => {
            if (!this.isOpen) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.selectedIndex = (this.selectedIndex + 1) % this.filteredCommands.length;
                this.renderList();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.selectedIndex = (this.selectedIndex - 1 + this.filteredCommands.length) % this.filteredCommands.length;
                this.renderList();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                this.execute(this.filteredCommands[this.selectedIndex]);
            }
        });

        document.getElementById('cmd-backdrop').addEventListener('click', () => this.close());
    }

    toggle() {
        this.isOpen = !this.isOpen;
        const modal = document.getElementById('cmd-palette');
        const container = document.getElementById('cmd-container');
        const input = document.getElementById('cmd-input');

        if (this.isOpen) {
            modal.classList.remove('opacity-0', 'pointer-events-none');
            container.classList.remove('scale-95');
            container.classList.add('scale-100');
            input.value = '';
            this.filterCommands(''); // Reset logic on open
            input.focus();
        } else {
            modal.classList.add('opacity-0', 'pointer-events-none');
            container.classList.remove('scale-100');
            container.classList.add('scale-95');
        }
    }

    close() {
        this.isOpen = false;
        document.getElementById('cmd-palette').classList.add('opacity-0', 'pointer-events-none');
        document.getElementById('cmd-container').classList.remove('scale-100');
        document.getElementById('cmd-container').classList.add('scale-95');
    }

    filterCommands(query) {
        // If empty or just a slash, return to "clean" menu (only top-level)
        if (!query || query.trim() === '/') {
            this.filteredCommands = this.commands.filter(cmd => cmd.isTopLevel);
        } else {
            // Search view: Match everything
            this.filteredCommands = this.commands.filter(cmd =>
                cmd.label.toLowerCase().includes(query.toLowerCase()) ||
                cmd.desc.toLowerCase().includes(query.toLowerCase())
            );
        }
        this.selectedIndex = 0;
        this.renderList();
    }

    renderList() {
        const list = document.getElementById('cmd-list');
        list.innerHTML = '';

        if (this.filteredCommands.length === 0) {
            list.innerHTML = '<div class="px-4 py-3 text-white/40 font-mono text-sm">No commands found...</div>';
            return;
        }

        this.filteredCommands.forEach((cmd, index) => {
            const item = document.createElement('div');
            item.className = `px-4 py-3 cursor-pointer flex justify-between items-center text-sm font-mono transition-colors ${index === this.selectedIndex ? 'bg-vividAzure/10 text-white border-l-2 border-vividAzure' : 'text-white/60 hover:bg-white/5'}`;
            item.innerHTML = `
                <span>${cmd.label}</span>
                <span class="text-xs opacity-50">${cmd.desc}</span>
            `;
            item.addEventListener('mousedown', (e) => {
                e.preventDefault(); // Prevent focus loss on input
                console.log('Item mousedown triggered for:', cmd.label);
                this.handleClick(cmd);
            });
            item.addEventListener('mouseenter', () => {
                this.selectedIndex = index;
                this.renderList();
            });
            list.appendChild(item);
        });

        // Ensure selected item is in view
        const selected = list.children[this.selectedIndex];
        if (selected) {
            selected.scrollIntoView({ block: 'nearest' });
        }
    }

    handleClick(cmd) {
        const input = document.getElementById('cmd-input');

        // Check if we are "selecting" (typing) or "executing" (already typed)
        if (input.value.trim() !== cmd.label) {
            input.value = cmd.label;
            input.focus();
            // Trigger filter update manually
            this.filterCommands(input.value);
        } else {
            this.execute(cmd);
        }
    }

    execute(cmd) {
        if (!cmd) return;
        this.close();
        cmd.action();
    }
}

// Make global
window.CommandPalette = CommandPalette;
