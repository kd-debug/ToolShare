// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// This is a public configuration and is safe to expose.
const firebaseConfig = {
  apiKey: "AIzaSyC_YJtydOXOQeYvxSqw8oKOLRlCRg2W0YE",
  authDomain: "web-app-d51cc.firebaseapp.com",
  projectId: "web-app-d51cc",
  storageBucket: "web-app-d51cc.firebasestorage.app",
  messagingSenderId: "683499438190",
  appId: "1:683499438190:web:9aac0216021aef0236667f",
  measurementId: "G-7S3V9PLLR6"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };
