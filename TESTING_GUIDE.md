# 🧪 Testing Guide - Hive Authentication & Features

## 🔐 Testing Login Flow

### Step-by-Step Login Test:

1. **Open the app**
   ```
   http://localhost:3000
   ```

2. **Click "Sign In"** (in navigation or "Get Started")

3. **Enter your Hive username**
   - Example: `johndoe` (without the @ symbol)
   - Make sure you have Hive Keychain installed

4. **Approve Keychain popup**
   - Keychain will ask you to sign a message
   - Click "Approve"

5. **What should happen:**
   - ✅ Modal closes automatically
   - ✅ Landing page disappears
   - ✅ Home feed appears
   - ✅ **Your avatar shows in sidebar** (bottom left)
   - ✅ **Your name and @handle** display in sidebar

---

## 👤 Checking Your Profile

### Where to see your Hive data:

1. **Sidebar (Bottom Left)**
   - Your profile picture from Hive
   - Your display name
   - Your @username

2. **Profile Page**
   - Click "Profile" in sidebar
   - Should show:
     - Cover photo from Hive
     - Profile picture
     - Bio from Hive metadata
     - Location, website, etc.

3. **Posts You Create**
   - Your avatar next to each post
   - Your name as post author

---

## 📝 Testing Post Creation

### Step-by-Step:

1. **Click "Share Insight"** button in sidebar

2. **Fill out the post form:**
   - Title: "Test Post"
   - Content: "Testing Hive blockchain integration"
   - Sport: Select any sport
   - (Optional) Add image URL

3. **Click "Post"**

4. **Keychain popup appears**
   - Approve the transaction

5. **What should happen:**
   - ✅ Post appears in feed immediately
   - ✅ Shows your avatar
   - ✅ Shows your name
   - ✅ Post is sent to Hive blockchain

---

## 🐛 Troubleshooting

### Avatar Not Showing?

**Check in browser console:**
```javascript
// Open DevTools (F12)
// Go to Console tab
// Check for:
localStorage.getItem('hive_user')
```

**Should see:**
```json
{
  "username": "yourusername",
  "metadata": {
    "profile": {
      "profile_image": "https://..."
    }
  }
}
```

**If avatar still not showing:**
1. Check that you're logged in (sidebar shows user section?)
2. Refresh the page
3. Check browser console for image loading errors
4. Verify your Hive account has a profile image set

### Post Not Appearing?

**Debug steps:**
1. Open browser DevTools → Console
2. Look for "Post created successfully" or errors
3. Check if Keychain approval went through
4. Refresh page to reload posts

**Check in console:**
```javascript
// After creating post, check:
console.log('User:', user);
console.log('Posts:', posts);
```

### Still Having Issues?

**Clear everything and start fresh:**
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

Then log in again.

---

## 🔍 Debugging Checklist

### After Login, Verify:

- [ ] Browser console shows no errors
- [ ] localStorage has 'hive_user' item
- [ ] Sidebar bottom shows user profile card
- [ ] Avatar image loads (check Network tab)
- [ ] Name and handle display correctly

### After Creating Post, Verify:

- [ ] Keychain popup appeared
- [ ] You approved the transaction
- [ ] No errors in console
- [ ] Post appears at top of feed
- [ ] Post shows your avatar and name

---

## 📊 Expected Behavior

### On Successful Login:
```
✅ Keychain Success
  ↓
✅ User state updated
  ↓  
✅ Landing page closes
  ↓
✅ Home feed shows
  ↓
✅ Avatar appears in sidebar
  ↓
✅ Name and handle displayed
```

### On Post Creation:
```
✅ Click "Share Insight"
  ↓
✅ Fill form & submit
  ↓
✅ Keychain popup
  ↓
✅ Approve transaction
  ↓
✅ Post sent to Hive blockchain
  ↓
✅ Post added to local feed
  ↓
✅ Post appears with your avatar
```

---

## 🎯 Quick Debug Commands

### Check if logged in:
```javascript
// Browser console:
const hiveUser = localStorage.getItem('hive_user');
console.log(JSON.parse(hiveUser));
```

### Check user state:
```javascript
// In React DevTools:
// Find HiveAuthProvider
// Check state.user and state.hiveUser
```

### Force refresh user data:
```javascript
// Sign out and sign in again
// This reloads all data from Hive blockchain
```

---

## ✅ Success Indicators

### You know it's working when:

1. **Sidebar shows:**
   - ✅ Your profile picture (circular, bottom left)
   - ✅ Your name
   - ✅ Your @handle

2. **Posts show:**
   - ✅ Appear immediately after creation
   - ✅ Show your avatar
   - ✅ Show your name as author

3. **Profile page shows:**
   - ✅ Cover photo (if set on Hive)
   - ✅ Profile picture
   - ✅ Bio and metadata from Hive

4. **No errors in console**
   - Just deprecation warnings (ignore those)

---

## 🚀 Next Steps After Testing

Once login and posts work:

1. Test following users (future implementation)
2. Test liking posts (future implementation)
3. Test commenting (future implementation)
4. Explore profile editing (updates Hive metadata)

---

## 💡 Tips

1. **Use a real Hive account** for testing
2. **Check you have Hive Power** for Resource Credits
3. **Approve all Keychain popups** for operations
4. **Refresh page** if something seems stuck
5. **Clear localStorage** if you want to reset

---

**Having issues?** Check the browser console first - it usually tells you exactly what's wrong!

