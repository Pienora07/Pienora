import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { auth, db, OperationType, handleFirestoreError } from "./firebase.js";

const pendingProfileSyncs = new Map();

function syncUserProfile(user) {
  if (!db || !user?.uid || !user.emailVerified) return Promise.resolve();
  if (pendingProfileSyncs.has(user.uid)) {
    return pendingProfileSyncs.get(user.uid);
  }

  const task = (async () => {
    const path = `users/${user.uid}`;
    const ref = doc(db, "users", user.uid);
    const rawName = (user.displayName || user.email?.split("@")[0] || "Pienora User").trim().slice(0, 100);
    const fullName = rawName.length >= 2 ? rawName : "Pienora User";
    const email = (user.email || "").trim().slice(0, 254);
    const photoURL = user.photoURL && user.photoURL.startsWith("https://")
      ? user.photoURL.slice(0, 500)
      : "";

    try {
      const snap = await getDocFromServer(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          fullName,
          email,
          photoURL,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } else {
        await updateDoc(ref, {
          fullName,
          email,
          photoURL,
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      if (error?.code === "permission-denied" || String(error?.message || "").includes("Missing or insufficient permissions")) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
      console.warn("Could not sync user profile:", error);
    } finally {
      pendingProfileSyncs.delete(user.uid);
    }
  })();

  pendingProfileSyncs.set(user.uid, task);
  return task;
}

function createAuthUI() {
  if (document.getElementById("authModal")) return;

  const modal = document.createElement("div");
  modal.id = "authModal";

  modal.innerHTML = `
    <div class="auth-overlay">
      <div class="auth-card">
        <button id="closeAuth" class="auth-close" type="button" aria-label="Close">×</button>

        <div class="auth-logo"><img src="https://i.postimg.cc/cLkzvmp2/file-000000000378820786c8c650aaec7bc8.png" alt="Pienora logo"></div>
        <h2>Welcome to Pienora</h2>
        <p>Sign in with your Google account to submit apps, write reviews, and manage your developer dashboard.</p>

        <button id="googleSignInBtn" type="button" class="auth-google-btn">
          <span>Continue with Google</span>
        </button>

        <p id="authError" role="alert"></p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  if (!document.getElementById("pienoraAuthStyles")) {
    const style = document.createElement("style");
    style.id = "pienoraAuthStyles";
    style.textContent = `
      .auth-overlay {
        position:fixed; inset:0; z-index:9999;
        background:#101c31a8; display:grid;
        place-items:center; padding:18px;
      }
      .auth-card {
        position:relative; background:white;
        width:100%; max-width:420px; padding:30px;
        border-radius:22px; max-height:90vh;
        overflow-y:auto; text-align:left;
      }
      .auth-close {
        position:absolute; right:18px; top:12px;
        border:0; background:none; font-size:28px;
        color:#78869b; cursor:pointer;
      }
      .auth-logo {
        background:#1769e0; color:white;
        width:45px; height:45px; display:grid;
        place-items:center; border-radius:13px;
        overflow:hidden;
        margin-bottom:18px;
      }
      .auth-logo img {width:100%;height:100%;object-fit:cover;display:block;}
      .auth-card h2 {font-size:23px;color:#17243a}
      .auth-card>p {color:#78869b;font-size:13px;margin:9px 0 22px;line-height:1.55}
      .auth-google-btn {
        width:100%; padding:14px; background:#1769e0;
        color:white; border:0; border-radius:10px;
        font-weight:800; font-size:15px; cursor:pointer;
      }
      .auth-google-btn:disabled {
        opacity:0.65; cursor:not-allowed;
      }
      #authError {
        color:#d33; font-size:12px;
        margin-top:12px; line-height:1.5;
      }
    `;
    document.head.appendChild(style);
  }

  const $ = id => document.getElementById(id);

  $("closeAuth").onclick = () => modal.remove();

  modal.querySelector(".auth-overlay").addEventListener("click", event => {
    if (event.target === event.currentTarget) modal.remove();
  });

  $("googleSignInBtn").onclick = async () => {
    const btn = $("googleSignInBtn");
    const err = $("authError");
    err.textContent = "";

    if (!auth || !db) {
      err.textContent = "Firebase authentication is not configured.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Signing in...";

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await syncUserProfile(result.user);
      modal.remove();
    } catch (error) {
      err.textContent = error?.message || "Could not complete Google sign-in.";
    } finally {
      if (btn.isConnected) {
        btn.disabled = false;
        btn.textContent = "Continue with Google";
      }
    }
  };
}

export function openLogin() {
  createAuthUI();
}

export async function logoutUser() {
  if (!auth) return;
  await signOut(auth);
}

export function watchAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, async user => {
    if (user) {
      syncUserProfile(user).catch(err => console.warn(err));
    }
    callback(user);
  });
}
