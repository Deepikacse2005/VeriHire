
import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import {
    addDoc,
    collection,
    serverTimestamp
} from "firebase/firestore";

const reportForm = document.getElementById("reportForm");
const statusMessage = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");

let currentUser = null;

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;
});

reportForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        statusMessage.textContent = "Please wait for login verification.";
        return;
    }

    const jobTitle = document.getElementById("jobTitle").value.trim();
    const company = document.getElementById("company").value.trim();
    const jobLink = document.getElementById("jobLink").value.trim();
    const reason = document.getElementById("reason").value.trim();

    if (!jobTitle || !company || !reason) {
        statusMessage.textContent = "Please fill in all required fields.";
        return;
    }

    if (jobLink) {
        try {
            const url = new URL(jobLink);
            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("Invalid URL");
            }
        } catch {
            statusMessage.textContent = "Please enter a valid job posting link.";
            return;
        }
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try {
        await addDoc(collection(db, "reports"), {
            userId: currentUser.uid,
            jobTitle,
            company,
            jobLink,
            reason,
            status: "Pending Review",
            createdAt: serverTimestamp()
        });

        statusMessage.textContent =
            "Your report was submitted successfully! Thank you for helping others stay safe.";

        reportForm.reset();

    } catch (error) {
        console.error("Report submission error:", error);
        statusMessage.textContent =
            "Could not submit your report. Please try again.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Report";
    }
});
