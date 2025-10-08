# 🔍 Hive Keychain Debugging Guide

## Issue: Login Button Dimmed/Disabled

If the "Sign in with Keychain" button is grayed out, follow these steps:

---

## ✅ Quick Checks

### 1. Is Hive Keychain Installed?

Open your browser console (F12 or Cmd+Option+I) and run:
```javascript
!!window.hive_keychain
```

**Expected result:**
- `true` = Keychain is installed ✅
- `false` or `undefined` = Keychain NOT installed ❌

---

### 2. Check Extension Status

**Chrome/Brave/Edge:**
1. Click extensions icon (puzzle piece) in toolbar
2. Look for "Hive Keychain"
3. Make sure it's enabled (toggle should be blue)

**Firefox:**
1. Click Add-ons icon in toolbar
2. Look for "Hive Keychain"
3. Make sure it's enabled

---

### 3. Inspect Keychain Object

In browser console:
```javascript
console.log(window.hive_keychain);
```

**Expected result:**
Should show an object with methods like `requestSignBuffer`, `requestCustomJson`, etc.

If it shows `undefined`, Keychain is not loaded.

---

## 🔧 Solutions

### Solution 1: Install Hive Keychain

**Chrome/Brave/Edge:**
https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep

**Firefox:**
https://addons.mozilla.org/en-US/firefox/addon/hive-keychain/

After installing, **refresh the page completely**.

---

### Solution 2: Enable the Extension

If installed but not working:

1. Go to browser extensions management
2. Find "Hive Keychain"
3. Make sure it's **enabled**
4. Click "Details" and ensure "Site access" is set to "On all sites"
5. **Refresh your Sports Arena page**

---

### Solution 3: Clear Cache & Refresh

```javascript
// In browser console:
localStorage.clear();
location.reload();
```

Then try logging in again.

---

### Solution 4: Check Context State

In browser console:
```javascript
// Check if context is detecting Keychain
// (Requires React DevTools)
// Find HiveAuthProvider in React DevTools
// Check state.isKeychainInstalled
```

---

## 🎯 Full Debug Checklist

Run these commands in browser console:

```javascript
// 1. Check if Keychain exists
console.log('Keychain installed:', !!window.hive_keychain);

// 2. Check Keychain object
console.log('Keychain object:', window.hive_keychain);

// 3. Check stored user
console.log('Stored user:', localStorage.getItem('hive_user'));

// 4. Test Keychain manually
if (window.hive_keychain) {
  console.log('✅ Keychain is available!');
  console.log('Methods:', Object.keys(window.hive_keychain));
} else {
  console.log('❌ Keychain NOT available');
}
```

---

## 📊 Expected Console Output

### When Keychain is Working:
```
Keychain installed: true
Keychain object: {requestSignBuffer: ƒ, requestCustomJson: ƒ, ...}
✅ Keychain is available!
Methods: ["requestSignBuffer", "requestCustomJson", ...]
```

### When Keychain is NOT Working:
```
Keychain installed: false
Keychain object: undefined
❌ Keychain NOT available
```

---

## 🚀 After Fixing

Once Keychain is detected:

1. **Refresh the page** (Cmd+R or Ctrl+R)
2. Click "Sign In"
3. Button should be **enabled** (not dimmed)
4. Enter username and login!

---

## 💡 Common Issues

### "Button still dimmed after installing"
→ **Refresh the entire page** (hard refresh: Cmd+Shift+R)

### "Keychain popup doesn't appear"
→ Check browser permissions, might be blocked by popup blocker

### "Extension shows as installed but window.hive_keychain is undefined"
→ Disable and re-enable the extension, then refresh

### "Works on other sites but not Sports Arena"
→ Clear browser cache and cookies for localhost:3000

---

## 🔄 Quick Reset

If all else fails:

```bash
# Kill the dev server
lsof -ti:3000 | xargs kill -9

# Clear Next.js cache
rm -rf .next

# Restart
npm run dev
```

Then refresh browser and try again.

---

## ✅ Verification

Login button should be **enabled** when:
- ✅ Hive Keychain extension installed
- ✅ Extension is enabled
- ✅ Page has loaded completely
- ✅ `window.hive_keychain` exists

---

**Still having issues?** Check the browser console for specific error messages!

