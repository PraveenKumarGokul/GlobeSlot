import axios from "axios";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";

export { cn } from "cn";

function getUserFromResponse(response) {
  const user = response?.data?.user ?? response?.data;
  if (!user || typeof user !== "object" || !user.id) {
    throw new Error("Authentication service returned an invalid user profile.");
  }
  return user;
}

function saveSession(user, token) {
  if (!token) {
    throw new Error("Authentication service did not return a valid session token.");
  }
  localStorage.setItem("globeslot_token", token);
  localStorage.setItem("globeslot_user", JSON.stringify(user));
  window.dispatchEvent(new Event("auth:login"));
  return user;
}

async function clearSession({ signOutFirebase = false } = {}) {
  const cleanupErrors = [];
  if (signOutFirebase) {
    try {
      await signOut(auth);
    } catch (error) {
      cleanupErrors.push(error);
    }
  }

  try {
    localStorage.removeItem("globeslot_token");
    localStorage.removeItem("globeslot_user");
  } catch (error) {
    cleanupErrors.push(error);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:unauthorized"));
  }
  for (const error of cleanupErrors) {
    console.error("Failed to fully clear the authentication session.", error);
  }
}

const baseURL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "/api";

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const configuredAuthorization =
      config.headers?.Authorization || config.headers?.authorization;
    if (configuredAuthorization) return config;

    let token;
    try {
      if (auth && typeof auth.authStateReady === "function") {
        await auth.authStateReady();
      }
      const firebaseUser = auth?.currentUser;
      token = firebaseUser
        ? await firebaseUser.getIdToken()
        : localStorage.getItem("globeslot_token");
      if (token) {
        localStorage.setItem("globeslot_token", token);
      }
    } catch (error) {
      return Promise.reject(error);
    }
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error?.config?.url || "";
    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/sync");
    if (
      error?.response?.status === 401 &&
      !isAuthRoute &&
      !error.config?._authRetry &&
      auth?.currentUser
    ) {
      try {
        const freshToken = await auth.currentUser.getIdToken(true);
        localStorage.setItem("globeslot_token", freshToken);
        error.config._authRetry = true;
        error.config.headers = error.config.headers || {};
        error.config.headers.Authorization = `Bearer ${freshToken}`;
        return apiClient.request(error.config);
      } catch (refreshError) {
        error.authRefreshError = refreshError;
      }
    }
    if (error?.response && error.response.status === 401 && !isAuthRoute) {
      try {
        localStorage.removeItem("globeslot_token");
        localStorage.removeItem("globeslot_user");
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:unauthorized"));
        }
      } catch (storageError) {
        console.error("Could not clear the saved session after an unauthorized response.", storageError);
      } finally {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:unauthorized"));
        }
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  if (error?.response?.data) {
    const data = error.response.data;
    if (typeof data.error === "string") return data.error;
    if (data.error?.message) return data.error.message;
    if (typeof data.message === "string") return data.message;
    if (error.response.status === 401) return "Invalid email or password.";
    if (error.response.status === 403)
      return "Access forbidden. You do not have permission.";
    if (error.response.status === 404)
      return (
        data.message ||
        "No account found with this email. Please sign up first."
      );
    if (error.response.status >= 500)
      return "Server error. Please try again later.";
  }
  if (error?.code) {
    switch (error.code) {
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Invalid email or password.";
      case "auth/email-already-in-use":
        return "An account with this email address already exists.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      case "auth/popup-closed-by-user":
        return "Google sign-in popup was closed before completion.";
      case "auth/popup-blocked":
        return "Sign-in popup was blocked by browser. Please allow popups.";
      case "auth/cancelled-popup-request":
        return "Sign-in request was cancelled.";
      case "auth/network-request-failed":
        return "Network connection error. Please check your internet.";
      case "auth/too-many-requests":
        return "Too many failed login attempts. Please try again later.";
      default:
        break;
    }
  }
  if (error?.request) {
    return "Network failure. Unable to reach the server. Please check your connection.";
  }
  return error?.message || "An unexpected error occurred.";
}

