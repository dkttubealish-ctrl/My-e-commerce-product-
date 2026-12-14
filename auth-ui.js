
import { auth } from "./firebaseconfig.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const accountLink = document.getElementById("accountLink");
const welcomeUser = document.getElementById("welcomeUser");
const logoutLink = document.getElementById("logoutLink");

onAuthStateChanged(auth, (user) => {
  if (user) {
    if (accountLink) {
      accountLink.textContent = "My Account";
      accountLink.href = "./auth.html";
    }

    if (welcomeUser) {
      welcomeUser.textContent =
        "Welcome, " + (user.displayName || user.email);
    }

    if (logoutLink) {
      logoutLink.hidden = false;
      logoutLink.textContent = "Logout";
    }

  } else {
    if (accountLink) {
      accountLink.textContent = "Login / Register";
      accountLink.href = "./auth.html";
    }

    if (welcomeUser) {
      welcomeUser.textContent = "";
    }

    if (logoutLink) {
      logoutLink.hidden = true;
    }
  }
});

// HOMEPAGE LOGOUT
if (logoutLink) {
  logoutLink.addEventListener("click", async (event) => {
    event.preventDefault();

    try {
      await signOut(auth);
      window.location.href = "./index.html";

    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to logout. Please try again.");
    }
  });
}
