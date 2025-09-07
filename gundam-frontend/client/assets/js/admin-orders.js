/**
 * Gundam UP&GO Admin
 * Orders Management JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize orders management
    initOrdersPage();
});

/**
 * Initialize orders page functionality
 */
function initOrdersPage() {
    // Initialize modals
    initModals();
    
    // Initialize event listeners
    initEventListeners();
    
    // Load orders data
    loadOrders();
    
    // Setup filtering and sorting
    setupFiltering();
    
    // Setup pagination
    setupPagination();
    
    // Set current date for filtering
    setDefaultDates();
}

// Global variables
let allOrders = [];
let currentOrders = [];
let selectedOrders = [];
let currentPage = 1;
let itemsPerPage = 10;
let totalPages = 1;
let currentFilters = {
    status: '',
    paymentMethod: '',
    paymentStatus: '',
    startDate: null,
    endDate: null,
    searchTerm: ''
};

// Current order ID for operations
let currentOrderId = null;

/**
 * Initialize modal dialogs
 */
function initModals() {
    // Order details modal
    const orderDetailsModal = document.getElementById('orderDetailsModal');
    const closeOrderDetailsBtn = document.getElementById('closeOrderDetailsBtn');
    
    if (closeOrderDetailsBtn) {
        closeOrderDetailsBtn.addEventListener('click', function() {
            hideModal(orderDetailsModal);
        });
    }
    
    // Bulk status update modal
    const bulkStatusModal = document.getElementById('bulkStatusModal');
    const closeBulkStatusBtn = document.getElementById('closeBulkStatusBtn');
    const cancelBulkStatusBtn = document.getElementById('cancelBulkStatusBtn');
    const saveBulkStatusBtn = document.getElementById('saveBulkStatusBtn');
    
    if (closeBulkStatusBtn) {
        closeBulkStatusBtn.addEventListener('click', function() {
            hideModal(bulkStatusModal);
        });
    }
    
    if (cancelBulkStatusBtn) {
        cancelBulkStatusBtn.addEventListener('click', function() {
            hideModal(bulkStatusModal);
        });
    }
    
    if (saveBulkStatusBtn) {
        saveBulkStatusBtn.addEventListener('click', function() {
            updateSelectedOrdersStatus();
            hideModal(bulkStatusModal);
        });
    }
    
    // Setup toast notification close
    const toastNotification = document.getElementById('toastNotification');
    const toastClose = document.querySelector('.toast-close');
    
    if (toastClose) {
        toastClose.addEventListener('click', function() {
            toastNotification.classList.remove('show');
        });
    }
}

/**
 * Initialize event listeners
 */
function initEventListeners() {
    // Bulk action buttons
    const bulkUpdateStatusBtn = document.getElementById('bulkUpdateStatusBtn');
    const printSelectedBtn = document.getElementById('printSelectedBtn');
    const exportSelectedBtn = document.getElementById('exportSelectedBtn');
    
    if (bulkUpdateStatusBtn) {
        bulkUpdateStatusBtn.addEventListener('click', function() {
            if (selectedOrders.length > 0) {
                showBulkStatusModal();
            }
        });
    }
    
    if (printSelectedBtn) {
        printSelectedBtn.addEventListener('click', function() {
            if (selectedOrders.length > 0) {
                printSelectedOrders();
            }
        });
    }
    
    if (exportSelectedBtn) {
        exportSelectedBtn.addEventListener('click', function() {
            if (selectedOrders.length > 0) {
                exportSelectedOrders();
            }
        });
    }
    
    // Export all orders
    const exportOrdersBtn = document.getElementById('exportOrdersBtn');
    if (exportOrdersBtn) {
        exportOrdersBtn.addEventListener('click', function() {
            exportAllOrders();
        });
    }
    
    // Print all orders
    const printOrdersBtn = document.getElementById('printOrdersBtn');
    if (printOrdersBtn) {
        printOrdersBtn.addEventListener('click', function() {
            printAllOrders();
        });
    }
    
    // Reset filters
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', function() {
            resetFilters();
        });
    }
    
    // Select all checkbox
    const selectAllCheckbox = document.getElementById('selectAll');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.order-checkbox');
            
            checkboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
                
                // Update selected orders array
                const orderId = checkbox.value;
                if (this.checked) {
                    if (!selectedOrders.includes(orderId)) {
                        selectedOrders.push(orderId);
                    }
                } else {
                    const index = selectedOrders.indexOf(orderId);
                    if (index > -1) {
                        selectedOrders.splice(index, 1);
                    }
                }
            });
            
            updateSelectedCount();
            updateBulkActionButtons();
        });
    }
    
    // Search input
    const orderSearch = document.getElementById('orderSearch');
    if (orderSearch) {
        orderSearch.addEventListener('input', function() {
            currentFilters.searchTerm = this.value.trim().toLowerCase();
            filterOrders();
        });
        
        // Search on Enter key press
        orderSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                currentFilters.searchTerm = this.value.trim().toLowerCase();
                filterOrders();
            }
        });
    }
    
    // Order details modal actions
    const updateStatusBtn = document.getElementById('updateStatusBtn');
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener('click', function() {
            updateOrderStatus();
        });
    }
    
    const saveNotesBtn = document.getElementById('saveNotesBtn');
    if (saveNotesBtn) {
        saveNotesBtn.addEventListener('click', function() {
            saveOrderNotes();
        });
    }
    
    const generateInvoiceBtn = document.getElementById('generateInvoiceBtn');
    if (generateInvoiceBtn) {
        generateInvoiceBtn.addEventListener('click', function() {
            generateInvoice();
        });
    }
    
    const printOrderBtn = document.getElementById('printOrderBtn');
    if (printOrderBtn) {
        printOrderBtn.addEventListener('click', function() {
            printOrder();
        });
    }
    
    const emailCustomerBtn = document.getElementById('emailCustomerBtn');
    if (emailCustomerBtn) {
        emailCustomerBtn.addEventListener('click', function() {
            emailCustomer();
        });
    }
}

