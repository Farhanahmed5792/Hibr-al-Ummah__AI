// ==========================================================================
// 1. SYSTEM GATEKEEPER & SESSION MANAGER (Login / Logout Logic)
// ==========================================================================
const SECURE_PASSKEY = "admin123"; 

const authContainer = document.getElementById('authContainer');
const mainInterface = document.getElementById('mainInterface');
const passkeyInput = document.getElementById('passkeyInput');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const authError = document.getElementById('authError');

const searchInput = document.getElementById('searchInput');
const submitBtn = document.getElementById('submitBtn');
const chatContainer = document.getElementById('chatContainer');
const welcomeScreen = document.getElementById('welcomeScreen');

// Session verification state logic on page boot
if (sessionStorage.getItem("engine_authenticated") === "true") {
    if (authContainer) authContainer.classList.add('hidden');
    if (mainInterface) mainInterface.classList.remove('hidden');
} else {
    if (mainInterface) mainInterface.classList.add('hidden');
    if (authContainer) authContainer.classList.remove('hidden');
}

// Authentication evaluation pipeline
if (loginBtn) {
    loginBtn.addEventListener('click', function () {
        if (passkeyInput.value === SECURE_PASSKEY) {
            sessionStorage.setItem("engine_authenticated", "true");
            if (authContainer) authContainer.classList.add('hidden');
            if (mainInterface) mainInterface.classList.remove('hidden');
            window.location.reload(); 
        } else {
            if (authError) authError.textContent = "Galat password hai bhai!";
        }
    });
}

// Secure state termination sequence
if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
        sessionStorage.removeItem("engine_authenticated");
        window.location.reload();
    });
}

// ==========================================================================
// 2. BHAI KE CUSTOM FEATURES (Settings Modal, Plus Dropdown, & Menu UI)
// ==========================================================================

// --- A. Settings Modal Controls ---
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeModalBtn = document.getElementById('closeModalBtn');

if (settingsBtn && settingsModal) {
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('show'); // Modal Open Logic (CSS .show handles flex centering + fade animation)
    });
}
if (closeModalBtn && settingsModal) {
    closeModalBtn.addEventListener('click', () => {
        settingsModal.classList.remove('show'); // Modal Close Logic
    });
}
// Modal ke bahar click karne par band hone ka features
window.addEventListener('click', (e) => {
    if (settingsModal && e.target === settingsModal) {
        settingsModal.classList.remove('show');
    }
});

// --- B. Plus Button Dropdown Control ---
const plusBtn = document.getElementById('plusBtn');
const plusDropdown = document.getElementById('plusDropdown');

if (plusBtn && plusDropdown) {
    plusBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Click bubble hone se roke
        plusDropdown.classList.toggle('show');
    });
}

// --- C. Three Dots Action Dropdown Control ---
const threeDotsBtn = document.getElementById('threeDotsBtn');
const actionDropdown = document.getElementById('actionDropdown');

if (threeDotsBtn && actionDropdown) {
    threeDotsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        actionDropdown.classList.toggle('show');
    });
}

// Screen par kahin bhi click ho toh dropdowns automatic band ho jayein
document.addEventListener('click', () => {
    if (plusDropdown) plusDropdown.classList.remove('show');
    if (actionDropdown) actionDropdown.classList.remove('show');
});

// --- D. Voice Mic Button Trigger ---
const micBtn = document.querySelector('.mic-btn');
if (micBtn) {
    micBtn.addEventListener('click', () => {
        alert("Voice recognition module processing coming soon!"); // Voice trigger placeholder
    });
}


