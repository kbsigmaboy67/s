# URL Override System - Examples & Guide

## Overview

The URL Override System allows you to customize how Spectral.exe loads certain URLs. You can redirect URLs, load custom HTML, fetch from different sources, or proxy GitHub Pages.

## How It Works

1. User navigates to a URL (any protocol)
2. Spectral checks `urlOverrides` object for a match
3. If found, loads content according to the override type
4. If not found, loads normally

## Override Types

### 1. HTML Override

Load custom HTML directly (supports plain text, base64, or URI encoded)

#### Example 1: Plain HTML
```javascript
this.urlOverrides = {
    'https://myapp.com/welcome': {
        type: 'html',
        content: `
            <html>
                <head>
                    <title>Welcome</title>
                    <style>
                        body { 
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            font-family: Arial;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                        }
                        h1 { font-size: 4em; }
                    </style>
                </head>
                <body>
                    <h1>Welcome to My App!</h1>
                </body>
            </html>
        `
    }
};
```

#### Example 2: Base64 HTML
```javascript
this.urlOverrides = {
    'custom://secret': {
        type: 'html',
        content: 'PGh0bWw+PGJvZHk+PGgxPkhlbGxvIFdvcmxkPC9oMT48L2JvZHk+PC9odG1sPg=='
        // This is base64 for: <html><body><h1>Hello World</h1></body></html>
    }
};
```

#### Example 3: URI Encoded HTML
```javascript
this.urlOverrides = {
    'data://app': {
        type: 'html',
        content: '%3Chtml%3E%3Cbody%3E%3Ch1%3EEncoded%3C%2Fh1%3E%3C%2Fbody%3E%3C%2Fhtml%3E'
    }
};
```

### 2. Fetch Override

Fetch HTML from another URL and display it (hides the real source URL)

#### Example 1: Proxy Another Site
```javascript
this.urlOverrides = {
    'https://mysite.com/google': {
        type: 'fetch',
        url: 'https://www.google.com'
    }
};
```
- User navigates to `https://mysite.com/google`
- Spectral fetches from `https://www.google.com`
- Displays content, but shows `https://mysite.com/google` in URL bar

#### Example 2: Load External App
```javascript
this.urlOverrides = {
    'app://calculator': {
        type: 'fetch',
        url: 'https://example.com/apps/calculator.html'
    }
};
```

#### Example 3: API to HTML Conversion
```javascript
this.urlOverrides = {
    'https://myapi.com/users': {
        type: 'fetch',
        url: 'https://jsonplaceholder.typicode.com/users'
    }
};
```

### 3. GitHub Pages Override

Map any custom domain to a GitHub Pages URL. The path from your custom domain is automatically appended to the GitHub Pages URL.

#### Example 1: Basic GitHub Pages Proxy
```javascript
this.urlOverrides = {
    'myapp.com': {
        type: 'github',
        githubUrl: 'https://johndoe.github.io'
    }
};
```

**How it works:**
- Navigate to: `myapp.com/index.html`
- Fetches from: `johndoe.github.io/index.html`
- Shows in URL bar: `myapp.com/index.html`

- Navigate to: `http://myapp.com/docs/guide.html`
- Fetches from: `johndoe.github.io/docs/guide.html`
- Shows in URL bar: `http://myapp.com/docs/guide.html`

- Navigate to: `custom://myapp.com/app.js`
- Fetches from: `johndoe.github.io/app.js`
- Shows in URL bar: `custom://myapp.com/app.js`

#### Example 2: GitHub Pages with Repo Path
```javascript
this.urlOverrides = {
    'games.com': {
        type: 'github',
        githubUrl: 'https://retrogames.github.io/arcade'
    }
};
```

**Result:**
- `games.com/snake.html` → `retrogames.github.io/arcade/snake.html`
- `games.com/assets/sprite.png` → `retrogames.github.io/arcade/assets/sprite.png`

#### Example 3: Multiple Custom Domains
```javascript
this.urlOverrides = {
    'apps.mysite.com': {
        type: 'github',
        githubUrl: 'https://mycompany.github.io/apps'
    },
    'docs.mysite.com': {
        type: 'github',
        githubUrl: 'https://mycompany.github.io/documentation'
    },
    'games.mysite.com': {
        type: 'github',
        githubUrl: 'https://gamedev.github.io'
    }
};
```

#### Example 4: Works with Any Protocol
```javascript
this.urlOverrides = {
    'custom.domain': {
        type: 'github',
        githubUrl: 'https://user.github.io/project'
    }
};
```

**All these work:**
- `https://custom.domain/page.html`
- `http://custom.domain/page.html`
- `custom://custom.domain/page.html`
- `app://custom.domain/page.html`
- `fetch://custom.domain/page.html`

The protocol doesn't matter - only the domain is matched!

## Real-World Examples

### Example 1: Development Tools

```javascript
this.urlOverrides = {
    // Local development proxy
    'dev://app': {
        type: 'fetch',
        url: 'http://localhost:3000'
    },
    
    // Staging environment
    'staging://app': {
        type: 'fetch',
        url: 'https://staging.myapp.com'
    },
    
    // Production
    'prod://app': {
        type: 'fetch',
        url: 'https://myapp.com'
    }
};
```

