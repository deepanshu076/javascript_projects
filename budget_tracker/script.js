// Budget Tracker Application

// Default Categories
const DEFAULT_CATEGORIES = [
    // Income Categories
    { id: 'income_salary', name: 'Salary', type: 'income', color: '#10b981', icon: 'money-bill-wave', budget: 0 },
    { id: 'income_freelance', name: 'Freelance', type: 'income', color: '#34d399', icon: 'laptop-code', budget: 0 },
    { id: 'income_investment', name: 'Investment', type: 'income', color: '#06D6A0', icon: 'chart-line', budget: 0 },
    { id: 'income_other', name: 'Other Income', type: 'income', color: '#118AB2', icon: 'coins', budget: 0 },
    
    // Expense Categories
    { id: 'expense_groceries', name: 'Groceries', type: 'expense', color: '#FF6B6B', icon: 'shopping-cart', budget: 500 },
    { id: 'expense_rent', name: 'Rent/Mortgage', type: 'expense', color: '#7209B7', icon: 'home', budget: 1500 },
    { id: 'expense_transportation', name: 'Transportation', type: 'expense', color: '#118AB2', icon: 'car', budget: 300 },
    { id: 'expense_utilities', name: 'Utilities', type: 'expense', color: '#FFD166', icon: 'bolt', budget: 200 },
    { id: 'expense_entertainment', name: 'Entertainment', type: 'expense', color: '#F72585', icon: 'film', budget: 200 },
    { id: 'expense_dining', name: 'Dining Out', type: 'expense', color: '#EF476F', icon: 'utensils', budget: 150 },
    { id: 'expense_healthcare', name: 'Healthcare', type: 'expense', color: '#06D6A0', icon: 'heartbeat', budget: 100 },
    { id: 'expense_shopping', name: 'Shopping', type: 'expense', color: '#7209B7', icon: 'shopping-bag', budget: 200 },
    { id: 'expense_education', name: 'Education', type: 'expense', color: '#118AB2', icon: 'graduation-cap', budget: 100 },
    { id: 'expense_other', name: 'Other Expenses', type: 'expense', color: '#073B4C', icon: 'ellipsis-h', budget: 0 }
];

// Default Savings Goals
const DEFAULT_GOALS = [
    { 
        id: 'goal_emergency', 
        name: 'Emergency Fund', 
        target: 10000, 
        current: 2500, 
        deadline: '2024-12-31', 
        priority: 'high',
        color: '#EF476F'
    },
    { 
        id: 'goal_vacation', 
        name: 'Summer Vacation', 
        target: 3000, 
        current: 1200, 
        deadline: '2024-06-30', 
        priority: 'medium',
        color: '#118AB2'
    },
    { 
        id: 'goal_gadget', 
        name: 'New Laptop', 
        target: 1500, 
        current: 800, 
        deadline: '2024-03-31', 
        priority: 'low',
        color: '#FFD166'
    }
];

// Application State
const state = {
    transactions: [],
    categories: [],
    goals: [],
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    monthlySavings: 0,
    savingsRate: 0,
    lastMonthBalance: 0,
    balanceTrend: 0,
    theme: 'light',
    filters: {
        type: ['income', 'expense'],
        startDate: '',
        endDate: '',
        minAmount: '',
        maxAmount: '',
        category: '',
        search: ''
    },
    sortField: 'date',
    sortDirection: 'desc',
    currentPage: 1,
    itemsPerPage: 10
};

// Chart Instances
let expenseChart = null;
let trendChart = null;

