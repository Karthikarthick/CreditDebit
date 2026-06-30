let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

document.getElementById('transactionForm').addEventListener('submit', function(e) {
    e.preventDefault();
    addTransaction();
});

document.getElementById('hasInterest').addEventListener('change', function() {
    const interestGroup = document.getElementById('interestGroup');
    const interestDurationGroup = document.getElementById('interestDurationGroup');
    const interestCalc = document.getElementById('interestCalc');
    
    if (this.checked) {
        interestGroup.style.display = 'block';
        interestDurationGroup.style.display = 'block';
        interestCalc.style.display = 'block';
    } else {
        interestGroup.style.display = 'none';
        interestDurationGroup.style.display = 'none';
        interestCalc.style.display = 'none';
    }
});

document.getElementById('paymentStatus').addEventListener('change', function() {
    const paymentDateGroup = document.getElementById('paymentDateGroup');
    if (this.value === 'paid') {
        paymentDateGroup.style.display = 'block';
    } else {
        paymentDateGroup.style.display = 'none';
    }
});

document.getElementById('amount').addEventListener('input', calculateInterest);
document.getElementById('interestRate').addEventListener('input', calculateInterest);
document.getElementById('interestDuration').addEventListener('input', calculateInterest);

document.getElementById('transDateTime').addEventListener('change', function() {
    if (!this.value) {
        this.value = new Date().toISOString().slice(0, 16);
    }
});

// Set current date/time on load
document.getElementById('transDateTime').value = new Date().toISOString().slice(0, 16);

function calculateInterest() {
    const principal = parseFloat(document.getElementById('amount').value) || 0;
    const rate = parseFloat(document.getElementById('interestRate').value) || 0;
    const duration = parseFloat(document.getElementById('interestDuration').value) || 0;

    const interest = (principal * rate * duration) / (100 * 12);
    const total = principal + interest;

    document.getElementById('calcPrincipal').textContent = '₹' + principal.toFixed(2);
    document.getElementById('calcRate').textContent = rate.toFixed(2);
    document.getElementById('calcDuration').textContent = duration.toFixed(1);
    document.getElementById('calcInterest').textContent = '₹' + interest.toFixed(2);
    document.getElementById('calcTotal').textContent = '₹' + total.toFixed(2);
}

function addTransaction() {
    const transType = document.getElementById('transType').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const personName = document.getElementById('personName').value;
    const transDateTime = document.getElementById('transDateTime').value;
    const hasInterest = document.getElementById('hasInterest').checked;
    const interestRate = hasInterest ? parseFloat(document.getElementById('interestRate').value) || 0 : 0;
    const interestDuration = hasInterest ? parseFloat(document.getElementById('interestDuration').value) || 0 : 0;
    const description = document.getElementById('description').value;
    const paymentStatus = document.getElementById('paymentStatus').value;
    const paymentDate = document.getElementById('paymentDate').value;

    if (!transType || !amount || !personName || !transDateTime) {
        alert('Please fill all required fields');
        return;
    }

    const interest = hasInterest ? (amount * interestRate * interestDuration) / (100 * 12) : 0;
    const total = amount + interest;

    const transaction = {
        id: Date.now(),
        type: transType,
        amount: amount,
        person: personName,
        dateTime: transDateTime,
        interest: interest,
        total: total,
        description: description,
        status: paymentStatus,
        paymentDate: paymentDate,
        interestRate: interestRate,
        interestDuration: interestDuration
    };

    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    // Show success message
    const successMsg = document.getElementById('successMessage');
    successMsg.classList.add('show');
    setTimeout(() => successMsg.classList.remove('show'), 3000);

    document.getElementById('transactionForm').reset();
    document.getElementById('transDateTime').value = new Date().toISOString().slice(0, 16);
    document.getElementById('interestGroup').style.display = 'none';
    document.getElementById('interestDurationGroup').style.display = 'none';
    document.getElementById('interestCalc').style.display = 'none';
    document.getElementById('paymentDateGroup').style.display = 'none';

    updateDashboard();
    displayTransactions();
}

function updateDashboard() {
    let totalDebit = 0;
    let totalCredit = 0;
    let totalInterest = 0;
    let pendingAmount = 0;

    transactions.forEach(trans => {
        if (trans.type === 'debit') {
            totalDebit += trans.total;
        } else {
            totalCredit += trans.total;
        }
        totalInterest += trans.interest;
        if (trans.status === 'pending') {
            pendingAmount += trans.total;
        }
    });

    document.getElementById('totalDebit').textContent = '₹' + totalDebit.toFixed(2);
    document.getElementById('totalCredit').textContent = '₹' + totalCredit.toFixed(2);
    document.getElementById('totalInterest').textContent = '₹' + totalInterest.toFixed(2);
    document.getElementById('pendingAmount').textContent = '₹' + pendingAmount.toFixed(2);

    updateSummary(totalDebit, totalCredit, totalInterest);
}

