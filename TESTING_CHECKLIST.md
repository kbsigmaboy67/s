# Testing Checklist - Spectral.exe

## ✅ Pre-Deployment Checks

### Files Present
- [ ] index.html
- [ ] styles.css
- [ ] script.js
- [ ] netlify.toml
- [ ] _headers
- [ ] package.json (with @netlify/blobs dependency)
- [ ] netlify/functions/fetch.js
- [ ] netlify/functions/sync-overrides.js

### File Integrity
- [ ] No syntax errors in JavaScript
- [ ] No syntax errors in HTML
- [ ] No syntax errors in CSS
- [ ] All functions referenced in onclick exist

## ✅ Post-Deployment Checks

### 1. Basic Functionality (Core Browser)

**Tab Management:**
- [ ] Can create new tab (Ctrl+T or + button)
- [ ] Can switch between tabs
- [ ] Can close tabs (Ctrl+W or × button)
- [ ] Tabs persist after page refresh
- [ ] At least 1 tab always remains open

**Navigation:**
- [ ] Can enter URL and press Enter
- [ ] Back button works
- [ ] Forward button works
- [ ] Reload button works
- [ ] Home button goes to spectral://welcome_page
- [ ] URL bar updates when switching tabs

**Bookmarks:**
- [ ] Default bookmarks appear on first load
- [ ] Can add bookmark (click ★)
- [ ] Can remove bookmark (click ×)
- [ ] Can drag bookmarks to reorder
- [ ] Bookmarks persist after page refresh
- [ ] Can open bookmarks manager (☰)

### 2. Protocol Support

**Standard Protocols:**
- [ ] https:// - Navigate to https://www.google.com
- [ ] http:// - Navigate to http://example.com
- [ ] data: - Navigate to data:text/html,<h1>Test</h1>
- [ ] blob: - Create blob URL and navigate

**Custom Protocols:**
- [ ] spectral://welcome_page - Shows welcome page
- [ ] spectral://new-tab - Shows new tab page
- [ ] spectral://settings - Shows settings page
- [ ] html://`<h1>Test</h1>` - Shows "Test" heading
- [ ] html://PGgxPlRlc3Q8L2gxPg== - Shows "Test" (base64)
- [ ] about:blank - Shows blank page

**Fetch Protocol:**
- [ ] fetch://https://example.com - Fetches and displays
- [ ] Check console: tries direct fetch first
- [ ] If CORS error, falls back to Edge function
- [ ] Shows error message if both fail

### 3. URL Override System

**Override Manager UI:**
- [ ] Settings → "Open Manager" opens modal
- [ ] Can see "Add New Override" form
- [ ] Can select override type (HTML/Fetch/GitHub)
- [ ] Form fields change based on type
- [ ] Can see "Current Overrides" section

**Creating Overrides:**

**HTML Override:**
- [ ] Enter URL: test.local
- [ ] Select Type: HTML
- [ ] Enter Content: `<h1>Test Page</h1>`
- [ ] Click "Add Override"
- [ ] Navigate to test.local
- [ ] See "Test Page" heading

**Fetch Override:**
- [ ] Enter URL: proxy.local
- [ ] Select Type: Fetch from URL
- [ ] Enter Fetch URL: https://example.com
- [ ] Click "Add Override"
- [ ] Navigate to proxy.local
- [ ] See example.com content
- [ ] URL bar shows proxy.local (not example.com)

**GitHub Override:**
- [ ] Enter URL: myapp.local
- [ ] Select Type: GitHub Pages
- [ ] Enter GitHub URL: https://[username].github.io/[repo]
- [ ] Click "Add Override"
- [ ] Navigate to myapp.local/index.html
- [ ] See GitHub Pages content
- [ ] URL bar shows myapp.local (not github.io)

**Managing Overrides:**
- [ ] Override appears in "Current Overrides" list
- [ ] Can click "Edit" - form fills with values
- [ ] Can modify and re-add
- [ ] Can click "Delete" - override removed
- [ ] Confirmation dialog appears

### 4. Cloud Sync

**Initial Setup:**
- [ ] Check `/api/sync-overrides?action=load` returns JSON
- [ ] Cloud sync is disabled by default
- [ ] Can toggle cloud sync in Settings

**Enable Cloud Sync:**
- [ ] Click "Enable Sync" in Settings
- [ ] Alert confirms it's enabled
- [ ] Create a test override
- [ ] Check browser console for "✅ Overrides synced to cloud"
- [ ] Refresh page
- [ ] Override still exists

**Cross-Device Sync:**
- [ ] Open Spectral in different browser/incognito
- [ ] Enable cloud sync
- [ ] Check browser console for "✅ Overrides loaded from cloud"
- [ ] Test override appears automatically
- [ ] Create new override in Browser A
- [ ] Refresh Browser B
- [ ] New override appears in Browser B

**Disable Cloud Sync:**
- [ ] Click "Disable Sync" in Settings
- [ ] Create new override
- [ ] Check console - no cloud sync messages
- [ ] Override only in localStorage
- [ ] Open other browser - override doesn't appear

### 5. Import/Export

**Export:**
- [ ] Click "Export" in Settings
- [ ] JSON file downloads
- [ ] File name format: spectral-overrides-[timestamp].json
- [ ] Open file - valid JSON structure
- [ ] Has version, exported date, overrides object