// DOM Elements
const elements = {
    // Summary Cards
    currentBalance: document.getElementById('current-balance'),
    balanceTrend: document.getElementById('balance-trend'),
    totalIncome: document.getElementById('total-income'),
    incomeProgress: document.getElementById('income-progress'),
    incomeTarget: document.getElementById('income-target'),
    totalExpenses: document.getElementById('total-expenses'),
    expenseProgress: document.getElementById('expense-progress'),
    expenseTarget: document.getElementById('expense-target'),
    monthlySavings: document.getElementById('monthly-savings'),
    savingsRate: document.getElementById('savings-rate'),
    
    // Date
    currentDate: document.getElementById('current-date'),
    
    // Forms
    transactionForm: document.getElementById('transaction-form'),
    transactionAmount: document.getElementById('transaction-amount'),
    transactionCategory: document.getElementById('transaction-category'),
    transactionDescription: document.getElementById('transaction-description'),
    transactionDate: document.getElementById('transaction-date'),
    paymentMethod: document.getElementById('payment-method'),
    transactionTags: document.getElementById('transaction-tags'),
    typeButtons: document.querySelectorAll('.type-btn'),
    
    // Quick Add
    quickAddGrid: document.getElementById('quick-add-grid'),
    
    // Transactions Table
    transactionsBody: document.getElementById('transactions-body'),
    searchTransactions: document.getElementById('search-transactions'),
    showingCount: document.getElementById('showing-count'),
    totalCount: document.getElementById('total-count'),
    currentPage: document.getElementById('current-page'),
    prevPage: document.getElementById('prev-page'),
    nextPage: document.getElementById('next-page'),
    
    // Categories
    categoriesGrid: document.getElementById('categories-grid'),
    
    // Goals
    goalsList: document.getElementById('goals-list'),
    
    // Modals
    categoryModal: document.getElementById('category-modal'),
    goalModal: document.getElementById('goal-modal'),
    transactionModal: document.getElementById('transaction-modal'),
    
    // Theme Toggle
    themeToggle: document.getElementById('theme-toggle'),
    
    // Data Management
    exportDataBtn: document.getElementById('export-data-btn'),
    importDataBtn: document.getElementById('import-data-btn'),
    importFileInput: document.getElementById('import-file-input'),
    clearDataBtn: document.getElementById('clear-data-btn'),
    
    // Notification
    notification: document.getElementById('notification'),
    notificationIcon: document.getElementById('notification-icon'),
    notificationText: document.getElementById('notification-text')
};

// ============================================
// 1. INITIALIZATION
// ============================================

// Initialize application
function init() {
    // Load data from localStorage
    loadData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize UI
    initializeUI();
    
    // Calculate and update summary
    calculateSummary();
    
    // Update UI
    updateUI();
    
    // Initialize charts
    initializeCharts();
    
    // Show welcome notification
    showNotification('Welcome to BudgetTracker! Your data is stored locally in your browser.', 'success');
}

// Load data from localStorage
function loadData() {
    // Load transactions
    const savedTransactions = localStorage.getItem('budget_transactions');
    if (savedTransactions) {
        state.transactions = JSON.parse(savedTransactions).map(tx => ({
            ...tx,
            date: new Date(tx.date)
        }));
    }
    
    // Load categories
    const savedCategories = localStorage.getItem('budget_categories');
    state.categories = savedCategories ? JSON.parse(savedCategories) : [...DEFAULT_CATEGORIES];
    
    // Load goals
    const savedGoals = localStorage.getItem('budget_goals');
    state.goals = savedGoals ? JSON.parse(savedGoals) : [...DEFAULT_GOALS];
    
    // Load settings
    const savedTheme = localStorage.getItem('budget_theme');
    if (savedTheme) {
        state.theme = savedTheme;
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
    
    // Load last month's balance for trend calculation
    const savedLastMonth = localStorage.getItem('budget_last_month');
    if (savedLastMonth) {
        state.lastMonthBalance = parseFloat(savedLastMonth);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('budget_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('budget_categories', JSON.stringify(state.categories));
    localStorage.setItem('budget_goals', JSON.stringify(state.goals));
    localStorage.setItem('budget_theme', state.theme);
    localStorage.setItem('budget_last_month', state.lastMonthBalance.toString());
}

// Setup event listeners
function setupEventListeners() {
    // Transaction form
    elements.transactionForm.addEventListener('submit', handleAddTransaction);
    
    // Type toggle buttons
    elements.typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateCategoryOptions();
        });
    });
    
    // Date input - default to today
    elements.transactionDate.valueAsDate = new Date();
    
    // Search input
    elements.searchTransactions.addEventListener('input', () => {
        state.filters.search = elements.searchTransactions.value;
        state.currentPage = 1;
        updateTransactionsTable();
    });
    
    // Pagination
    elements.prevPage.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            updateTransactionsTable();
        }
    });
    
    elements.nextPage.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredTransactions().length / state.itemsPerPage);
        if (state.currentPage < totalPages) {
            state.currentPage++;
            updateTransactionsTable();
        }
    });
    
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Data management
    elements.exportDataBtn.addEventListener('click', exportData);
    elements.importDataBtn.addEventListener('click', () => elements.importFileInput.click());
    elements.importFileInput.addEventListener('change', importData);
    elements.clearDataBtn.addEventListener('click', confirmClearData);
    
    // Quick add buttons
    setupQuickAddButtons();
    
    // Modal close handlers
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Escape key to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
        }
    });
}

