
import { auth } from "./firebase.js";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile
} from "firebase/auth";

const form = document.getElementById("authForm");
const nameInput = document.getElementById("name");
const nameLabel = document.getElementById("nameLabel");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");
const switchLink = document.getElementById("switchLink");
const switchText = document.getElementById("switchText");
const forgotPassword = document.getElementById("forgotPassword");
const message = document.getElementById("message");

let isRegistering = false;

function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "green" : "#dc2626";
}

switchLink.addEventListener("click", (event) => {
    event.preventDefault();

    isRegistering = !isRegistering;
    message.textContent = "";

    nameInput.style.display = isRegistering ? "block" : "none";
    nameLabel.style.display = isRegistering ? "block" : "none";
    nameInput.required = isRegistering;

    formTitle.textContent = isRegistering ? "Create Account" : "Welcome Back";
    submitBtn.textContent = isRegistering ? "Register" : "Login";
    switchText.textContent = isRegistering
        ? "Already have an account?"
        : "Don't have an account?";
    switchLink.textContent = isRegistering ? "Login" : "Register";
    forgotPassword.style.display = isRegistering ? "none" : "block";
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage("");

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {
        if (isRegistering) {
            const name = nameInput.value.trim();

            if (!name) {
                throw new Error("Please enter your full name.");
            }

            const result = await createUserWithEmailAndPassword(
                auth, email, password
            );

            await updateProfile(result.user, {
                displayName: name
            });

            showMessage("Registration successful! Redirecting...", true);
        } else {
            await signInWithEmailAndPassword(auth, email, password);
            showMessage("Login successful! Redirecting...", true);
        }

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000);

    } catch (error) {
        let errorMessage = error.message;

        if (error.code === "auth/email-already-in-use") {
            errorMessage = "This email is already registered.";
        } else if (error.code === "auth/invalid-email") {
            errorMessage = "Please enter a valid email address.";
        } else if (error.code === "auth/weak-password") {
            errorMessage = "Password must contain at least 6 characters.";
        } else if (error.code === "auth/invalid-credential") {
            errorMessage = "Incorrect email or password.";
        }

        showMessage(errorMessage);

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isRegistering ? "Register" : "Login";
    }
});

forgotPassword.addEventListener("click", async () => {
    const email = emailInput.value.trim();

    if (!email) {
        showMessage("Please enter your email address first.");
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        showMessage("Password reset link sent to your email.", true);
    } catch (error) {
        showMessage(error.message);
    }
});
