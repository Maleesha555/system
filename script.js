// Data Storage
let records = JSON.parse(localStorage.getItem('nrrSalaryRecords')) || [];

// Migration
records = records.map(r => {
    if (!r.date) r.date = new Date().toISOString().split('T')[0];
    if (!r.id) r.id = Date.now() + Math.random();
    return r;
});

// DOM Elements
const salaryForm = document.getElementById('salaryForm');
const tableBody = document.getElementById('recordsTableBody');
const totalDueDisplay = document.getElementById('totalDueDisplay');
const searchInput = document.getElementById('searchInput');
const monthFilter = document.getElementById('monthFilter');
const clearBtn = document.getElementById('clearBtn');
const exportBtn = document.getElementById('exportBtn');
const entryDateInput = document.getElementById('entryDate');
const labourNameSelect = document.getElementById('labourName');
const siteNameSelect = document.getElementById('siteName');

// Modals
const historyModal = document.getElementById('historyModal');
const historyTableBody = document.getElementById('historyTableBody');
const historyModalTitle = document.getElementById('historyModalTitle');
const closeHistoryModal = document.getElementById('closeHistoryModal');

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const closeEditModal = document.querySelector('#editModal .close-modal');

// State
let currentHistoryName = null;

// Initialize
const init = () => {
    entryDateInput.valueAsDate = new Date();
    updateMonthFilterOptions();
    updateSelects(); // Populate dropdowns
    renderTable();
};

// Format Currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 2
    }).format(amount || 0).replace('LKR', 'Rs.');
};

// Calculate Due
const calculateDue = (wage, otHours, otRate, advance) => {
    const otAmount = (parseFloat(otHours) || 0) * (parseFloat(otRate) || 0);
    const totalEarnings = (parseFloat(wage) || 0) + otAmount;
    return totalEarnings - (parseFloat(advance) || 0);
};

// Update Select Dropdowns (Labour & Site)
const updateSelects = () => {
    const labourName = labourNameSelect.value;
    const siteName = siteNameSelect.value;

    const names = new Set(records.map(r => r.labourName).filter(n => n));
    const sites = new Set(records.map(r => r.siteName).filter(s => s));

    // Restore "Add New" option structure
    labourNameSelect.innerHTML = `<option value="" disabled selected>Select Labour</option>`;
    Array.from(names).sort().forEach(n => {
        const option = document.createElement('option');
        option.value = n;
        option.textContent = n;
        labourNameSelect.appendChild(option);
    });
    labourNameSelect.innerHTML += `<option value="__NEW__" style="font-weight:bold; color:blue;">+ Add New Labour</option>`;

    siteNameSelect.innerHTML = `<option value="" disabled selected>Select Site</option>`;
    Array.from(sites).sort().forEach(s => {
        const option = document.createElement('option');
        option.value = s;
        option.textContent = s;
        siteNameSelect.appendChild(option);
    });
    siteNameSelect.innerHTML += `<option value="__NEW__" style="font-weight:bold; color:blue;">+ Add New Site</option>`;

    // Restore selection if exists
    if (names.has(labourName)) labourNameSelect.value = labourName;
    if (sites.has(siteName)) siteNameSelect.value = siteName;
};

// Handle "Add New" Logic
const handleAddNew = (selectElement, type) => {
    if (selectElement.value === '__NEW__') {
        const value = prompt(`Enter New ${type} Name:`);
        if (value && value.trim() !== "") {
            const option = document.createElement('option');
            option.value = value.trim();
            option.textContent = value.trim();
            option.selected = true;
            // Insert before the last option (which is Add New)
            selectElement.insertBefore(option, selectElement.lastElementChild);
        } else {
            selectElement.value = ""; // Reset
        }
    }
};

