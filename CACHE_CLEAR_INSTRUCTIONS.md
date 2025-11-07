# Service Worker Cache Clearing Instructions

**CRITICAL:** The React error you're seeing is caused by an old service worker caching React as `null`.

## Quick Fix (Recommended):

1. **Hard Refresh** your browser:
   - **Chrome/Edge**: Press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - **Firefox**: Press `Ctrl+F5` (Windows) or `Cmd+Shift+R` (Mac)

2. If that doesn't work, **Clear Site Data**:
   - Open DevTools (F12)
   - Go to **Application** tab → **Storage**
   - Click "Clear site data"
   - Reload the page

3. If still broken, **Unregister Service Worker manually**:
   - Open DevTools (F12)
   - Go to **Application** tab → **Service Workers**
   - Click "Unregister" next to SaverFlow service worker
   - Reload the page

## What Changed:

- Service worker now bypasses caching for all JavaScript modules
- Cache version bumped from v2 → v3 to force cache invalidation
- Old v2 caches will be automatically deleted on next activation

## Verify Fix:

After clearing cache, check browser console. You should see:
- ✅ No "Cannot read properties of null (reading 'useState')" errors
- ✅ Landing page loads successfully
- ✅ Theme provider works correctly

If errors persist after all steps, contact the development team.
