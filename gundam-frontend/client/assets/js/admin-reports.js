/**
 * Gundam UP&GO Admin
 * Reports & Analytics JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize reports page
    initReportsPage();
});

/**
 * Initialize reports page functionality
 */
function initReportsPage() {
    // Initialize date range picker
    initDateRangePicker();
    
    // Initialize export functionality
    initExportDropdown();
    
    // Initialize report tabs
    initReportTabs();
    
    // Initialize view toggles
    initViewToggles();
    
    // Set up charts
    setupCharts();
    
    // Load report data
    loadReportData();
}

/**
 * Initialize date range picker functionality
 */
function initDateRangePicker() {
    const selectedDateRange = document.getElementById('selected-date-range');
    const dateRangeLabel = document.querySelector('.date-range-label');
    const dateRangeDropdown = document.querySelector('.date-range-dropdown');
    const dateRangeOptions = document.querySelectorAll('.date-range-option');
    const customDateOption = document.querySelector('.date-range-option.custom');
    const customDatePicker = document.querySelector('.custom-date-picker');
    const applyDateRangeBtn = document.getElementById('apply-date-range');
    
    // Toggle date range dropdown
    if (dateRangeLabel && dateRangeDropdown) {
        dateRangeLabel.addEventListener('click', function(e) {
            e.stopPropagation();
            dateRangeDropdown.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!dateRangeDropdown.contains(e.target) && 
                !dateRangeLabel.contains(e.target)) {
                dateRangeDropdown.classList.remove('show');
            }
        });
    }
    
    // Handle date range option selection
    if (dateRangeOptions && selectedDateRange) {
        dateRangeOptions.forEach(option => {
            option.addEventListener('click', function() {
                const range = this.getAttribute('data-range');
                
                if (range !== 'custom') {
                    // Update label and close dropdown
                    selectedDateRange.textContent = this.textContent;
                    dateRangeDropdown.classList.remove('show');
                    
                    // Hide custom date picker if open
                    customDatePicker.classList.remove('show');
                    
                    // Update report data based on selected range
                    updateReportData(range);
                } else {
                    // Show custom date picker
                    customDatePicker.classList.add('show');
                }
                
                // Update active state
                dateRangeOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }
    
    // Handle custom date range application
    if (applyDateRangeBtn) {
        applyDateRangeBtn.addEventListener('click', function() {
            const dateFrom = document.getElementById('date-from').value;
            const dateTo = document.getElementById('date-to').value;
            
            if (dateFrom && dateTo) {
                // Format dates for display
                const fromDate = new Date(dateFrom);
                const toDate = new Date(dateTo);
                
                const formattedRange = `${formatDate(fromDate)} - ${formatDate(toDate)}`;
                
                // Update label and close dropdown
                selectedDateRange.textContent = formattedRange;
                dateRangeDropdown.classList.remove('show');
                
                // Update report data with custom date range
                updateReportData('custom', { from: dateFrom, to: dateTo });
            } else {
                alert('Please select both start and end dates');
            }
        });
    }
    
    // Initialize with current date values
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    const dateFromInput = document.getElementById('date-from');
    const dateToInput = document.getElementById('date-to');
    
    if (dateFromInput && dateToInput) {
        dateFromInput.value = formatDateForInput(thirtyDaysAgo);
        dateToInput.value = formatDateForInput(today);
    }
}

/**
 * Initialize export dropdown functionality
 */
function initExportDropdown() {
    const exportOptions = document.querySelectorAll('.export-option');
    const exportModal = document.getElementById('exportModal');
    const closeExportModal = document.getElementById('closeExportModal');
    const cancelExportBtn = document.getElementById('cancelExportBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const exportMessage = document.getElementById('exportMessage');
    const progressBar = document.querySelector('.progress-bar');
    
    // Handle export option selection
    if (exportOptions) {
        exportOptions.forEach(option => {
            option.addEventListener('click', function() {
                const exportType = this.getAttribute('data-type');
                
                // Show export modal
                showModal(exportModal);
                
                // Reset progress bar
                progressBar.style.width = '0%';
                
                // Update message based on export type
                if (exportMessage) {
                    exportMessage.textContent = `Your ${exportType.toUpperCase()} report is being generated. This may take a moment.`;
                }
                
                // Simulate export process
                simulateExport(exportType);
            });
        });
    }
    
    // Handle modal close
    if (closeExportModal) {
        closeExportModal.addEventListener('click', function() {
            hideModal(exportModal);
        });
    }
    
    // Handle cancel button
    if (cancelExportBtn) {
        cancelExportBtn.addEventListener('click', function() {
            hideModal(exportModal);
        });
    }
    
    // Handle download button
    if (downloadBtn) {
        downloadBtn.addEventListener('click', function() {
            // In a real app, this would trigger the actual download
            hideModal(exportModal);
            
            // Show success toast
            showToast('Report successfully exported!');
        });
    }
}

/**
 * Simulate export process with progress bar
 */
function simulateExport(exportType) {
    const progressBar = document.querySelector('.progress-bar');
    const downloadBtn = document.getElementById('downloadBtn');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += 5;
        
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }
        
        if (progress >= 100) {
            clearInterval(interval);
            
            // Enable download button
            if (downloadBtn) {
                downloadBtn.disabled = false;
            }
        }
    }, 100);
}

/**
 * Initialize report tabs functionality
 */
function initReportTabs() {
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.report-content');
    
    if (tabs && contents) {
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
                // Update active tab
                tabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                
                // Show corresponding content
                contents.forEach(content => {
                    content.classList.remove('active');
                    
                    if (content.id === `${tabId}-content`) {
                        content.classList.add('active');
                    }
                });
            });
        });
    }
}