// Initialize UI components
function initializeUI() {
    // Update current date
    updateCurrentDate();
    
    // Update category options
    updateCategoryOptions();
    
    // Initialize quick add buttons
    initializeQuickAddButtons();
    
    // Initialize categories grid
    updateCategoriesGrid();
    
    // Initialize goals list
    updateGoalsList();
}

// Update current date display
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
}

// ============================================
// 2. TRANSACTION MANAGEMENT
// ============================================

// Handle add transaction form submission
function handleAddTransaction(e) {
    e.preventDefault();
    
    // Get form values
    const type = document.querySelector('.type-btn.active').dataset.type;
    const amount = parseFloat(elements.transactionAmount.value);
    const category = elements.transactionCategory.value;
    const description = elements.transactionDescription.value.trim();
    const date = elements.transactionDate.value;
    const paymentMethod = elements.paymentMethod.value;
    const tags = elements.transactionTags.value.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    // Validate
    if (!amount || amount <= 0) {
        showNotification('Please enter a valid amount', 'error');
        return;
    }
    
    if (!category) {
        showNotification('Please select a category', 'error');
        return;
    }
    
    if (!description) {
        showNotification('Please enter a description', 'error');
        return;
    }
    
    // Create transaction object
    const transaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: type,
        amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
        category: category,
        description: description,
        date: new Date(date),
        paymentMethod: paymentMethod,
        tags: tags,
        createdAt: new Date().toISOString()
    };
    
    // Add to state
    state.transactions.unshift(transaction);
    
    // Save to localStorage
    saveData();
    
    // Reset form
    elements.transactionForm.reset();
    elements.transactionDate.valueAsDate = new Date();
    document.querySelector('.type-btn[data-type="expense"]').click();
    
    // Update UI
    calculateSummary();
    updateUI();
    updateTransactionsTable();
    
    // Show success notification
    showNotification(`${type === 'income' ? 'Income' : 'Expense'} added successfully!`, 'success');
}

// Update category options based on selected type
function updateCategoryOptions() {
    const type = document.querySelector('.type-btn.active').dataset.type;
    const categories = state.categories.filter(cat => cat.type === type);
    
    elements.transactionCategory.innerHTML = '';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        elements.transactionCategory.appendChild(option);
    });
    
    // Add default option
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = `Select ${type} category...`;
    defaultOption.disabled = true;
    defaultOption.selected = true;
    elements.transactionCategory.prepend(defaultOption);
}

// Initialize quick add buttons
function initializeQuickAddButtons() {
    const quickAmounts = [5, 10, 20, 50, 100, 200];
    const descriptions = ['Coffee', 'Lunch', 'Groceries', 'Gas', 'Entertainment', 'Snacks'];
    
    elements.quickAddGrid.innerHTML = '';
    
    quickAmounts.forEach((amount, index) => {
        const button = document.createElement('button');
        button.className = 'quick-add-btn expense';
        button.innerHTML = `
            <div class="quick-amount">$${amount}</div>
            <div class="quick-desc">${descriptions[index] || 'Quick Add'}</div>
        `;
        button.addEventListener('click', () => {
            elements.transactionAmount.value = amount;
            elements.transactionDescription.value = descriptions[index] || 'Quick Expense';
            document.querySelector('.type-btn[data-type="expense"]').click();
        });
        elements.quickAddGrid.appendChild(button);
    });
}

// Setup quick add buttons
function setupQuickAddButtons() {
    // This will be populated with more functionality
}

// ============================================
// 3. SUMMARY CALCULATIONS
// ============================================

