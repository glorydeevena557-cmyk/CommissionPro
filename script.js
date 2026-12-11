// Save project data in browser
function saveData() {
    localStorage.setItem("commissionAgents", JSON.stringify(agents));
    localStorage.setItem("pendingPayout", pendingPayout);
    localStorage.setItem("paidCommission", paidCommission);
    localStorage.setItem("paymentHistory", JSON.stringify(paymentHistory));
}

// Load saved project data
function loadData() {
    const savedAgents = localStorage.getItem("commissionAgents");
    const savedPending = localStorage.getItem("pendingPayout");
    const savedPaid = localStorage.getItem("paidCommission");

    if (savedAgents !== null) {
        try {
            const parsed = JSON.parse(savedAgents);

            if (Array.isArray(parsed)) {
                agents = parsed;
                nextId = Math.max(0, ...agents.map(a => Number(a.id) || 0)) + 1;
            }
        } catch {
            console.log("Saved agent data could not be loaded.");
        }
    }

    if (savedPending !== null && Number.isFinite(Number(savedPending))) {
        pendingPayout = Number(savedPending);
    }

    if (savedPaid !== null && Number.isFinite(Number(savedPaid))) {
        paidCommission = Number(savedPaid);
    }
        const savedHistory = localStorage.getItem("paymentHistory");

if (savedHistory !== null) {
    try {
        paymentHistory = JSON.parse(savedHistory);
    } catch {
        paymentHistory = [];
    }
}
    }
let agents = [
    { id: 1, name: "Rahul Sharma", sales: 200000, commission: 20000 },
    { id: 2, name: "Priya Reddy", sales: 150000, commission: 15000 },
    { id: 3, name: "Arjun Kumar", sales: 100000, commission: 10000 }
];

let nextId = 4;
let pendingPayout = 12000;
let paidCommission = 33000;
let commissionChart = null;
let paymentHistory = [];

function formatRupees(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Update dashboard numbers

function updateDashboard() {
    const totalCommission = agents.reduce(
        (sum, agent) => sum + agent.commission, 0
    );

    document.getElementById("totalAgents").textContent = agents.length;
    document.getElementById("totalCommission").textContent =
        formatRupees(totalCommission);

    document.getElementById("pendingPayouts").textContent =
        formatRupees(pendingPayout);

    document.getElementById("paidCommission").textContent =
        formatRupees(paidCommission);

    document.getElementById("payoutAmount").textContent =
        formatRupees(pendingPayout);
}

// Display agents

function displayAgents(list = agents) {
    const table = document.getElementById("agentTable");

    if (list.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5">No agents found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = list.map(agent => `
        <tr>
            <td>${escapeHTML(agent.name)}</td>
            <td>${formatRupees(agent.sales)}</td>
            <td>${formatRupees(agent.commission)}</td>
            <td><span class="status">Active</span></td>
            <td>
                <button class="edit-btn"
                    onclick="editAgent(${agent.id})">Edit</button>
                <button class="delete-btn"
                    onclick="deleteAgent(${agent.id})">Delete</button>
            </td>
        </tr>
    `).join("");

    updateChart();
}

// Add agent

function addAgent() {
    const name = prompt("Enter Agent Name:");

    if (!name || !name.trim()) return;

    const sales = Number(prompt("Enter Sales Amount:", "0"));

    if (!Number.isFinite(sales) || sales < 0) {
        alert("Please enter a valid sales amount.");
        return;
    }

    const commission = sales * 0.10;

    agents.push({
        id: nextId++,
        name: name.trim(),
        sales: sales,
        commission: commission
    });

    displayAgents();
    updateDashboard();
    saveData();

    alert("Agent added successfully!");
}

// Edit agent

function editAgent(id) {
    const agent = agents.find(item => item.id === id);

    if (!agent) return;

    const newName = prompt("Edit Agent Name:", agent.name);

    if (newName === null || !newName.trim()) return;

    const newSales = Number(
        prompt("Edit Sales Amount:", agent.sales)
    );

    if (!Number.isFinite(newSales) || newSales < 0) {
        alert("Enter a valid sales amount.");
        return;
    }

    const newCommission = Number(
        prompt("Edit Commission Amount:", agent.commission)
    );

    if (!Number.isFinite(newCommission) || newCommission < 0) {
        alert("Enter a valid commission amount.");
        return;
    }

    agent.name = newName.trim();
    agent.sales = newSales;
    agent.commission = newCommission;

    displayAgents();
    updateDashboard();
    saveData();

    alert("Agent updated successfully!");
}

// Delete agent

function deleteAgent(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this agent?"
    );

    if (!confirmed) return;

    agents = agents.filter(agent => agent.id !== id);

    displayAgents();
    updateDashboard();
    saveData();

    alert("Agent deleted successfully!");
}

// Search agents

function searchAgents() {
    const searchValue = document
        .getElementById("searchAgent")
        .value.toLowerCase()
        .trim();

    const filteredAgents = agents.filter(agent =>
        agent.name.toLowerCase().includes(searchValue)
    );

    displayAgents(filteredAgents);
}

// Commission calculator

function calculateCommission() {
    const name = document.getElementById("agentName").value.trim();
    const sales = Number(document.getElementById("salesAmount").value);
    const rate = Number(document.getElementById("rate").value);

    if (
        !name ||
        !Number.isFinite(sales) ||
        !Number.isFinite(rate) ||
        sales <= 0 ||
        rate < 0 ||
        rate > 100
    ) {
        alert("Please enter valid agent details.");
        return;
    }

    const commission = sales * rate / 100;

    document.getElementById("result").textContent =
        "Commission for " + name + ": " + formatRupees(commission);
}

// Mark payout as paid

function markPaid() {
    if (pendingPayout <= 0) {
        alert("No pending payout available.");
        return;
    }

    const confirmed = confirm(
        "Mark " + formatRupees(pendingPayout) + " as paid?"
    );

    if (!confirmed) return;

    paidCommission += pendingPayout;
    pendingPayout = 0;

    updateDashboard();
    saveData();

    document.getElementById("paymentStatus").textContent =
        "Payment Status: Paid";

    alert("Payout marked as paid successfully!");
}

// Commission chart

function updateChart() {
    const canvas = document.getElementById("commissionChart");

    if (!canvas || typeof Chart === "undefined") return;

    const labels = agents.map(agent => agent.name);
    const values = agents.map(agent => agent.commission);

    if (commissionChart) {
        commissionChart.data.labels = labels;
        commissionChart.data.datasets[0].data = values;
        commissionChart.update();
        return;
    }

    commissionChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Commission (₹)",
                data: values,
                backgroundColor: "#d97706",
                borderRadius: 8,
                barThickness: 35
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Start application

loadData();
displayAgents();
updateDashboard();

// Login Function
function loginUser() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (email === "admin@gmail.com" && password === "admin123") {
        document.getElementById("loginPage").style.display = "none";
        alert("Login Successful!");
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid email or password!";
    }
}