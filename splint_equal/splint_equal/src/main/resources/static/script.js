// Fixed Mini Splitwise - All Bugs Resolved
// Real-time Equal/Dutch split with Tax/Tip + Black Theme Ready
// DEBUG: Console logs added to verify calculations

// App State - Global
let state = {
    users: [], 
    items: [], 
    assignments: {},
    taxPercent: 0,
    tipPercent: 0,
    mode: 'equal'
};

let nextUserId = 1;
let nextItemId = 1;

// DOM Elements - Initialize in DOMContentLoaded
let dom = {};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function() {
    // Fix 1: Query DOM after load
    dom = {
        usersList: document.getElementById('usersList'),
        itemsList: document.getElementById('itemsList'),
        assignmentHeader: document.getElementById('assignmentHeader'),
        assignmentRows: document.getElementById('assignmentRows'),
        resultsList: document.getElementById('resultsList'),
        totalSummary: document.getElementById('totalSummary'),
        assignmentsSection: document.getElementById('assignmentsSection'),
        friendName: document.getElementById('friendName'),
        itemName: document.getElementById('itemName'),
        itemPrice: document.getElementById('itemPrice'),
        taxPercent: document.getElementById('taxPercent'),
        tipPercent: document.getElementById('tipPercent'),
        resultsSection: document.getElementById('resultsSection')
    };

    // Fix 2: Event listeners
    dom.taxPercent.addEventListener('input', updateUI);
    dom.tipPercent.addEventListener('input', updateUI);
    dom.friendName.addEventListener('keypress', function(e) { if (e.key === 'Enter') addUser(); });
    dom.itemName.addEventListener('keypress', function(e) { if (e.key === 'Enter') addItem(); });
    dom.itemPrice.addEventListener('keypress', function(e) { if (e.key === 'Enter') addItem(); });
    
    document.querySelectorAll('input[name="splitMode"]').forEach(radio => {
        radio.addEventListener('change', updateUI);
    });

    console.log('Mini Splitwise initialized');
    updateUI(); // Initial render
});

// ===== STATE UPDATES =====
function addUser() {
    const name = dom.friendName.value.trim();
    if (!name) return alert('Enter friend name');
    
    state.users.push({ id: nextUserId++, name });
    dom.friendName.value = '';
    console.log('Added user:', name);
    updateUI();
}

function addItem() {
    const name = dom.itemName.value.trim();
    const price = parseFloat(dom.itemPrice.value);
    if (!name || isNaN(price) || price <= 0) return alert('Valid item name & price required');
    
    state.items.push({ id: nextItemId++, name, price });
    state.assignments[nextItemId - 1] = [];
    dom.itemName.value = dom.itemPrice.value = '';
    console.log('Added item:', name, price);
    updateUI();
}

function removeUser(userId) {
    state.users = state.users.filter(u => u.id !== userId);
    Object.keys(state.assignments).forEach(itemId => {
        state.assignments[itemId] = state.assignments[itemId].filter(id => id !== userId);
    });
    updateUI();
}

function toggleAssignment(itemId, userId) {
    const assigns = state.assignments[itemId] || [];
    const index = assigns.indexOf(userId);
    if (index > -1) {
        assigns.splice(index, 1);
    } else {
        assigns.push(userId);
    }
    state.assignments[itemId] = assigns;
    updateUI();
}

function clearAll() {
    state = { users: [], items: [], assignments: {}, taxPercent: 0, tipPercent: 0, mode: 'equal' };
    nextUserId = nextItemId = 1;
    dom.friendName.value = dom.itemName.value = dom.itemPrice.value = '';
    dom.taxPercent.value = dom.tipPercent.value = '0';
    updateUI();
}

// ===== CALCULATIONS =====
function updateUI() {
    // Update state from DOM
    state.taxPercent = parseFloat(dom.taxPercent.value) || 0;
    state.tipPercent = parseFloat(dom.tipPercent.value) || 0;
    state.mode = document.querySelector('input[name="splitMode"]:checked')?.value || 'equal';
    
    console.log('updateUI called - mode:', state.mode, 'users:', state.users.length, 'items:', state.items.length);
    
    renderUsers();
    renderItems();
    renderAssignments();
    renderResults();
}

function calculateTotals() {
    const subtotal = state.items.reduce((sum, item) => sum + item.price, 0);
    const taxTotal = subtotal * (state.taxPercent / 100);
    const tipTotal = subtotal * (state.tipPercent / 100);
    const grandTotal = subtotal + taxTotal + tipTotal;
    return { subtotal, taxTotal, tipTotal, grandTotal };
}

