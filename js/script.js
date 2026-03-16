'use strict'
console.log("Hello <3!!");

let transactions = [
    {
        id: 1,
        date: "2025-01-15",
        amount: 2645,
        status: "Success",
        type: "income",
        category: "Salary",
        description: "Month Salary",
    },
    {
        id: 2,
        date: "2025-01-10",
        amount: -947.5,
        status: "Success",
        type: "expense",
        category: "Subscription",
        description: "HBO",
    },
    {
        id: 3,
        date: "2025-01-08",
        amount: -947.5,
        status: "Success",
        type: "expense",
        category: "Investment",
        description: "Market",
    },
];

let nextId = 4;
let monthlyIncome = 0;
let monthlyExpenses = 0;
let currentSort = "date";
let sortDirection = "recent";
let currentFilter = "all";

function calculateTotals() {
    monthlyIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    monthlyExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
}

function generateId() {
    return nextId++;
}

const today = new Date().toISOString().split('T')[0];
const formattedToday = new Date(today + "T00:00:00").toLocaleDateString(
    'en-Us',
    {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }
);
let divDate = document.querySelector('.date-picker');
divDate.innerHTML = `
    <i class="fas fa-calendar"></i>
    ${formattedToday}
`;
document.getElementById('incomeDate').value = today;
document.getElementById('expenseDate').value = today;


function toggleSort() {
    if (sortDirection === "recent") {
        sortDirection = "asc";
    }
    else if (sortDirection === "asc") {
        sortDirection = "desc";
    }
    else {
        sortDirection = "recent";
    }
    updateTransactionsTable();
}

function sortTransactions() {
    if (currentSort === "date") {
        transactions.sort((a, b) => {
            return sortDirection === "desc"
                ? new Date(b.date) - new Date(a.date)
                : new Date(a.date) - new Date(b.date);
        });
    }

    if (currentSort === "amount") {
        transactions.sort((a, b) => {
            return sortDirection === "desc"
                ? Math.abs(b.amount) - Math.abs(a.amount)
                : Math.abs(a.amount) - Math.abs(b.amount);
        });
    }
    updateTransactionsTable();
}

function filterTransactions() {
    let filtered = transactions;

    if (currentFilter === "income") {
        filtered = transactions.filter(t => t.type === "income");
    }

    if (currentFilter === "expense") {
        filtered = transactions.filter(t => t.type === "expense");
    }

    renderFilteredTransactions(filtered);
}

function renderFilteredTransactions(data) {
    const tbody = document.querySelector('.transactions-table tbody');
    tbody.innerHTML = '';
    document.querySelector("#btn-filter").innerHTML = `
        <i class="fas fa-filter"></i>
        ${currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}
    `;

    data.slice(0, 10).forEach(transaction => {

        const row = document.createElement('tr');

        const formattedDate = new Date(transaction.date + "T00:00:00")
            .toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });

        const amountDisplay =
            transaction.amount > 0
                ? `+${transaction.amount.toLocaleString()}.00`
                : `-${Math.abs(transaction.amount).toLocaleString()}.00`;

        row.innerHTML = `
        <td>${formattedDate}</td>
        <td>${transaction.category}</td>
        <td style="color:${transaction.amount > 0 ? '#10b981' : '#ef4444'}">
            ${amountDisplay}
        </td>
        <td><span class="status-success">${transaction.status}</span></td>
        <td>
            <button class="action-btn"
            onclick="deleteTransaction(${transaction.id})">
            <i class="fa-solid fa-trash"></i>
            </button>
        </td>
        `;

        tbody.appendChild(row);
    });
}

function toggleFilter() {
    if (currentFilter === "all") {
        currentFilter = "income";
    } else if (currentFilter === "income") {
        currentFilter = "expense";
    } else {
        currentFilter = "all";
    }
    filterTransactions();
}

