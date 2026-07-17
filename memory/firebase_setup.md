# StadiumAI — Firebase Setup Checklist

The Firebase web config is already wired up in `/app/frontend/.env` and the app initializes Firebase Auth + Analytics + Firestore automatically. To activate sign-in on your project **fifa-worldcup-2026-8de34**, do these one-time steps in the Firebase Console:

## 1. Enable Sign-in Providers

Firebase Console → **Authentication** → **Sign-in method**

- ✅ **Email/Password** → click, then toggle **Enable** and **Save**
- ✅ **Google** → click, then toggle **Enable**, set a support email, and **Save**

Without these, users see `auth/configuration-not-found`.

## 2. Add Authorized Domains

Firebase Console → **Authentication** → **Settings** → **Authorized domains**

Add:
- `stadium-ai-4.preview.emergentagent.com` (the Emergent preview URL)
- `localhost` is already included by default

Without this, Google Sign-in popup returns `auth/unauthorized-domain`.

## 3. Create Firestore (Native mode)

Firebase Console → **Firestore Database** → **Create database** → **Start in production mode** → pick a region (e.g. `us-central1`).

## 4. Firestore Security Rules (paste these)

Firebase Console → **Firestore Database** → **Rules** tab → paste and Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Each user owns their /users/{uid} profile doc (role, name, photoURL, etc.)
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    // Deny everything else by default — StadiumAI backend uses MongoDB for now.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## 5. (Optional, later) Enable Web Push (FCM)

- Firebase Console → **Project Settings** → **Cloud Messaging** → **Web configuration** → **Generate key pair**
- Copy the **VAPID key** and paste into `/app/frontend/.env` as `REACT_APP_FIREBASE_VAPID_KEY`
- Also give the main agent the Firebase Admin SDK service account JSON (Project Settings → Service Accounts) if you want backend token verification / FCM send from FastAPI.

## 6. (Optional, later) Backend token verification

If you want the FastAPI backend to verify user identity (currently it trusts the frontend for role):
- Download **firebase-admin.json** from Project Settings → Service Accounts → Generate new private key
- Drop it into `/app/backend/secrets/firebase-admin.json` and share the file with the main agent to wire in `firebase-admin` SDK verifyIdToken.

## Verification

After enabling Email/Password:
1. Reload `https://stadium-ai-4.preview.emergentagent.com/login`
2. Create a test account (any email + 6+ char password)
3. You should be redirected to `/app` with your chosen role.
4. Check Firestore Console → `users` collection → your new document with `role`, `name`, `email`.