function calculateEqualSplit() {
    const { grandTotal } = calculateTotals();
    const userAmounts = {};
    state.users.forEach(user => userAmounts[user.id] = grandTotal / state.users.length);
    
    // Fix rounding
    let sum = Object.values(userAmounts).reduce((s, v) => s + v, 0);
    const diff = parseFloat((calculateTotals().grandTotal - sum).toFixed(2));
    if (diff !== 0 && state.users.length > 0) {
        userAmounts[state.users[0].id] += diff;
    }
    
    console.log('Equal split:', userAmounts);
    return userAmounts;
}

function calculateDutchSplit() {
    const { grandTotal } = calculateTotals();
    const userAmounts = {};
    state.users.forEach(user => userAmounts[user.id] = 0);
    
    state.items.forEach(item => {
        const assigns = state.assignments[item.id] || [];
        if (assigns.length === 0) return;
        
        const share = item.price / assigns.length;
        const taxShare = share * (state.taxPercent / 100);
        const tipShare = share * (state.tipPercent / 100);
        const totalShare = share + taxShare + tipShare;
        
        assigns.forEach(userId => {
            userAmounts[userId] += totalShare;
        });
    });
    
    // Fix rounding
    let sum = Object.values(userAmounts).reduce((s, v) => s + v, 0);
    const diff = parseFloat((grandTotal - sum).toFixed(2));
    if (diff !== 0 && state.users.length > 0) {
        userAmounts[state.users[0].id] += diff;
    }
    
    console.log('Dutch split:', userAmounts);
    return userAmounts;
}

// ===== RENDERING =====
function renderUsers() {
    dom.usersList.innerHTML = state.users.map(user => `
        <div class="list-item">
            <span>${user.name}</span>
            <button class="remove-btn" onclick="removeUser(${user.id})">×</button>
        </div>
    `).join('') || '<div class="list-item"><em>No users</em></div>';
}

function renderItems() {
    dom.itemsList.innerHTML = state.items.map(item => `
        <div class="list-item">
            <span>${item.name} - $ ${item.price.toFixed(2)}</span>
        </div>
    `).join('') || '<div class="list-item"><em>No items</em></div>';
}

function renderAssignments() {
    if (state.mode !== 'dutch' || state.items.length === 0 || state.users.length === 0) {
        dom.assignmentsSection.style.display = 'none';
        return;
    }
    dom.assignmentsSection.style.display = 'block';
    
    const headers = state.users.map(u => u.name).map(name => `<div class="assign-header">${name}</div>`).join('');
    dom.assignmentHeader.innerHTML = `<div class="assign-header">Items</div>${headers}`;
    
    dom.assignmentRows.innerHTML = state.items.map(item => {
        const checkboxes = state.users.map(user => {
            const checked = (state.assignments[item.id] || []).includes(user.id);
            return `<label class="assign-cell">
                <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleAssignment(${item.id}, ${user.id})">
            </label>`;
        }).join('');
        return `<div class="assign-row">
            <div class="assign-header">${item.name} ($${item.price.toFixed(2)})</div>
            ${checkboxes}
        </div>`;
    }).join('');
}

function renderResults() {
    // Always show results section structure
    dom.resultsSection.style.display = state.users.length && state.items.length ? 'block' : 'none';
    
    if (!state.users.length || !state.items.length) {
        dom.resultsList.innerHTML = '<div class="list-item"><em>Add users & items to see results</em></div>';
        return;
    }
    
    const totals = calculateTotals();
    const userAmounts = state.mode === 'equal' ? calculateEqualSplit() : calculateDutchSplit();
    
    // Total breakdown
    dom.totalSummary.innerHTML = `
        <div class="total-breakdown">
            <div>Subtotal: $${totals.subtotal.toFixed(2)}</div>
            <div>Tax (${state.taxPercent}%): $${totals.taxTotal.toFixed(2)}</div>
            <div>Tip (${state.tipPercent}%): $${totals.tipTotal.toFixed(2)}</div>
            <div class="grand-total">Total: $${totals.grandTotal.toFixed(2)}</div>
        </div>
    `;
    
    // Per user
    dom.resultsList.innerHTML = state.users.map(user => {
        const amount = (userAmounts[user.id] || 0).toFixed(2);
        return `
            <div class="list-item result-item">
                <span>${user.name}</span>
                <span class="amount">$${amount}</span>
            </div>
        `;
    }).join('');
    
    console.log('Results rendered - total:', totals.grandTotal.toFixed(2));
}