//Abrir los forms de add income y add expense
function openIncomeModal() {
    document.getElementById('incomeModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function openExpenseModal() {
    document.getElementById('expenseModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

//Cerrar los forms de add income y add expense
function closeModal(modalId) {
    //Este modalId fue enviado desde el html inline en la etiqueta del button con un onclick de closeModal('incomeModal') en la incomeModal y de closeModal('expenseModal') en la expenseModal.
    document.getElementById(modalId).style.display = 'none';
    document.body.style.overflow = 'auto';

    if (modalId === 'incomeModal') {
        document.getElementById('incomeForm').reset();
        document.getElementById('incomeDate').value = today;
    } else {
        document.getElementById('expenseForm').reset();
        document.getElementById('expenseDate').value = today;
    }
}

window.onclick = function (event) {
    const incomeModal = document.getElementById('incomeModal');
    const expenseModal = document.getElementById('expenseModal');
    if (event.target === incomeModal) {
        closeModal('incomeModal');
    }
    if (event.target === expenseModal) {
        closeModal('expenseModal');
    }
}

//Añadir Incomes
function addIncome() {
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const category = document.getElementById('incomeCategory').value;
    const description = document.getElementById('incomeDescription').value;
    const date = document.getElementById('incomeDate').value;

    if (amount === '' || isNaN(amount) || !category || !date) {
        alert('Please fill in all required fields :)');
        return
    }

    const newTransaction = {
        id: generateId(),
        date: date,
        category: category.charAt(0).toUpperCase() + category.slice(1),
        amount: amount,
        status: 'Success',
        type: 'income',
        description: description,
    }

    transactions.unshift(newTransaction);
    //unshift() agrega al inicio del array.
    saveToLocalStorage();

    monthlyIncome += amount;
    updateDashboard();
    updateTransactionsTable();

    closeModal('incomeModal');
    showNotification('Income added succesfully', 'success');
}

//Añadir Expenses
function addExpense() {
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const description = document.getElementById('expenseDescription').value;
    const date = document.getElementById('expenseDate').value;

    if (amount === '' || isNaN(amount) || !category || !date) {
        alert('Please fill in all required fields :)');
        return
    }

    const newTransaction = {
        id: generateId(),
        date: date,
        category: category.charAt(0).toUpperCase() + category.slice(1),
        amount: -amount,
        status: 'Success',
        type: 'expense',
        description: description,
    }

    transactions.unshift(newTransaction);
    saveToLocalStorage();

    monthlyExpenses += amount;
    updateDashboard();
    updateTransactionsTable();

    closeModal('expenseModal');
    showNotification('Expense added succesfully', 'success');
}

//Renderizar el Dahsboard
function updateDashboard() {
    calculateTotals();
    document.querySelector('.income-amount').textContent = `${monthlyIncome.toLocaleString()}.00`;
    document.querySelector('.expense-amount').textContent = `${monthlyExpenses.toLocaleString()}.00`;

    let spendingLimit = 12645;
    const usedAmount = monthlyExpenses;
    const percentage = (usedAmount / spendingLimit) * 100;
    document.querySelector('.spending-limit').textContent = `${(spendingLimit - usedAmount).toLocaleString()}.00`;
    document.querySelector('.progress-fill').style.width = `${Math.min(percentage, 100)}%`;

    renderOverviewChart();
    renderExpensesBreakdown();
}

//Renderizar las actualizaciones en la Tabla de transacciones
function updateTransactionsTable() {
    const tbody = document.querySelector('.transactions-table tbody');
    tbody.innerHTML = '';
    document.querySelector("#btn-sort").innerHTML = `
        <i class="fas fa-sort"></i>
        ${sortDirection.charAt(0).toUpperCase() + sortDirection.slice(1)}
    `;

    let data = [...transactions];

    if (sortDirection === "asc") {
        data.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    if (sortDirection === "desc") {
        data.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    const recentTransactions = data.slice(0, 10);

    recentTransactions.forEach((transaction) => {
        const row = document.createElement('tr');
        const formattedDate = new Date(transaction.date + "T00:00:00").toLocaleDateString(
            'en-Us',
            {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }
        );
        const amountDisplay = transaction.amount > 0 ? `+${transaction.amount.toLocaleString()}.00` : `-${Math.abs(transaction.amount).toLocaleString()}.00`;

        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${transaction.category}</td>
            <td style="color: ${transaction.amount > 0 ? '#10b981' : '#ef4444'}">${amountDisplay}</td>
            <td><span class="status-success">${transaction.status}</span></td>
            <td style="padding:0 1.5rem;">
                <button class="action-btn" onclick="deleteTransaction(${transaction.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

//Generador de notificaciones
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 2rem;
        right: 2rem;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1001;
        animation: slideInRight 0.3s ease;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

//Agregar los estilos de las notificaciones a una etiqueta style en el html
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight{
        from {transform: translateX(100%); opacity: 0;}
        to {transform: translateX(0); opacity: 1;}
    }

    @keyframes slideOutRight{
        from {transform: translateX(0); opacity: 1;}
        to {transform: translateX(100%); opacity: 0;}
    }

    .chart-tooltip{
        position: absolute;
        top:-40px;
        left:50%;
        transform: translateX(-50%);
        background: white;
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        font-size: 0.75rem;
        white-space: nowrap;
    }
`;
document.head.appendChild(style);

//Gestión de LocalStorage : Guardar transacciones en LocalStorage.
function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

//Gestión de LocalStorage : Guardar transacciones de LocalStorage en el array transactions.
function loadFromLocalStorage() {
    const storedTransactions = localStorage.getItem('transactions');
    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions);

        //actualizar nextId correctamente
        nextId = transactions.length > 0
            ? Math.max(...transactions.map(t => t.id)) + 1
            : 1;
    }
}

//Gestión de LocalStorage : Eliminar transacciones en LocalStorage.
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);

    saveToLocalStorage();
    updateDashboard();
    updateTransactionsTable();

    showNotification('Transaction deleted', 'error');
}

function exportTransactions() {
    if (transactions.length === 0) {
        alert("No transactions to export");
        return;
    }

    const headers = ["Date", "Category", "Amount", "Type", "Description"];
    const rows = transactions.map(t => [
        t.date,
        t.category,
        t.amount,
        t.type,
        t.description
    ]);

    const csvContent = [
        headers.join(","),
        ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();

    URL.revokeObjectURL(url);
}

//Gestión del Overview
function getMonthlyData() {
    //Creamos un array months con 12 elementos cada uno con un objeto js de dos elementos income y expense.
    const months = Array(12).fill(null).map(() => ({
        income: 0,
        expense: 0
    }));

    //Recorremos el array transactions y por cada objeto del array creamos una variable month que va a tener el número del mes del objeto de transactions que estemos recorriendo.
    transactions.forEach(transaction => {
        const month = new Date(transaction.date + "T00:00:00").getMonth();

        //Si el type del objeto de transactions que estamos recorriendo es income, entonces tomamos el objeto del array months que tenga la posición del número del mes del objeto del array transaction que estamos recorriendo y accedemos a su propiedad income y le vamos sumando todos los valores de amount de ese objeto de transaction que tiene ese mes. Si es de type expense pues se lo sumanos a la propiedad expense del mes del objeto del array que estamos recorriendo en el array de months. 
        if (transaction.type === 'income') {
            months[month].income += transaction.amount;
        } else {
            months[month].expense += Math.abs(transaction.amount);
        }
    });
    return months;
}

//Función para agrupar los expenses por categoria
function getExpensesByCategory() {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categories = {};

    expenses.forEach(expense => {
        const category = expense.category;

        if (!categories[category]) {
            categories[category] = 0;
        }

        categories[category] += Math.abs(expense.amount);
    });
    return categories;
}

//Función para agregar color por categorias
function getCategoryColor(category) {
    const colors = {
        Food: "#10b981",
        Utilities: "#3b82f6",
        Transport: "#8b5cf6",
        Shopping: "#f59e0b",
        Entertainment: "#ef4444"
    }
    return colors[category] || "#6b7280";
}


//Función para renderizar la card de All Expenses
function renderExpensesBreakdown() {
    const periods = calculateExpensePeriods();

    const values = document.querySelectorAll('.period-values span');

    values[0].textContent = `$${periods.daily.toLocaleString()}`;
    values[1].textContent = `$${periods.weekly.toLocaleString()}`;
    values[2].textContent = `$${periods.monthly.toLocaleString()}`;

    const totalExpenses = Math.abs(
        transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0)
    );

    const categories = getExpensesByCategory();

    const totalExpensesElement = document.querySelector('.total-expenses');
    const categoriesContainer = document.querySelector('.expense-categories ul');

    totalExpensesElement.textContent = `$${totalExpenses.toLocaleString()}`;
    categoriesContainer.innerHTML = '';

    Object.entries(categories).forEach(([category, value]) => {
        const li = document.createElement('li');
        li.classList.add('expense-category');

        li.innerHTML = `
            <div class="category-info">
                <div class="category-dot" style="background:${getCategoryColor(category)}"></div>
                <span>${category}</span>
            </div>
            <span>$${value.toLocaleString()}</span>
        `;

        categoriesContainer.appendChild(li);
    });

    const colorBar = document.querySelector('.color-bar');
    colorBar.innerHTML = '';

    Object.entries(categories).forEach(([category, value]) => {
        const percentage = (value / totalExpenses) * 100;
        const segment = document.createElement('div');

        segment.style.width = `${percentage}%`;
        segment.style.height = '100%';

        segment.style.background = getCategoryColor(category);
        colorBar.appendChild(segment);
    });
}


const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function renderOverviewChart() {
    const monthlyData = getMonthlyData();
    const chartContainer = document.querySelector('.chart-container');

    chartContainer.innerHTML = '';

    monthlyData.forEach((month, index) => {
        const bar = document.createElement('div');
        bar.classList.add('chart-bar');

        const incomeHeight = month.income / 20;
        const expenseHeight = month.expense / 20;

        bar.innerHTML = `
            <div class="chart chart-bar-income" style="height: ${incomeHeight}px;"></div>
            <div class="chart chart-bar-expense" style="height: ${expenseHeight}px;"></div>
        `;

        //Eventos Hover
        bar.addEventListener('mouseenter', () => {
            bar.classList.add('active');

            const tooltip = document.createElement('div');
            tooltip.classList.add('chart-tooltip');

            tooltip.innerHTML = `
                <div style="font-weight:600;">
                    ${monthNames[index]} 2025
                </div>
                <div style="color: #10b981;">
                    Income: $${month.income.toLocaleString()}
                </div>
                <div style="color: #ea580c;">
                    Expenses: $${month.expense.toLocaleString()}
                </div>
            `;

            bar.appendChild(tooltip);
        });

        bar.addEventListener('mouseleave', () => {
            bar.classList.remove('active');

            const tooltip = bar.querySelector('.chart-tooltip');
            if (tooltip) {
                tooltip.remove();
            }
        });

        chartContainer.appendChild(bar);
    });
}

function calculateExpensePeriods() {
    const today = new Date();
    //Creamos un objeto fecha con la fecha del día de hoy.

    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    //Guardamos la fecha del día de hoy programado con la hora 0.

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    //Aquí restamos al día del mes en el que estamos los días que han pasado de la semana desde el domingo, que sería el día 0, para que nos de el día que inició la semana, es decir, el día desde domingo.

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    //Aquí configuramos una fecha con el año en el que estamos, el mes en el que estamos y el día 1.

    let daily = 0;
    let weekly = 0;
    let monthly = 0;

    transactions.forEach(t => {
        if (t.type !== 'expense') return;

        const date = new Date(t.date + "T00:00:00");
        //Aquí tomamos la fecha de las transacciones que se han hecho y la programamos a la hora 0 de ese día.
        const amount = Math.abs(t.amount);

        if (date >= startOfDay) {
            //Si la fecha de la transacción es mayor al día de hoy, pues se hizo hoy.
            daily += amount;
        }

        if (date >= startOfWeek) {
            //Si la fecha de la transacción es mayor al inicio de la semana, pues se hizo esta semana.
            weekly += amount;
        }

        if (date >= startOfMonth) {
            //Si la fecha de la transacción es mayor al inicio del mes, pues se hizo este mes.
            monthly += amount;
        }
    });
    return { daily, weekly, monthly };
}

//Renderizar el documento.
document.addEventListener('DOMContentLoaded', function () {
    loadFromLocalStorage();
    updateDashboard();
    updateTransactionsTable();
});




