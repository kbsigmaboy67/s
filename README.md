# Spectral.exe - Browser Operating System

A next-generation browser operating system with RGB gamer aesthetics, unlimited protocol support, and no restrictions.

## Features

### 🌐 Universal Protocol Support
- **https:// & http://** - Standard web protocols
- **blob:** - Binary large object URLs
- **data:** - Data URLs (base64, etc.)
- **about:blank** - Blank pages with optional srcdoc
- **html://** - Load HTML from plain text, base64, or URI encoded
- **fetch://** - Fetch any URL (no size limit) and display as blob
- **spectral://** - Internal pages (welcome_page, new-tab, settings)

### ⚡ Performance
- **No Tab Unloading** - All tabs stay loaded for instant switching
- **Auto-Save Everything** - Tabs, bookmarks, and history automatically saved
- **Lightning Fast** - Minimal overhead, maximum speed

### 🎮 Design
- **RGB Gamer Theme** - Black (#000) background with RGB accents
- **Animated UI** - Smooth animations and effects throughout
- **Custom Fonts** - Orbitron and Rajdhani for that futuristic look

### ⭐ Bookmarks
- Drag and drop to reorder
- Click to open
- Rename bookmarks
- Remove bookmarks
- Persistent storage

### 🔓 Freedom
- **No Sandboxing** - iframes have full `allow` attributes
- **Full Permissions** - Sites can request fullscreen, camera, microphone, etc.
- **No Restrictions** - Browse anywhere, load anything

## Project Structure

```
spectral-browser/
├── index.html              # Main HTML structure
├── styles.css              # RGB gamer theme styles
├── script.js               # Browser functionality
├── netlify.toml            # Netlify configuration
├── _headers                # HTTP headers configuration
└── netlify/
    └── functions/
        └── fetch.js        # Edge function for fetch:// protocol
```

## Deployment to Netlify

### Method 1: Netlify CLI

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Login to Netlify:
```bash
netlify login
```

3. Initialize and deploy:
```bash
netlify init
netlify deploy --prod
```

### Method 2: Git Integration

1. Create a new repository on GitHub
2. Push this code to the repository
3. Go to [Netlify](https://app.netlify.com/)
4. Click "Add new site" → "Import an existing project"
5. Connect your GitHub repository
6. Netlify will automatically detect the configuration
7. Click "Deploy site"

### Method 3: Drag and Drop

1. Create a ZIP file of all the files
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag and drop the folder
4. Your site will be deployed instantly

## Configuration Files

### netlify.toml
Configures:
- Build settings
- Function redirects
- Basic CORS headers

### _headers
Comprehensive header configuration:
- Full CORS support (Access-Control-Allow-Origin: *)
- Unrestricted iframe embedding
- All permissions enabled for iframes
- No content security restrictions

### netlify/functions/fetch.js
Edge function that:
- Proxies fetch requests from the browser
- Handles any URL type
- No file size limits
- Returns content as blob with CORS headers

## URL Override System

Spectral includes a powerful URL override system that lets you customize how certain URLs are loaded. You can override any URL (including http, https, data, blob, spectral, or custom protocols) to:

1. **Load custom HTML** (plain text, base64, or URI encoded)
2. **Fetch from another URL** and display as blob
3. **Proxy GitHub Pages** with hidden true URLs

### How to Add Overrides

Edit the `urlOverrides` object in `script.js`:

```javascript
this.urlOverrides = {
    // HTML Override - Load custom HTML
    'https://example.com/custom': { 
        type: 'html', 
        content: '<h1>Custom Page</h1>' 
    },
    
    // HTML Override - Base64 encoded
    'custom://app': { 
        type: 'html', 
        content: 'PGgxPkhlbGxvIFdvcmxkPC9oMT4=' 
    },
    
    // Fetch Override - Fetch HTML from another URL
    'https://example.com/proxy': { 
        type: 'fetch', 
        url: 'https://realsite.com/page.html' 
    },
    
    // GitHub Pages Override - Proxy with hidden URL
    'example.github.io/myrepo': { 
        type: 'github', 
        user: 'example', 
        repo: 'myrepo' 
    },
    
    // Works with custom domains too
    'mysite.com/myrepo': { 
        type: 'github', 
        user: 'githubuser', 
        repo: 'myrepo' 
    }
};
```

### Override Types

#### HTML Override
```javascript
'https://mysite.com': { 
    type: 'html', 
    content: '<h1>Hello</h1>' // Plain, base64, or URI encoded
}
```

#### Fetch Override
```javascript
'https://mysite.com': { 
    type: 'fetch', 
    url: 'https://actual-site.com/page.html' 
}
```

#### GitHub Pages Override
```javascript
'myapp.com': { 
    type: 'github', 
    githubUrl: 'https://username.github.io' 
}
```
When you navigate to any URL with that domain:
- `myapp.com/index.html` → fetches `username.github.io/index.html`
- `http://myapp.com/docs/api.html` → fetches `username.github.io/docs/api.html`
- `custom://myapp.com/app.js` → fetches `username.github.io/app.js`
- Shows your custom domain in the address bar
- Hides the real GitHub Pages URL

**Example with repo path:**
```javascript
'games.com': { 
    type: 'github', 
    githubUrl: 'https://user.github.io/snake-game' 
}
```
Then `games.com/index.html` → `user.github.io/snake-game/index.html`

### Improved Fetch System

The fetch:// protocol now has automatic fallback:
1. First tries direct `fetch()` from the browser
2. If that fails (CORS, etc.), uses the Netlify Edge function
3. Displays helpful error messages if both fail

This makes fetch:// more reliable for accessing any URL.

## Usage

### Basic Navigation
1. Type any URL in the address bar
2. Press Enter to navigate
3. Use back/forward buttons to navigate history
4. Click home to go to welcome page

### URL Protocols

#### Standard Web
```
https://example.com
http://example.com
```

#### HTML Protocol
Load raw HTML directly:
```
html://<h1>Hello World</h1>
html://base64encodedhtml
html://encodeURIComponent(html)
```

#### Fetch Protocol
Fetch and display any URL:
```
fetch://https://example.com/large-file.pdf
fetch://https://example.com/image.jpg
```

#### Spectral Protocol
Internal pages:
```
spectral://welcome_page
spectral://new-tab
spectral://settings
```

#### Data URLs
```
data:text/html,<h1>Hello</h1>
blob:http://localhost/uuid
```

### Bookmarks
1. Click the star (★) to bookmark current page
2. Bookmarks appear in the bookmark bar
3. Click bookmark to navigate
4. Click × to remove bookmark
5. Drag bookmarks to reorder
6. Click hamburger menu (☰) to open bookmark manager
7. In manager: rename, delete, or reorder bookmarks

**Default Bookmarks:** On first boot, Spectral comes pre-loaded with helpful bookmarks:
- Google
- RammerHead UnBlocker
- PeteZah Games
- NextBrowser UnBlocker
- Vercel App

### Keyboard Shortcuts
- `Ctrl+T` - New tab
- `Ctrl+W` - Close tab
- `Ctrl+R` - Reload
- `Ctrl+D` - Bookmark current page

## Browser Features

### Tab Management
- Unlimited tabs
- Tabs never unload
- Each tab maintains its own history
- Drag to reorder tabs (via bookmark system)

### History
- Per-tab history
- Back/forward navigation
- History persists across sessions

### Storage
- Everything auto-saves to localStorage every 5 seconds
- Tabs persist across browser closes
- Bookmarks persist across sessions
- Settings persist

### Settings Page
- Clear browsing history
- Clear bookmarks
- Reset browser
- View browser statistics
- Protocol documentation

## Technical Details

### iframe Configuration
All iframes are configured with maximum permissions:
```html
allow="accelerometer; autoplay; camera; clipboard-read; clipboard-write; 
       display-capture; encrypted-media; fullscreen; geolocation; gyroscope; 
       magnetometer; microphone; midi; payment; picture-in-picture; 
       publickey-credentials-get; screen-wake-lock; speaker-selection; 
       sync-xhr; usb; web-share; xr-spatial-tracking"
```

### CORS Configuration
All requests are configured to allow cross-origin access:
- Access-Control-Allow-Origin: *
- Access-Control-Allow-Methods: All methods
- Access-Control-Allow-Headers: All headers

### Storage
Uses localStorage for persistence:
- Tabs (URL, title, favicon, history)
- Bookmarks (title, URL, favicon)
- Active tab
- Tab counter

## Security Note

⚠️ This browser has NO security restrictions by design. It allows:
- Unrestricted iframe embedding
- Full cross-origin access
- All permissions to embedded sites
- No sandboxing

This is intentional for maximum freedom, but use responsibly.

## Browser Info

- **Name**: Spectral.exe
- **Version**: 1.0.0
- **Theme**: RGB Gamer (#000 black with RGB accents)
- **Fonts**: Orbitron (headings), Rajdhani (body)
- **Storage**: localStorage (unlimited)
- **Protocols**: https, http, blob, data, html://, fetch://, spectral://, about:blank

## Credits

Created with ❤️ for maximum browsing freedom.

---

**Enjoy unlimited browsing with Spectral.exe!** 🚀