**Import:**
- [ ] Create test JSON file with overrides
- [ ] Click "Import" in Settings
- [ ] Select file
- [ ] Confirmation dialog appears
- [ ] Click OK
- [ ] Alert confirms import
- [ ] Overrides appear in manager
- [ ] Navigate to imported URL - works

### 6. Edge Functions

**Fetch Function:**
- [ ] Navigate to fetch://https://example.com
- [ ] Check Network tab - calls /api/fetch
- [ ] Content displays correctly
- [ ] Works for various URL types

**Sync Function:**
- [ ] POST /api/sync-overrides with override data
- [ ] Returns success JSON
- [ ] GET /api/sync-overrides?action=load
- [ ] Returns overrides JSON
- [ ] Check Netlify Functions logs - no errors

### 7. Settings Page

**Sections Present:**
- [ ] URL Override Manager section
- [ ] Cloud Sync section
- [ ] Import/Export section
- [ ] URL Override System info
- [ ] Browser Data section
- [ ] Information section
- [ ] Supported Protocols section

**Functionality:**
- [ ] All buttons clickable
- [ ] Clear History works
- [ ] Clear Bookmarks works
- [ ] Reset Browser works (with confirmation)

### 8. Visual/UI

**Theme:**
- [ ] Black background (#000)
- [ ] RGB accents (magenta, cyan, yellow)
- [ ] Orbitron font for headings
- [ ] Rajdhani font for body
- [ ] ⬥ logo displays correctly
- [ ] Animated gradients work
- [ ] Loading bar animates

**Responsive:**
- [ ] Tab bar scrollable if many tabs
- [ ] Bookmarks bar scrollable if many bookmarks
- [ ] Modals centered and scrollable
- [ ] Override manager form readable
- [ ] Works on different screen sizes

### 9. Performance

**Speed:**
- [ ] Tab switching is instant
- [ ] Page loads within 2 seconds
- [ ] No lag when typing in URL bar
- [ ] Smooth animations

**Memory:**
- [ ] Multiple tabs don't crash browser
- [ ] localStorage doesn't grow excessively
- [ ] No memory leaks visible

### 10. Error Handling

**Network Errors:**
- [ ] Offline mode - localStorage still works
- [ ] Cloud sync fails gracefully
- [ ] Fetch errors show user-friendly message
- [ ] Invalid URLs show error page

**Invalid Input:**
- [ ] Empty override URL - shows alert
- [ ] Empty override content - shows alert
- [ ] Invalid JSON import - shows error
- [ ] Malformed URLs handled

### 11. Persistence

**After Browser Refresh:**
- [ ] All tabs restored
- [ ] Active tab remembered
- [ ] Bookmarks intact
- [ ] URL overrides work
- [ ] Cloud sync setting remembered

**After Browser Close:**
- [ ] Open browser again
- [ ] All data restored from localStorage
- [ ] Cloud sync loads from cloud if enabled

## 🐛 Known Issues to Check

### Potential Issues:

1. **CORS Errors:**
   - Some sites block iframe embedding
   - Expected behavior - not a bug

2. **GitHub Pages:**
   - Some repos may have CORS restrictions
   - Fetch may fail for private repos

3. **Cloud Sync:**
   - Requires internet connection
   - First deployment may need time for Edge functions
   - Check Netlify Functions tab if issues

4. **Import:**
   - Only accepts .json files
   - Merges, doesn't replace

## 📋 Quick Test Script

Run this in browser console after deployment:

```javascript
// Test override creation
spectralBrowser.urlOverrides['test.quick'] = {
    type: 'html',
    content: '<h1 style="color: #0ff;">Quick Test ✅</h1>'
};
spectralBrowser.saveOverrides();

// Navigate to test
spectralBrowser.navigateTo('test.quick');

// Should see cyan "Quick Test ✅" heading
```

## ✅ Final Verification

**Everything Works If:**
- [ ] Can create tabs
- [ ] Can bookmark pages
- [ ] All protocols load correctly
- [ ] Override manager opens
- [ ] Can create/edit/delete overrides
- [ ] Cloud sync toggles work
- [ ] Import/Export functions
- [ ] Edge functions respond
- [ ] No console errors (except expected CORS)
- [ ] Settings page fully functional

## 🚀 Deployment Readiness

**Ready to Deploy If:**
- [ ] All core functionality works
- [ ] No blocking bugs
- [ ] Edge functions deploy successfully
- [ ] Documentation is accurate

**Optional (Can Fix Post-Deploy):**
- [ ] Minor UI improvements
- [ ] Additional error messages
- [ ] Performance optimizations

---

## Need Help?

**If cloud sync fails:**
1. Check `/api/sync-overrides?action=load` in browser
2. Check Netlify Functions tab for errors
3. Verify @netlify/blobs is installed
4. Check browser console for errors

**If overrides don't work:**
1. Open Override Manager
2. Verify override is listed
3. Check URL pattern matches exactly
4. Look for console errors

**If Edge functions fail:**
1. Check Netlify Functions tab
2. Verify functions deployed
3. Check function logs
4. Test endpoints directly

---

**This checklist ensures Spectral.exe works perfectly!** ✅