// Calculate all summary values
function calculateSummary() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Filter transactions for current month
    const currentMonthTransactions = state.transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate.getMonth() === currentMonth && 
               txDate.getFullYear() === currentYear;
    });
    
    // Calculate totals
    state.totalIncome = currentMonthTransactions
        .filter(tx => tx.type === 'income')
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    state.totalExpenses = currentMonthTransactions
        .filter(tx => tx.type === 'expense')
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    // Calculate balance and savings
    state.currentBalance = state.totalIncome - state.totalExpenses;
    state.monthlySavings = Math.max(0, state.currentBalance);
    state.savingsRate = state.totalIncome > 0 ? 
        (state.monthlySavings / state.totalIncome) * 100 : 0;
    
    // Calculate trend (vs last month)
    calculateTrend();
}

// Calculate trend vs last month
function calculateTrend() {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    const lastMonthTransactions = state.transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate.getMonth() === lastMonth.getMonth() && 
               txDate.getFullYear() === lastMonth.getFullYear();
    });
    
    const lastMonthIncome = lastMonthTransactions
        .filter(tx => tx.type === 'income')
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    const lastMonthExpenses = lastMonthTransactions
        .filter(tx => tx.type === 'expense')
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    
    const lastMonthBalance = lastMonthIncome - lastMonthExpenses;
    state.lastMonthBalance = lastMonthBalance;
    
    if (lastMonthBalance !== 0) {
        state.balanceTrend = ((state.currentBalance - lastMonthBalance) / Math.abs(lastMonthBalance)) * 100;
    } else {
        state.balanceTrend = state.currentBalance > 0 ? 100 : -100;
    }
}

// ============================================
// 4. UI UPDATES
// ============================================

// Update all UI components
function updateUI() {
    // Update summary cards
    updateSummaryCards();
    
    // Update charts
    updateCharts();
    
    // Update categories grid
    updateCategoriesGrid();
    
    // Update goals list
    updateGoalsList();
}

// Update summary cards
function updateSummaryCards() {
    // Format currency
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    });
    
    // Update balance
    elements.currentBalance.textContent = formatter.format(state.currentBalance);
    
    // Update trend
    const trendEl = elements.balanceTrend;
    trendEl.textContent = `${state.balanceTrend >= 0 ? '+' : ''}${state.balanceTrend.toFixed(1)}%`;
    trendEl.className = `trend ${state.balanceTrend >= 0 ? 'positive' : 'negative'}`;
    trendEl.innerHTML = `${state.balanceTrend >= 0 ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>'} ${Math.abs(state.balanceTrend).toFixed(1)}%`;
    
    // Update income
    elements.totalIncome.textContent = formatter.format(state.totalIncome);
    
    // Update income progress (based on budget categories)
    const incomeCategories = state.categories.filter(c => c.type === 'income');
    const totalIncomeBudget = incomeCategories.reduce((sum, cat) => sum + cat.budget, 0);
    const incomeProgress = totalIncomeBudget > 0 ? 
        (state.totalIncome / totalIncomeBudget) * 100 : 0;
    elements.incomeProgress.style.width = `${Math.min(incomeProgress, 100)}%`;
    elements.incomeTarget.textContent = `Budget: ${formatter.format(totalIncomeBudget)}`;
    
    // Update expenses
    elements.totalExpenses.textContent = formatter.format(state.totalExpenses);
    
    // Update expense progress
    const expenseCategories = state.categories.filter(c => c.type === 'expense');
    const totalExpenseBudget = expenseCategories.reduce((sum, cat) => sum + cat.budget, 0);
    const expenseProgress = totalExpenseBudget > 0 ? 
        (state.totalExpenses / totalExpenseBudget) * 100 : 0;
    elements.expenseProgress.style.width = `${Math.min(expenseProgress, 100)}%`;
    elements.expenseTarget.textContent = `Budget: ${formatter.format(totalExpenseBudget)}`;
    
    // Update savings
    elements.monthlySavings.textContent = formatter.format(state.monthlySavings);
    elements.savingsRate.textContent = `${state.savingsRate.toFixed(1)}% of income`;
}

