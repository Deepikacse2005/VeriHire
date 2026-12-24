
import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "firebase/auth";
import {
    collection,
    getDocs,
    query,
    orderBy
} from "firebase/firestore";

const historyList = document.getElementById("historyList");

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {
        const historyRef = collection(
            db,
            "users",
            user.uid,
            "analyses"
        );

        const historyQuery = query(
            historyRef,
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(historyQuery);

        if (snapshot.empty) {
            historyList.innerHTML =
                '<div class="empty">No analysis history found yet.</div>';
            return;
        }

        historyList.innerHTML = "";

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();

            const risk = (data.riskLevel || "Unknown").toLowerCase();

            const riskClass = ["high", "medium", "low"].includes(risk)
                ? risk
                : "";

            const date = data.createdAt
                ? data.createdAt.toDate().toLocaleString()
                : "Date unavailable";

            const card = document.createElement("div");
            card.className = "history-card";

            const title = document.createElement("h3");
            title.textContent = data.jobTitle || "Untitled Job";

            const company = document.createElement("p");
            company.className = "details";
            company.textContent = "Company: " + (data.company || "Not provided");

            const riskLabel = document.createElement("span");
            riskLabel.className = "risk " + riskClass;
            riskLabel.textContent = risk.toUpperCase() + " RISK";

            const description = document.createElement("p");
            description.className = "details";
            description.textContent =
                "Recruitment Message: " +
                (data.jobDescription || "Not available");

            const warning = document.createElement("p");
            warning.className = "details";

            const warnings = Array.isArray(data.warningSigns)
                ? data.warningSigns
                : [];

            warning.textContent = warnings.length
                ? "Warning Signs: " + warnings.join(" | ")
                : "No warning signs recorded.";

            const dateText = document.createElement("p");
            dateText.className = "details";
            dateText.textContent = "Analyzed on: " + date;

            card.append(
                title,
                company,
                riskLabel,
                description,
                warning,
                dateText
            );

            historyList.appendChild(card);
        });

        console.log("Analysis history loaded successfully!");

    } catch (error) {
        console.error("History loading error:", error);

        historyList.innerHTML =
            '<div class="empty">Could not load history. Please try again.</div>';
    }
});