export const api = {
  health: {
    check: () => apiClient.get("/health"),
  },
  auth: {
    getConfig: () => apiClient.get("/auth/config"),
    register: (payload) => apiClient.post("/auth/register", payload),
    login: (payload) => apiClient.post("/auth/login", payload),
    sync: (payload, token) =>
      apiClient.post("/auth/sync", payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    firebase: (payload, token) =>
      apiClient.post("/auth/firebase", payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    me: (token) =>
      apiClient.get("/auth/me", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    getAdmins: (token) =>
      apiClient.get("/auth/admins", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    createAdmin: (payload, token) =>
      apiClient.post("/auth/admin", payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    updateAdminStatus: (id, payload, token) =>
      apiClient.patch(`/auth/admin/${id}/status`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    deleteAdmin: (id, token) =>
      apiClient.delete(`/auth/admin/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
  },
  profile: {
    getTheme: (token) =>
      apiClient.get("/profile/theme", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
    updateTheme: (theme, token) =>
      apiClient.put(
        "/profile/theme",
        { theme },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      ),
  },
};

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "AIzaSyCvinLMqw4HE_edjFg2zmETGzi97H43kIc",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "shnoor-intern.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "shnoor-intern",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "shnoor-intern.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "848586424833",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:848586424833:web:178fa9c8593531a83ff600",
};

export const firebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: "select_account" });

export async function loginWithEmailPassword(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  let authenticatedUser = null;

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      normalizedEmail,
      password,
    );
    authenticatedUser = credential.user;
    const token = await credential.user.getIdToken();
    const response = await api.auth.sync(
      {
        email: credential.user.email,
        name: credential.user.displayName || "",
        allowCreate: false,
        isSignUp: false,
      },
      token,
    );
    return saveSession(getUserFromResponse(response), token);
  } catch (error) {
    if (authenticatedUser) {
      await clearSession({ signOutFirebase: true });
    }
    throw error;
  }
}

export async function signupWithEmailPassword(
  name,
  email,
  password,
  role = "CUSTOMER",
) {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();
  const normalizedRole = String(role).trim().toUpperCase().replace(/[\s-]/g, "_");
  let createdUser = null;

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      normalizedEmail,
      password,
    );
    createdUser = credential.user;
    if (trimmedName) {
      try {
        await updateProfile(credential.user, { displayName: trimmedName });
      } catch (profileError) {
        console.error("Could not set the Firebase profile display name.", profileError);
      }
    }

    const token = await credential.user.getIdToken();
    const response = await api.auth.sync(
      {
        name: trimmedName,
        email: credential.user.email,
        role,
        allowCreate: !["TENANT_ADMIN", "BUSINESS"].includes(normalizedRole),
        isSignUp: true,
      },
      token,
    );
    return saveSession(getUserFromResponse(response), token);
  } catch (error) {
    if (createdUser) {
      await clearSession({ signOutFirebase: true });
    }
    throw error;
  }
}

export async function loginWithGoogle() {
  try {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    const token = await credential.user.getIdToken();
    const response = await api.auth.sync(
      {
        name: credential.user.displayName || "",
        email: credential.user.email,
        photoURL: credential.user.photoURL || "",
        role: "CUSTOMER",
        allowCreate: false,
        isSignUp: false,
      },
      token,
    );
    return saveSession(getUserFromResponse(response), token);
  } catch (error) {
    await clearSession({ signOutFirebase: true });
    throw error;
  }
}

export async function signupWithGoogle(role = "CUSTOMER") {
  try {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    const token = await credential.user.getIdToken();
    const response = await api.auth.sync(
      {
        name: credential.user.displayName || "",
        email: credential.user.email,
        photoURL: credential.user.photoURL || "",
        role,
        allowCreate: true,
        isSignUp: true,
      },
      token,
    );
    return saveSession(getUserFromResponse(response), token);
  } catch (error) {
    await clearSession({ signOutFirebase: true });
    throw error;
  }
}

export async function logoutUser() {
  await clearSession({ signOutFirebase: true });
}

export default apiClient;