// Handle Labour Selection (Auto-fill) & Add New
labourNameSelect.addEventListener('change', () => {
    const selectedName = labourNameSelect.value;

    if (selectedName === '__NEW__') {
        handleAddNew(labourNameSelect, 'Labour');
        // Reset fields for new user
        document.getElementById('salary').value = '';
        document.getElementById('role').value = '';
        document.getElementById('otRate').value = '';
        // Site might be same, so don't reset site
    } else {
        // Find latest record for this person
        const personRecords = records.filter(r => r.labourName === selectedName)
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        if (personRecords.length > 0) {
            const latest = personRecords[0];

            // Auto-fill fields
            document.getElementById('role').value = latest.role || '';
            document.getElementById('salary').value = latest.salary || '';
            document.getElementById('otRate').value = latest.otRate || '';

            // Optional: Auto-select latest site if it exists in current options
            if (latest.siteName) {
                const siteOptions = Array.from(siteNameSelect.options).map(o => o.value);
                if (siteOptions.includes(latest.siteName)) {
                    siteNameSelect.value = latest.siteName;
                }
            }
        }
    }
});

siteNameSelect.addEventListener('change', () => handleAddNew(siteNameSelect, 'Site'));

// Update Month Filter Options
const updateMonthFilterOptions = () => {
    const months = new Set();
    records.forEach(r => {
        if (r.date) months.add(r.date.slice(0, 7)); // YYYY-MM
    });

    const sortedMonths = Array.from(months).sort().reverse();
    const currentSelection = monthFilter.value;
    const currentMonth = new Date().toISOString().slice(0, 7);

    monthFilter.innerHTML = '<option value="all">All Time History</option>';

    sortedMonths.forEach(m => {
        const option = document.createElement('option');
        option.value = m;
        option.textContent = new Date(m + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        monthFilter.appendChild(option);
    });

    if (months.has(currentSelection)) {
        monthFilter.value = currentSelection;
    } else if (months.has(currentMonth)) {
        monthFilter.value = currentMonth;
    } else {
        monthFilter.value = 'all';
    }
};

// Render Summary Table
const renderTable = () => {
    const month = monthFilter.value;
    const search = searchInput.value.toLowerCase();

    let filteredRecords = records.filter(r => {
        const matchesSearch = r.labourName.toLowerCase().includes(search) || r.siteName.toLowerCase().includes(search);
        const matchesMonth = month === 'all' || r.date.startsWith(month);
        return matchesSearch && matchesMonth;
    });

    const summaryMap = {};

    filteredRecords.forEach(r => {
        const nameKey = r.labourName.trim();
        if (!summaryMap[nameKey]) {
            summaryMap[nameKey] = {
                name: r.labourName,
                role: r.role,
                days: 0,
                totalWage: 0,
                totalOt: 0,
                totalOtHours: 0,
                totalAdvance: 0,
                netDue: 0
            };
        }

        const due = calculateDue(r.salary, r.otHours, r.otRate, r.advance);
        const otAmt = (parseFloat(r.otHours) || 0) * (parseFloat(r.otRate) || 0);

        const summary = summaryMap[nameKey];
        summary.days += 1;
        summary.totalWage += (parseFloat(r.salary) || 0);
        summary.totalOt += otAmt;
        summary.totalOtHours += (parseFloat(r.otHours) || 0);
        summary.totalAdvance += (parseFloat(r.advance) || 0);
        summary.netDue += due;
        summary.role = r.role;
    });

    tableBody.innerHTML = '';
    let grandTotal = 0;

    const sortedSummaries = Object.values(summaryMap).sort((a, b) => a.name.localeCompare(b.name));

    if (sortedSummaries.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #888;">No records found.</td></tr>`;
        totalDueDisplay.innerHTML = formatCurrency(0);
        return;
    }

    sortedSummaries.forEach(s => {
        grandTotal += s.netDue;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${s.name}</strong></td>
            <td><span class="badge ${s.role === 'Mason' ? 'badge-primary' : 'badge-secondary'}">${s.role}</span></td>
            <td>${s.days}</td>
            <td>${formatCurrency(s.totalWage)}</td>
            <td>${formatCurrency(s.totalOt)} <small class="text-muted">(${s.totalOtHours} hrs)</small></td>
            <td style="color: #e74c3c;">${formatCurrency(s.totalAdvance)}</td>
            <td style="font-weight: bold; color: ${s.netDue >= 0 ? '#27ae60' : '#c0392b'};">${formatCurrency(s.netDue)}</td>
            <td>
                <button class="icon-btn btn-info" onclick="openHistoryModal('${s.name.replace(/'/g, "\\'")}')" title="View History">
                    <i class="fa-solid fa-eye"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    totalDueDisplay.innerHTML = formatCurrency(grandTotal);
};

// Add Record
salaryForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const labourVal = labourNameSelect.value;
    const siteVal = siteNameSelect.value;

    if (!labourVal || labourVal === '__NEW__') {
        alert("Please select a valid Labour Name");
        return;
    }
    if (!siteVal || siteVal === '__NEW__') {
        alert("Please select a valid Site Name");
        return;
    }

    const newRecord = {
        id: Date.now(),
        date: document.getElementById('entryDate').value,
        labourName: labourVal,
        role: document.getElementById('role').value,
        siteName: siteVal,
        salary: parseFloat(document.getElementById('salary').value) || 0,
        otHours: parseFloat(document.getElementById('otHours').value) || 0,
        otRate: parseFloat(document.getElementById('otRate').value) || 0,
        advance: parseFloat(document.getElementById('advance').value) || 0
    };

    records.push(newRecord);
    saveData();

    // Reset form Logic
    const currentDate = document.getElementById('entryDate').value;
    salaryForm.reset();
    document.getElementById('entryDate').value = currentDate;

    // Restore Selects to the selected value (optimistic UX for sequential entry)
    updateSelects(); // Updates list if new name was added
    labourNameSelect.value = labourVal; // Keep same labour selected? Maybe not.
    // Reset select to default
    labourNameSelect.value = "";
    siteNameSelect.value = ""; // Or keep site? Usually site is same.
    // Let's keep Site selected for convenience
    // Check if siteVal is in options (it should be)
    siteNameSelect.value = siteVal;

    updateMonthFilterOptions();
    renderTable();
    showNotification('Entry saved successfully!');
});