// Update transactions table
function updateTransactionsTable() {
    const filteredTransactions = getFilteredTransactions();
    const totalTransactions = filteredTransactions.length;
    const totalPages = Math.ceil(totalTransactions / state.itemsPerPage);
    
    // Update pagination info
    elements.totalCount.textContent = totalTransactions;
    elements.currentPage.textContent = state.currentPage;
    
    // Calculate slice for current page
    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = startIndex + state.itemsPerPage;
    const pageTransactions = filteredTransactions.slice(startIndex, endIndex);
    elements.showingCount.textContent = pageTransactions.length;
    
    // Update pagination buttons
    elements.prevPage.disabled = state.currentPage === 1;
    elements.nextPage.disabled = state.currentPage === totalPages || totalPages === 0;
    
    // Clear table
    elements.transactionsBody.innerHTML = '';
    
    // Add transactions
    if (pageTransactions.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.className = 'empty-row';
        emptyRow.innerHTML = `
            <td colspan="6">
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No transactions found matching your criteria.</p>
                </div>
            </td>
        `;
        elements.transactionsBody.appendChild(emptyRow);
        return;
    }
    
    // Formatter for currency
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    });
    
    // Formatter for date
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric'
    });
    
    pageTransactions.forEach(transaction => {
        const category = state.categories.find(c => c.id === transaction.category) || 
                        { name: 'Uncategorized', color: '#6c757d', icon: 'question-circle' };
        
        const row = document.createElement('tr');
        
        // Format amount with sign
        const amount = Math.abs(transaction.amount);
        const amountFormatted = formatter.format(amount);
        const amountWithSign = transaction.type === 'income' ? 
            `+${amountFormatted}` : `-${amountFormatted}`;
        
        row.innerHTML = `
            <td>${dateFormatter.format(new Date(transaction.date))}</td>
            <td>
                <div class="transaction-desc">${transaction.description}</div>
                ${transaction.tags && transaction.tags.length > 0 ? 
                    `<div class="transaction-tags">
                        ${transaction.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>` : ''
                }
            </td>
            <td>
                <span class="category-tag" style="background-color: ${category.color}20; color: ${category.color};">
                    <i class="fas fa-${category.icon}"></i>
                    ${category.name}
                </span>
            </td>
            <td>
                <span class="payment-method">
                    <i class="fas fa-${getPaymentMethodIcon(transaction.paymentMethod)}"></i>
                    ${formatPaymentMethod(transaction.paymentMethod)}
                </span>
            </td>
            <td class="amount ${transaction.type}">${amountWithSign}</td>
            <td>
                <div class="table-actions">
                    <button class="edit-btn" data-id="${transaction.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" data-id="${transaction.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        elements.transactionsBody.appendChild(row);
    });
    
    // Add event listeners for edit/delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            editTransaction(id);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            deleteTransaction(id);
        });
    });
}

// Get filtered transactions based on current filters
function getFilteredTransactions() {
    let filtered = [...state.transactions];
    
    // Filter by type
    if (state.filters.type.length < 2) {
        filtered = filtered.filter(tx => state.filters.type.includes(tx.type));
    }
    
    // Filter by search
    if (state.filters.search) {
        const searchTerm = state.filters.search.toLowerCase();
        filtered = filtered.filter(tx => 
            tx.description.toLowerCase().includes(searchTerm) ||
            tx.category.toLowerCase().includes(searchTerm) ||
            (tx.tags && tx.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
    }
    
    // Filter by date range
    if (state.filters.startDate) {
        const startDate = new Date(state.filters.startDate);
        filtered = filtered.filter(tx => new Date(tx.date) >= startDate);
    }
    
    if (state.filters.endDate) {
        const endDate = new Date(state.filters.endDate);
        filtered = filtered.filter(tx => new Date(tx.date) <= endDate);
    }
    
    // Filter by amount range
    if (state.filters.minAmount) {
        filtered = filtered.filter(tx => Math.abs(tx.amount) >= parseFloat(state.filters.minAmount));
    }
    
    if (state.filters.maxAmount) {
        filtered = filtered.filter(tx => Math.abs(tx.amount) <= parseFloat(state.filters.maxAmount));
    }
    
    // Sort
    filtered.sort((a, b) => {
        const aValue = a[state.sortField];
        const bValue = b[state.sortField];
        
        if (typeof aValue === 'string') {
            return state.sortDirection === 'asc' ? 
                aValue.localeCompare(bValue) : 
                bValue.localeCompare(aValue);
        } else {
            return state.sortDirection === 'asc' ? 
                aValue - bValue : 
                bValue - aValue;
        }
    });
    
    return filtered;
}

// Get payment method icon
function getPaymentMethodIcon(method) {
    const icons = {
        'cash': 'money-bill',
        'credit_card': 'credit-card',
        'debit_card': 'credit-card',
        'bank_transfer': 'university',
        'digital_wallet': 'mobile-alt',
        'other': 'ellipsis-h'
    };
    return icons[method] || 'ellipsis-h';
}

// Format payment method
function formatPaymentMethod(method) {
    const names = {
        'cash': 'Cash',
        'credit_card': 'Credit Card',
        'debit_card': 'Debit Card',
        'bank_transfer': 'Bank Transfer',
        'digital_wallet': 'Digital Wallet',
        'other': 'Other'
    };
    return names[method] || method;
}

// ============================================
// 5. CHART MANAGEMENT
// ============================================

// Initialize charts
function initializeCharts() {
    initializeExpenseChart();
    initializeTrendChart();
}

// Initialize expense chart (pie/doughnut)
function initializeExpenseChart() {
    const ctx = document.getElementById('expense-chart').getContext('2d');
    
    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
                borderWidth: 2,
                borderColor: getComputedStyle(document.body).backgroundColor
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
    
    updateExpenseChart();
}

// Initialize trend chart (line)
function initializeTrendChart() {
    const ctx = document.getElementById('trend-chart').getContext('2d');
    
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Income',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Expenses',
                    data: [],
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary')
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'nearest'
            }
        }
    });
    
    updateTrendChart();
}

// Update expense chart
function updateExpenseChart() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get expense transactions for current month
    const monthExpenses = state.transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return tx.type === 'expense' && 
               txDate.getMonth() === currentMonth && 
               txDate.getFullYear() === currentYear;
    });
    
    // Group by category
    const categoryTotals = {};
    monthExpenses.forEach(tx => {
        const category = state.categories.find(c => c.id === tx.category);
        if (category) {
            if (!categoryTotals[category.name]) {
                categoryTotals[category.name] = {
                    amount: 0,
                    color: category.color
                };
            }
            categoryTotals[category.name].amount += Math.abs(tx.amount);
        }
    });
    
    // Convert to arrays for chart
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals).map(item => item.amount);
    const backgroundColors = Object.values(categoryTotals).map(item => item.color);
    
    // Sort by amount (largest first)
    const combined = labels.map((label, i) => ({
        label,
        data: data[i],
        color: backgroundColors[i]
    }));
    
    combined.sort((a, b) => b.data - a.data);
    
    // Update chart
    expenseChart.data.labels = combined.map(item => item.label);
    expenseChart.data.datasets[0].data = combined.map(item => item.data);
    expenseChart.data.datasets[0].backgroundColor = combined.map(item => item.color);
    expenseChart.update();
}

// Update trend chart
function updateTrendChart() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Get data for last 6 months
    const labels = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentYear, currentMonth - i, 1);
        const month = date.getMonth();
        const year = date.getFullYear();
        
        labels.push(`${months[month]} ${year}`);
        
        // Calculate totals for this month
        const monthTransactions = state.transactions.filter(tx => {
            const txDate = new Date(tx.date);
            return txDate.getMonth() === month && 
                   txDate.getFullYear() === year;
        });
        
        const monthIncome = monthTransactions
            .filter(tx => tx.type === 'income')
            .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
        
        const monthExpenses = monthTransactions
            .filter(tx => tx.type === 'expense')
            .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
        
        incomeData.push(monthIncome);
        expenseData.push(monthExpenses);
    }
    
    // Update chart
    trendChart.data.labels = labels;
    trendChart.data.datasets[0].data = incomeData;
    trendChart.data.datasets[1].data = expenseData;
    trendChart.update();
}

// Update all charts
function updateCharts() {
    updateExpenseChart();
    updateTrendChart();
}

// ============================================
// 6. CATEGORIES MANAGEMENT
// ============================================

// Update categories grid
function updateCategoriesGrid() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    elements.categoriesGrid.innerHTML = '';
    
    state.categories.forEach(category => {
        // Calculate category total for current month
        const categoryTransactions = state.transactions.filter(tx => {
            const txDate = new Date(tx.date);
            return tx.category === category.id && 
                   txDate.getMonth() === currentMonth && 
                   txDate.getFullYear() === currentYear;
        });
        
        const categoryTotal = categoryTransactions.reduce((sum, tx) => 
            sum + Math.abs(tx.amount), 0);
        
        // Calculate percentage of budget used
        const budgetPercentage = category.budget > 0 ? 
            (categoryTotal / category.budget) * 100 : 0;
        
        // Create category card
        const card = document.createElement('div');
        card.className = 'category-card';
        card.style.borderLeftColor = category.color;
        
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        });
        
        card.innerHTML = `
            <div class="category-header">
                <div class="category-icon" style="background-color: ${category.color};">
                    <i class="fas fa-${category.icon}"></i>
                </div>
                <div class="category-actions">
                    <button class="btn-icon-small edit-category" data-id="${category.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon-small delete-category" data-id="${category.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="category-name">${category.name}</div>
            <div class="category-type">${category.type === 'income' ? 'Income' : 'Expense'}</div>
            <div class="category-stats">
                <div class="category-amount">${formatter.format(categoryTotal)}</div>
                <div class="category-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(budgetPercentage, 100)}%; background-color: ${category.color};"></div>
                    </div>
                </div>
                <div class="category-budget">
                    ${category.budget > 0 ? formatter.format(category.budget) : 'No budget'}
                </div>
            </div>
        `;
        
        elements.categoriesGrid.appendChild(card);
    });
    
    // Add event listeners
    document.querySelectorAll('.edit-category').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            editCategory(id);
        });
    });
    
    document.querySelectorAll('.delete-category').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id;
            deleteCategory(id);
        });
    });
}

// Edit category
function editCategory(id) {
    // Will be implemented in future enhancement
    showNotification('Edit category feature coming soon!', 'info');
}

// Delete category
function deleteCategory(id) {
    if (state.categories.length <= 1) {
        showNotification('Cannot delete the last category', 'error');
        return;
    }
    
    // Check if category is used in transactions
    const isUsed = state.transactions.some(tx => tx.category === id);
    
    if (isUsed && !confirm('This category is used in existing transactions. Deleting it will remove those transactions. Continue?')) {
        return;
    }
    
    // Remove category
    state.categories = state.categories.filter(cat => cat.id !== id);
    
    // Remove transactions using this category
    if (isUsed) {
        state.transactions = state.transactions.filter(tx => tx.category !== id);
    }
    
    // Save and update
    saveData();
    calculateSummary();
    updateUI();
    updateTransactionsTable();
    
    showNotification('Category deleted successfully', 'success');
}

// ============================================
// 7. SAVINGS GOALS MANAGEMENT
// ============================================

// Update goals list
function updateGoalsList() {
    elements.goalsList.innerHTML = '';
    
    if (state.goals.length === 0) {
        const emptyGoals = document.createElement('div');
        emptyGoals.className = 'empty-goals';
        emptyGoals.innerHTML = `
            <i class="fas fa-bullseye"></i>
            <p>No savings goals yet. Set your first goal!</p>
            <button class="btn-secondary" id="create-first-goal">
                Create First Goal
            </button>
        `;
        elements.goalsList.appendChild(emptyGoals);
        
        document.getElementById('create-first-goal').addEventListener('click', () => {
            // Will open goal modal
            showNotification('Create goal feature coming soon!', 'info');
        });
        return;
    }
    
    state.goals.forEach(goal => {
        const progress = (goal.current / goal.target) * 100;
        const remaining = goal.target - goal.current;
        const daysRemaining = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        });
        
        const card = document.createElement('div');
        card.className = 'goal-card';
        card.style.borderLeftColor = goal.color || '#667eea';
        
        card.innerHTML = `
            <div class="goal-header">
                <div class="goal-title">${goal.name}</div>
                <div class="goal-priority priority-${goal.priority}">
                    ${goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)}
                </div>
            </div>
            <div class="goal-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(progress, 100)}%; background-color: ${goal.color || '#667eea'};"></div>
                </div>
                <div class="goal-info">
                    <span class="goal-amount">${formatter.format(goal.current)} / ${formatter.format(goal.target)}</span>
                    <span class="goal-percentage">${progress.toFixed(1)}%</span>
                </div>
            </div>
            <div class="goal-footer">
                <div class="goal-deadline">
                    <i class="fas fa-calendar"></i>
                    <span>${daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}</span>
                </div>
                <div class="goal-remaining">${formatter.format(remaining)} to go</div>
            </div>
        `;
        
        elements.goalsList.appendChild(card);
    });
}

// ============================================
// 8. THEME MANAGEMENT
// ============================================

// Toggle theme
function toggleTheme() {
    if (state.theme === 'light') {
        state.theme = 'dark';
        document.body.classList.add('dark-theme');
        elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        state.theme = 'light';
        document.body.classList.remove('dark-theme');
        elements.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
    
    saveData();
    updateCharts(); // Update charts for new theme colors
}

// ============================================
// 9. DATA MANAGEMENT
// ============================================

// Export data as JSON
function exportData() {
    const data = {
        transactions: state.transactions,
        categories: state.categories,
        goals: state.goals,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `budget-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully!', 'success');
}

// Import data from JSON file
function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            // Validate data structure
            if (!data.transactions || !data.categories || !data.goals) {
                throw new Error('Invalid data format');
            }
            
            // Confirm import
            if (!confirm('Importing data will replace your current data. Continue?')) {
                return;
            }
            
            // Import data
            state.transactions = data.transactions.map(tx => ({
                ...tx,
                date: new Date(tx.date)
            }));
            state.categories = data.categories;
            state.goals = data.goals;
            
            // Save and update
            saveData();
            calculateSummary();
            updateUI();
            updateTransactionsTable();
            
            // Reset file input
            elements.importFileInput.value = '';
            
            showNotification('Data imported successfully!', 'success');
            
        } catch (error) {
            console.error('Import error:', error);
            showNotification('Error importing data. Please check the file format.', 'error');
        }
    };
    
    reader.readAsText(file);
}

