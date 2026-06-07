# 🔐 BitFinance Secure Auth System

## What This Setup Does

1. **Passwordless Email Link Auth** — Users can log in without a password by clicking a link sent to their email
2. **Backend Proxy** — Hides your Firebase secrets from the frontend
3. **Social Login** — Google and Twitter OAuth
4. **Traditional Email/Password** — Sign up and sign in with password

---

## 📁 Files Included

| File | Purpose |
|------|---------|
| `server.js` | Node.js/Express backend that serves Firebase config securely |
| `auth-frontend.js` | Updated frontend auth with magic link support |
| `bitlogin.html` | Beautiful login page with all auth methods |
| `.env` | Your secrets (NEVER commit this!) |
| `package.json` | Node dependencies |
| `.gitignore` | Prevents secrets from being committed |

---

## 🚀 Setup Instructions

### Step 1: Install Node.js Dependencies

```bash
npm install
```

### Step 2: Configure Your Secrets

Edit the `.env` file with your actual Firebase values:

```env
FIREBASE_API_KEY=your_actual_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
FIREBASE_PROJECT_ID=your_project
FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

**⚠️ CRITICAL:** Add `.env` to `.gitignore` so you never commit secrets:

```bash
echo ".env" >> .gitignore
```

### Step 3: Start the Backend Server

```bash
npm start
# or for development with auto-restart:
npm run dev
```

The server will start on `http://localhost:3000`

### Step 4: Update Your Frontend

Replace your old `bitlogin.html` and auth script with the new ones.

Make sure your `auth-frontend.js` fetches config from the backend:

```javascript
const response = await fetch('/api/firebase-config');
const firebaseConfig = await response.json();
```

---

## 🔑 How Passwordless Email Link Works

### Flow:

```
1. User enters email on "Magic Link" tab
2. Frontend calls: sendSignInLinkToEmail(auth, email, actionCodeSettings)
3. Firebase sends an email with a special link
4. User clicks the link in their email
5. Link opens your site (bitlogin.html) with a token in the URL
6. Code checks: isSignInWithEmailLink(auth, window.location.href)
7. If yes, calls: signInWithEmailLink(auth, email, window.location.href)
8. User is logged in! Redirect to dashboard.
```

### Important Notes:

- **The email must be saved in localStorage** before sending the link, so we can retrieve it when the user returns
- **The actionCodeSettings.url** must match your actual domain in production
- **Email link expires after 1 hour** by default

---

## 🛡️ How Secrets Are Hidden

### Before (INSECURE — secrets in frontend):
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyBPhgIvuNjEe0MWTQZlfWAX0ymZAheNgds",  // ❌ VISIBLE TO EVERYONE
  authDomain: "bitfinancexchange.firebaseapp.com",
  // ...
};
```

### After (SECURE — secrets on backend):
```javascript
// Frontend:
const response = await fetch('/api/firebase-config');  // ✅ Gets config from server
const firebaseConfig = await response.json();

// Backend (server.js):
app.get('/api/firebase-config', (req, res) => {
    res.json({
        apiKey: process.env.FIREBASE_API_KEY,  // ✅ Hidden in .env on server
        // ...
    });
});
```

---

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/firebase-config` | GET | Returns Firebase config (safe to expose) |
| `/api/crypto-prices` | GET | Proxy for CoinGecko API (hides API key) |
| `/api/health` | GET | Health check |

---

## 🔄 How to Use in Your Project

### 1. Move your existing frontend files into a `public/` folder:
```
project/
├── server.js
├── package.json
├── .env
├── .gitignore
└── public/
    ├── index.html
    ├── bitlogin.html
    ├── auth-frontend.js
    ├── index.css
    ├── index.js
    └── finance/
        └── (your images)
```

### 2. Update `server.js` to serve static files:
```javascript
app.use(express.static(path.join(__dirname, 'public')));
```

### 3. Access your site:
```
http://localhost:3000          → Your homepage
http://localhost:3000/bitlogin.html → Login page
```

---

## ⚠️ Important Security Notes

1. **Firebase API keys are technically public** — Firebase Auth is designed to work client-side. The "secret" protection here is more about:
   - Not hardcoding values in your repo
   - Being able to rotate keys without redeploying
   - Following best practices

2. **For truly secret operations** (like payment processing, admin functions), ALWAYS use a backend:
   ```
   Frontend → Your Backend (has secrets) → External API
   ```

3. **Never commit `.env`** — Always add it to `.gitignore`

4. **Use Firebase Security Rules** to protect your database, even if someone gets your config

---

## 🛠️ Customization

### Change redirect URL for magic links:
In `auth-frontend.js`, update `actionCodeSettings`:

```javascript
const actionCodeSettings = {
    url: 'https://yourdomain.com/bitlogin.html',  // Your production URL
    handleCodeInApp: true
};
```

### Add more social providers:
```javascript
import { FacebookAuthProvider, GithubAuthProvider } from "firebase/auth";
```

### Change loading duration:
In `auth-frontend.js`, adjust the `setInterval` timing in `sendLoginLink()`.

---

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Authentication service is initializing" | Make sure backend is running and `/api/firebase-config` returns data |
| Magic link not received | Check spam folder; verify Firebase Auth email templates are configured |
| "Invalid action code" | Link expired (after 1 hour) or was already used. Request a new one. |
| CORS errors | Make sure `cors` middleware is enabled in `server.js` |
| `.env` not loading | Make sure `require('dotenv').config()` is at the top of `server.js` |

---

## 📚 Next Steps

1. **Deploy your backend** to Render, Railway, or Heroku
2. **Set environment variables** on your hosting platform
3. **Update `actionCodeSettings.url`** to your production domain
4. **Configure Firebase Authorized Domains** in Firebase Console → Authentication → Settings
5. **Set up Firebase Security Rules** for your database

---

Built with ❤️ for BitFinance