### Example 2: Custom Landing Pages

```javascript
this.urlOverrides = {
    'https://start.spectral': {
        type: 'html',
        content: `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Spectral Start</title>
                <style>
                    body {
                        background: #000;
                        color: #0ff;
                        font-family: 'Courier New', monospace;
                        padding: 50px;
                    }
                    .links { margin-top: 30px; }
                    a { color: #f0f; margin: 10px; display: block; }
                </style>
            </head>
            <body>
                <h1>⬥ Spectral.exe Start Page</h1>
                <div class="links">
                    <a href="https://google.com">Google</a>
                    <a href="https://github.com">GitHub</a>
                    <a href="spectral://settings">Settings</a>
                </div>
            </body>
            </html>
        `
    }
};
```

### Example 3: Game Portal

```javascript
this.urlOverrides = {
    'games.spectral': {
        type: 'github',
        githubUrl: 'https://retrogames.github.io'
    }
};
```

**Now you can access:**
- `games.spectral/snake/index.html`
- `games.spectral/tetris/index.html`
- `games.spectral/pong/index.html`

**Or with different games on different repos:**
```javascript
this.urlOverrides = {
    'snake.games': {
        type: 'github',
        githubUrl: 'https://user1.github.io/snake'
    },
    'tetris.games': {
        type: 'github',
        githubUrl: 'https://user2.github.io/tetris'
    },
    'pong.games': {
        type: 'github',
        githubUrl: 'https://user3.github.io/pong'
    }
};
```

### Example 4: Educational Platform

```javascript
this.urlOverrides = {
    'learn.spectral/javascript': {
        type: 'fetch',
        url: 'https://javascript.info'
    },
    'learn.spectral/python': {
        type: 'fetch',
        url: 'https://docs.python.org/3/tutorial/'
    },
    'learn.spectral/quiz': {
        type: 'html',
        content: `
            <html>
            <body>
                <h1>Programming Quiz</h1>
                <script>
                    const questions = [
                        { q: "What is 2+2?", a: "4" },
                        { q: "What is the capital of France?", a: "Paris" }
                    ];
                    // Quiz logic here
                </script>
            </body>
            </html>
        `
    }
};
```

## Advanced Techniques

### Domain-Based Pattern Matching

The GitHub Pages override matches the entire domain, so all paths work automatically:

```javascript
this.urlOverrides = {
    'docs.myapp.com': {
        type: 'github',
        githubUrl: 'https://mycompany.github.io/documentation'
    }
};
```

Now **ALL** of these work automatically:
- `docs.myapp.com/index.html`
- `docs.myapp.com/getting-started.html`
- `docs.myapp.com/api/reference.html`
- `docs.myapp.com/images/screenshot.png`
- `http://docs.myapp.com/guides/tutorial.html`
- `custom://docs.myapp.com/config.json`

The path after the domain is **automatically appended** to the GitHub Pages URL!

### Multiple Paths to Same Repo

```javascript
this.urlOverrides = {
    'myapp.com': {
        type: 'github',
        githubUrl: 'https://user.github.io/myapp'
    }
};
```

This single override handles:
- `myapp.com/` → `user.github.io/myapp/`
- `myapp.com/docs/` → `user.github.io/myapp/docs/`
- `myapp.com/assets/style.css` → `user.github.io/myapp/assets/style.css`

### Protocol-Agnostic Matching

Since matching is based on domain only, you can use ANY protocol:

```javascript
this.urlOverrides = {
    'app.local': {
        type: 'github',
        githubUrl: 'https://developer.github.io/app'
    }
};
```

All work the same:
- `https://app.local/index.html`
- `http://app.local/index.html`
- `app://app.local/index.html`
- `custom://app.local/index.html`
- `fetch://app.local/index.html`

### Base64 Encoding Helper

To convert HTML to base64 for use in overrides:

```javascript
// In browser console:
btoa('<html><body><h1>Hello</h1></body></html>')
// Returns: 'PGh0bWw+PGJvZHk+PGgxPkhlbGxvPC9oMT48L2JvZHk+PC9odG1sPg=='
```

To decode:
```javascript
atob('PGh0bWw+PGJvZHk+PGgxPkhlbGxvPC9oMT48L2JvZHk+PC9odG1sPg==')
// Returns: '<html><body><h1>Hello</h1></body></html>'
```

### URI Encoding Helper

```javascript
// Encode:
encodeURIComponent('<html><body><h1>Hello</h1></body></html>')

// Decode:
decodeURIComponent('%3Chtml%3E%3Cbody%3E...')
```

## Fetch Fallback System

When using `type: 'fetch'` or the `fetch://` protocol, Spectral uses a two-tier system:

1. **Direct fetch()** - Tries to fetch directly from the browser
2. **Edge function fallback** - If direct fetch fails (CORS, etc.), uses Netlify Edge function

This ensures maximum compatibility.

## URL Override vs. Normal Protocols

### Without Override
```
User enters: https://example.com
→ Loads directly in iframe
→ URL bar shows: https://example.com
```

### With HTML Override
```
User enters: https://example.com
→ Checks urlOverrides, finds match
→ Creates blob from HTML content
→ Loads blob in iframe
→ URL bar shows: https://example.com (but content is custom)
```

### With Fetch Override
```
User enters: https://example.com
→ Checks urlOverrides, finds match
→ Fetches HTML from override.url
→ Creates blob from fetched HTML
→ Loads blob in iframe
→ URL bar shows: https://example.com (but content is from override.url)
```

### With GitHub Override
```
User enters: myapp.com/docs/index.html
→ Checks urlOverrides, finds match for 'myapp.com'
→ Extracts path: /docs/index.html
→ Constructs GitHub URL: githubUrl + path
→ Fetches HTML from: user.github.io/docs/index.html
→ Creates blob from fetched HTML
→ Loads blob in iframe
→ URL bar shows: myapp.com/docs/index.html (GitHub URL hidden)

User enters: custom://myapp.com/app.js
→ Checks urlOverrides, finds match for domain 'myapp.com'
→ Extracts path: /app.js
→ Fetches from: user.github.io/app.js
→ URL bar shows: custom://myapp.com/app.js

Works with ANY protocol - only domain is matched!
```

## Tips & Best Practices

1. **Keep HTML overrides small** - Large HTML in JavaScript can slow down the browser
2. **Use base64 for complex HTML** - Easier to manage and avoids quote escaping issues
3. **Test fetch overrides** - Make sure the target URL allows CORS or use the Edge function
4. **GitHub domain matching is automatic** - Just specify the domain and githubUrl, all paths work
5. **Protocol doesn't matter for GitHub overrides** - Matches domain only, works with any protocol
6. **Use consistent domain naming** - Keep your custom domains organized (apps.spectral, games.spectral, etc.)
7. **GitHub URL can include repo path** - `githubUrl: 'https://user.github.io/repo'` works perfectly

## Debugging

To see which overrides are being applied, check the browser console. The `checkUrlOverride()` function will log matches.

To test an override:
1. Add it to `urlOverrides`
2. Save script.js
3. Refresh Spectral
4. Navigate to the URL
5. Check if it loads correctly

If it doesn't work:
- Check for typos in the domain pattern
- Verify the override type is correct
- Check browser console for errors
- For GitHub overrides, verify the githubUrl is correct and accessible
- For GitHub overrides, make sure the domain matches exactly
- Remember: GitHub overrides match domain only, not full URL

## Complete Example Setup

Here's a complete example for a custom browser setup:

```javascript
this.urlOverrides = {
    // Home page
    'home': {
        type: 'html',
        content: `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Home</title>
                <style>
                    body { 
                        background: #000; 
                        color: #0ff; 
                        font-family: monospace; 
                        padding: 50px; 
                    }
                    a { color: #f0f; display: block; margin: 10px 0; }
                </style>
            </head>
            <body>
                <h1>⬥ My Spectral Setup</h1>
                <div>
                    <a href="work://email">Email</a>
                    <a href="work://calendar">Calendar</a>
                    <a href="dev://github">GitHub</a>
                    <a href="games://portal">Games Portal</a>
                    <a href="apps://calculator">Calculator</a>
                </div>
            </body>
            </html>
        `
    },
    
    // Work apps
    'work://email': {
        type: 'fetch',
        url: 'https://mail.google.com'
    },
    'work://calendar': {
        type: 'fetch',
        url: 'https://calendar.google.com'
    },
    
    // Dev tools
    'dev://github': {
        type: 'fetch',
        url: 'https://github.com'
    },
    
    // Games portal - maps entire domain
    'games': {
        type: 'github',
        githubUrl: 'https://retrogames.github.io'
    },
    // Now games://portal, games://snake, games://tetris all work!
    
    // Apps domain
    'apps': {
        type: 'github',
        githubUrl: 'https://webapps.github.io/tools'
    }
    // Now apps://calculator, apps://todo, etc. all work!
};
```

**Usage:**
- Navigate to `home` to see your custom start page
- Navigate to `games://snake/index.html` → loads from `retrogames.github.io/snake/index.html`
- Navigate to `apps://calculator` → loads from `webapps.github.io/tools/calculator`
- Use any protocol with your custom domains!

## Summary

The URL Override System gives you complete control over how URLs are loaded in Spectral.exe:

- ✅ Load custom HTML (plain, base64, URI encoded)
- ✅ Fetch from different URLs (proxy sites)
- ✅ Map custom domains to GitHub Pages (any protocol)
- ✅ Domain-based matching (all paths work automatically)
- ✅ Protocol-agnostic (works with http, https, custom protocols)
- ✅ Automatic path forwarding for GitHub Pages
- ✅ Automatic fallback for fetch (direct → Edge function)
- ✅ Preserves original URL in address bar
- ✅ Hides real GitHub Pages URLs

**GitHub Override Power:**
- Single override handles entire domain with all paths
- Works with any protocol (http://, https://, custom://, app://, etc.)
- Just specify domain and githubUrl - paths are automatic
- Can include repo path in githubUrl for better organization

Edit `urlOverrides` in `script.js` to customize your browsing experience!