/**
 * Initialize view toggles (daily/weekly/monthly)
 */
function initViewToggles() {
    const toggleOptions = document.querySelectorAll('.toggle-option');
    
    if (toggleOptions) {
        toggleOptions.forEach(option => {
            option.addEventListener('click', function() {
                const view = this.getAttribute('data-view');
                const parent = this.closest('.view-toggle');
                
                // Update active state
                parent.querySelectorAll('.toggle-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                this.classList.add('active');
                
                // Update chart based on selected view
                updateSalesTrendChart(view);
            });
        });
    }
    
    // Handle top products filter change
    const topProductsFilter = document.getElementById('topProductsFilter');
    if (topProductsFilter) {
        topProductsFilter.addEventListener('change', function() {
            updateTopProducts(this.value);
        });
    }
}

/**
 * Set up charts for the reports page
 */
function setupCharts() {
    setupSalesTrendChart();
    setupSalesCategoryChart();
    setupPaymentMethodsChart();
}

/**
 * Set up sales trend chart
 */
function setupSalesTrendChart() {
    const chartElem = document.getElementById('salesTrendChart');
    if (!chartElem) return;
    
    const ctx = chartElem.getContext('2d');
    
    // Sample daily data - would come from API in real application
    const dailyData = {
        labels: Array.from({length: 30}, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - 29 + i);
            return formatDate(date);
        }),
        datasets: [{
            label: 'Revenue',
            data: Array.from({length: 30}, () => Math.floor(Math.random() * 80000000) + 30000000),
            backgroundColor: 'rgba(255, 0, 72, 0.1)',
            borderColor: '#FF0048',
            borderWidth: 2,
            tension: 0.4,
            fill: true
        }]
    };
    
    // Create chart
    window.salesTrendChart = new Chart(ctx, {
        type: 'line',
        data: dailyData,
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
                            return 'Revenue: ' + value.toLocaleString() + '₫';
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
}

/**
 * Set up sales by category chart
 */
function setupSalesCategoryChart() {
    const chartElem = document.getElementById('salesCategoryChart');
    if (!chartElem) return;
    
    const ctx = chartElem.getContext('2d');
    
    // Sample data - would come from API in real application
    const categoryData = {
        labels: ['MG (Master Grade)', 'PG (Perfect Grade)', 'RG (Real Grade)', 'HG (High Grade)', 'SD (Super Deformed)'],
        datasets: [{
            data: [40, 20, 15, 20, 5],
            backgroundColor: [
                '#FF0048',
                '#ff4d7d',
                '#ff7095',
                '#ff94b1',
                '#ffb7ca'
            ],
            borderWidth: 0
        }]
    };
    
    // Create chart
    window.salesCategoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: categoryData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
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
                            return `${label}: ${percentage}%`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Set up payment methods chart
 */
function setupPaymentMethodsChart() {
    const chartElem = document.getElementById('paymentMethodsChart');
    if (!chartElem) return;
    
    const ctx = chartElem.getContext('2d');
    
    // Sample data - would come from API in real application
    const paymentData = {
        labels: ['Momo', 'VNPay', 'Cash on Delivery', 'Bank Transfer', 'Credit Card'],
        datasets: [{
            data: [45, 25, 15, 10, 5],
            backgroundColor: [
                '#FF0048',
                '#ff4d7d',
                '#ff7095',
                '#ff94b1',
                '#ffb7ca'
            ],
            borderWidth: 0
        }]
    };
    
    // Create chart
    window.paymentMethodsChart = new Chart(ctx, {
        type: 'pie',
        data: paymentData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw;
                            return `${label}: ${value}%`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Load report data
 */
function loadReportData() {
    // In a real app, this would fetch data from an API
    // For now, using demo data already loaded in the charts
}

/**
 * Update report data based on selected date range
 */
function updateReportData(range, customDates = null) {
    // In a real app, this would fetch new data from an API based on the selected range
    // For demo, we'll just simulate data updates
    
    // Update sales trend chart with new data
    updateSalesTrendChart('daily', range);
    
    // Update other charts and statistics
    updateMetricCards(range);
}

/**
 * Update sales trend chart based on selected view and date range
 */
function updateSalesTrendChart(view = 'daily', range = '30') {
    if (!window.salesTrendChart) return;
    
    let labels = [];
    let data = [];
    
    // Generate date labels based on view
    if (view === 'daily') {
        const days = parseInt(range);
        labels = Array.from({length: days}, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (days - 1) + i);
            return formatDate(date);
        });
        data = Array.from({length: days}, () => Math.floor(Math.random() * 80000000) + 30000000);
    } else if (view === 'weekly') {
        const weeks = Math.ceil(parseInt(range) / 7);
        for (let i = 0; i < weeks; i++) {
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - (weeks - 1) * 7 + i * 7);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            
            labels.push(`${formatDate(weekStart)} - ${formatDate(weekEnd)}`);
        }
        data = Array.from({length: weeks}, () => Math.floor(Math.random() * 400000000) + 150000000);
    } else if (view === 'monthly') {
        const months = Math.ceil(parseInt(range) / 30);
        for (let i = 0; i < months; i++) {
            const monthDate = new Date();
            monthDate.setMonth(monthDate.getMonth() - (months - 1) + i);
            labels.push(monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        }
        data = Array.from({length: months}, () => Math.floor(Math.random() * 1500000000) + 500000000);
    }
    
    // Update chart data
    window.salesTrendChart.data.labels = labels;
    window.salesTrendChart.data.datasets[0].data = data;
    window.salesTrendChart.update();
}

/**
 * Update metric cards with new data
 */
function updateMetricCards(range) {
    const totalOrdersValue = document.querySelector('.metric-card:nth-child(1) .metric-value');
    const totalRevenueValue = document.querySelector('.metric-card:nth-child(2) .metric-value');
    const avgOrderValue = document.querySelector('.metric-card:nth-child(3) .metric-value');
    const returnRateValue = document.querySelector('.metric-card:nth-child(4) .metric-value');
    
    // Generate random values based on range
    let orders, revenue, avg, returnRate;
    
    switch (range) {
        case '7':
            orders = Math.floor(Math.random() * 300) + 200;
            revenue = Math.floor(Math.random() * 500000000) + 200000000;
            avg = Math.floor(Math.random() * 1000000) + 1500000;
            returnRate = (Math.random() * 2 + 1).toFixed(1);
            break;
        case '30':
            orders = Math.floor(Math.random() * 1000) + 800;
            revenue = Math.floor(Math.random() * 1500000000) + 800000000;
            avg = Math.floor(Math.random() * 1000000) + 1500000;
            returnRate = (Math.random() * 2 + 1).toFixed(1);
            break;
        case '90':
            orders = Math.floor(Math.random() * 3000) + 2500;
            revenue = Math.floor(Math.random() * 5000000000) + 3000000000;
            avg = Math.floor(Math.random() * 1000000) + 1500000;
            returnRate = (Math.random() * 2 + 1).toFixed(1);
            break;
        case '365':
            orders = Math.floor(Math.random() * 10000) + 8000;
            revenue = Math.floor(Math.random() * 20000000000) + 10000000000;
            avg = Math.floor(Math.random() * 1000000) + 1500000;
            returnRate = (Math.random() * 2 + 1).toFixed(1);
            break;
        default:
            orders = Math.floor(Math.random() * 1000) + 800;
            revenue = Math.floor(Math.random() * 1500000000) + 800000000;
            avg = Math.floor(Math.random() * 1000000) + 1500000;
            returnRate = (Math.random() * 2 + 1).toFixed(1);
    }
    
    // Update values
    if (totalOrdersValue) totalOrdersValue.textContent = orders.toLocaleString();
    if (totalRevenueValue) totalRevenueValue.textContent = revenue.toLocaleString() + '₫';
    if (avgOrderValue) avgOrderValue.textContent = avg.toLocaleString() + '₫';
    if (returnRateValue) returnRateValue.textContent = returnRate + '%';
}

/**
 * Update top products based on filter (revenue or quantity)
 */
function updateTopProducts(filter) {
    // In a real app, this would fetch new data from an API
    // For now, we'll just toggle between different displays
    
    const salesValues = document.querySelectorAll('.sales-value');
    const salesQuantities = document.querySelectorAll('.sales-quantity');
    
    if (filter === 'revenue') {
        // Sort by revenue - already in this order in the HTML
        // Just emphasize the revenue values
        salesValues.forEach(value => {
            value.style.fontWeight = '700';
            value.style.fontSize = '0.95rem';
        });
        
        salesQuantities.forEach(quantity => {
            quantity.style.fontWeight = '400';
            quantity.style.fontSize = '0.85rem';
        });
    } else {
        // Sort by quantity - would re-order items in a real app
        // For now, just emphasize the quantity values
        salesValues.forEach(value => {
            value.style.fontWeight = '400';
            value.style.fontSize = '0.85rem';
        });
        
        salesQuantities.forEach(quantity => {
            quantity.style.fontWeight = '700';
            quantity.style.fontSize = '0.95rem';
        });
    }
}

/**
 * Show modal dialog
 */
function showModal(modal) {
    if (modal) {
        modal.classList.add('show');
    }
}

/**
 * Hide modal dialog
 */
function hideModal(modal) {
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toastNotification');
    const toastTitle = document.querySelector('.toast-title');
    const toastMessage = document.querySelector('.toast-message');
    const toastIcon = document.querySelector('.toast-icon');
    
    if (toast && toastTitle && toastMessage) {
        // Set content
        toastTitle.textContent = type === 'success' ? 'Success' : 'Error';
        toastMessage.textContent = message;
        
        // Set icon
        if (toastIcon) {
            toastIcon.innerHTML = type === 'success' ? 
                '<i class="fas fa-check-circle"></i>' : 
                '<i class="fas fa-exclamation-circle"></i>';
            
            if (type === 'error') {
                toastIcon.classList.add('error');
            } else {
                toastIcon.classList.remove('error');
            }
        }
        
        // Show toast
        toast.classList.add('show');
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

/**
 * Format date for display (e.g., May 18, 2025)
 */
function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Format date for date input (YYYY-MM-DD)
 */
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}