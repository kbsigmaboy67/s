// Spectral.exe Browser OS
class SpectralBrowser {
    constructor() {
        this.tabs = [];
        this.activeTabId = null;
        this.bookmarks = [];
        this.history = [];
        this.tabCounter = 0;
        this.cloudSyncEnabled = false;
        this.lastSyncTime = null;
        
        // URL Override System
        // Format: 'match_url': { type: 'html'|'fetch'|'github', content: '...' or url: '...' or githubUrl: '...' }
        this.urlOverrides = {
            // HTML overrides (plain text, base64, or URI encoded)
            // Example: 'https://example.com/custom': { type: 'html', content: '<h1>Custom Page</h1>' }
            
            // Fetch overrides (fetch HTML from URL and load as blob)
            // Example: 'https://example.com/proxy': { type: 'fetch', url: 'https://realsite.com/page.html' }
            
            // GitHub Pages overrides
            // Format: Match any protocol/domain, map to real GitHub Pages URL
            // The custom domain path gets replaced with the GitHub Pages path
            // Example: 'myapp.com': { type: 'github', githubUrl: 'https://user.github.io' }
            // Then: myapp.com/docs/index.html → user.github.io/docs/index.html
            //       http://myapp.com/app.js → user.github.io/app.js
            //       custom://myapp.com/page → user.github.io/page
            
            // Add your custom overrides here:
            // 'example.com': { type: 'github', githubUrl: 'https://myuser.github.io' },
            // 'https://example.com/custom': { type: 'html', content: 'PGgxPkhlbGxvPC9oMT4=' }, // base64
            // 'custom://app': { type: 'fetch', url: 'https://myapp.com/index.html' },
        };
        
        this.init();
    }

    init() {
        this.loadFromStorage();
        
        // Load cloud sync setting
        const syncEnabled = localStorage.getItem('spectral_cloud_sync_enabled');
        this.cloudSyncEnabled = syncEnabled === 'true';
        
        // Load overrides
        this.loadOverrides();
        
        this.setupEventListeners();
        this.updateSystemTime();
        
        // Create first tab if none exist
        if (this.tabs.length === 0) {
            this.createTab('spectral://welcome_page');
        } else {
            // Restore tabs
            this.tabs.forEach(tab => {
                this.createTabElement(tab);
                this.createViewport(tab);
            });
            this.switchToTab(this.activeTabId || this.tabs[0].id);
        }
        
        this.renderBookmarks();
    }

