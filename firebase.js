import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA-JuahNdiY3EiYM5SLKXh48M1F9V5CjC0",
  authDomain: "jogodaveiadesfuncional.firebaseapp.com",
  projectId: "jogodaveiadesfuncional",
  storageBucket: "jogodaveiadesfuncional.firebasestorage.app",
  messagingSenderId: "924455844189",
  appId: "1:924455844189:web:695cf6ad5c3b828ec290b4",
  measurementId: "G-TQNJ0V4QFC"
};


const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

export { db };