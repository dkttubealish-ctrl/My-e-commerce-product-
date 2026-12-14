
import { auth } from "./firebaseconfig.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// HTML ELEMENTS
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const registerName = document.getElementById("registerName");
const registerEmail = document.getElementById("registerEmail");
const registerPassword = document.getElementById("registerPassword");

const message = document.getElementById("message");

const accountSection = document.getElementById("accountSection");
const accountName = document.getElementById("accountName");
const verificationStatus = document.getElementById("verificationStatus");

const forgotPasswordButton =
  document.getElementById("forgotPasswordButton");

const resendVerificationButton =
  document.getElementById("resendVerificationButton");

const logoutButton = document.getElementById("logoutButton");

// MESSAGE FUNCTION
function showMessage(text, type = "info") {
  message.textContent = text;
  message.className = "message " + type;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// FRIENDLY FIREBASE ERRORS
function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please login.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password is too weak. Use at least 6 characters.",

    "auth/invalid-credential":
      "Email or password is incorrect.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Email or password is incorrect.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/operation-not-allowed":
      "Email and password login is not enabled in Firebase."
  };

  return errors[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

// REGISTRATION
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = registerName.value.trim();
  const email = registerEmail.value.trim();
  const password = registerPassword.value;

  if (!name) {
    showMessage("Please enter your full name.", "error");
    return;
  }

  const button = document.getElementById("registerButton");
  button.disabled = true;
  button.textContent = "Creating account...";

  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    await sendEmailVerification(result.user);

    showMessage(
      "Your account was created successfully. Please check your email for a verification link.",
      "success"
    );

    registerForm.reset();

  } catch (error) {
    console.error(error);
    showMessage(getErrorMessage(error), "error");

  } finally {
    button.disabled = false;
    button.textContent = "Create Account";
  }
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  const button = document.getElementById("loginButton");
  button.disabled = true;
  button.textContent = "Logging in...";

  try {
    await signInWithEmailAndPassword(auth, email, password);

    showMessage("Login successful!", "success");
    loginForm.reset();

  } catch (error) {
    console.error(error);
    showMessage(getErrorMessage(error), "error");

  } finally {
    button.disabled = false;
    button.textContent = "Login";
  }
});

// FORGOT PASSWORD
forgotPasswordButton.addEventListener("click", async () => {
  clearMessage();

  const email = loginEmail.value.trim();

  if (!email) {
    showMessage(
      "Enter your email address in the login email field first.",
      "error"
    );
    loginEmail.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "If an account exists for this email, a password reset email has been sent. Check your inbox.",
      "success"
    );

  } catch (error) {
    console.error(error);
    showMessage(getErrorMessage(error), "error");
  }
});

// RESEND VERIFICATION EMAIL
resendVerificationButton.addEventListener("click", async () => {
  clearMessage();

  const user = auth.currentUser;

  if (!user) {
    showMessage("Please login first.", "error");
    return;
  }

  try {
    await sendEmailVerification(user);

    showMessage(
      "A new verification email has been sent. Check your inbox.",
      "success"
    );

  } catch (error) {
    console.error(error);
    showMessage(getErrorMessage(error), "error");
  }
});

// ACCOUNT STATUS
onAuthStateChanged(auth, (user) => {
  if (user) {
    accountSection.hidden = false;
    accountName.textContent = user.displayName || user.email;

    verificationStatus.textContent = user.emailVerified
      ? "Your email is verified."
      : "Your email is not verified yet. Please check your inbox.";

    loginForm.hidden = true;
    registerForm.hidden = true;

  } else {
    accountSection.hidden = true;
    loginForm.hidden = false;
    registerForm.hidden = false;
  }
});

// LOGOUT
logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
    clearMessage();
    showMessage("You have logged out successfully.", "success");

  } catch (error) {
    console.error(error);
    showMessage(getErrorMessage(error), "error");
  }
});
