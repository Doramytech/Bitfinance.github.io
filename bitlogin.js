import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    TwitterAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    sendSignInLinkToEmail,
     isSignInWithEmailLink, 
     signInWithEmailLink
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

import{getFirestore, setDoc, doc} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js"

const API_BASE_URL = "http://localhost:5500";
let app, auth, db

async function initFirebase() {
  try{
    const response = await fetch(`${API_BASE_URL}/api/firebase-config`);
     if (!response.ok) {
            throw new Error(`Server returned ${response.status}. Is the backend running on ${API_BASE_URL}?`);
        }
    const firebaseConfig = await response.json();

    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    auth.language = "en";
    db = getFirestore(app);

// initAuthFeatures();
  }catch (error){
    console.error("failed to initialize firebase:", error)
  }
}

initFirebase();

// The URL to redirect back to after the user clicks the email link
const actionCodeSetting = {
  url:window.location.origin + '/bitlogin.html',
  handleCodeInApp: true
}

// send sign-in link to email
async function sendLoginLink(email) {
  if(!auth){
    alert("Authentication service is initializing. Please wait...");
    return;
  }

  try{
    window.localStorage.setItem('emailForSign', email);

    await sendSignInLinkToEmail(auth, email, actionCodeSetting)

    // Show success message

    showMessage('sucess', `Login link sent! check your inbox (and spam folder) for ${email}.`)
    const emailInput = document.getElementById('magic-email');
    if(emailInput) emailInput.value = '';
  }catch (error){
    console.error("Error sending login link:", error)
    showMessage('error', getErrorMessage(error))
  }
}

sendLoginLink()
// Firebase Error Messages

function getErrorMessage(error){
  const errorMessage = {
    'auth/invalid-email': 'Invalid email address. Please check and try again.',
    'auth/user-disabled': 'This account has been disabled. Contact support.',
        'auth/invalid-action-code': 'This login link has expired or is invalid. Please request a new one.',
        'auth/invalid-credential': 'Invalid credentials. Please try again.',
        'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
        'auth/network-request-failed': 'Network error. Check your internet connection.',
        'auth/popup-closed-by-user': 'Sign-in popup was closed before completing.',
        'auth/email-already-in-use': 'This email is already registered. Try signing in instead.',
        'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
        'auth/invalid-password': 'Incorrect password. Please try again.',
        'auth/user-not-found': 'No account found with this email. Please sign up first.'
  }
   return errorMessage[error.code] ||
       error.message ||
       "An unexpected error occurred.";
}

/* ==========================
   GOOGLE LOGIN
========================== */



function initGoogleLogin(){
  const googleBtn = document.getElementById("google");
  if (!googleBtn)  return;
    googleBtn.addEventListener("click", async () => {
      if(!auth){
        alert("authentication services is initializing. Please");
        return;
      }
        try {
            const provider = new GoogleAuthProvider();

            const result = await signInWithPopup(auth, provider);

            const user = result.user;

            const userData = {
                fullName: user.displayName || '',
                email: user.email,
                photoURL: user.photoURL || '',
                createdAt: new Date().toISOString(),
                provider: 'google'
            };
            await setDoc(doc(db, "users", user.uid), userData, { merge: true });

            saveUser(user);

            window.location.href = "../dashboard.html";

        } catch (error) {
            console.error(error);
            console.log("User closed the popup.");
        }
    });
}


/* ==========================
   TWITTER LOGIN
========================== */

function initTwitterLogin() {
    const twitterBtn = document.getElementById("twitter");
    if (!twitterBtn) return;

    twitterBtn.addEventListener("click", async () => {
        if (!auth) {
            alert("Authentication service is initializing. Please wait...");
            return;
        }

        try {
            const provider = new TwitterAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            saveUser(user);
            window.location.href = "../dashboard.html";
        } catch (error) {
            console.error(error);
            alert(getErrorMessage(error));
        }
    });
}

/* ==========================
   SIGN UP
========================== */
function initSignup(){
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

if (!signupForm) return; 
       signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

       if (!auth) {
            alert("Authentication service is initializing. Please wait...");
            return;
        }

        // Clear previous errors
    signupForm.querySelectorAll(".error").forEach(err => err.textContent = "");
    signupForm.querySelectorAll("input").forEach(input => {
        input.classList.remove("input-error");
    });

    let isValid = true;

    const fullName = document.getElementById("fullName").value.trim();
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

         if (checkbox && !checkbox.checked) {
            if (checkboxError) checkboxError.textContent = "Please agree to the terms and conditions";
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
       const userData = {
                fullName: fullName,
                email: email,
                createdAt: new Date().toISOString(),
                uid: user.uid
            };
            
            console.log("Attempting to save to Firestore:", userData);
            
            const docRef = doc(db, "users", user.uid);
            await setDoc(docRef, userData);
            console.log("User saved to Firestore successfully");

        saveUser(user);

        window.location.href = "../dashboard.html";




    } catch (error) {
        const errorCode = error.code;
        if(errorCode == 'auth/email-already-in-use'){
            showMessage('Email Address Already Exists', 'signUpMessage');
        }
        else if (error.code === 'permission-denied') {
                showMessage('error', 'Database permission denied. Check Firestore rules.', 'signUpMessage');
            } else {
                showMessage('error', getErrorMessage(error), 'signUpMessage');
            }
        alert(getErrorMessage(error));
    }
});
}



/* ==========================
   SIGN IN (email + password)
========================== */

function initSignin(){
  const signinForm = document.getElementById("signin-form");

if (!signinForm) return; 

    signinForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!auth) {
            alert("Authentication service is initializing. Please wait...");
            return;
        }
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

            alert(getErrorMessage(error));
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

function initAuthState() {
    if (!auth) return;

    onAuthStateChanged(auth, (user) => {
        if (user) {
            saveUser(user);
            console.log("Logged in:", user.email);
        } else {
            console.log("No user signed in");
        }
    });
}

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

initGoogleLogin();
initTwitterLogin();
initAuthState();
initSignup();
initSignin();