/**
 * Setup filtering for orders
 */
function setupFiltering() {
    // Status filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            currentFilters.status = this.value;
            filterOrders();
        });
    }
    
    // Payment method filter
    const paymentFilter = document.getElementById('paymentFilter');
    if (paymentFilter) {
        paymentFilter.addEventListener('change', function() {
            currentFilters.paymentMethod = this.value;
            filterOrders();
        });
    }
    
    // Payment status filter
    const paymentStatusFilter = document.getElementById('paymentStatusFilter');
    if (paymentStatusFilter) {
        paymentStatusFilter.addEventListener('change', function() {
            currentFilters.paymentStatus = this.value;
            filterOrders();
        });
    }
    
    // Date range filtering
    const applyDateBtn = document.getElementById('applyDateBtn');
    if (applyDateBtn) {
        applyDateBtn.addEventListener('click', function() {
            const startDate = document.getElementById('startDate').value;
            const endDate = document.getElementById('endDate').value;
            
            currentFilters.startDate = startDate ? new Date(startDate) : null;
            currentFilters.endDate = endDate ? new Date(endDate) : null;
            
            filterOrders();
        });
    }
    
    // Reset date range
    const resetDateBtn = document.getElementById('resetDateBtn');
    if (resetDateBtn) {
        resetDateBtn.addEventListener('click', function() {
            document.getElementById('startDate').value = '';
            document.getElementById('endDate').value = '';
            
            currentFilters.startDate = null;
            currentFilters.endDate = null;
            
            filterOrders();
        });
    }
}

/**
 * Setup pagination controls
 */
function setupPagination() {
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    
    // Handle items per page change
    if (itemsPerPageSelect) {
        itemsPerPageSelect.addEventListener('change', function() {
            itemsPerPage = parseInt(this.value);
            currentPage = 1;
            displayOrders();
        });
    }
    
    // Handle page navigation
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                displayOrders();
            }
        });
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                displayOrders();
            }
        });
    }
}

/**
 * Load orders from localStorage
 */
function loadOrders() {
    try {
        // In a real application, this would be an API call to fetch orders from the database
        // For this demo, we'll gather orders from all users in localStorage
        
        // Get all users
        const users = JSON.parse(localStorage.getItem('users')) || [];
        let allOrdersData = [];
        
        // Gather all user orders
        users.forEach(user => {
            const userOrdersKey = `orders_${user.email}`;
            const userOrders = JSON.parse(localStorage.getItem(userOrdersKey)) || [];
            
            // Add user info to orders
            const ordersWithUser = userOrders.map(order => ({
                ...order,
                customerName: user.name || user.email.split('@')[0],
                customerEmail: user.email,
                customerPhone: user.phone || ''
            }));
            
            allOrdersData = [...allOrdersData, ...ordersWithUser];
        });
        
        // If no orders found, create sample data
        if (allOrdersData.length === 0) {
            createSampleOrders();
            allOrders = getSampleOrders();
        } else {
            allOrders = allOrdersData;
        }
        
        // Map order status to standard values
        allOrders = allOrders.map(order => {
            let standardStatus = 'pending';
            
            // Map Vietnamese status to English
            if (order.status === 'Chờ xác nhận') standardStatus = 'pending';
            else if (order.status === 'Đang xử lý') standardStatus = 'processing';
            else if (order.status === 'Đang giao') standardStatus = 'shipped';
            else if (order.status === 'Hoàn thành') standardStatus = 'completed';
            else if (order.status === 'Đã hủy') standardStatus = 'cancelled';
            
            // Status might already be in English from sample data
            else if (order.status === 'Pending' || order.status === 'pending') standardStatus = 'pending';
            else if (order.status === 'Processing' || order.status === 'processing') standardStatus = 'processing';
            else if (order.status === 'Shipped' || order.status === 'shipped') standardStatus = 'shipped';
            else if (order.status === 'Completed' || order.status === 'completed') standardStatus = 'completed';
            else if (order.status === 'Cancelled' || order.status === 'cancelled') standardStatus = 'cancelled';
            
            // Map payment status
            let paymentStatus = 'unpaid';
            if (order.paymentStatus === 'Đã thanh toán' || order.paymentStatus === 'Paid') paymentStatus = 'paid';
            else if (order.paymentStatus === 'Chưa thanh toán' || order.paymentStatus === 'Unpaid') paymentStatus = 'unpaid';
            else if (order.paymentStatus === 'Đã hoàn tiền' || order.paymentStatus === 'Refunded') paymentStatus = 'refunded';
            
            return {
                ...order,
                statusCode: standardStatus,
                paymentStatusCode: paymentStatus
            };
        });
        
        // Update order counts
        updateOrderCounts();
        
        // Apply initial filtering
        filterOrders();
    } catch (error) {
        console.error('Error loading orders:', error);
        showToast('Error loading orders', 'error');
    }
}

/**
 * Create sample orders if none exist
 */
function createSampleOrders() {
    // In a real application, this would not be necessary
    // This is just for demo purposes
    localStorage.setItem('sampleOrders', JSON.stringify(getSampleOrders()));
}

/**
 * Get sample orders for demonstration
 */
