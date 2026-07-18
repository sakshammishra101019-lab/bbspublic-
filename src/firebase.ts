import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA5WoeHvX0GLoY6BxNL9-C4SuYzq8eBBzA",
  authDomain: "bbb-barna.firebaseapp.com",
  projectId: "bbb-barna",
  storageBucket: "bbb-barna.firebasestorage.app",
  messagingSenderId: "660599400151",
  appId: "1:660599400151:web:9825e154d01af5f263f292"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
