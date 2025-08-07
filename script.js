 Firebase imports
import { initializeApp } from httpswww.gstatic.comfirebasejs11.6.1firebase-app.js;
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from httpswww.gstatic.comfirebasejs11.6.1firebase-auth.js;
import { getFirestore, doc, setDoc, onSnapshot } from httpswww.gstatic.comfirebasejs11.6.1firebase-firestore.js;

 Global variables provided by the Canvas environment
const appId = typeof __app_id !== 'undefined'  __app_id  'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined'  JSON.parse(__firebase_config)  {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined'  __initial_auth_token  '';

let db, auth;
let userId = null;
let isAuthReady = false;

 The state of the user's progress. This will be synchronized with Firestore.
let bases = {
    base1 { completed false, code '' },
    base2 { completed false, code '' },
    base3 { completed false, code '' },
};

 Correct codes for each base
const correctCodes = {
    base1 'CODE123',
    base2 'SECRET456',
    base3 'WINNER789',
};

 Possible rewards
const rewardsList = ['ส่วนลด 10%', 'คูปองส่งฟรี', 'ของรางวัลพิเศษ', 'แต้มสะสม 500 แต้ม'];

 UI Element selectors
const loginView = document.getElementById('login-view');
const basesView = document.getElementById('bases-view');
const lineLoginBtn = document.getElementById('line-login-btn');
const profilePicture = document.getElementById('profile-picture');
const profileName = document.getElementById('profile-name');
const userIdDisplay = document.getElementById('user-id-display');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const basesContainer = document.getElementById('bases-container');
const spinForRewardBtn = document.getElementById('spin-for-reward-btn');

const rewardModal = document.getElementById('reward-modal');
const rewardText = document.getElementById('reward-text');
const closeRewardModalBtn = document.getElementById('close-reward-modal-btn');

const messageModal = document.getElementById('message-modal');
const messageTitle = document.getElementById('message-title');
const messageContent = document.getElementById('message-content');
const closeMessageModalBtn = document.getElementById('close-message-modal-btn');

 Function to show a custom message modal
const showMessage = (title, content, isError = true) = {
    messageTitle.textContent = title;
    messageContent.textContent = content;
    if (isError) {
        messageTitle.classList.remove('text-blue-500');
        messageTitle.classList.add('text-red-500');
    } else {
        messageTitle.classList.remove('text-red-500');
        messageTitle.classList.add('text-blue-500');
    }
    messageModal.classList.remove('hidden');
};

 Initialize Firebase and set up auth state listener
const initializeFirebase = async () = {
    try {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
        
         onAuthStateChanged listens for auth state changes
        onAuthStateChanged(auth, async (user) = {
            isAuthReady = true;
            if (user) {
                userId = user.uid;
                 Once authenticated, subscribe to user's data
                subscribeToUserData();
            } else {
                 If not authenticated, try to sign in
                if (initialAuthToken) {
                    try {
                        await signInWithCustomToken(auth, initialAuthToken);
                    } catch (error) {
                        console.error('Error with custom token, signing in anonymously', error);
                        await signInAnonymously(auth);
                    }
                } else {
                    await signInAnonymously(auth);
                }
            }
        });
    } catch (e) {
        console.error(Error initializing Firebase, e);
        showMessage('เกิดข้อผิดพลาด', 'ไม่สามารถเชื่อมต่อกับฐานข้อมูลได้ กรุณาลองใหม่อีกครั้ง', true);
    }
};

 Subscribes to the user's progress data in Firestore
const subscribeToUserData = () = {
    if (!db  !userId) return;
    const userDocRef = doc(db, `artifacts${appId}users${userId}userDataprogress`);
    
     onSnapshot provides real-time updates
    onSnapshot(userDocRef, (docSnap) = {
        if (docSnap.exists()) {
            bases = docSnap.data().bases;
        } else {
             Create a new document if it doesn't exist
            setDoc(userDocRef, { bases bases });
        }
        renderBases();
        updateUI();
        profileName.textContent = 'ผู้ใช้';
        userIdDisplay.textContent = `ID ${userId}`;
    }, (error) = {
        console.error('Error fetching real-time data', error);
        showMessage('เกิดข้อผิดพลาด', 'ไม่สามารถดึงข้อมูลความคืบหน้าได้', true);
    });
};

 Update the UI based on the current `bases` state
const updateUI = () = {
    const completedCount = Object.values(bases).filter(b = b.completed).length;
    const progress = (completedCount  3)  100;
    
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `ความคืบหน้า ${progress.toFixed(0)}%`;

    if (progress === 100) {
        spinForRewardBtn.disabled = false;
        spinForRewardBtn.classList.remove('bg-gray-300', 'text-gray-500', 'cursor-not-allowed');
        spinForRewardBtn.classList.add('bg-purple-600', 'hoverbg-purple-700', 'text-white', 'shadow-lg', 'transform', 'hoverscale-105');
    } else {
        spinForRewardBtn.disabled = true;
        spinForRewardBtn.classList.add('bg-gray-300', 'text-gray-500', 'cursor-not-allowed');
        spinForRewardBtn.classList.remove('bg-purple-600', 'hoverbg-purple-700', 'text-white', 'shadow-lg', 'transform', 'hoverscale-105');
    }
};

 Dynamically render the bases based on the `bases` state
const renderBases = () = {
    basesContainer.innerHTML = '';
    ['base1', 'base2', 'base3'].forEach((baseId, index) = {
        const base = bases[baseId];
        const baseDiv = document.createElement('div');
        baseDiv.className = `w-full bg-gray-100 rounded-xl p-4 mb-4 transition-all duration-300 shadow-sm`;

        const completedClass = base.completed  'bg-green-500'  'bg-gray-400';
        const buttonStateClass = base.completed  'bg-gray-300 text-gray-500 cursor-not-allowed'  'bg-blue-500 hoverbg-blue-600 text-white';

        baseDiv.innerHTML = `
            div class=flex justify-between items-center mb-3
                h3 class=text-lg font-semibold text-gray-700ฐานที่ ${index + 1}h3
                span class=text-sm font-bold text-white px-3 py-1 rounded-full ${completedClass}
                    ${base.completed  'สำเร็จ'  'ยังไม่สำเร็จ'}
                span
            div
            ${!base.completed  `
                div class=flex flex-col smflex-row gap-2
                    input
                        type=text
                        id=input-${baseId}
                        placeholder=กรอกรหัสที่นี่
                        class=flex-grow px-4 py-2 border border-gray-300 rounded-lg focusoutline-none focusring-2 focusring-blue-400 text-sm
                    
                    button
                        id=btn-${baseId}
                        class=font-bold py-2 px-4 rounded-lg transition-colors duration-200 ${buttonStateClass}
                    
                        ยืนยันโค้ด
                    button
                div
            `  `
                p class=text-green-600 font-medium mt-2คุณได้พิชิตฐานนี้แล้ว!p
            `}
        `;
        basesContainer.appendChild(baseDiv);

        if (!base.completed) {
            const verifyBtn = document.getElementById(`btn-${baseId}`);
            verifyBtn.addEventListener('click', () = {
                const input = document.getElementById(`input-${baseId}`);
                handleVerifyCode(baseId, input.value.trim());
            });
        }
    });
};

 Handle code verification
const handleVerifyCode = async (baseId, code) = {
    if (correctCodes[baseId] === code) {
        const newBases = { ...bases, [baseId] { ...bases[baseId], completed true } };
        await updateProgressInFirestore(newBases);
    } else {
        showMessage('รหัสไม่ถูกต้อง', 'กรุณาลองใหม่อีกครั้ง');
    }
};

 Update progress in Firestore
const updateProgressInFirestore = async (newBases) = {
    if (!db  !userId) return;
    const userDocRef = doc(db, `artifacts${appId}users${userId}userDataprogress`);
    try {
        await setDoc(userDocRef, { bases newBases });
    } catch (error) {
        console.error('Error updating progress', error);
        showMessage('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกความคืบหน้าได้', true);
    }
};

 Handle the LINE Login button click
const handleLineLogin = async () = {
    try {
        if (!auth) {
            throw new Error('Firebase Auth not initialized.');
        }
        
        loginView.classList.add('hidden');
        basesView.classList.remove('hidden');
    } catch (error) {
        console.error('Login failed', error);
        showMessage('เข้าสู่ระบบล้มเหลว', 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง', true);
    }
};

 Handle the Spin for Reward button click
const handleSpinForReward = () = {
    const completedCount = Object.values(bases).filter(b = b.completed).length;
    if (completedCount === 3) {
        const randomReward = rewardsList[Math.floor(Math.random()  rewardsList.length)];
        rewardText.textContent = randomReward;
        rewardModal.classList.remove('hidden');
    }
};

 Close the reward modal
const closeRewardModal = () = {
    rewardModal.classList.add('hidden');
};

 Close the message modal
const closeMessageModal = () = {
    messageModal.classList.add('hidden');
};

 Main entry point
window.onload = () = {
    initializeFirebase();
    lineLoginBtn.addEventListener('click', handleLineLogin);
    spinForRewardBtn.addEventListener('click', handleSpinForReward);
    closeRewardModalBtn.addEventListener('click', closeRewardModal);
    closeMessageModalBtn.addEventListener('click', closeMessageModal);
};
