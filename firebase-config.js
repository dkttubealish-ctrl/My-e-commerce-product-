
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyATVMnGYpot5SpLNf-w8--E-JOcsjczEL8",
  authDomain: "my-ecommerce-store-afddd.firebaseapp.com",
  projectId: "my-ecommerce-store-afddd",
  storageBucket: "my-ecommerce-store-afddd.firebasestorage.app",
  messagingSenderId: "85557825361",
  appId: "1:85557825361:web:3055301b7f99e2b7df0d70"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