    setupEventListeners() {
        // New Tab
        document.getElementById('newTabBtn').addEventListener('click', () => {
            this.createTab('spectral://new-tab');
        });

        // Navigation
        document.getElementById('backBtn').addEventListener('click', () => this.goBack());
        document.getElementById('forwardBtn').addEventListener('click', () => this.goForward());
        document.getElementById('reloadBtn').addEventListener('click', () => this.reload());
        document.getElementById('homeBtn').addEventListener('click', () => {
            this.navigateTo('spectral://welcome_page');
        });

        // URL Input
        const urlInput = document.getElementById('urlInput');
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigateFromInput();
            }
        });

        document.getElementById('goBtn').addEventListener('click', () => {
            this.navigateFromInput();
        });

        // Bookmarks
        document.getElementById('bookmarkBtn').addEventListener('click', () => {
            this.addBookmark();
        });

        document.getElementById('bookmarksBtn').addEventListener('click', () => {
            this.toggleBookmarksModal();
        });

        // Settings
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.navigateTo('spectral://settings');
        });

        // Modal
        document.getElementById('closeBookmarksModal').addEventListener('click', () => {
            this.toggleBookmarksModal();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 't') {
                    e.preventDefault();
                    this.createTab('spectral://new-tab');
                } else if (e.key === 'w') {
                    e.preventDefault();
                    if (this.activeTabId) {
                        this.closeTab(this.activeTabId);
                    }
                } else if (e.key === 'r') {
                    e.preventDefault();
                    this.reload();
                } else if (e.key === 'd') {
                    e.preventDefault();
                    this.addBookmark();
                }
            }
        });

        // Auto-save every 5 seconds
        setInterval(() => this.saveToStorage(), 5000);

        // Update time every second
        setInterval(() => this.updateSystemTime(), 1000);
    }

    updateSystemTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit',
            hour12: false 
        });
        document.getElementById('systemTime').textContent = timeString;
    }

    createTab(url = 'spectral://new-tab') {
        const tabId = `tab-${++this.tabCounter}`;
        const tab = {
            id: tabId,
            url: url,
            title: 'New Tab',
            favicon: '⬥',
            history: [url],
            historyIndex: 0
        };

        this.tabs.push(tab);
        this.createTabElement(tab);
        this.createViewport(tab);
        this.switchToTab(tabId);
        this.saveToStorage();

        return tabId;
    }

    createTabElement(tab) {
        const tabEl = document.createElement('div');
        tabEl.className = 'tab';
        tabEl.dataset.tabId = tab.id;
        tabEl.innerHTML = `
            <span class="tab-favicon">${tab.favicon}</span>
            <span class="tab-title">${tab.title}</span>
            <button class="tab-close">×</button>
        `;

        tabEl.addEventListener('click', (e) => {
            if (!e.target.classList.contains('tab-close')) {
                this.switchToTab(tab.id);
            }
        });

        tabEl.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tab.id);
        });

        document.getElementById('tabsContainer').appendChild(tabEl);
    }

    createViewport(tab) {
        const viewport = document.createElement('div');
        viewport.className = 'viewport';
        viewport.dataset.tabId = tab.id;
        
        document.getElementById('viewportContainer').appendChild(viewport);
        
        // Navigate to initial URL
        this.loadUrl(tab.id, tab.url);
    }

    switchToTab(tabId) {
        this.activeTabId = tabId;
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;

        // Update tab elements
        document.querySelectorAll('.tab').forEach(el => {
            el.classList.toggle('active', el.dataset.tabId === tabId);
        });

        // Update viewports
        document.querySelectorAll('.viewport').forEach(el => {
            el.classList.toggle('active', el.dataset.tabId === tabId);
        });

        // Update URL bar
        this.updateUrlBar(tab);
        this.updateNavigationButtons(tab);
        this.saveToStorage();
    }

    closeTab(tabId) {
        const index = this.tabs.findIndex(t => t.id === tabId);
        if (index === -1) return;

        // Remove tab
        this.tabs.splice(index, 1);

        // Remove DOM elements
        document.querySelector(`.tab[data-tab-id="${tabId}"]`)?.remove();
        document.querySelector(`.viewport[data-tab-id="${tabId}"]`)?.remove();

        // Switch to another tab or create new one
        if (this.tabs.length === 0) {
            this.createTab('spectral://welcome_page');
        } else if (this.activeTabId === tabId) {
            const newIndex = Math.min(index, this.tabs.length - 1);
            this.switchToTab(this.tabs[newIndex].id);
        }

        this.saveToStorage();
    }

    navigateTo(url) {
        const tab = this.tabs.find(t => t.id === this.activeTabId);
        if (!tab) return;

        // Add to history
        tab.historyIndex++;
        tab.history = tab.history.slice(0, tab.historyIndex);
        tab.history.push(url);
        tab.url = url;

        this.loadUrl(tab.id, url);
        this.updateUrlBar(tab);
        this.updateNavigationButtons(tab);
        this.saveToStorage();
    }

    navigateFromInput() {
        let url = document.getElementById('urlInput').value.trim();
        if (!url) return;

        // Check if it's a search query or URL
        if (!url.includes('://') && !url.startsWith('about:') && !url.startsWith('spectral://')) {
            // Check if it looks like a domain
            if (url.includes('.') && !url.includes(' ')) {
                url = 'https://' + url;
            } else {
                // Search query
                url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
            }
        }

        this.navigateTo(url);
    }

    loadUrl(tabId, url) {
        const viewport = document.querySelector(`.viewport[data-tab-id="${tabId}"]`);
        const tab = this.tabs.find(t => t.id === tabId);
        if (!viewport || !tab) return;

        // Show loading
        this.showLoading();

        // Clear viewport
        viewport.innerHTML = '';

        // Check for URL overrides first
        const override = this.checkUrlOverride(url);
        if (override) {
            this.loadOverrideUrl(viewport, url, override, tab);
            this.hideLoading();
            return;
        }

        // Handle different URL schemes
        if (url.startsWith('spectral://')) {
            this.loadSpectralPage(viewport, url, tab);
        } else if (url.startsWith('html://')) {
            this.loadHtmlUrl(viewport, url, tab);
        } else if (url.startsWith('fetch://')) {
            this.loadFetchUrl(viewport, url, tab);
        } else if (url.startsWith('about:blank') || url === 'about:srcdoc') {
            this.loadAboutBlank(viewport, tab);
        } else if (url.startsWith('data:') || url.startsWith('blob:')) {
            this.loadDataUrl(viewport, url, tab);
        } else {
            this.loadExternalUrl(viewport, url, tab);
        }

        this.hideLoading();
    }

    checkUrlOverride(url) {
        // Check for exact match first
        if (this.urlOverrides[url]) {
            return this.urlOverrides[url];
        }

        // Check for GitHub Pages pattern matching
        // Extract domain from URL (works with any protocol)
        let domain = '';
        let path = '';
        
        try {
            // Try to parse as URL
            const urlObj = new URL(url);
            domain = urlObj.hostname;
            path = urlObj.pathname;
        } catch (e) {
            // Handle custom protocols like custom://domain/path
            const match = url.match(/^([^:]+):\/\/([^\/]+)(\/.*)?$/);
            if (match) {
                domain = match[2];
                path = match[3] || '/';
            }
        }

        // Check if domain matches any GitHub override
        for (const [pattern, override] of Object.entries(this.urlOverrides)) {
            if (override.type === 'github') {
                // Check if the domain matches the pattern
                // Pattern can be just domain: 'example.com'
                // Or full URL: 'https://example.com'
                let patternDomain = pattern;
                try {
                    const patternUrl = new URL(pattern);
                    patternDomain = patternUrl.hostname;
                } catch (e) {
                    // Pattern is just a domain
                    patternDomain = pattern.replace(/^[^:]+:\/\//, '');
                }

                if (domain === patternDomain || domain.endsWith('.' + patternDomain) || patternDomain === pattern && url.includes(pattern)) {
                    return { ...override, matchedPath: path };
                }
            }
        }

        return null;
    }

    async loadOverrideUrl(viewport, originalUrl, override, tab) {
        if (override.type === 'html') {
            // Load HTML content (plain, base64, or URI encoded)
            let htmlContent = override.content;
            
            try {
                // Try to detect if it's base64
                if (htmlContent.match(/^[A-Za-z0-9+/=]+$/) && htmlContent.length % 4 === 0) {
                    htmlContent = atob(htmlContent);
                } else {
                    // Try URI decode
                    try {
                        const decoded = decodeURIComponent(htmlContent);
                        if (decoded !== htmlContent) {
                            htmlContent = decoded;
                        }
                    } catch (e) {
                        // Keep as plain text
                    }
                }
            } catch (e) {
                // Keep as plain text
            }

            // Create blob URL
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const blobUrl = URL.createObjectURL(blob);

            this.loadExternalUrl(viewport, blobUrl, tab);
            tab.title = 'Custom Page';
            tab.url = originalUrl; // Keep original URL for display
            this.updateTabDisplay(tab);
            this.updateUrlBar(tab);

        } else if (override.type === 'fetch') {
            // Fetch HTML from URL and load as blob
            tab.title = 'Loading...';
            this.updateTabDisplay(tab);

            try {
                const html = await this.fetchHtml(override.url);
                const blob = new Blob([html], { type: 'text/html' });
                const blobUrl = URL.createObjectURL(blob);

                this.loadExternalUrl(viewport, blobUrl, tab);
                
                try {
                    const urlObj = new URL(override.url);
                    tab.title = urlObj.hostname;
                } catch (e) {
                    tab.title = 'Fetched Page';
                }
                
                tab.url = originalUrl; // Keep original URL for display
                this.updateTabDisplay(tab);
                this.updateUrlBar(tab);
            } catch (error) {
                viewport.innerHTML = `
                    <div style="color: white; padding: 40px; text-align: center;">
                        <h2>Fetch Error</h2>
                        <p>Failed to fetch override URL: ${override.url}</p>
                        <p style="color: #ff0055;">${error.message}</p>
                    </div>
                `;
                tab.title = 'Fetch Error';
                this.updateTabDisplay(tab);
            }

        } else if (override.type === 'github') {
            // Load GitHub Pages with hidden URL
            // override.githubUrl is the base GitHub Pages URL (e.g., https://user.github.io)
            // override.matchedPath is the path from the original URL
            
            const githubBaseUrl = override.githubUrl;
            const path = override.matchedPath || '/';
            
            // Construct full GitHub Pages URL
            const githubUrl = githubBaseUrl + path;
            
            // Fetch the content and load as blob to hide the real URL
            tab.title = 'Loading...';
            this.updateTabDisplay(tab);

            try {
                const html = await this.fetchHtml(githubUrl);
                const blob = new Blob([html], { type: 'text/html' });
                const blobUrl = URL.createObjectURL(blob);

                this.loadExternalUrl(viewport, blobUrl, tab);
                
                // Extract title from path or use filename
                const pathParts = path.split('/').filter(p => p);
                const pageName = pathParts.length > 0 ? pathParts[pathParts.length - 1].replace(/\.(html?|htm)$/i, '') : 'Home';
                tab.title = pageName.charAt(0).toUpperCase() + pageName.slice(1);
                
                tab.url = originalUrl; // Keep original URL for display
                this.updateTabDisplay(tab);
                this.updateUrlBar(tab);
            } catch (error) {
                viewport.innerHTML = `
                    <div style="color: white; padding: 40px; text-align: center;">
                        <h2>GitHub Pages Error</h2>
                        <p>Failed to load: ${githubUrl}</p>
                        <p style="color: #ff0055;">${error.message}</p>
                        <p style="color: var(--text-secondary); margin-top: 20px;">Make sure the GitHub Pages URL is correct and accessible.</p>
                    </div>
                `;
                tab.title = 'GitHub Error';
                this.updateTabDisplay(tab);
            }
        }
    }

    async fetchHtml(url) {
        // Try using fetch() directly first
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.text();
        } catch (error) {
            // If direct fetch fails, fall back to the Edge function
            console.log('Direct fetch failed, trying Edge function:', error.message);
            return await this.fetchViaEdgeFunction(url);
        }
    }

    async fetchViaEdgeFunction(url) {
        const response = await fetch(`/api/fetch?url=${encodeURIComponent(url)}`);
        if (!response.ok) {
            throw new Error(`Edge function failed: ${response.status} ${response.statusText}`);
        }
        return await response.text();
    }

    loadSpectralPage(viewport, url, tab) {
        const page = url.replace('spectral://', '');
        
        switch(page) {
            case 'welcome_page':
                this.renderWelcomePage(viewport, tab);
                break;
            case 'new-tab':
                this.renderNewTabPage(viewport, tab);
                break;
            case 'settings':
                this.renderSettingsPage(viewport, tab);
                break;
            default:
                viewport.innerHTML = `<div style="color: white; padding: 40px; text-align: center;">Unknown page: ${page}</div>`;
        }
    }

    renderWelcomePage(viewport, tab) {
        tab.title = 'Welcome to Spectral';
        tab.favicon = '⬥';
        this.updateTabDisplay(tab);

        viewport.innerHTML = `
            <div class="welcome-page">
                <div class="welcome-logo">Spectral.exe</div>
                <div class="welcome-subtitle">Next-Generation Browser Operating System</div>
                <div class="welcome-features">
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">🌐</div>
                        <div class="welcome-feature-title">Universal Protocol Support</div>
                        <div class="welcome-feature-desc">Browse with https, http, blob, data, html://, fetch://, and custom spectral:// protocols</div>
                    </div>
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">⚡</div>
                        <div class="welcome-feature-title">Lightning Fast</div>
                        <div class="welcome-feature-desc">Tabs never unload - instant switching between your open pages</div>
                    </div>
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">💾</div>
                        <div class="welcome-feature-title">Auto-Save Everything</div>
                        <div class="welcome-feature-desc">All tabs, bookmarks, and history automatically saved to localStorage</div>
                    </div>
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">⭐</div>
                        <div class="welcome-feature-title">Smart Bookmarks</div>
                        <div class="welcome-feature-desc">Drag, drop, rename, and organize your favorite sites</div>
                    </div>
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">🎮</div>
                        <div class="welcome-feature-title">RGB Gamer Theme</div>
                        <div class="welcome-feature-desc">Fully customizable dark theme with RGB accents</div>
                    </div>
                    <div class="welcome-feature">
                        <div class="welcome-feature-icon">🔓</div>
                        <div class="welcome-feature-title">No Limits</div>
                        <div class="welcome-feature-desc">Full iframe freedom with no sandboxing restrictions</div>
                    </div>
                </div>
                <button class="welcome-start" onclick="spectralBrowser.navigateTo('https://www.google.com')">Start Browsing</button>
            </div>
        `;
    }

    renderNewTabPage(viewport, tab) {
        tab.title = 'New Tab';
        tab.favicon = '+';
        this.updateTabDisplay(tab);

        const recentBookmarks = this.bookmarks.slice(0, 6);

        viewport.innerHTML = `
            <div class="welcome-page">
                <div class="welcome-logo" style="font-size: 48px;">Spectral</div>
                <div class="welcome-subtitle">Where do you want to go?</div>
                ${recentBookmarks.length > 0 ? `
                    <div class="welcome-features">
                        ${recentBookmarks.map(bookmark => `
                            <div class="welcome-feature" style="cursor: pointer;" onclick="spectralBrowser.navigateTo('${bookmark.url}')">
                                <div class="welcome-feature-icon">${bookmark.favicon}</div>
                                <div class="welcome-feature-title">${bookmark.title}</div>
                                <div class="welcome-feature-desc">${bookmark.url}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderSettingsPage(viewport, tab) {
        tab.title = 'Settings';
        tab.favicon = '⚙';
        this.updateTabDisplay(tab);

        viewport.innerHTML = `
            <div class="settings-page">
                <h1 class="settings-header">Settings</h1>
                
                <div class="settings-section">
                    <div class="settings-section-title">Browser Data</div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Clear Browsing History</div>
                            <div class="settings-item-desc">Remove all browsing history</div>
                        </div>
                        <button class="settings-button danger" onclick="spectralBrowser.clearHistory()">Clear History</button>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Clear All Bookmarks</div>
                            <div class="settings-item-desc">Remove all saved bookmarks</div>
                        </div>
                        <button class="settings-button danger" onclick="spectralBrowser.clearBookmarks()">Clear Bookmarks</button>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Reset Browser</div>
                            <div class="settings-item-desc">Clear all data and reset to defaults</div>
                        </div>
                        <button class="settings-button danger" onclick="spectralBrowser.resetBrowser()">Reset</button>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Information</div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Version</div>
                            <div class="settings-item-desc">Spectral.exe v1.0.0</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Total Tabs</div>
                            <div class="settings-item-desc">${this.tabs.length} open tabs</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Total Bookmarks</div>
                            <div class="settings-item-desc">${this.bookmarks.length} bookmarks saved</div>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">URL Override Manager</div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Manage URL Overrides</div>
                            <div class="settings-item-desc">Create, edit, and delete custom URL overrides with cloud sync</div>
                        </div>
                        <button class="settings-button" onclick="spectralBrowser.openOverrideManager()">Open Manager</button>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Cloud Sync</div>
                            <div class="settings-item-desc">Sync overrides across all devices using Netlify Blobs (${this.cloudSyncEnabled ? 'Enabled' : 'Disabled'})</div>
                        </div>
                        <button class="settings-button" onclick="spectralBrowser.toggleCloudSync()">${this.cloudSyncEnabled ? 'Disable' : 'Enable'} Sync</button>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Import/Export Overrides</div>
                            <div class="settings-item-desc">Backup and restore your custom overrides</div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <button class="settings-button" onclick="spectralBrowser.exportOverrides()">Export</button>
                            <button class="settings-button" onclick="document.getElementById('importOverridesInput').click()">Import</button>
                            <input type="file" id="importOverridesInput" accept=".json" style="display: none;" onchange="spectralBrowser.importOverrides(event)">
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">URL Override System</div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Custom URL Overrides</div>
                            <div class="settings-item-desc">Override any URL to load custom HTML, fetch from another source, or proxy GitHub Pages. Edit urlOverrides in script.js to add your own.</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">HTML Override</div>
                            <div class="settings-item-desc">Load custom HTML (plain, base64, or URI encoded)</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">Fetch Override</div>
                            <div class="settings-item-desc">Fetch HTML from another URL and display it</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">GitHub Pages Proxy</div>
                            <div class="settings-item-desc">Automatically proxy GitHub Pages with hidden URLs</div>
                        </div>
                    </div>
                </div>

                <div class="settings-section">
                    <div class="settings-section-title">Supported Protocols</div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">https:// & http://</div>
                            <div class="settings-item-desc">Standard web protocols</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">blob: & data:</div>
                            <div class="settings-item-desc">Binary and data URLs</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">html://</div>
                            <div class="settings-item-desc">Plain text, base64, or URI encoded HTML</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">fetch://</div>
                            <div class="settings-item-desc">Fetch any URL and display as blob</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">spectral://</div>
                            <div class="settings-item-desc">Internal pages (welcome_page, new-tab, settings)</div>
                        </div>
                    </div>
                    <div class="settings-item">
                        <div>
                            <div class="settings-item-label">about:blank</div>
                            <div class="settings-item-desc">Blank page with optional srcdoc</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    loadHtmlUrl(viewport, url, tab) {
        const htmlContent = url.replace('html://', '');
        let decodedHtml = '';

        try {
            // Check if it's base64
            if (htmlContent.match(/^[A-Za-z0-9+/=]+$/)) {
                decodedHtml = atob(htmlContent);
            } else {
                // Try URI decode
                decodedHtml = decodeURIComponent(htmlContent);
            }
        } catch (e) {
            // Plain text
            decodedHtml = htmlContent;
        }

        // Create blob URL
        const blob = new Blob([decodedHtml], { type: 'text/html' });
        const blobUrl = URL.createObjectURL(blob);

        this.loadExternalUrl(viewport, blobUrl, tab);
        tab.title = 'HTML Document';
        this.updateTabDisplay(tab);
    }

    async loadFetchUrl(viewport, url, tab) {
        const targetUrl = url.replace('fetch://', '');
        
        tab.title = 'Fetching...';
        this.updateTabDisplay(tab);

        try {
            const html = await this.fetchHtml(targetUrl);
            const blob = new Blob([html], { type: 'text/html' });
            const blobUrl = URL.createObjectURL(blob);

            this.loadExternalUrl(viewport, blobUrl, tab);
            
            try {
                const urlObj = new URL(targetUrl);
                tab.title = urlObj.hostname;
            } catch (e) {
                tab.title = 'Fetched Content';
            }
            
            this.updateTabDisplay(tab);
        } catch (error) {
            viewport.innerHTML = `
                <div style="color: white; padding: 40px; text-align: center;">
                    <h2>Fetch Error</h2>
                    <p>Failed to fetch: ${targetUrl}</p>
                    <p style="color: #ff0055;">${error.message}</p>
                    <p style="color: var(--text-secondary); margin-top: 20px;">Both direct fetch and Edge function failed.</p>
                </div>
            `;
            tab.title = 'Fetch Error';
            this.updateTabDisplay(tab);
        }
    }

    loadAboutBlank(viewport, tab) {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('allow', 'accelerometer; autoplay; camera; clipboard-read; clipboard-write; display-capture; encrypted-media; fullscreen; geolocation; gyroscope; magnetometer; microphone; midi; payment; picture-in-picture; publickey-credentials-get; screen-wake-lock; speaker-selection; sync-xhr; usb; web-share; xr-spatial-tracking');
        iframe.src = 'about:blank';
        viewport.appendChild(iframe);

        tab.title = 'Blank Page';
        tab.favicon = '○';
        this.updateTabDisplay(tab);
    }

    loadDataUrl(viewport, url, tab) {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('allow', 'accelerometer; autoplay; camera; clipboard-read; clipboard-write; display-capture; encrypted-media; fullscreen; geolocation; gyroscope; magnetometer; microphone; midi; payment; picture-in-picture; publickey-credentials-get; screen-wake-lock; speaker-selection; sync-xhr; usb; web-share; xr-spatial-tracking');
        iframe.src = url;
        viewport.appendChild(iframe);

        tab.title = url.startsWith('data:') ? 'Data URL' : 'Blob URL';
        tab.favicon = '●';
        this.updateTabDisplay(tab);

        // Try to get title from iframe
        iframe.onload = () => {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (iframeDoc.title) {
                    tab.title = iframeDoc.title;
                    this.updateTabDisplay(tab);
                }
            } catch (e) {
                // CORS restriction
            }
        };
    }

    loadExternalUrl(viewport, url, tab) {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('allow', 'accelerometer; autoplay; camera; clipboard-read; clipboard-write; display-capture; encrypted-media; fullscreen; geolocation; gyroscope; magnetometer; microphone; midi; payment; picture-in-picture; publickey-credentials-get; screen-wake-lock; speaker-selection; sync-xhr; usb; web-share; xr-spatial-tracking');
        iframe.src = url;
        viewport.appendChild(iframe);

        // Update tab info
        try {
            const urlObj = new URL(url);
            tab.title = urlObj.hostname;
            tab.favicon = '🌐';
        } catch (e) {
            tab.title = url.substring(0, 30);
        }
        this.updateTabDisplay(tab);

        // Try to get title and favicon from iframe
        iframe.onload = () => {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (iframeDoc.title) {
                    tab.title = iframeDoc.title;
                }
                
                const favicon = iframeDoc.querySelector('link[rel*="icon"]');
                if (favicon) {
                    tab.favicon = '🌐';
                }
                
                this.updateTabDisplay(tab);
                this.saveToStorage();
            } catch (e) {
                // CORS restriction - can't access iframe content
            }
        };
    }

    updateTabDisplay(tab) {
        const tabEl = document.querySelector(`.tab[data-tab-id="${tab.id}"]`);
        if (tabEl) {
            tabEl.querySelector('.tab-favicon').textContent = tab.favicon;
            tabEl.querySelector('.tab-title').textContent = tab.title;
        }
    }

    updateUrlBar(tab) {
        const urlInput = document.getElementById('urlInput');
        const urlProtocol = document.getElementById('urlProtocol');

        if (tab.url.includes('://')) {
            const [protocol, rest] = tab.url.split('://');
            urlProtocol.textContent = protocol + '://';
            urlInput.value = rest;
        } else {
            urlProtocol.textContent = '';
            urlInput.value = tab.url;
        }
    }

    updateNavigationButtons(tab) {
        document.getElementById('backBtn').disabled = tab.historyIndex <= 0;
        document.getElementById('forwardBtn').disabled = tab.historyIndex >= tab.history.length - 1;
    }

    goBack() {
        const tab = this.tabs.find(t => t.id === this.activeTabId);
        if (!tab || tab.historyIndex <= 0) return;

        tab.historyIndex--;
        tab.url = tab.history[tab.historyIndex];
        this.loadUrl(tab.id, tab.url);
        this.updateUrlBar(tab);
        this.updateNavigationButtons(tab);
        this.saveToStorage();
    }

    goForward() {
        const tab = this.tabs.find(t => t.id === this.activeTabId);
        if (!tab || tab.historyIndex >= tab.history.length - 1) return;

        tab.historyIndex++;
        tab.url = tab.history[tab.historyIndex];
        this.loadUrl(tab.id, tab.url);
        this.updateUrlBar(tab);
        this.updateNavigationButtons(tab);
        this.saveToStorage();
    }

    reload() {
        const tab = this.tabs.find(t => t.id === this.activeTabId);
        if (!tab) return;

        this.loadUrl(tab.id, tab.url);
    }

    showLoading() {
        document.getElementById('loadingBar').classList.add('active');
    }

    hideLoading() {
        setTimeout(() => {
            document.getElementById('loadingBar').classList.remove('active');
        }, 500);
    }

    // Bookmarks
    addBookmark() {
        const tab = this.tabs.find(t => t.id === this.activeTabId);
        if (!tab) return;

        // Check if already bookmarked
        if (this.bookmarks.some(b => b.url === tab.url)) {
            alert('This page is already bookmarked!');
            return;
        }

        const bookmark = {
            id: `bookmark-${Date.now()}`,
            title: tab.title,
            url: tab.url,
            favicon: tab.favicon,
            created: Date.now()
        };

        this.bookmarks.push(bookmark);
        this.renderBookmarks();
        this.saveToStorage();

        // Show feedback
        const btn = document.getElementById('bookmarkBtn');
        btn.textContent = '★';
        setTimeout(() => {
            btn.textContent = '★';
        }, 1000);
    }

    removeBookmark(bookmarkId) {
        this.bookmarks = this.bookmarks.filter(b => b.id !== bookmarkId);
        this.renderBookmarks();
        this.saveToStorage();
    }

    editBookmark(bookmarkId) {
        const bookmark = this.bookmarks.find(b => b.id === bookmarkId);
        if (!bookmark) return;

        const newTitle = prompt('Edit bookmark name:', bookmark.title);
        if (newTitle && newTitle.trim()) {
            bookmark.title = newTitle.trim();
            this.renderBookmarks();
            this.saveToStorage();
        }
    }

    renderBookmarks() {
        const bookmarksBar = document.getElementById('bookmarksBar');
        bookmarksBar.innerHTML = '';

        this.bookmarks.forEach((bookmark, index) => {
            const bookmarkEl = document.createElement('div');
            bookmarkEl.className = 'bookmark-item';
            bookmarkEl.draggable = true;
            bookmarkEl.dataset.bookmarkId = bookmark.id;
            bookmarkEl.innerHTML = `
                <span class="bookmark-favicon">${bookmark.favicon}</span>
                <span>${bookmark.title}</span>
                <span class="bookmark-remove">×</span>
            `;

            // Click to navigate
            bookmarkEl.addEventListener('click', (e) => {
                if (!e.target.classList.contains('bookmark-remove')) {
                    this.navigateTo(bookmark.url);
                }
            });

            // Remove bookmark
            bookmarkEl.querySelector('.bookmark-remove').addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeBookmark(bookmark.id);
            });

            // Drag and drop
            bookmarkEl.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', bookmark.id);
                bookmarkEl.classList.add('dragging');
            });

            bookmarkEl.addEventListener('dragend', () => {
                bookmarkEl.classList.remove('dragging');
            });

            bookmarkEl.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });

            bookmarkEl.addEventListener('drop', (e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain');
                const draggedIndex = this.bookmarks.findIndex(b => b.id === draggedId);
                const dropIndex = index;

                if (draggedIndex !== -1 && draggedIndex !== dropIndex) {
                    const [removed] = this.bookmarks.splice(draggedIndex, 1);
                    this.bookmarks.splice(dropIndex, 0, removed);
                    this.renderBookmarks();
                    this.saveToStorage();
                }
            });

            bookmarksBar.appendChild(bookmarkEl);
        });

        // Update modal if open
        this.updateBookmarksModal();
    }

    toggleBookmarksModal() {
        const modal = document.getElementById('bookmarksModal');
        modal.classList.toggle('active');
        if (modal.classList.contains('active')) {
            this.updateBookmarksModal();
        }
    }

    updateBookmarksModal() {
        const bookmarksList = document.getElementById('bookmarksList');
        bookmarksList.innerHTML = '';

        if (this.bookmarks.length === 0) {
            bookmarksList.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 40px;">No bookmarks yet. Click the star icon to bookmark a page!</div>';
            return;
        }

        this.bookmarks.forEach((bookmark, index) => {
            const item = document.createElement('div');
            item.className = 'bookmark-list-item';
            item.draggable = true;
            item.dataset.bookmarkId = bookmark.id;
            item.innerHTML = `
                <div class="bookmark-drag-handle">☰</div>
                <div class="bookmark-list-info">
                    <div class="bookmark-list-title">${bookmark.favicon} ${bookmark.title}</div>
                    <div class="bookmark-list-url">${bookmark.url}</div>
                </div>
                <div class="bookmark-list-actions">
                    <button class="bookmark-action-btn" onclick="spectralBrowser.navigateTo('${bookmark.url}'); spectralBrowser.toggleBookmarksModal();">Open</button>
                    <button class="bookmark-action-btn" onclick="spectralBrowser.editBookmark('${bookmark.id}')">Rename</button>
                    <button class="bookmark-action-btn delete" onclick="spectralBrowser.removeBookmark('${bookmark.id}')">Delete</button>
                </div>
            `;

            // Drag and drop
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', bookmark.id);
                item.classList.add('dragging');
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });

            item.addEventListener('drop', (e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain');
                const draggedIndex = this.bookmarks.findIndex(b => b.id === draggedId);
                const dropIndex = index;

                if (draggedIndex !== -1 && draggedIndex !== dropIndex) {
                    const [removed] = this.bookmarks.splice(draggedIndex, 1);
                    this.bookmarks.splice(dropIndex, 0, removed);
                    this.renderBookmarks();
                    this.saveToStorage();
                }
            });

            bookmarksList.appendChild(item);
        });
    }

    // Storage
    saveToStorage() {
        const data = {
            tabs: this.tabs.map(tab => ({
                id: tab.id,
                url: tab.url,
                title: tab.title,
                favicon: tab.favicon,
                history: tab.history,
                historyIndex: tab.historyIndex
            })),
            activeTabId: this.activeTabId,
            bookmarks: this.bookmarks,
            tabCounter: this.tabCounter
        };

        localStorage.setItem('spectral_browser_data', JSON.stringify(data));
    }

    loadFromStorage() {
        const data = localStorage.getItem('spectral_browser_data');
        if (!data) {
            // First boot - add default bookmarks
            this.initializeDefaultBookmarks();
            return;
        }

        try {
            const parsed = JSON.parse(data);
            this.tabs = parsed.tabs || [];
            this.activeTabId = parsed.activeTabId;
            this.bookmarks = parsed.bookmarks || [];
            this.tabCounter = parsed.tabCounter || 0;
            
            // If no bookmarks exist, add defaults
            if (this.bookmarks.length === 0) {
                this.initializeDefaultBookmarks();
            }
        } catch (e) {
            console.error('Failed to load from storage:', e);
            this.initializeDefaultBookmarks();
        }
    }

    initializeDefaultBookmarks() {
        const defaultBookmarks = [
            {
                url: 'https://google.com?igu=1',
                title: 'Google'
            },
            {
                url: 'https://efly.108-181-32-77.sslip.io/',
                title: 'RammerHead UnBlocker'
            },
            {
                url: 'https://petezahgames.com',
                title: 'PeteZah Games'
            },
            {
                url: 'https://tubmledxeni.viar3d.com',
                title: 'NextBrowser UnBlocker'
            },
            {
                url: 'https://92850.vercel.app',
                title: 'Vercel App'
            }
        ];

        this.bookmarks = defaultBookmarks.map((bookmark, index) => ({
            id: `bookmark-default-${index}`,
            title: bookmark.title,
            url: bookmark.url,
            favicon: '🌐',
            created: Date.now() + index
        }));

        this.saveToStorage();
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all browsing history?')) {
            this.tabs.forEach(tab => {
                tab.history = [tab.url];
                tab.historyIndex = 0;
            });
            this.saveToStorage();
            alert('History cleared!');
        }
    }

    clearBookmarks() {
        if (confirm('Are you sure you want to delete all bookmarks?')) {
            this.bookmarks = [];
            this.renderBookmarks();
            this.saveToStorage();
            alert('Bookmarks cleared!');
        }
    }

    openOverrideManager() {
        const modal = document.getElementById('overrideManagerModal');
        if (!modal) {
            this.createOverrideManagerModal();
        }
        document.getElementById('overrideManagerModal').classList.add('active');
        this.renderOverrideManager();
    }

    createOverrideManagerModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'overrideManagerModal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>URL Override Manager</h2>
                    <button class="modal-close" onclick="document.getElementById('overrideManagerModal').classList.remove('active')">✕</button>
                </div>
                <div class="modal-body">
                    <div class="override-manager">
                        <div class="override-add-section">
                            <h3 style="color: var(--accent-cyan); margin-bottom: 15px;">Add New Override</h3>
                            <div class="override-form">
                                <div class="form-group">
                                    <label>URL Pattern / Domain:</label>
                                    <input type="text" id="newOverrideUrl" placeholder="example.com or https://example.com/path" style="width: 100%; padding: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 5px;">
                                </div>
                                <div class="form-group" style="margin-top: 10px;">
                                    <label>Override Type:</label>
                                    <select id="newOverrideType" style="width: 100%; padding: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 5px;" onchange="spectralBrowser.updateOverrideFormFields()">
                                        <option value="html">HTML (Plain/Base64/URI)</option>
                                        <option value="fetch">Fetch from URL</option>
                                        <option value="github">GitHub Pages</option>
                                    </select>
                                </div>
                                <div class="form-group" id="overrideContentGroup" style="margin-top: 10px;">
                                    <label>HTML Content:</label>
                                    <textarea id="newOverrideContent" placeholder="<h1>Hello World</h1>" style="width: 100%; height: 100px; padding: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 5px; font-family: monospace;"></textarea>
                                </div>
                                <div class="form-group" id="overrideFetchGroup" style="margin-top: 10px; display: none;">
                                    <label>Fetch URL:</label>
                                    <input type="text" id="newOverrideFetchUrl" placeholder="https://example.com/page.html" style="width: 100%; padding: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 5px;">
                                </div>
                                <div class="form-group" id="overrideGithubGroup" style="margin-top: 10px; display: none;">
                                    <label>GitHub Pages URL:</label>
                                    <input type="text" id="newOverrideGithubUrl" placeholder="https://username.github.io or https://username.github.io/repo" style="width: 100%; padding: 8px; background: var(--bg-tertiary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 5px;">
                                </div>
                                <button class="settings-button" style="margin-top: 15px; width: 100%;" onclick="spectralBrowser.addOverrideFromForm()">Add Override</button>
                            </div>
                        </div>
                        <div class="override-list-section" style="margin-top: 30px;">
                            <h3 style="color: var(--accent-cyan); margin-bottom: 15px;">Current Overrides</h3>
                            <div id="overridesList"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    updateOverrideFormFields() {
        const type = document.getElementById('newOverrideType').value;
        document.getElementById('overrideContentGroup').style.display = type === 'html' ? 'block' : 'none';
        document.getElementById('overrideFetchGroup').style.display = type === 'fetch' ? 'block' : 'none';
        document.getElementById('overrideGithubGroup').style.display = type === 'github' ? 'block' : 'none';
    }

    addOverrideFromForm() {
        const url = document.getElementById('newOverrideUrl').value.trim();
        const type = document.getElementById('newOverrideType').value;

        if (!url) {
            alert('Please enter a URL pattern or domain');
            return;
        }

        let override = { type };

        if (type === 'html') {
            const content = document.getElementById('newOverrideContent').value.trim();
            if (!content) {
                alert('Please enter HTML content');
                return;
            }
            override.content = content;
        } else if (type === 'fetch') {
            const fetchUrl = document.getElementById('newOverrideFetchUrl').value.trim();
            if (!fetchUrl) {
                alert('Please enter a fetch URL');
                return;
            }
            override.url = fetchUrl;
        } else if (type === 'github') {
            const githubUrl = document.getElementById('newOverrideGithubUrl').value.trim();
            if (!githubUrl) {
                alert('Please enter a GitHub Pages URL');
                return;
            }
            override.githubUrl = githubUrl;
        }

        this.urlOverrides[url] = override;
        this.saveOverrides();
        this.renderOverrideManager();

        // Clear form
        document.getElementById('newOverrideUrl').value = '';
        document.getElementById('newOverrideContent').value = '';
        document.getElementById('newOverrideFetchUrl').value = '';
        document.getElementById('newOverrideGithubUrl').value = '';
    }

    renderOverrideManager() {
        const container = document.getElementById('overridesList');
        if (!container) return;

        const overrides = Object.entries(this.urlOverrides);

        if (overrides.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No overrides yet. Add one above!</div>';
            return;
        }

        container.innerHTML = overrides.map(([url, override]) => {
            let details = '';
            if (override.type === 'html') {
                const preview = override.content.substring(0, 100);
                details = `HTML: ${preview}${override.content.length > 100 ? '...' : ''}`;
            } else if (override.type === 'fetch') {
                details = `Fetch: ${override.url}`;
            } else if (override.type === 'github') {
                details = `GitHub: ${override.githubUrl}`;
            }

            return `
                <div class="override-item" style="background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 8px; padding: 15px; margin-bottom: 10px;">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div style="flex: 1;">
                            <div style="font-weight: 600; color: var(--accent-magenta); margin-bottom: 5px;">${url}</div>
                            <div style="font-size: 13px; color: var(--text-secondary); font-family: monospace;">${details}</div>
                        </div>
                        <div style="display: flex; gap: 8px;">
                            <button class="bookmark-action-btn" onclick="spectralBrowser.editOverride('${url.replace(/'/g, "\\'")}')">Edit</button>
                            <button class="bookmark-action-btn delete" onclick="spectralBrowser.deleteOverride('${url.replace(/'/g, "\\'")}')">Delete</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    editOverride(url) {
        const override = this.urlOverrides[url];
        if (!override) return;

        document.getElementById('newOverrideUrl').value = url;
        document.getElementById('newOverrideType').value = override.type;
        this.updateOverrideFormFields();

        if (override.type === 'html') {
            document.getElementById('newOverrideContent').value = override.content;
        } else if (override.type === 'fetch') {
            document.getElementById('newOverrideFetchUrl').value = override.url;
        } else if (override.type === 'github') {
            document.getElementById('newOverrideGithubUrl').value = override.githubUrl;
        }

        // Delete the old one (will be re-added when they click Add)
        delete this.urlOverrides[url];
        this.saveOverrides();
        this.renderOverrideManager();

        // Scroll to top
        document.querySelector('#overrideManagerModal .modal-body').scrollTop = 0;
    }

    deleteOverride(url) {
        if (confirm(`Delete override for "${url}"?`)) {
            delete this.urlOverrides[url];
            this.saveOverrides();
            this.renderOverrideManager();
        }
    }

    saveOverrides() {
        // Save to localStorage
        localStorage.setItem('spectral_url_overrides', JSON.stringify(this.urlOverrides));
        
        // Sync to cloud if enabled
        if (this.cloudSyncEnabled) {
            this.syncOverridesToCloud();
        }
    }

    loadOverrides() {
        // Try to load from cloud first if enabled
        if (this.cloudSyncEnabled) {
            this.syncOverridesFromCloud()
                .then(() => {
                    // If cloud sync fails, fall back to localStorage
                    if (Object.keys(this.urlOverrides).length === 0) {
                        this.loadOverridesFromLocalStorage();
                    }
                })
                .catch((error) => {
                    console.error('Cloud sync failed, using localStorage:', error);
                    this.loadOverridesFromLocalStorage();
                });
        } else {
            this.loadOverridesFromLocalStorage();
        }
    }

    loadOverridesFromLocalStorage() {
        const saved = localStorage.getItem('spectral_url_overrides');
        if (saved) {
            try {
                this.urlOverrides = JSON.parse(saved);
            } catch (e) {
                console.error('Failed to load overrides from localStorage:', e);
            }
        }
    }

    async syncOverridesToCloud() {
        try {
            const response = await fetch('/api/sync-overrides', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'save',
                    overrides: this.urlOverrides
                })
            });

            if (response.ok) {
                this.lastSyncTime = Date.now();
                console.log('✅ Overrides synced to cloud');
                return true;
            } else {
                console.error('❌ Cloud sync failed:', response.status);
                return false;
            }
        } catch (error) {
            console.error('❌ Failed to sync to cloud:', error);
            return false;
        }
    }

    async syncOverridesFromCloud() {
        try {
            const response = await fetch('/api/sync-overrides?action=load');
            
            if (response.ok) {
                const data = await response.json();
                if (data.overrides && Object.keys(data.overrides).length > 0) {
                    this.urlOverrides = data.overrides;
                    this.lastSyncTime = Date.now();
                    console.log('✅ Overrides loaded from cloud');
                    return true;
                } else {
                    console.log('ℹ️ No overrides in cloud');
                    return false;
                }
            } else {
                console.error('❌ Failed to load from cloud:', response.status);
                return false;
            }
        } catch (error) {
            console.error('❌ Failed to load from cloud:', error);
            return false;
        }
    }

    toggleCloudSync() {
        this.cloudSyncEnabled = !this.cloudSyncEnabled;
        localStorage.setItem('spectral_cloud_sync_enabled', this.cloudSyncEnabled);

        if (this.cloudSyncEnabled) {
            // Sync to cloud immediately
            this.syncOverridesToCloud();
            alert('Cloud sync enabled! Your overrides will sync across all devices.');
        } else {
            alert('Cloud sync disabled. Overrides will only be stored locally.');
        }

        // Refresh settings page
        if (window.location.hash === '#settings' || this.tabs.find(t => t.url === 'spectral://settings' && t.id === this.activeTabId)) {
            this.navigateTo('spectral://settings');
        }
    }

    exportOverrides() {
        const data = {
            version: '1.0.0',
            exported: new Date().toISOString(),
            overrides: this.urlOverrides
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `spectral-overrides-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importOverrides(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (!data.overrides) {
                    alert('Invalid override file format');
                    return;
                }

                if (confirm('This will merge with your existing overrides. Continue?')) {
                    this.urlOverrides = { ...this.urlOverrides, ...data.overrides };
                    this.saveOverrides();
                    alert('Overrides imported successfully!');
                    
                    if (document.getElementById('overrideManagerModal')?.classList.contains('active')) {
                        this.renderOverrideManager();
                    }
                }
            } catch (error) {
                alert('Failed to import overrides: ' + error.message);
            }
        };
        reader.readAsText(file);

        // Reset input
        event.target.value = '';
    }

    resetBrowser() {
        if (confirm('This will close all tabs, clear all bookmarks, and reset the browser. Are you sure?')) {
            localStorage.removeItem('spectral_browser_data');
            location.reload();
        }
    }
}

// Initialize browser
const spectralBrowser = new SpectralBrowser();