// ==========================================================================
// 3. DYNAMIC RENDERING INTERCEPTOR MODULE (Text, Code Blocks & Image Router)
// ==========================================================================
function appendMessage(sender, data) {
    if (!chatContainer) return;
    recordMessage(sender, data); // History system ke liye is message ko bhi save karo

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", sender === "user" ? "user" : "ai");

    if (sender === "user") {
        messageDiv.innerHTML = `<span>${data}</span>`;
    } else {
        if (data && data.type === "image") {
            // IMAGE DISPLAY WITH INTEGRATED ACTIONABLE DOWNLOAD LINK
            messageDiv.innerHTML = `
                <div class="generated-image-container" style="margin: 15px 0; text-align: left;">
                    <img src="${data.image_url}" alt="Generated AI Visual" class="ai-gen-img" style="max-width: 100%; max-height: 400px; border-radius: 12px; margin-bottom: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); border: 1px solid #333;"/>
                    <br/>
                    <a href="${data.image_url}" download="hibr_al_ummah_visual.jpg" class="download-img-btn" style="display: inline-block; background: #007bff; color: #fff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 600; transition: 0.2s;">
                        <i class="fa-solid fa-arrow-down-long"></i> Download Image
                    </a>
                </div>
            `;
        } else {
            // STANDARD MARKDOWN & SYNTAX FORMATTING AGENT
            let textToParse = "System response trace error.";
            if (typeof data === 'string') {
                textToParse = data;
            } else if (data && data.reply) {
                textToParse = data.reply;
            }

            const parsedHTML = marked.parse(textToParse);
            messageDiv.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles" style="color: #7fcfff; margin-top: 4px; float: left; margin-right: 10px;"></i> <div class="markdown-body" style="overflow-x: auto; width: 100%;">${parsedHTML}</div>`;

            // Asynchronous syntax styler scheduler loop
            setTimeout(() => {
                messageDiv.querySelectorAll('pre code').forEach((block) => {
                    hljs.highlightElement(block);

                    // Copy action overlay execution attachment
                    if (!block.parentNode.querySelector('.copy-code-trigger')) {
                        const copyBtn = document.createElement('button');
                        copyBtn.className = 'copy-code-trigger';
                        copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
                        copyBtn.style = 'position: absolute; right: 10px; top: 10px; background: #2b2c2d; color: #fff; border: 1px solid #444; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer; z-index: 10;';

                        copyBtn.addEventListener('click', () => {
                            navigator.clipboard.writeText(block.innerText);
                            copyBtn.innerHTML = '<i class="fa-solid fa-check" style="color: #28a745;"></i> Copied!';
                            setTimeout(() => copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy', 2000);
                        });

                        block.parentNode.style.position = 'relative';
                        block.parentNode.appendChild(copyBtn);
                    }
                });
            }, 50);
        }
    }

    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    if (welcomeScreen) welcomeScreen.style.display = "none";
}

// ==========================================================================
// 4. NETWORK DATA ROUTER & EVENT HANDLERS (API Pipeline Connection)
// ==========================================================================
async function callBackendAPI(userMessage) {
    appendMessage("ai", "Processing operations data package...");
    const loadingMessage = chatContainer.lastChild;

    try {
        const response = await fetch("http://127.0.0.1:5000/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: userMessage })
        });

        const data = await response.json();
        if (loadingMessage) loadingMessage.remove(); 

        appendMessage("ai", data);

    } catch (error) {
        if (loadingMessage) loadingMessage.remove();
        appendMessage("ai", "Critical Link Exception: Server response trace failed.");
        console.error("Network Error Log:", error);
    }
}

function handleSendMessage() {
    if (!searchInput) return;
    const query = searchInput.value.trim();
    if (query === "") return;

    appendMessage("user", query);
    searchInput.value = "";

    callBackendAPI(query);
}

// Global UI input activation trigger hooks
if (submitBtn) {
    submitBtn.addEventListener('click', (e) => { e.preventDefault(); handleSendMessage(); });
}
if (searchInput) {
    searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); handleSendMessage(); } });
}
// ==========================================================================
// 5. CHAT HISTORY SYSTEM (New Chat / Recent Chats / Search History)
// Saare conversations localStorage me 'hibr_chat_sessions' ke naam se save
// hote hain. Recent Chats aur Search History dono isi ek data source aur
// isi ek modal ko use karte hain — bas title aur focus behaviour alag hai.
// ==========================================================================
const HISTORY_KEY = 'hibr_chat_sessions';
let currentSessionMessages = []; // is waqt chal rahi conversation ke messages

function getSessions() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
    catch (err) { return []; }
}
function saveSessions(sessions) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(sessions));
}

// Har message ko current session array me bhi record karo (appendMessage se call hota hai)
function recordMessage(sender, data) {
    let text = '';
    if (typeof data === 'string') text = data;
    else if (data && data.type === 'image') text = '[Generated Image]';
    else if (data && data.reply) text = data.reply;
    else text = String(data || '');
    currentSessionMessages.push({ sender, text });
}

// Chalu conversation ko history me permanently save karo (khaali ho to kuch mat karo)
function persistCurrentSession() {
    if (currentSessionMessages.length === 0) return;
    const sessions = getSessions();
    const firstUserMsg = currentSessionMessages.find(m => m.sender === 'user');
    const title = firstUserMsg ? firstUserMsg.text.slice(0, 48) : 'New conversation';

    sessions.unshift({
        id: Date.now().toString(),
        title,
        timestamp: new Date().toISOString(),
        messages: currentSessionMessages
    });

    saveSessions(sessions.slice(0, 50)); // sirf latest 50 conversations rakho
    currentSessionMessages = [];
}

