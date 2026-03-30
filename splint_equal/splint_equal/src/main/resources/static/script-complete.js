// Complete Splitwise Expense Calculator - Fixed Logic with Real-Time Updates
// Uses client-side state for instant calculations + syncs with backend

// Global app state
let appState = {
    currentSessionId: '',
    currentExpenseId: null,
    totalAmount: 0,
    mode: 'EQUAL', // 'EQUAL' or 'DUTCH'
    friends: [], // [{id, name, amount:0, paid: false}]
    items: [], // [{id, name, price}]
    assignments: {}, // itemId -> friendId
    csrfToken: ''
};

// DOM elements
const elements = {
    sessionId: document.getElementById('sessionId'),
    totalAmount: document.getElementById('totalAmount'),
    friendsList: document.getElementById('friendsList'),
    itemsList: document.getElementById('itemsList'),
    friendSelect: document.getElementById('friendSelect'),
    itemSelect: document.getElementById('itemSelect'),
    summaryList: document.getElementById('summaryList')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('dashboard.html')) {
        setupDashboard();
    }
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        setupLogin();
    }
});

function setupDashboard() {
    document.getElementById('logoutBtn').onclick = () => window.location.href = '/logout';
    
    // Real-time listeners
    elements.totalAmount.addEventListener('input', updateCalculations);
    document.querySelectorAll('input[name="mode"]').forEach(radio => {
        radio.addEventListener('change', updateCalculations);
    });
    
    updateUI(); // Initial UI state
}

function setupLogin() {
    // Previous login code unchanged
    const signupForm = document.getElementById('signupForm');
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    
    showSignup.onclick = () => {
        document.querySelector('.form-container').style.display = 'none';
        signupForm.style.display = 'block';
    };
    
    showLogin.onclick = () => {
        signupForm.style.display = 'none';
        document.querySelector('.form-container').style.display = 'block';
    };
    
    signupForm.onsubmit = async (e) => {
        e.preventDefault();
        const username = document.getElementById('newUsername').value;
        const password = document.getElementById('newPassword').value;
        
        try {
            const response = await fetch('/signup', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password})
            });
            alert('Signup success! Please login.');
            signupForm.style.display = 'none';
            document.querySelector('.form-container').style.display = 'block';
        } catch (e) {
            alert('Signup failed: ' + e.message);
        }
    };
}

// Backend API calls (CSRF disabled for now)
async function apiRequest(url, options = {}) {
    options.headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return response.json();
}

// Expense Operations
async function generateSession() {
    try {
        appState.currentSessionId = await apiRequest('/api/session');
        elements.sessionId.value = appState.currentSessionId;
        alert('Session created!');
    } catch (e) {
        alert('Session error: ' + e.message);
    }
}

async function createExpense() {
    if (!appState.currentSessionId) return alert('Create session first');
    
    try {
        const expense = await apiRequest('/api/expenses', {
            method: 'POST',
            body: JSON.stringify({
                sessionId: appState.currentSessionId,
                totalAmount: appState.totalAmount,
                mode: appState.mode
            })
        });
        appState.currentExpenseId = expense.id;
        document.getElementById('friendsSection').style.display = 'block';
        document.getElementById('itemsSection').style.display = 'block';
        document.getElementById('summarySection').style.display = 'block';
        alert('Expense created!');
        await refreshData();
    } catch (e) {
        alert('Error: ' + e.message);
    }
}

async function addFriend() {
    const nameInput = document.getElementById('friendName');
    const name = nameInput.value.trim();
    if (!name || !appState.currentExpenseId) return;
    
    try {
        await apiRequest(`/api/expenses/${appState.currentExpenseId}/friends`, {
            method: 'POST',
            body: JSON.stringify({name})
        });
        nameInput.value = '';
        await refreshData();
        updateCalculations();
    } catch (e) {
        alert('Error: ' + e.message);
    }
}

async function addItem() {
    const nameInput = document.getElementById('itemName');
    const priceInput = document.getElementById('itemPrice');
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    
    if (!name || isNaN(price) || !appState.currentExpenseId) return;
    
    try {
        await apiRequest(`/api/expenses/${appState.currentExpenseId}/items`, {
            method: 'POST',
            body: JSON.stringify({name, price})
        });
        nameInput.value = priceInput.value = '';
        if (appState.mode === 'DUTCH') {
            document.getElementById('assignmentSection').style.display = 'block';
        }
        await refreshData();
        updateCalculations();
    } catch (e) {
        alert('Error: ' + e.message);
    }
}

async function assignItem() {
    const friendId = parseInt(document.getElementById('friendSelect').value);
    const itemId = parseInt(document.getElementById('itemSelect').value);
    
    if (isNaN(friendId) || isNaN(itemId)) return;
    
    try {
        await apiRequest(`/api/expenses/${appState.currentExpenseId}/assign`, {
            method: 'POST',
            body: JSON.stringify({friendId, itemId})
        });
        await refreshData();
        updateCalculations();
    } catch (e) {
        alert('Error: ' + e.message);
    }
}