// History Modal Logic
window.openHistoryModal = (name) => {
    currentHistoryName = name;
    historyModalTitle.innerText = `History: ${name}`;
    historyModal.style.display = 'flex';
    renderHistoryTable();
};

const renderHistoryTable = () => {
    if (!currentHistoryName) return;

    const employeeRecords = records.filter(r => r.labourName === currentHistoryName)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    historyTableBody.innerHTML = '';

    employeeRecords.forEach(r => {
        const due = calculateDue(r.salary, r.otHours, r.otRate, r.advance);
        const otAmt = (r.otHours * r.otRate);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${r.date}<br><small>${r.siteName}</small></td>
            <td>${formatCurrency(r.salary)}</td>
            <td>${formatCurrency(otAmt)}<br><small>${r.otHours}h @ ${r.otRate}</small></td>
            <td style="color: #e74c3c;">${formatCurrency(r.advance)}</td>
            <td style="font-weight: bold;">${formatCurrency(due)}</td>
            <td>
                <button class="icon-btn edit-btn" onclick="openEditModal(${r.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="icon-btn delete-btn" onclick="deleteRecord(${r.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        historyTableBody.appendChild(tr);
    });
};

// Edit Logic
window.openEditModal = (id) => {
    const record = records.find(r => r.id === id);
    if (!record) return;

    document.getElementById('editId').value = id;
    document.getElementById('editEntryDate').value = record.date;
    document.getElementById('editLabourName').value = record.labourName;
    document.getElementById('editRole').value = record.role;
    document.getElementById('editSiteName').value = record.siteName;
    document.getElementById('editSalary').value = record.salary;
    document.getElementById('editOtHours').value = record.otHours;
    document.getElementById('editOtRate').value = record.otRate;
    document.getElementById('editAdvance').value = record.advance;

    editModal.style.display = 'flex';
};

editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = parseInt(document.getElementById('editId').value) || parseFloat(document.getElementById('editId').value);
    const index = records.findIndex(r => r.id === id);

    if (index !== -1) {
        records[index] = {
            ...records[index],
            date: document.getElementById('editEntryDate').value,
            labourName: document.getElementById('editLabourName').value.trim(),
            role: document.getElementById('editRole').value,
            siteName: document.getElementById('editSiteName').value.trim(),
            salary: parseFloat(document.getElementById('editSalary').value) || 0,
            otHours: parseFloat(document.getElementById('editOtHours').value) || 0,
            otRate: parseFloat(document.getElementById('editOtRate').value) || 0,
            advance: parseFloat(document.getElementById('editAdvance').value) || 0
        };

        saveData();
        updateSelects(); // Name might have changed
        renderTable();
        if (currentHistoryName && historyModal.style.display !== 'none') {
            renderHistoryTable();
        }

        closeEditModal.click();
        showNotification('Record updated!');
    }
});

