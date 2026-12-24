import { auth } from "./firebase.js";
import { signOut } from "firebase/auth";
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {
    try {
        await signOut(auth);
        window.location.href = "login.html";
    } catch (error) {
        alert("Logout failed. Please try again.");
        console.error(error);
    }
});