import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    TwitterAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBPhgIvuNjEe0MWTQZlfWAX0ymZAheNgds",
  authDomain: "bitfinancexchange.firebaseapp.com",
  databaseURL: "https://bitfinancexchange-default-rtdb.firebaseio.com",
  projectId: "bitfinancexchange",
  storageBucket: "bitfinancexchange.firebasestorage.app",
  messagingSenderId: "947472561480",
  appId: "1:947472561480:web:7d65c9bb88d893a0b02f7d"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

auth.languageCode = "en";

/* ==========================
   GOOGLE LOGIN
========================== */

const googleBtn = document.getElementById("google");

if (googleBtn) {
    googleBtn.addEventListener("click", async () => {
        try {
            const provider = new GoogleAuthProvider();

            const result = await signInWithPopup(auth, provider);

            const user = result.user;

            saveUser(user);

            window.location.href = "../dashboard.html";

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    });
}

/* ==========================
   TWITTER LOGIN
========================== */

const twitterBtn = document.getElementById("twitter");

if (twitterBtn) {
    twitterBtn.addEventListener("click", async () => {
        try {

            const provider = new TwitterAuthProvider();

            const result = await signInWithPopup(auth, provider);

            const user = result.user;

            saveUser(user);

            window.location.href = "../dashboard.html";

        } catch (error) {

            console.error(error);

            if (
                error.code === "auth/popup-closed-by-user" ||
                error.code === "auth/invalid-credential"
            ) {
                alert("Twitter login failed.");
            } else {
                alert(error.message);
            }
        }
    });
}

/* ==========================
   SIGN UP
========================== */

const signupForm = document.getElementById("signup-form");
const checkbox = document.getElementById("check");
const checkboxError = document.getElementById("checkbox-error");

if (checkbox && checkboxError) {
    checkbox.addEventListener("change", () => {
        checkboxError.style.opacity = "0";
        setTimeout(() => {
            checkboxError.textContent = "";
            checkboxError.style.opacity = "1";
        }, 150);
    });
}

if (signupForm) {
       signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    signupForm.querySelectorAll(".error").forEach(err => err.textContent = "");
    signupForm.querySelectorAll("input").forEach(input => {
        input.classList.remove("input-error");
    });

    let isValid = true;

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    const inputs = signupForm.querySelectorAll(
        "input[type='text'], input[type='email'], input[type='password']"
    );

    inputs.forEach(input => {
        if (input.value.trim() === "") {
            const error = input.parentElement.querySelector(".error");

            if (error) {
                error.textContent =
                    `${input.placeholder || input.name} is required`;
            }

            input.classList.add("input-error");
            isValid = false;
        }
    });

    if (!checkbox.checked) {
        checkboxError.textContent =
            "Please agree to the terms and conditions";
        isValid = false;
    }

    if (!isValid) return;

    console.log(typeof email, email);
console.log(typeof password, password);

    try {
        const userCredential =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        const user = userCredential.user;

        saveUser(user);

        window.location.href = "../dashboard.html";

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});
}

/* ==========================
   SIGN IN
========================== */

const signinForm = document.getElementById("signin-form");

if (signinForm) {

    signinForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email =
            document.getElementById("signin-email").value.trim();

        const password =
            document.getElementById("signin-password").value.trim();

        if (!email || !password) {
            alert("Please fill all fields.");
            return;
        }

        try {

            const userCredential =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = userCredential.user;

            saveUser(user);

            window.location.href = "../dashboard.html";

        } catch (error) {

            console.error(error);

            alert(error.message);
        }
    });
}

/* ==========================
   SAVE USER
========================== */

function saveUser(user) {

    localStorage.setItem(
        "userName",
        user.displayName || "User"
    );

    localStorage.setItem(
        "userEmail",
        user.email || ""
    );

    localStorage.setItem(
        "userProfilePicture",
        user.photoURL || ""
    );
}

/* ==========================
   UPDATE PROFILE
========================== */

function updateUserProfile() {

    const userName =
        localStorage.getItem("userName");

    const userEmail =
        localStorage.getItem("userEmail");

    const userProfilePicture =
        localStorage.getItem("userProfilePicture");

    const nameEl =
        document.getElementById("userName");

    const emailEl =
        document.getElementById("userEmail");

    const imageEl =
        document.getElementById("userProfilePicture");

    if (nameEl)
        nameEl.textContent = userName || "";

    if (emailEl)
        emailEl.textContent = userEmail || "";

    if (imageEl && userProfilePicture)
        imageEl.src = userProfilePicture;
}

updateUserProfile();

/* ==========================
   AUTH STATE
========================== */

onAuthStateChanged(auth, (user) => {

    if (user) {

        saveUser(user);

        console.log("Logged in:", user.email);

    } else {

        console.log("No user signed in");
    }
});

/* ==========================
   TOGGLE LOGIN / SIGNUP
========================== */

const toggleAuth =
    document.getElementById("toggle-auth");

const memberText =
    document.getElementById("member-text");

const signupSection =
    document.getElementById("signup-section");

const signinSection =
    document.getElementById("signin-section");

if (
    toggleAuth &&
    memberText &&
    signupSection &&
    signinSection
) {

    toggleAuth.addEventListener("click", (e) => {

        e.preventDefault();

        if (signupSection.classList.contains("active")) {

            signupSection.classList.remove("active");
            signinSection.classList.add("active");

            memberText.textContent = "New here?";
            toggleAuth.textContent = "Sign Up";

        } else {

            signinSection.classList.remove("active");
            signupSection.classList.add("active");

            memberText.textContent =
                "Already a member?";

            toggleAuth.textContent =
                "Sign In";
        }
    });
}