function getSampleOrders() {
    // Get sample orders from localStorage or create new ones
    const sampleOrders = JSON.parse(localStorage.getItem('sampleOrders'));
    if (sampleOrders) return sampleOrders;
    
    // Create sample orders
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const lastWeek = new Date(now);
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    return [
        {
            id: 'ORD-8901',
            date: now.toISOString(),
            customerName: 'Nguyễn Văn A',
            customerEmail: 'nguyen.van.a@example.com',
            customerPhone: '0123456789',
            status: 'Pending',
            statusCode: 'pending',
            paymentMethod: 'Cash on Delivery',
            paymentStatus: 'Unpaid',
            paymentStatusCode: 'unpaid',
            items: [
                {
                    name: 'MG 1/100 GUNDAM BARBATOS',
                    price: 3600000,
                    quantity: 1,
                    image: '../assets/images/mohinh7.jpg'
                }
            ],
            subtotal: '3,600,000₫',
            shipping: '30,000₫',
            discount: '0₫',
            total: '3,630,000₫',
            address: 'Nguyễn Văn A, 123 Đường ABC, Phường XYZ, Quận 1, TP. Hồ Chí Minh, Việt Nam',
            notes: '',
            timeline: [
                {
                    status: 'Order Placed',
                    date: now.toISOString(),
                    note: 'Order has been placed successfully'
                },
                {
                    status: 'Payment Pending',
                    date: now.toISOString(),
                    note: 'Waiting for payment by cash on delivery'
                }
            ]
        },
        {
            id: 'ORD-8900',
            date: yesterday.toISOString(),
            customerName: 'Trần Thị B',
            customerEmail: 'tran.thi.b@example.com',
            customerPhone: '0987654321',
            status: 'Processing',
            statusCode: 'processing',
            paymentMethod: 'Credit Card',
            paymentStatus: 'Paid',
            paymentStatusCode: 'paid',
            items: [
                {
                    name: 'MG 1/100 GUNDAM WING ZERO CUSTOM',
                    price: 4200000,
                    quantity: 1,
                    image: '../assets/images/mohinh5.jpg'
                }
            ],
            subtotal: '4,200,000₫',
            shipping: '30,000₫',
            discount: '0₫',
            total: '4,230,000₫',
            address: 'Trần Thị B, 456 Đường DEF, Phường UVW, Quận 2, TP. Hồ Chí Minh, Việt Nam',
            notes: 'Customer requested gift wrapping',
            timeline: [
                {
                    status: 'Order Placed',
                    date: yesterday.toISOString(),
                    note: 'Order has been placed successfully'
                },
                {
                    status: 'Payment Completed',
                    date: yesterday.toISOString(),
                    note: 'Payment has been received via Credit Card'
                },
                {
                    status: 'Processing',
                    date: now.toISOString(),
                    note: 'Order is being processed'
                }
            ]
        },
        {
            id: 'ORD-8899',
            date: yesterday.toISOString(),
            customerName: 'Lê Minh C',
            customerEmail: 'le.minh.c@example.com',
            customerPhone: '0369852147',
            status: 'Shipped',
            statusCode: 'shipped',
            paymentMethod: 'Bank Transfer',
            paymentStatus: 'Paid',
            paymentStatusCode: 'paid',
            items: [
                {
                    name: 'RG 1/144 STRIKE FREEDOM GUNDAM',
                    price: 2800000,
                    quantity: 1,
                    image: '../assets/images/mohinh2.jpg'
                }
            ],
            subtotal: '2,800,000₫',
            shipping: '30,000₫',
            discount: '0₫',
            total: '2,830,000₫',
            address: 'Lê Minh C, 789 Đường GHI, Phường TUV, Quận 3, TP. Hồ Chí Minh, Việt Nam',
            notes: '',
            timeline: [
                {
                    status: 'Order Placed',
                    date: lastWeek.toISOString(),
                    note: 'Order has been placed successfully'
                },
                {
                    status: 'Payment Completed',
                    date: lastWeek.toISOString(),
                    note: 'Payment has been received via Bank Transfer'
                },
                {
                    status: 'Processing',
                    date: yesterday.toISOString(),
                    note: 'Order is being processed'
                },
                {
                    status: 'Shipped',
                    date: now.toISOString(),
                    note: 'Order has been shipped'
                }
            ]
        },
        {
            id: 'ORD-8898',
            date: lastWeek.toISOString(),
            customerName: 'Phạm Thu D',
            customerEmail: 'pham.thu.d@example.com',
            customerPhone: '0741852963',
            status: 'Completed',
            statusCode: 'completed',
            paymentMethod: 'Credit Card',
            paymentStatus: 'Paid',
            paymentStatusCode: 'paid',
            items: [
                {
                    name: 'PG 1/60 RX-78-2 GUNDAM',
                    price: 8500000,
                    quantity: 1,
                    image: '../assets/images/mohinh4.jpg'
                }
            ],
            subtotal: '8,500,000₫',
            shipping: '0₫',
            discount: '0₫',
            total: '8,500,000₫',
            address: 'Phạm Thu D, 012 Đường JKL, Phường QRS, Quận 4, TP. Hồ Chí Minh, Việt Nam',
            notes: 'Customer is a VIP member, free shipping applied',
            timeline: [
                {
                    status: 'Order Placed',
                    date: lastMonth.toISOString(),
                    note: 'Order has been placed successfully'
                },
                {
                    status: 'Payment Completed',
                    date: lastMonth.toISOString(),
                    note: 'Payment has been received via Credit Card'
                },
                {
                    status: 'Processing',
                    date: lastWeek.toISOString(),
                    note: 'Order is being processed'
                },
                {
                    status: 'Shipped',
                    date: lastWeek.toISOString(),
                    note: 'Order has been shipped'
                },
                {
                    status: 'Completed',
                    date: yesterday.toISOString(),
                    note: 'Order has been delivered and completed'
                }
            ]
        },
        {
            id: 'ORD-8897',
            date: lastMonth.toISOString(),
            customerName: 'Hoàng Văn E',
            customerEmail: 'hoang.van.e@example.com',
            customerPhone: '0258963147',
            status: 'Cancelled',
            statusCode: 'cancelled',
            paymentMethod: 'Cash on Delivery',
            paymentStatus: 'Unpaid',
            paymentStatusCode: 'unpaid',
            items: [
                {
                    name: 'HG 1/144 GUNDAM EXIA',
                    price: 1500000,
                    quantity: 1,
                    image: '../assets/images/mohinh3.jpg'
                }
            ],
            subtotal: '1,500,000₫',
            shipping: '30,000₫',
            discount: '0₫',
            total: '1,530,000₫',
            address: 'Hoàng Văn E, 345 Đường MNO, Phường NOP, Quận 5, TP. Hồ Chí Minh, Việt Nam',
            notes: 'Customer cancelled due to change of mind',
            timeline: [
                {
                    status: 'Order Placed',
                    date: lastMonth.toISOString(),
                    note: 'Order has been placed successfully'
                },
                {
                    status: 'Cancelled',
                    date: lastMonth.toISOString(),
                    note: 'Order has been cancelled by customer'
                }
            ]
        }
    ];
}

