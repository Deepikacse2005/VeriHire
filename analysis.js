
import { auth, db } from "./firebase.js";
import {
    addDoc,
    collection,
    serverTimestamp
} from "firebase/firestore";

export async function saveAnalysis(title, company, message, risk, warnings) {
    const user = auth.currentUser;

    if (!user) {
        console.error("No logged-in user found.");
        alert("Please login first.");
        return;
    }

    try {
        await addDoc(
            collection(db, "users", user.uid, "analyses"),
            {
                jobTitle: title,
                company: company,
                jobDescription: message,
                riskLevel: risk,
                warningSigns: warnings,
                createdAt: serverTimestamp()
            }
        );

        console.log("Analysis saved successfully!");

    } catch (error) {
        console.error("Error saving analysis:", error);
        alert("Analysis was completed, but saving failed.");
    }
}