function relativeTime(isoString) {
    const diffMins = Math.floor((Date.now() - new Date(isoString).getTime()) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const hrs = Math.floor(diffMins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return new Date(isoString).toLocaleDateString();
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function renderHistoryList(filterText) {
    const historyListEl = document.getElementById('historyList');
    if (!historyListEl) return;

    const sessions = getSessions();
    const query = (filterText || '').toLowerCase();
    const filtered = query
        ? sessions.filter(s =>
            s.title.toLowerCase().includes(query) ||
            s.messages.some(m => m.text.toLowerCase().includes(query))
          )
        : sessions;

    if (filtered.length === 0) {
        historyListEl.innerHTML = `
            <div class="history-empty-state">
                <i class="fa-solid fa-comment-slash"></i>
                ${query ? 'No matching conversations found.' : 'No conversations yet. Start chatting!'}
            </div>`;
        return;
    }

    historyListEl.innerHTML = filtered.map(s => `
        <div class="history-item" data-id="${s.id}">
            <div class="history-item-main">
                <div class="history-item-title">${escapeHtml(s.title)}</div>
                <div class="history-item-time">${relativeTime(s.timestamp)}</div>
            </div>
            <button class="history-item-delete" data-delete-id="${s.id}" title="Delete conversation">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `).join('');
}

function loadSession(id) {
    const sessions = getSessions();
    const session = sessions.find(s => s.id === id);
    if (!session || !chatContainer) return;

    persistCurrentSession(); // pehle abhi wali unsaved chat ko save kar lo
    chatContainer.querySelectorAll('.message').forEach(m => m.remove());
    if (welcomeScreen) welcomeScreen.style.display = 'none';

    session.messages.forEach(m => appendMessage(m.sender, m.text));
    closeHistoryModal();
}

function deleteSession(id) {
    saveSessions(getSessions().filter(s => s.id !== id));
    const input = document.getElementById('historySearchInput');
    renderHistoryList(input ? input.value : '');
}

const historyModal = document.getElementById('historyModal');
const closeHistoryModalBtn = document.getElementById('closeHistoryModalBtn');
const historySearchInput = document.getElementById('historySearchInput');
const historyModalTitle = document.getElementById('historyModalTitle');
const historyListEl = document.getElementById('historyList');
const searchHistoryBtn = document.getElementById('searchHistoryBtn');
const recentChatsBtn = document.getElementById('recentChatsBtn');
const newChatBtn = document.getElementById('newChatBtn');

function openHistoryModal(mode) {
    if (!historyModal) return;
    if (historySearchInput) historySearchInput.value = '';
    renderHistoryList('');

    if (mode === 'search') {
        if (historyModalTitle) historyModalTitle.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Search History';
        historyModal.classList.add('show');
        setTimeout(() => { if (historySearchInput) historySearchInput.focus(); }, 50);
    } else {
        if (historyModalTitle) historyModalTitle.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> Recent Chats';
        historyModal.classList.add('show');
    }
}
function closeHistoryModal() {
    if (historyModal) historyModal.classList.remove('show');
}

if (searchHistoryBtn) searchHistoryBtn.addEventListener('click', () => openHistoryModal('search'));
if (recentChatsBtn) recentChatsBtn.addEventListener('click', () => openHistoryModal('recent'));
if (closeHistoryModalBtn) closeHistoryModalBtn.addEventListener('click', closeHistoryModal);
if (historyModal) {
    historyModal.addEventListener('click', (e) => { if (e.target === historyModal) closeHistoryModal(); });
}
if (historySearchInput) {
    historySearchInput.addEventListener('input', () => renderHistoryList(historySearchInput.value));
}
if (historyListEl) {
    historyListEl.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('[data-delete-id]');
        if (deleteBtn) {
            e.stopPropagation();
            deleteSession(deleteBtn.dataset.deleteId);
            return;
        }
        const item = e.target.closest('.history-item');
        if (item) loadSession(item.dataset.id);
    });
}

// New Chat: chalu conversation ko history me save karo aur fresh screen dikhao
if (newChatBtn) {
    newChatBtn.addEventListener('click', () => {
        persistCurrentSession();
        if (chatContainer) chatContainer.querySelectorAll('.message').forEach(m => m.remove());
        if (welcomeScreen) welcomeScreen.style.display = 'flex';
        if (searchInput) searchInput.value = '';
    });
}

// Tab/browser band karte waqt bhi chalu conversation history me save ho jaye
window.addEventListener('beforeunload', persistCurrentSession);

// Escape key se history modal bhi band ho jaye
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHistoryModal();
});

