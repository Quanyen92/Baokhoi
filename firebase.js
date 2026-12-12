import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// DÁN firebaseConfig Ở DƯỚI DÒNG NÀY
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAsXFkj99yc7jH273PgOgPnwQUp2yTDFQY",
  authDomain: "quandeptrai-92ba6.firebaseapp.com",
  projectId: "quandeptrai-92ba6",
  storageBucket: "quandeptrai-92ba6.firebasestorage.app",
  messagingSenderId: "1054793282082",
  appId: "1:1054793282082:web:0c521d89ca7cbcaab0d07b",
  measurementId: "G-D7CK79EYCP"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
