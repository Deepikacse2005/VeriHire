
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {
    initializeAppCheck,
    ReCaptchaV3Provider
} from "firebase/app-check";
import {
    getAI,
    getGenerativeModel,
    GoogleAIBackend
} from "firebase/ai";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBfp7XHyLHkyeeaGCMWipfQD_Y-VrSZzPo",
    authDomain: "verihire-29114.firebaseapp.com",
    projectId: "verihire-29114",
    storageBucket: "verihire-29114.firebasestorage.app",
    messagingSenderId: "815733014811",
    appId: "1:815733014811:web:98751865382ea7e0ee13be"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize App Check for local development.
// index.html must set FIREBASE_APPCHECK_DEBUG_TOKEN = true first.
export const appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider("debug-placeholder-site-key"),
    isTokenAutoRefreshEnabled: true
});

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Gemini AI
export const ai = getAI(app, {
    backend: new GoogleAIBackend()
});

export const model = getGenerativeModel(ai, {
    model: "gemini-3.5-flash-lite"
});

console.log("VeriHire Firebase connected!");