// ==========================================================================
// 6. HELP & SUPPORT (Documentation / Report a Bug / Privacy Policy)
// ==========================================================================
const DOCS_CONTENT = `
    <h4>Getting Started</h4>
    <p>Type your question or request into the message box at the bottom of the screen and press the send arrow (or hit Enter) to chat with Hibr al-Ummah.</p>
    <h4>Generating Images</h4>
    <p>Start your message with a phrase like "create image", "draw a...", or "generate image of..." and the AI will generate a picture instead of a text reply.</p>
    <h4>Writing Code</h4>
    <p>Ask for code directly (e.g. "write a Python function that...") and the response will include a formatted, syntax-highlighted code block with a one-click Copy button.</p>
    <h4>Managing Conversations</h4>
    <ul>
        <li><strong>New Chat</strong> — starts a fresh conversation and automatically saves the previous one.</li>
        <li><strong>Recent Chats</strong> — shows your saved conversations, most recent first.</li>
        <li><strong>Search History</strong> — opens the same list with the search box focused so you can find an old conversation by keyword.</li>
    </ul>
    <h4>Settings</h4>
    <p>Open the gear icon in the sidebar to change your theme, response language, chat font size, notification preferences, and to export or clear your data.</p>
`;

const PRIVACY_CONTENT = `
    <h4>What We Store</h4>
    <p>Your account details (name, email) and chat history are currently stored locally in your browser's storage, not on an external server, unless you connect your own backend.</p>
    <h4>How Your Data Is Used</h4>
    <p>Messages you send are used only to generate a response from the connected AI model. They are not sold or shared with third parties.</p>
    <h4>Your Controls</h4>
    <p>You can export your profile data as a JSON file, or permanently clear your chat history, at any time from Settings &gt; Data Controls.</p>
    <h4>Third-Party Services</h4>
    <p>Chat responses are generated by a third-party AI model provider. Please review that provider's own privacy policy for details on how they process message content.</p>
    <p class="info-lead" style="margin-top:16px;">This is placeholder policy text for a demo project — replace it with your real privacy policy before taking this app to production.</p>
`;

const infoModal = document.getElementById('infoModal');
const infoModalTitle = document.getElementById('infoModalTitle');
const infoModalBody = document.getElementById('infoModalBody');
const closeInfoModalBtn = document.getElementById('closeInfoModalBtn');
const helpDocsBtn = document.getElementById('helpDocsBtn');
const helpPrivacyBtn = document.getElementById('helpPrivacyBtn');

function openInfoModal(type) {
    if (!infoModal) return;
    if (type === 'docs') {
        infoModalTitle.innerHTML = '<i class="fa-solid fa-book"></i> Documentation';
        infoModalBody.innerHTML = DOCS_CONTENT;
    } else {
        infoModalTitle.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Privacy Policy';
        infoModalBody.innerHTML = PRIVACY_CONTENT;
    }
    infoModal.classList.add('show');
}
function closeInfoModal() { if (infoModal) infoModal.classList.remove('show'); }

if (helpDocsBtn) helpDocsBtn.addEventListener('click', () => openInfoModal('docs'));
if (helpPrivacyBtn) helpPrivacyBtn.addEventListener('click', () => openInfoModal('privacy'));
if (closeInfoModalBtn) closeInfoModalBtn.addEventListener('click', closeInfoModal);
if (infoModal) infoModal.addEventListener('click', (e) => { if (e.target === infoModal) closeInfoModal(); });

// --- Report a Bug ---
const bugModal = document.getElementById('bugModal');
const closeBugModalBtn = document.getElementById('closeBugModalBtn');
const bugReportForm = document.getElementById('bugReportForm');
const helpBugBtn = document.getElementById('helpBugBtn');

function openBugModal() { if (bugModal) bugModal.classList.add('show'); }
function closeBugModal() { if (bugModal) bugModal.classList.remove('show'); }

if (helpBugBtn) helpBugBtn.addEventListener('click', openBugModal);
if (closeBugModalBtn) closeBugModalBtn.addEventListener('click', closeBugModal);
if (bugModal) bugModal.addEventListener('click', (e) => { if (e.target === bugModal) closeBugModal(); });

if (bugReportForm) {
    bugReportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // TODO: real backend ke liye yahan apna fetch('/api/report-bug', {...}) call daalo.
        const report = {
            title: document.getElementById('bugTitle').value.trim(),
            description: document.getElementById('bugDescription').value.trim(),
            email: document.getElementById('bugEmail').value.trim(),
            submittedAt: new Date().toISOString()
        };
        const reports = JSON.parse(localStorage.getItem('hibr_bug_reports') || '[]');
        reports.push(report);
        localStorage.setItem('hibr_bug_reports', JSON.stringify(reports));

        bugReportForm.reset();
        closeBugModal();
        alert('Thanks! Your bug report has been recorded. We appreciate you helping us improve.');
    });
}
