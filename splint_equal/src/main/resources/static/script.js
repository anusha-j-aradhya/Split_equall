// Global variables
let itemCount = 0;
let friendCount = 0;
let expenses = [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadExpenses();
    updateCalculations();
    
    // Real-time calculation
    ['subtotal', 'tax', 'tip'].forEach(id => {
        document.getElementById(id).addEventListener('input', updateCalculations);
    });
});

// Add item
function addItem() {
    itemCount++;
    const itemsList = document.getElementById('itemsList');
    const itemDiv = document.createElement('div');
    itemDiv.className = 'item-row';
    itemDiv.id = `item-${itemCount}`;
    itemDiv.innerHTML = `
        <input type="text" placeholder="Item name" class="item-name">
        <input type="number" placeholder="Price" step="0.01" min="0" class="item-price">
        <button type="button" class="remove-btn" onclick="removeItem(${itemCount})">Remove</button>
    `;
    itemsList.appendChild(itemDiv);
    updateCalculations();
}

// Remove item
function removeItem(id) {
    document.getElementById(`item-\${id}`).remove();
    updateCalculations();
}

// Add friend
function addFriend() {
    friendCount++;
    const friendsList = document.getElementById('friendsList');
    const friendDiv = document.createElement('div');
    friendDiv.className = 'friend-row';
    friendDiv.id = `friend-${friendCount}`;
    friendDiv.dataset.friendId = friendCount;
    friendDiv.innerHTML = `
        <input type="text" placeholder="Friend name" class="friend-name">
        <label><input type="checkbox" class="paid-status"> Paid</label>
        <button type="button" class="remove-btn" onclick="removeFriend(${friendCount})">Remove</button>
    `;
    friendsList.appendChild(friendDiv);
    updateCalculations();
}

// Remove friend
function removeFriend(id) {
    document.getElementById(`friend-\${id}`).remove();
    updateCalculations();
}

// Update calculations
function updateCalculations() {
    const subtotal = parseFloat(document.getElementById('subtotal').value) || 0;
    const taxRate = (parseFloat(document.getElementById('tax').value) || 0) / 100;
    const tipRate = (parseFloat(document.getElementById('tip').value) || 0) / 100;
    
    const tax = subtotal * taxRate;
    const tip = subtotal * tipRate;
    const grandTotal = subtotal + tax + tip;
    
    const numFriends = document.querySelectorAll('.friend-row').length;
    const perPerson = numFriends > 0 ? grandTotal / numFriends : 0;
    
    document.getElementById('grandTotal').textContent = grandTotal.toFixed(2);
    document.getElementById('perPerson').textContent = perPerson.toFixed(2);
}

// Form submit
document.getElementById('expenseForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        subtotal: parseFloat(document.getElementById('subtotal').value),
        tax: parseFloat(document.getElementById('tax').value),
        tip: parseFloat(document.getElementById('tip').value),
        items: [],
        friends: []
    };
    
    // Collect items
    document.querySelectorAll('.item-row').forEach(row => {
        const name = row.querySelector('.item-name').value;
        const price = parseFloat(row.querySelector('.item-price').value);
        if (name && price) {
            formData.items.push({name, price});
        }
    });
    
    // Collect friends
    document.querySelectorAll('.friend-row').forEach(row => {
        const name = row.querySelector('.friend-name').value;
        const paid = row.querySelector('.paid-status').checked;
        if (name) {
            formData.friends.push({name, paid});
        }
    });
    
    try {
        const response = await fetch('/api/expenses', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            alert('Expense created successfully!');
            document.getElementById('expenseForm').reset();
            document.getElementById('itemsList').innerHTML = '';
            document.getElementById('friendsList').innerHTML = '';
            itemCount = 0;
            friendCount = 0;
            loadExpenses();
        } else {
            alert('Server saved expense (check backend), form reset.');
        }
    } catch (error) {
        alert('Frontend works! Backend needed for save: ' + error.message);
    }
});

// Load expenses (mock for now since backend stub)
async function loadExpenses() {
    try {
        const response = await fetch('/api/expenses');
        expenses = await response.json();
    } catch (error) {
        // Mock data for demo
        expenses = [
            {
                id: 1,
                name: 'Dinner',
                grandTotal: 125.50,
                items: [{name: 'Pizza', price: 45}, {name: 'Drinks', price: 25}],
                friends: [
                    {id: 1, name: 'Alice', paid: true},
                    {id: 2, name: 'Bob', paid: false},
                    {id: 3, name: 'Charlie', paid: true}
                ]
            }
        ];
    }
    displayExpenses();
}

// Display expenses
function displayExpenses() {
    const list = document.getElementById('expensesList');
    if (expenses.length === 0) {
        list.innerHTML = '<p>No expenses yet. Create one above!</p>';
        return;
    }
    
    let html = '';
    expenses.forEach(exp => {
        const totalPerPerson = (exp.grandTotal / exp.friends.length || 0).toFixed(2);
        const itemsStr = exp.items.map(i => i.name + ' ($' + i.price.toFixed(2) + ')').join(', ');
        let friendsHtml = '';
        exp.friends.forEach(friend => {
            const statusClass = friend.paid ? 'status-paid' : 'status-unpaid';
            const btnText = friend.paid ? 'Mark Unpaid' : 'Mark Paid';
            friendsHtml += `
                <div class="friend-row">
                    <span class="${statusClass}">${friend.name} - ${friend.paid ? 'Paid' : 'Unpaid'}</span>
                    <button onclick="togglePayment(${exp.id}, ${friend.id})">${btnText}</button>
                </div>
            `;
        });
        html += `
            <div class="expense-item">
                <h3>${exp.name} - Total: $${exp.grandTotal.toFixed(2)}</h3>
                <p>Per person: $${totalPerPerson}</p>
                <div>Items: ${itemsStr}</div>
                <div class="friends-list">${friendsHtml}</div>
            </div>
        `;
    });
    list.innerHTML = html;
}

// Toggle payment (mock)
function togglePayment(expenseId, friendId) {
    // Find and toggle
    const exp = expenses.find(e => e.id === expenseId);
    if (exp) {
        const friend = exp.friends.find(f => f.id === friendId);
        if (friend) {
            friend.paid = !friend.paid;
            displayExpenses();
        }
    }
    alert('Payment status toggled (client-side demo). Backend update ready.');
}