function updateSummary(totalDebit, totalCredit, totalInterest) {
    const balance = totalCredit - totalDebit;
    const summaryStats = document.getElementById('summaryStats');
    
    summaryStats.innerHTML = `
        <div class="form-row">
            <div class="stat-card success">
                <div class="stat-label">You Lent</div>
                <div class="stat-value">₹${totalCredit.toFixed(2)}</div>
            </div>
            <div class="stat-card danger">
                <div class="stat-label">You Borrowed</div>
                <div class="stat-value">₹${totalDebit.toFixed(2)}</div>
            </div>
            <div class="stat-card" style="border-top-color: var(--accent);">
                <div class="stat-label">Interest Earned/Paid</div>
                <div class="stat-value" style="color: var(--accent);">₹${totalInterest.toFixed(2)}</div>
            </div>
            <div class="stat-card ${balance >= 0 ? 'success' : 'danger'}">
                <div class="stat-label">Net Balance</div>
                <div class="stat-value">${balance >= 0 ? '₹' : '-₹'}${Math.abs(balance).toFixed(2)}</div>
                <div class="stat-change">${balance >= 0 ? 'You are owed' : 'You owe'}</div>
            </div>
        </div>
    `;
}

function displayTransactions() {
    const tableBody = document.getElementById('tableBody');
    
    if (transactions.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>No transactions yet. Add one to get started!</p></td></tr>';
        return;
    }

    tableBody.innerHTML = transactions.map(trans => {
        const date = new Date(trans.dateTime);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        return `
            <tr>
                <td><strong>${formattedDate}</strong><br><small>${dayName}</small></td>
                <td><span class="badge badge-${trans.type}">${trans.type}</span></td>
                <td>${trans.person}</td>
                <td><span class="amount ${trans.type}">₹${trans.amount.toFixed(2)}</span></td>
                <td>${trans.interest > 0 ? '₹' + trans.interest.toFixed(2) : '-'}</td>
                <td><strong>₹${trans.total.toFixed(2)}</strong></td>
                <td><span class="status-badge status-${trans.status}">${trans.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary" onclick="editTransaction(${trans.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteTransaction(${trans.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function editTransaction(id) {
    const trans = transactions.find(t => t.id === id);
    if (!trans) return;

    document.getElementById('editId').value = id;
    document.getElementById('editAmount').value = trans.amount;
    document.getElementById('editPaymentStatus').value = trans.status;
    document.getElementById('editDescription').value = trans.description;
    document.getElementById('editPaymentDate').value = trans.paymentDate;

    document.getElementById('editModal').classList.add('active');
}

document.getElementById('editForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('editId').value);
    const amount = parseFloat(document.getElementById('editAmount').value);
    const status = document.getElementById('editPaymentStatus').value;
    const description = document.getElementById('editDescription').value;
    const paymentDate = document.getElementById('editPaymentDate').value;

    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        transactions[index].amount = amount;
        transactions[index].status = status;
        transactions[index].description = description;
        transactions[index].paymentDate = paymentDate;
        transactions[index].total = amount + transactions[index].interest;

        localStorage.setItem('transactions', JSON.stringify(transactions));
        updateDashboard();
        displayTransactions();
        closeModal();
    }
});

function closeModal() {
    document.getElementById('editModal').classList.remove('active');
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        updateDashboard();
        displayTransactions();
    }
}

function filterTransactions() {
    const filterType = document.getElementById('filterType').value;
    const filterStatus = document.getElementById('filterStatus').value;
    const filterPerson = document.getElementById('filterPerson').value.toLowerCase();

    const filtered = transactions.filter(trans => {
        const typeMatch = !filterType || trans.type === filterType;
        const statusMatch = !filterStatus || trans.status === filterStatus;
        const personMatch = !filterPerson || trans.person.toLowerCase().includes(filterPerson);
        return typeMatch && statusMatch && personMatch;
    });

    const tableBody = document.getElementById('tableBody');
    
    if (filtered.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>No transactions match your filters.</p></td></tr>';
        return;
    }

    tableBody.innerHTML = filtered.map(trans => {
        const date = new Date(trans.dateTime);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        return `
            <tr>
                <td><strong>${formattedDate}</strong><br><small>${dayName}</small></td>
                <td><span class="badge badge-${trans.type}">${trans.type}</span></td>
                <td>${trans.person}</td>
                <td><span class="amount ${trans.type}">₹${trans.amount.toFixed(2)}</span></td>
                <td>${trans.interest > 0 ? '₹' + trans.interest.toFixed(2) : '-'}</td>
                <td><strong>₹${trans.total.toFixed(2)}</strong></td>
                <td><span class="status-badge status-${trans.status}">${trans.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary" onclick="editTransaction(${trans.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteTransaction(${trans.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function exportToCSV() {
    if (transactions.length === 0) {
        alert('No transactions to export');
        return;
    }

    const headers = ['Date', 'Time', 'Day', 'Type', 'Person', 'Amount', 'Interest', 'Total', 'Status', 'Description'];
    const rows = transactions.map(trans => {
        const date = new Date(trans.dateTime);
        return [
            date.toLocaleDateString(),
            date.toLocaleTimeString(),
            date.toLocaleDateString('en-US', { weekday: 'short' }),
            trans.type,
            trans.person,
            trans.amount.toFixed(2),
            trans.interest.toFixed(2),
            trans.total.toFixed(2),
            trans.status,
            trans.description
        ];
    });

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debt-credit-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
}

window.addEventListener('click', function(e) {
    const modal = document.getElementById('editModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Initial load
updateDashboard();
displayTransactions();