/**
 * Gundam UP&GO Admin Dashboard
 * Main JavaScript File
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize UI elements
    initSidebar();
    initNotifications();
    initDateDisplay();
    setupCharts();
    
    // Initialize data
    loadDashboardData();
});
/**
 * Initialize sidebar functionality
 */
function initSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const toggleBtn = document.getElementById('toggle-sidebar');
    
    // Check saved state from localStorage
    const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    
    if (sidebarCollapsed) {
        sidebar.classList.add('collapsed');
        mainContent.classList.add('expanded');
    }
    
    // Toggle sidebar on button click
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
            
            // Save state to localStorage
            localStorage.setItem(
                'sidebarCollapsed', 
                sidebar.classList.contains('collapsed')
            );
        });
    }
    
    // Handle tablet/mobile view
    if (window.innerWidth <= 992) {
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 99;
            display: none;
        `;
        
        document.body.appendChild(overlay);
        
        // Expand sidebar on toggle button click
        toggleBtn.addEventListener('click', function() {
            sidebar.classList.toggle('expanded');
            
            if (sidebar.classList.contains('expanded')) {
                overlay.style.display = 'block';
            } else {
                overlay.style.display = 'none';
            }
        });
        
        // Close sidebar when clicking outside
        overlay.addEventListener('click', function() {
            sidebar.classList.remove('expanded');
            overlay.style.display = 'none';
        });
    }
}

/**
 * Initialize notifications panel
 */
function initNotifications() {
    const notificationBell = document.querySelector('.notification-bell');
    const notificationPanel = document.querySelector('.notification-panel');
    const closeNotifications = document.querySelector('.close-notifications');
    
    if (notificationBell && notificationPanel) {
        notificationBell.addEventListener('click', function() {
            notificationPanel.classList.toggle('show');
        });
        
        closeNotifications.addEventListener('click', function() {
            notificationPanel.classList.remove('show');
        });
        
        // Close panel when clicking outside
        document.addEventListener('click', function(event) {
            if (!notificationPanel.contains(event.target) && 
                !notificationBell.contains(event.target)) {
                notificationPanel.classList.remove('show');
            }
        });
    }
}

/**
 * Display current date in header
 */
function initDateDisplay() {
    const dateElement = document.getElementById('current-date');
    if (dateElement) {
        const now = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

/**
 * Initialize and set up dashboard charts
 */
function setupCharts() {
    setupMonthlySalesChart();
    setupTopProductsChart();
}

/**
 * Set up monthly sales chart
 */
function setupMonthlySalesChart() {
    const salesChartElem = document.getElementById('monthlySalesChart');
    if (!salesChartElem) return;
    
    const ctx = salesChartElem.getContext('2d');
    
    // Sample data - would come from API in real application
    const salesData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
            label: 'Monthly Sales (₫)',
            data: [15000000, 18000000, 22000000, 19000000, 24000000, 30000000, 28000000, 26000000, 32000000, 34000000, 32000000, 36000000],
            backgroundColor: 'rgba(255, 0, 72, 0.1)',
            borderColor: '#FF0048',
            borderWidth: 2,
            tension: 0.4,
            pointBackgroundColor: '#FF0048',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
        }]
    };
    
    const salesChart = new Chart(ctx, {
        type: 'line',
        data: salesData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let value = context.raw;
                            return 'Sales: ' + value.toLocaleString() + '₫';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value / 1000000 + 'M';
                        }
                    }
                }
            }
        }
    });
    
    // Handle year selection change
    const yearSelect = document.getElementById('salesChartYear');
    if (yearSelect) {
        yearSelect.addEventListener('change', function() {
            // In a real app, this would fetch new data based on the selected year
            // For demo, we'll just randomize the data
            
            const newData = salesData.datasets[0].data.map(() => 
                Math.floor(Math.random() * 40000000) + 10000000
            );
            
            salesChart.data.datasets[0].data = newData;
            salesChart.update();
        });
    }
}

/**
 * Set up top products chart
 */
function setupTopProductsChart() {
    const productsChartElem = document.getElementById('topProductsChart');
    if (!productsChartElem) return;
    
    const ctx = productsChartElem.getContext('2d');
    
    // Sample data - would come from API in real application
    const productData = {
        labels: ['PG 1/60 RX-78-2', 'MG BARBATOS', 'RG UNICORN', 'HG AERIAL', 'MG EXIA'],
        datasets: [{
            label: 'Products Sold',
            data: [42, 38, 35, 29, 25],
            backgroundColor: [
                '#FF0048',
                '#FF4D7D',
                '#ff7095',
                '#ff94b1',
                '#ffb7ca'
            ],
            borderWidth: 0
        }]
    };
    
    const productsChart = new Chart(ctx, {
        type: 'doughnut',
        data: productData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 15,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw;
                            const total = context.dataset.data.reduce((acc, data) => acc + data, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} units (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Handle period selection change
    const periodSelect = document.getElementById('productChartPeriod');
    if (periodSelect) {
        periodSelect.addEventListener('change', function() {
            // In a real app, this would fetch new data based on the selected period
            // For demo, we'll just randomize the data
            
            const newData = productData.datasets[0].data.map(() => 
                Math.floor(Math.random() * 50) + 10
            );
            
            productsChart.data.datasets[0].data = newData;
            productsChart.update();
        });
    }
}

/**
 * Load dashboard data from localStorage (simulating API)
 */
function loadDashboardData() {
    // Load orders data
    loadRecentOrders();
    
    // Load inventory data
    loadInventoryData();
}

/**
 * Load recent orders from localStorage (for demo)
 */
function loadRecentOrders() {
    // In a real app, this would come from an API
    // For demo, we'll use mock data or pull from localStorage
    
    try {
        // Get all users
        const users = JSON.parse(localStorage.getItem('users')) || [];
        let allOrders = [];
        
        // Gather all user orders
        users.forEach(user => {
            const userOrdersKey = `orders_${user.email}`;
            const userOrders = JSON.parse(localStorage.getItem(userOrdersKey)) || [];
            
            // Add user info to orders
            const ordersWithUser = userOrders.map(order => ({
                ...order,
                customerName: user.name || user.email.split('@')[0],
                customerEmail: user.email
            }));
            
            allOrders = [...allOrders, ...ordersWithUser];
        });
        
        // Sort by date (newest first)
        allOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Take only the most recent 5 orders
        const recentOrders = allOrders.slice(0, 5);
        
        // Update the UI (if there are orders)
        if (recentOrders.length > 0) {
            updateRecentOrdersTable(recentOrders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

/**
 * Update recent orders table with loaded data
 */
function updateRecentOrdersTable(orders) {
    const tableBody = document.querySelector('.recent-orders tbody');
    if (!tableBody) return;
    
    // Clear existing rows
    tableBody.innerHTML = '';
    
    // Add order rows
    orders.forEach(order => {
        const row = document.createElement('tr');
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        // Determine status badge class
        let statusClass = 'pending';
        if (order.status === 'Đã hủy') statusClass = 'cancelled';
        if (order.status === 'Hoàn thành') statusClass = 'completed';
        if (order.status === 'Đang giao') statusClass = 'processing';
        
        // English status translation for consistency
        let statusText = 'Pending';
        if (order.status === 'Đã hủy') statusText = 'Cancelled';
        if (order.status === 'Hoàn thành') statusText = 'Completed';
        if (order.status === 'Đang giao') statusText = 'Processing';
        
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customerName}</td>
            <td>${formattedDate}</td>
            <td>${order.total}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        `;
        
        tableBody.appendChild(row);
    });
}