async function refreshData() {
    if (!appState.currentExpenseId) return;
    
    // Fetch latest from backend
    const friends = await apiRequest(`/api/expenses/${appState.currentExpenseId}/friends`);
    const items = await apiRequest(`/api/expenses/${appState.currentExpenseId}/items`);
    const summary = await apiRequest(`/api/expenses/${appState.currentExpenseId}/summary`);
    
    appState.friends = friends;
    appState.items = items;
    
    updateUI();
}

// UI Updates
function updateUI() {
    populateFriendsList();
    populateItemsList();
    populateSelects();
    updateSummary();
}

function populateFriendsList() {
    elements.friendsList.innerHTML = appState.friends.map(friend => `
        <div class="list-item friend-item ${friend.paid ? 'paid' : 'unpaid'}" onclick="togglePaid(${friend.id})">
            <input type="checkbox" class="friend-checkbox" ${friend.paid ? 'checked' : ''}>
            <span>${friend.name}</span>
            <span class="amount">$${parseFloat(friend.amount || 0).toFixed(2)}</span>
        </div>
    `).join('');
}

function populateItemsList() {
    elements.itemsList.innerHTML = appState.items.map(item => `
        <div class="list-item">
            <span>${item.name}</span>
            <span class="amount">$${parseFloat(item.price).toFixed(2)}</span>
        </div>
    `).join('');
}

function populateSelects() {
    elements.friendSelect.innerHTML = appState.friends.map(f => 
        `<option value="${f.id}">${f.name}</option>`
    ).join('');
    
    elements.itemSelect.innerHTML = appState.items.map(i => 
        `<option value="${i.id}">${i.name} ($${parseFloat(i.price).toFixed(2)})</option>`
    ).join('');
}

function updateSummary() {
    updateCalculations();
    elements.summaryList.innerHTML = appState.friends.map(friend => `
        <div class="list-item friend-item ${friend.paid ? 'paid' : 'unpaid'}">
            <input type="checkbox" class="friend-checkbox" ${friend.paid ? 'checked' : ''} onclick="togglePaid(${friend.id})">
            <span>${friend.name}</span>
            <span class="amount">$${parseFloat(friend.amount || 0).toFixed(2)}</span>
        </div>
    `).join('');
}

// Core Calculation Logic
function updateCalculations() {
    appState.totalAmount = parseFloat(elements.totalAmount.value) || 0;
    appState.mode = document.querySelector('input[name="mode"]:checked').value;
    
    if (appState.friends.length === 0) return;
    
    if (appState.mode === 'EQUAL') {
        const perPerson = appState.totalAmount / appState.friends.length;
        appState.friends.forEach(friend => {
            friend.amount = perPerson.toFixed(2);
        });
    } else { // DUTCH - sum assigned items
        // Backend handles assignments, amounts already calculated
        // Client just displays
    }
    
    document.getElementById('summarySection').style.display = 'block';
    populateFriendsList();
    updateSummaryDisplay();
}

function updateSummaryDisplay() {
    const totalAssigned = appState.friends.reduce((sum, f) => sum + parseFloat(f.amount || 0), 0);
    const variance = Math.abs(appState.totalAmount - totalAssigned).toFixed(2);
    
    const totalRow = document.createElement('div');
    totalRow.className = 'list-item total-row';
    totalRow.innerHTML = `
        <span><strong>Total Bill:</strong></span>
        <span class="amount"><strong>$${appState.totalAmount.toFixed(2)}</strong></span>
    `;
    elements.summaryList.appendChild(totalRow);
    
    const assignedRow = document.createElement('div');
    assignedRow.className = `list-item ${variance > 0.01 ? 'unpaid' : 'paid'}`;
    assignedRow.innerHTML = `
        <span><strong>Assigned Total:</strong></span>
        <span class="amount"><strong>$${totalAssigned.toFixed(2)} ${variance > 0.01 ? '(Mismatch $' + variance + ')' : '(Perfect)'}</strong></span>
    `;
    elements.summaryList.appendChild(assignedRow);
}

async function togglePaid(friendId) {
    try {
        await apiRequest(`/api/friends/${friendId}/paid`, {method: 'PUT'});
        await refreshData();
    } catch (e) {
        alert('Error: ' + e.message);
    }
}

function clearAll() {
    appState = {
        currentSessionId: appState.currentSessionId,
        currentExpenseId: null,
        totalAmount: 0,
        mode: 'EQUAL',
        friends: [],
        items: [],
        assignments: {},
        csrfToken: ''
    };
    document.getElementById('friendsSection').style.display = 'none';
    document.getElementById('itemsSection').style.display = 'none';
    document.getElementById('assignmentSection').style.display = 'none';
    document.getElementById('summarySection').style.display = 'none';
    elements.summaryList.innerHTML = '';
}