/**
 * Apply filtering to orders
 */
function filterOrders() {
    // Reset current page when filtering
    currentPage = 1;
    
    // Start with all orders
    let filtered = [...allOrders];
    
    // Apply status filter
    if (currentFilters.status) {
        filtered = filtered.filter(order => 
            order.statusCode === currentFilters.status
        );
    }
    
    // Apply payment method filter
    if (currentFilters.paymentMethod) {
        filtered = filtered.filter(order => {
            // Handle different payment method formats
            const paymentMethod = order.paymentMethod.toLowerCase();
            
            if (currentFilters.paymentMethod === 'cod') {
                return paymentMethod.includes('cash') || paymentMethod.includes('cod');
            } else if (currentFilters.paymentMethod === 'credit') {
                return paymentMethod.includes('credit') || paymentMethod.includes('card');
            } else if (currentFilters.paymentMethod === 'bank') {
                return paymentMethod.includes('bank') || paymentMethod.includes('transfer');
            }
            
            return false;
        });
    }
    
    // Apply payment status filter
    if (currentFilters.paymentStatus) {
        filtered = filtered.filter(order => 
            order.paymentStatusCode === currentFilters.paymentStatus
        );
    }
    
    // Apply date range filter
    if (currentFilters.startDate && currentFilters.endDate) {
        // Add one day to end date to include the end date in the range
        const endDate = new Date(currentFilters.endDate);
        endDate.setDate(endDate.getDate() + 1);
        
        filtered = filtered.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= currentFilters.startDate && orderDate < endDate;
        });
    } else if (currentFilters.startDate) {
        filtered = filtered.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= currentFilters.startDate;
        });
    } else if (currentFilters.endDate) {
        // Add one day to end date to include the end date in the range
        const endDate = new Date(currentFilters.endDate);
        endDate.setDate(endDate.getDate() + 1);
        
        filtered = filtered.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate < endDate;
        });
    }
    
    // Apply search filter
    if (currentFilters.searchTerm) {
        filtered = filtered.filter(order => {
            const term = currentFilters.searchTerm.toLowerCase();
            
            // Search in order ID
            if (order.id.toLowerCase().includes(term)) return true;
            
            // Search in customer name
            if (order.customerName.toLowerCase().includes(term)) return true;
            
            // Search in customer email
            if (order.customerEmail.toLowerCase().includes(term)) return true;
            
            // Search in items
            if (order.items && order.items.some(item => 
                item.name.toLowerCase().includes(term)
            )) return true;
            
            // Search in total
            if (order.total.includes(term)) return true;
            
            return false;
        });
    }
    
    // Sort by date (newest first by default)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Update current orders
    currentOrders = filtered;
    
    // Display orders
    displayOrders();
}

/**
 * Update order counts
 */
function updateOrderCounts() {
    // Count orders by status
    const pendingCount = allOrders.filter(order => order.statusCode === 'pending').length;
    const processingCount = allOrders.filter(order => order.statusCode === 'processing').length;
    const shippedCount = allOrders.filter(order => order.statusCode === 'shipped').length;
    const completedCount = allOrders.filter(order => order.statusCode === 'completed').length;
    const cancelledCount = allOrders.filter(order => order.statusCode === 'cancelled').length;
    
    // Update count displays
    document.getElementById('pendingOrdersCount').textContent = pendingCount;
    document.getElementById('processingOrdersCount').textContent = processingCount;
    document.getElementById('shippedOrdersCount').textContent = shippedCount;
    document.getElementById('completedOrdersCount').textContent = completedCount;
    document.getElementById('cancelledOrdersCount').textContent = cancelledCount;
}

/**
 * Display orders with pagination
 */