// Delete Logic
window.deleteRecord = (id) => {
    if (confirm('Delete this entry?')) {
        records = records.filter(r => r.id !== id);
        saveData();
        updateSelects(); // Clean up unused names if needed? (Actually we keep them if they exist in other records, updateSelects handles set logic)
        renderTable();
        renderHistoryTable();
        showNotification('Entry deleted', 'error');

        if (records.filter(r => r.labourName === currentHistoryName).length === 0) {
            closeHistoryModal.click();
        }
    }
};

// Persistence
function saveData() {
    localStorage.setItem('nrrSalaryRecords', JSON.stringify(records));
}

// Helpers
monthFilter.addEventListener('change', renderTable);
searchInput.addEventListener('input', renderTable);
clearBtn.addEventListener('click', () => {
    const d = document.getElementById('entryDate').value;
    salaryForm.reset();
    document.getElementById('entryDate').value = d;
});
closeHistoryModal.onclick = () => historyModal.style.display = 'none';
closeEditModal.onclick = () => editModal.style.display = 'none';

window.onclick = (e) => {
    if (e.target == historyModal) historyModal.style.display = 'none';
    if (e.target == editModal) editModal.style.display = 'none';
};

exportBtn.addEventListener('click', () => {
    if (records.length === 0) { alert("No data"); return; }
    let csv = "Date,Name,Role,Site,Wage,OT Hrs,OT Rate,Total OT,Advance,Due\n";
    records.forEach(r => {
        const otAmt = r.otHours * r.otRate;
        const due = calculateDue(r.salary, r.otHours, r.otRate, r.advance);
        csv += `${r.date},${r.labourName},${r.role},${r.siteName},${r.salary},${r.otHours},${r.otRate},${otAmt},${r.advance},${due}\n`;
    });

    const link = document.createElement("a");
    link.href = encodeURI("data:text/csv;charset=utf-8," + csv);
    link.download = "Salary_Report.csv";
    link.click();
});

function showNotification(msg, type = 'success') {
    const div = document.createElement('div');
    div.className = `notification ${type}`;
    div.style.cssText = `position:fixed;bottom:20px;right:20px;padding:15px 25px;background:${type == 'success' ? '#27ae60' : '#c0392b'};color:white;border-radius:5px;box-shadow:0 2px 10px rgba(0,0,0,0.2);z-index:9999;animation:slideIn 0.5s`;
    div.innerText = msg;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// PWA Install Logic
let deferredPrompt;
const installAppItem = document.getElementById('installAppItem');
const installAppBtn = document.getElementById('installAppBtn');

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Update UI notify the user they can install the PWA
    if (installAppItem) installAppItem.style.display = 'block';
});

if (installAppBtn) {
    installAppBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        // Hide the app provided install promotion
        if (installAppItem) installAppItem.style.display = 'none';
        // Show the install prompt
        if (deferredPrompt) {
            deferredPrompt.prompt();
            // Wait for the user to respond to the prompt
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User response to the install prompt: ${outcome}`);
            deferredPrompt = null;
        }
    });
}

window.addEventListener('appinstalled', () => {
    // Hide the app-provided install promotion
    if (installAppItem) installAppItem.style.display = 'none';
    deferredPrompt = null;
    console.log('PWA was installed');
});

// Start
init();