/**
 * Load inventory data from localStorage (for demo)
 */
function loadInventoryData() {
    // In a real app, this would come from an API
    // For now, we'll use mock data
    
    // Mock inventory data
    const inventory = [
        { id: 1, name: 'MG 1/100 GUNDAM BARBATOS', type: 'MG', stock: 3, status: 'low' },
        { id: 2, name: 'PG 1/60 RX-78-2 GUNDAM', type: 'PG', stock: 2, status: 'low' },
        { id: 3, name: 'RG 1/144 UNICORN GUNDAM', type: 'RG', stock: 0, status: 'out' },
        { id: 4, name: 'HG 1/144 GUNDAM AERIAL', type: 'HG', stock: 4, status: 'low' }
    ];
    
    updateInventoryTable(inventory);
}

/**
 * Update inventory table with loaded data
 */
function updateInventoryTable(inventory) {
    const tableBody = document.querySelector('.low-stock tbody');
    if (!tableBody) return;
    
    // Clear existing rows
    tableBody.innerHTML = '';
    
    // Add inventory rows
    inventory.forEach(item => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.type}</td>
            <td>${item.stock}</td>
            <td><span class="stock-badge ${item.status}">${item.status === 'low' ? 'Low Stock' : 'Out of Stock'}</span></td>
        `;
        
        tableBody.appendChild(row);
    });
}

/**
 * Handle logout functionality
 */
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // In a real app, this would call an API to logout
        // For demo, we'll just clear admin session
        localStorage.removeItem('adminLoggedIn');
        
        // Redirect to login page
        window.location.href = 'login.html';
    });
}