// Confirm clear all data
function confirmClearData() {
    if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        return;
    }
    
    // Clear all data
    state.transactions = [];
    state.categories = [...DEFAULT_CATEGORIES];
    state.goals = [...DEFAULT_GOALS];
    
    // Save and update
    saveData();
    calculateSummary();
    updateUI();
    updateTransactionsTable();
    
    showNotification('All data cleared successfully!', 'success');
}

// ============================================
// 10. TRANSACTION EDITING & DELETION
// ============================================

// Edit transaction
function editTransaction(id) {
    const transaction = state.transactions.find(tx => tx.id === id);
    if (!transaction) return;
    
    showNotification('Edit transaction feature coming soon!', 'info');
    // Future enhancement: Open modal with form pre-filled with transaction data
}

// Delete transaction
function deleteTransaction(id) {
    const transaction = state.transactions.find(tx => tx.id === id);
    if (!transaction) return;
    
    if (!confirm(`Are you sure you want to delete this ${transaction.type} transaction?`)) {
        return;
    }
    
    // Remove transaction
    state.transactions = state.transactions.filter(tx => tx.id !== id);
    
    // Save and update
    saveData();
    calculateSummary();
    updateUI();
    updateTransactionsTable();
    
    showNotification('Transaction deleted successfully', 'success');
}

// ============================================
// 11. NOTIFICATION SYSTEM
// ============================================

// Show notification
function showNotification(message, type = 'info') {
    // Set icon based on type
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    elements.notificationIcon.className = `fas ${icons[type] || icons.info}`;
    elements.notificationText.textContent = message;
    elements.notification.className = `notification ${type} show`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 5000);
}

// ============================================
// 12. INITIALIZE APPLICATION
// ============================================

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Expose state for debugging (optional)
window.budgetTracker = {
    state,
    functions: {
        calculateSummary,
        updateUI,
        saveData
    }
};