function displayOrders() {
    const tableBody = document.getElementById('ordersTableBody');
    const noOrdersMessage = document.getElementById('noOrdersMessage');
    
    if (!tableBody || !noOrdersMessage) return;
    
    // Calculate total pages
    totalPages = Math.ceil(currentOrders.length / itemsPerPage);
    
    // Update pagination controls
    updatePaginationControls();
    
    // Show/hide no orders message
    if (currentOrders.length === 0) {
        tableBody.innerHTML = '';
        noOrdersMessage.style.display = 'block';
        document.querySelector('.orders-table-container').style.display = 'none';
        document.querySelector('.bulk-actions-container').style.display = 'none';
        document.querySelector('.pagination-container').style.display = 'none';
        return;
    }
    
    // Show orders table
    noOrdersMessage.style.display = 'none';
    document.querySelector('.orders-table-container').style.display = 'block';
    document.querySelector('.bulk-actions-container').style.display = 'flex';
    document.querySelector('.pagination-container').style.display = 'flex';
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get orders for current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, currentOrders.length);
    const pageOrders = currentOrders.slice(startIndex, endIndex);
    
    // Add orders to table
    pageOrders.forEach(order => {
        const row = document.createElement('tr');
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        // Format items
        const itemsText = order.items.map(item => 
            `${item.name} x${item.quantity}`
        ).join(', ');
        
        // Create status badge
        const statusClass = order.statusCode;
        const statusText = capitalize(order.statusCode);
        
        // Create payment status badge
        const paymentStatusClass = order.paymentStatusCode;
        const paymentStatusText = capitalize(order.paymentStatusCode);
        
        row.innerHTML = `
            <td>
                <input type="checkbox" class="order-checkbox" value="${order.id}">
            </td>
            <td>${order.id}</td>
            <td>${order.customerName}</td>
            <td>${formattedDate}</td>
            <td class="item-list" title="${itemsText}">
                ${order.items.length} item${order.items.length > 1 ? 's' : ''}
            </td>
            <td>${order.total}</td>
            <td>${order.paymentMethod}</td>
            <td>
                <span class="payment-badge ${paymentStatusClass}">${paymentStatusText}</span>
            </td>
            <td>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view" data-id="${order.id}" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit" data-id="${order.id}" title="Edit Status">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn print" data-id="${order.id}" title="Print Order">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to checkboxes
    const checkboxes = document.querySelectorAll('.order-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const orderId = this.value;
            
            if (this.checked) {
                // Add to selected orders
                if (!selectedOrders.includes(orderId)) {
                    selectedOrders.push(orderId);
                }
            } else {
                // Remove from selected orders
                const index = selectedOrders.indexOf(orderId);
                if (index > -1) {
                    selectedOrders.splice(index, 1);
                }
            }
            
            // Update select all checkbox
            const selectAllCheckbox = document.getElementById('selectAll');
            if (selectAllCheckbox) {
                selectAllCheckbox.checked = checkboxes.length > 0 && 
                    Array.from(checkboxes).every(cb => cb.checked);
            }
            
            updateSelectedCount();
            updateBulkActionButtons();
        });
    });
    
    // Add event listeners to action buttons
    const viewButtons = document.querySelectorAll('.action-btn.view');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.getAttribute('data-id');
            viewOrderDetails(orderId);
        });
    });
    
    const editButtons = document.querySelectorAll('.action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.getAttribute('data-id');
            showEditStatusDialog(orderId);
        });
    });
    
    const printButtons = document.querySelectorAll('.action-btn.print');
    printButtons.forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.getAttribute('data-id');
            printSingleOrder(orderId);
        });
    });
}

/**
 * Update pagination controls
 */
function updatePaginationControls() {
    const currentPageElem = document.getElementById('currentPage');
    const totalPagesElem = document.getElementById('totalPages');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    
    if (currentPageElem) {
        currentPageElem.textContent = currentPage;
    }
    
    if (totalPagesElem) {
        totalPagesElem.textContent = totalPages;
    }
    
    if (prevPageBtn) {
        prevPageBtn.disabled = currentPage === 1;
    }
    
    if (nextPageBtn) {
        nextPageBtn.disabled = currentPage === totalPages;
    }
}

/**
 * Update selected items count display
 */
function updateSelectedCount() {
    const selectedCountElem = document.querySelector('.selected-count');
    if (selectedCountElem) {
        selectedCountElem.textContent = `${selectedOrders.length} orders selected`;
    }
    
    // Update count in bulk modal
    const bulkStatusCount = document.getElementById('bulkStatusCount');
    if (bulkStatusCount) {
        bulkStatusCount.textContent = selectedOrders.length;
    }
}

/**
 * Update bulk action buttons enabled state
 */
function updateBulkActionButtons() {
    const bulkButtons = document.querySelectorAll('.bulk-action-btn');
    const hasSelected = selectedOrders.length > 0;
    
    bulkButtons.forEach(button => {
        button.disabled = !hasSelected;
    });
}

/**
 * Set default dates for date range picker
 */
function setDefaultDates() {
    const now = new Date();
    
    // Set end date to today
    const endDate = document.getElementById('endDate');
    if (endDate) {
        const today = now.toISOString().split('T')[0];
        endDate.value = today;
    }
    
    // Set start date to 30 days ago
    const startDate = document.getElementById('startDate');
    if (startDate) {
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);
        startDate.value = thirtyDaysAgo.toISOString().split('T')[0];
    }
}

/**
 * Reset all filters
 */
function resetFilters() {
    // Reset filter selections
    const statusFilter = document.getElementById('statusFilter');
    const paymentFilter = document.getElementById('paymentFilter');
    const paymentStatusFilter = document.getElementById('paymentStatusFilter');
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    const orderSearch = document.getElementById('orderSearch');
    
    if (statusFilter) statusFilter.value = '';
    if (paymentFilter) paymentFilter.value = '';
    if (paymentStatusFilter) paymentStatusFilter.value = '';
    if (startDate) startDate.value = '';
    if (endDate) endDate.value = '';
    if (orderSearch) orderSearch.value = '';
    
    // Reset filter values
    currentFilters = {
        status: '',
        paymentMethod: '',
        paymentStatus: '',
        startDate: null,
        endDate: null,
        searchTerm: ''
    };
    
    // Apply filters
    filterOrders();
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
 * View order details
 */
function viewOrderDetails(orderId) {
    const order = allOrders.find(order => order.id === orderId);
    if (!order) return;
    
    // Set current order ID
    currentOrderId = orderId;
    
    // Update modal content
    document.getElementById('modalOrderId').textContent = order.id;
    
    // Format date
    const orderDate = new Date(order.date);
    const formattedDate = orderDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
    document.getElementById('modalOrderDate').textContent = formattedDate;
    
    // Set order status
    const statusBadge = document.getElementById('modalOrderStatus');
    statusBadge.textContent = capitalize(order.statusCode);
    statusBadge.className = `status-badge ${order.statusCode}`;
    
    // Set customer info
    document.getElementById('modalCustomerInfo').innerHTML = `
        <p class="customer-name">${order.customerName}</p>
        <p class="customer-email">${order.customerEmail}</p>
        <p class="customer-phone">${order.customerPhone || 'N/A'}</p>
    `;
    
    // Set shipping address
    document.getElementById('modalShippingAddress').innerHTML = formatAddress(order.address);
    
    // Set payment info
    document.getElementById('modalPaymentMethod').textContent = order.paymentMethod;
    
    const paymentStatusBadge = document.getElementById('modalPaymentStatus');
    paymentStatusBadge.textContent = capitalize(order.paymentStatusCode);
    paymentStatusBadge.className = `payment-badge ${order.paymentStatusCode}`;
    
    // Set order items
    const modalOrderItems = document.getElementById('modalOrderItems');
    modalOrderItems.innerHTML = '';
    
    order.items.forEach(item => {
        const row = document.createElement('tr');
        
        // Calculate item total
        let itemPrice = item.price;
        if (typeof itemPrice === 'string') {
            itemPrice = parseInt(itemPrice.replace(/\D/g, ''));
        }
        const itemTotal = itemPrice * item.quantity;
        
        row.innerHTML = `
            <td class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </td>
            <td>${item.name}</td>
            <td>${itemPrice.toLocaleString()}₫</td>
            <td>${item.quantity}</td>
            <td>${itemTotal.toLocaleString()}₫</td>
        `;
        
        modalOrderItems.appendChild(row);
    });
    
    // Set order totals
    document.getElementById('modalSubtotal').textContent = order.subtotal;
    document.getElementById('modalShipping').textContent = order.shipping || '0₫';
    document.getElementById('modalDiscount').textContent = order.discount || '0₫';
    document.getElementById('modalTotal').textContent = order.total;
    
    // Set order notes
    document.getElementById('orderNotes').value = order.notes || '';
    
    // Set order timeline
    const orderTimeline = document.getElementById('orderTimeline');
    orderTimeline.innerHTML = '';
    
    if (order.timeline && order.timeline.length > 0) {
        order.timeline.forEach(event => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            
            // Determine icon based on status
            let icon = 'shopping-cart';
            if (event.status.toLowerCase().includes('payment')) icon = 'credit-card';
            else if (event.status.toLowerCase().includes('processing')) icon = 'cog';
            else if (event.status.toLowerCase().includes('shipped')) icon = 'truck';
            else if (event.status.toLowerCase().includes('delivered') || 
                     event.status.toLowerCase().includes('completed')) icon = 'check-circle';
            else if (event.status.toLowerCase().includes('cancelled')) icon = 'times-circle';
            
            // Format date
            const eventDate = new Date(event.date);
            const formattedEventDate = eventDate.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            timelineItem.innerHTML = `
                <div class="timeline-icon">
                    <i class="fas fa-${icon}"></i>
                </div>
                <div class="timeline-content">
                    <h5>${event.status}</h5>
                    <p class="timeline-date">${formattedEventDate}</p>
                    ${event.note ? `<p class="timeline-note">${event.note}</p>` : ''}
                </div>
            `;
            
            orderTimeline.appendChild(timelineItem);
        });
    } else {
        // Create default timeline if none exists
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        
        timelineItem.innerHTML = `
            <div class="timeline-icon">
                <i class="fas fa-shopping-cart"></i>
            </div>
            <div class="timeline-content">
                <h5>Order Placed</h5>
                <p class="timeline-date">${formattedDate}</p>
            </div>
        `;
        
        orderTimeline.appendChild(timelineItem);
    }
    
    // Set status dropdown current value
    const updateOrderStatus = document.getElementById('updateOrderStatus');
    if (updateOrderStatus) {
        updateOrderStatus.value = '';
    }
    
    // Show modal
    showModal(document.getElementById('orderDetailsModal'));
}

/**
 * Format address for display
 */
function formatAddress(address) {
    if (!address) return '<p>No address provided</p>';
    
    // If address is already formatted with multiple lines, just return it
    if (address.includes('<p>')) return address;
    
    // Try to parse parts from comma separated string
    const parts = address.split(',').map(part => part.trim());
    
    let html = '';
    parts.forEach(part => {
        html += `<p>${part}</p>`;
    });
    
    return html;
}

/**
 * Show bulk status update modal
 */
function showBulkStatusModal() {
    const modal = document.getElementById('bulkStatusModal');
    
    // Reset form
    document.getElementById('bulkStatus').selectedIndex = 0;
    document.getElementById('notifyCustomers').checked = true;
    
    // Show modal
    showModal(modal);
}

/**
 * Show edit status dialog directly from table
 */
function showEditStatusDialog(orderId) {
    // Set current order ID
    currentOrderId = orderId;
    
    // Get current status
    const order = allOrders.find(order => order.id === orderId);
    if (!order) return;
    
    // Create a temporary dialog
    const dialog = document.createElement('div');
    dialog.className = 'edit-status-dialog';
    dialog.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1002;
        min-width: 300px;
    `;
    
    dialog.innerHTML = `
        <h3>Update Order Status</h3>
        <p>Order: ${orderId}</p>
        <div class="form-group" style="margin: 15px 0;">
            <label for="quickStatus" style="display: block; margin-bottom: 8px;">Status:</label>
            <select id="quickStatus" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
                <option value="pending" ${order.statusCode === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="processing" ${order.statusCode === 'processing' ? 'selected' : ''}>Processing</option>
                <option value="shipped" ${order.statusCode === 'shipped' ? 'selected' : ''}>Shipped</option>
                <option value="completed" ${order.statusCode === 'completed' ? 'selected' : ''}>Completed</option>
                <option value="cancelled" ${order.statusCode === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelStatusBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveQuickStatusBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Update</button>
        </div>
    `;
    
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        z-index: 1001;
    `;
    
    // Add to document
    document.body.appendChild(overlay);
    document.body.appendChild(dialog);
    
    // Handle cancel
    document.getElementById('cancelStatusBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle update
    document.getElementById('saveQuickStatusBtn').addEventListener('click', function() {
        const newStatus = document.getElementById('quickStatus').value;
        
        // Update order status
        updateOrderStatusQuick(orderId, newStatus);
        
        // Remove dialog
        overlay.remove();
        dialog.remove();
    });
}

/**
 * Update order status from quick dialog
 */
function updateOrderStatusQuick(orderId, newStatus) {
    const order = allOrders.find(order => order.id === orderId);
    if (!order || order.statusCode === newStatus) return;
    
    // Update order status
    order.statusCode = newStatus;
    order.status = capitalize(newStatus);
    
    // Add to timeline
    if (!order.timeline) order.timeline = [];
    
    order.timeline.push({
        status: capitalize(newStatus),
        date: new Date().toISOString(),
        note: `Status updated to ${capitalize(newStatus)}`
    });
    
    // Update payment status for completed orders
    if (newStatus === 'completed' && order.paymentStatusCode === 'unpaid') {
        order.paymentStatusCode = 'paid';
        order.paymentStatus = 'Paid';
        
        // Add payment to timeline
        order.timeline.push({
            status: 'Payment Completed',
            date: new Date().toISOString(),
            note: 'Payment has been marked as received upon order completion'
        });
    }
    
    // Save changes
    saveOrderChanges();
    
    // Show success message
    showToast('Order status updated successfully');
}

/**
 * Update order status from details modal
 */
function updateOrderStatus() {
    const newStatus = document.getElementById('updateOrderStatus').value;
    if (!newStatus || !currentOrderId) return;
    
    const order = allOrders.find(order => order.id === currentOrderId);
    if (!order || order.statusCode === newStatus) return;
    
    // Update order status
    order.statusCode = newStatus;
    order.status = capitalize(newStatus);
    
    // Add to timeline
    if (!order.timeline) order.timeline = [];
    
    order.timeline.push({
        status: capitalize(newStatus),
        date: new Date().toISOString(),
        note: `Status updated to ${capitalize(newStatus)}`
    });
    
    // Update payment status for completed orders
    if (newStatus === 'completed' && order.paymentStatusCode === 'unpaid') {
        order.paymentStatusCode = 'paid';
        order.paymentStatus = 'Paid';
        
        // Add payment to timeline
        order.timeline.push({
            status: 'Payment Completed',
            date: new Date().toISOString(),
            note: 'Payment has been marked as received upon order completion'
        });
    }
    
    // Save changes
    saveOrderChanges();
    
    // Update modal display
    viewOrderDetails(currentOrderId);
    
    // Reset status dropdown
    document.getElementById('updateOrderStatus').value = '';
    
    // Show success message
    showToast('Order status updated successfully');
}

/**
 * Update status for selected orders
 */
function updateSelectedOrdersStatus() {
    if (selectedOrders.length === 0) return;
    
    // Get new status
    const newStatus = document.getElementById('bulkStatus').value;
    const notifyCustomers = document.getElementById('notifyCustomers').checked;
    
    // Update status for each selected order
    let updatedCount = 0;
    
    selectedOrders.forEach(orderId => {
        const order = allOrders.find(order => order.id === orderId);
        if (!order || order.statusCode === newStatus) return;
        
        // Update order status
        order.statusCode = newStatus;
        order.status = capitalize(newStatus);
        
        // Add to timeline
        if (!order.timeline) order.timeline = [];
        
        order.timeline.push({
            status: capitalize(newStatus),
            date: new Date().toISOString(),
            note: `Status updated to ${capitalize(newStatus)}${notifyCustomers ? ' (Customer notified)' : ''}`
        });
        
        // Update payment status for completed orders
        if (newStatus === 'completed' && order.paymentStatusCode === 'unpaid') {
            order.paymentStatusCode = 'paid';
            order.paymentStatus = 'Paid';
            
            // Add payment to timeline
            order.timeline.push({
                status: 'Payment Completed',
                date: new Date().toISOString(),
                note: 'Payment has been marked as received upon order completion'
            });
        }
        
        updatedCount++;
    });
    
    if (updatedCount > 0) {
        // Save changes
        saveOrderChanges();
        
        // Clear selected orders
        selectedOrders = [];
        updateSelectedCount();
        updateBulkActionButtons();
        
        // Refresh display
        filterOrders();
        
        // Show success message
        showToast(`${updatedCount} orders updated successfully`);
    }
}

/**
 * Save order notes
 */
function saveOrderNotes() {
    if (!currentOrderId) return;
    
    const order = allOrders.find(order => order.id === currentOrderId);
    if (!order) return;
    
    // Get notes
    const notes = document.getElementById('orderNotes').value;
    
    // Update order notes
    order.notes = notes;
    
    // Save changes
    saveOrderChanges();
    
    // Show success message
    showToast('Order notes saved successfully');
}

/**
 * Save order changes to localStorage
 */
function saveOrderChanges() {
    // In a real application, this would be an API call
    localStorage.setItem('sampleOrders', JSON.stringify(allOrders));
    
    // Update order counts
    updateOrderCounts();
}

/**
 * Generate invoice for current order
 */
function generateInvoice() {
    if (!currentOrderId) return;
    
    const order = allOrders.find(order => order.id === currentOrderId);
    if (!order) return;
    
    // In a real application, this would generate a PDF invoice
    // For this demo, we'll just show a message
    alert(`Invoice for Order ${order.id} has been generated and is ready for download.`);
}

/**
 * Print current order
 */
function printOrder() {
    if (!currentOrderId) return;
    
    const order = allOrders.find(order => order.id === currentOrderId);
    if (!order) return;
    
    // Create a printable version of the order details
    const printWindow = window.open('', '_blank');
    
    // Format date
    const orderDate = new Date(order.date);
    const formattedDate = orderDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Order ${order.id}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .logo { max-width: 200px; height: auto; }
                .order-details { margin-bottom: 20px; }
                .section { margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .footer { margin-top: 50px; text-align: center; font-size: 0.8em; }
                @media print {
                    body { margin: 0.5cm; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="no-print" style="text-align: right; margin-bottom: 20px;">
                <button onclick="window.print()">Print</button>
                <button onclick="window.close()">Close</button>
            </div>
            
            <div class="header">
                <img src="../assets/images/logo.png" alt="Gundam UP&GO" class="logo">
                <h1>Order Details</h1>
            </div>
            
            <div class="order-details">
                <h2>Order #${order.id}</h2>
                <p><strong>Date:</strong> ${formattedDate}</p>
                <p><strong>Status:</strong> ${capitalize(order.statusCode)}</p>
            </div>
            
            <div class="section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
                <p><strong>Phone:</strong> ${order.customerPhone || 'N/A'}</p>
            </div>
            
            <div class="section">
                <h3>Shipping Address</h3>
                ${formatAddress(order.address).replace(/<p>/g, '<p>').replace(/<\/p>/g, '</p>')}
            </div>
            
            <div class="section">
                <h3>Payment Information</h3>
                <p><strong>Method:</strong> ${order.paymentMethod}</p>
                <p><strong>Status:</strong> ${capitalize(order.paymentStatusCode)}</p>
            </div>
            
            <div class="section">
                <h3>Order Items</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => {
                            let itemPrice = item.price;
                            if (typeof itemPrice === 'string') {
                                itemPrice = parseInt(itemPrice.replace(/\D/g, ''));
                            }
                            const itemTotal = itemPrice * item.quantity;
                            
                            return `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${itemPrice.toLocaleString()}₫</td>
                                    <td>${item.quantity}</td>
                                    <td>${itemTotal.toLocaleString()}₫</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="section" style="text-align: right;">
                <p><strong>Subtotal:</strong> ${order.subtotal}</p>
                <p><strong>Shipping:</strong> ${order.shipping || '0₫'}</p>
                <p><strong>Discount:</strong> ${order.discount || '0₫'}</p>
                <p style="font-size: 1.2em;"><strong>Total:</strong> ${order.total}</p>
            </div>
            
            ${order.notes ? `
                <div class="section">
                    <h3>Notes</h3>
                    <p>${order.notes}</p>
                </div>
            ` : ''}
            
            <div class="footer">
                <p>Thank you for shopping with Gundam UP&GO!</p>
                <p>For any questions or concerns, please contact us at support@gundamupgo.com or call 0123456789.</p>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}

/**
 * Email customer about their order
 */
function emailCustomer() {
    if (!currentOrderId) return;
    
    const order = allOrders.find(order => order.id === currentOrderId);
    if (!order) return;
    
    // In a real application, this would send an email
    // For this demo, we'll just show a message
    showToast(`Email sent to ${order.customerEmail} about Order ${order.id}`);
}

/**
 * Print single order
 */
function printSingleOrder(orderId) {
    currentOrderId = orderId;
    printOrder();
}

/**
 * Print selected orders
 */
function printSelectedOrders() {
    if (selectedOrders.length === 0) return;
    
    // In a real application, this would print a batch of orders
    // For this demo, we'll just show a message
    alert(`Printing ${selectedOrders.length} selected orders...`);
}

/**
 * Print all orders
 */
function printAllOrders() {
    // In a real application, this would print all orders
    // For this demo, we'll just show a message
    alert(`Printing all ${currentOrders.length} orders...`);
}

/**
 * Export single order
 */
function exportSingleOrder(orderId) {
    currentOrderId = orderId;
    
    const order = allOrders.find(order => order.id === orderId);
    if (!order) return;
    
    // In a real application, this would export to CSV or Excel
    // For this demo, we'll just show a message
    alert(`Exporting Order ${order.id} to CSV...`);
}

/**
 * Export selected orders
 */
function exportSelectedOrders() {
    if (selectedOrders.length === 0) return;
    
    // In a real application, this would export to CSV or Excel
    // For this demo, we'll just show a message
    alert(`Exporting ${selectedOrders.length} selected orders to CSV...`);
}

/**
 * Export all orders
 */
function exportAllOrders() {
    // In a real application, this would export to CSV or Excel
    // For this demo, we'll just show a message
    alert(`Exporting all ${currentOrders.length} orders to CSV...`);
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
 * Capitalize first letter of string
 */
function capitalize(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
}