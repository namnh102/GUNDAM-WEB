/**
 * Gundam UP&GO Admin
 * Customers Management JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize customers management
    initCustomersPage();
});

/**
 * Initialize customers page functionality
 */
function initCustomersPage() {
    // Initialize modals
    initModals();
    
    // Initialize event listeners
    initEventListeners();
    
    // Initialize tabs in customer details
    initDetailsTabs();
    
    // Load customers data
    loadCustomers();
    
    // Setup filtering
    setupFiltering();
    
    // Setup pagination
    setupPagination();
}

// Global variables
let allCustomers = [];
let currentCustomers = [];
let selectedCustomers = [];
let currentPage = 1;
let itemsPerPage = 10;
let totalPages = 1;
let currentFilters = {
    status: '',
    membership: '',
    registration: '',
    searchTerm: ''
};

// Current customer ID for operations
let currentCustomerId = null;

/**
 * Initialize modal dialogs
 */
function initModals() {
    // Customer details modal
    const customerDetailsModal = document.getElementById('customerDetailsModal');
    const closeCustomerDetailsBtn = document.getElementById('closeCustomerDetailsBtn');
    
    if (closeCustomerDetailsBtn) {
        closeCustomerDetailsBtn.addEventListener('click', function() {
            hideModal(customerDetailsModal);
        });
    }
    
    // Customer form modal
    const customerFormModal = document.getElementById('customerFormModal');
    const closeCustomerFormBtn = document.getElementById('closeCustomerFormBtn');
    const cancelCustomerFormBtn = document.getElementById('cancelCustomerFormBtn');
    
    if (closeCustomerFormBtn) {
        closeCustomerFormBtn.addEventListener('click', function() {
            hideModal(customerFormModal);
        });
    }
    
    if (cancelCustomerFormBtn) {
        cancelCustomerFormBtn.addEventListener('click', function() {
            hideModal(customerFormModal);
        });
    }
    
    // Password toggle
    const togglePasswordBtn = document.querySelector('.toggle-password');
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('customerPassword');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                passwordInput.type = 'password';
                this.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });
    }
    
    // Bulk email modal
    const bulkEmailModal = document.getElementById('bulkEmailModal');
    const closeBulkEmailBtn = document.getElementById('closeBulkEmailBtn');
    const cancelBulkEmailBtn = document.getElementById('cancelBulkEmailBtn');
    const sendBulkEmailBtn = document.getElementById('sendBulkEmailBtn');
    
    if (closeBulkEmailBtn) {
        closeBulkEmailBtn.addEventListener('click', function() {
            hideModal(bulkEmailModal);
        });
    }
    
    if (cancelBulkEmailBtn) {
        cancelBulkEmailBtn.addEventListener('click', function() {
            hideModal(bulkEmailModal);
        });
    }
    
    if (sendBulkEmailBtn) {
        sendBulkEmailBtn.addEventListener('click', function() {
            sendBulkEmail();
        });
    }
    
    // Email template select
    const emailTemplate = document.getElementById('emailTemplate');
    if (emailTemplate) {
        emailTemplate.addEventListener('change', function() {
            loadEmailTemplate(this.value);
        });
    }
    
    // Bulk status modal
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
            updateSelectedCustomersStatus();
        });
    }
    
    // Delete confirmation modal
    const deleteConfirmModal = document.getElementById('deleteConfirmModal');
    const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    
    if (closeDeleteModalBtn) {
        closeDeleteModalBtn.addEventListener('click', function() {
            hideModal(deleteConfirmModal);
        });
    }
    
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', function() {
            hideModal(deleteConfirmModal);
        });
    }
    
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', function() {
            if (currentCustomerId) {
                deleteCustomer(currentCustomerId);
            } else if (selectedCustomers.length > 0) {
                deleteSelectedCustomers();
            }
            hideModal(deleteConfirmModal);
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
    // Add customer button
    const addCustomerBtn = document.getElementById('addCustomerBtn');
    if (addCustomerBtn) {
        addCustomerBtn.addEventListener('click', function() {
            showAddCustomerModal();
        });
    }
    
    // Customer form submit
    const customerForm = document.getElementById('customerForm');
    if (customerForm) {
        customerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCustomer();
        });
    }
    
    // Bulk action buttons
    const bulkEmailBtn = document.getElementById('bulkEmailBtn');
    const bulkStatusBtn = document.getElementById('bulkStatusBtn');
    const exportSelectedBtn = document.getElementById('exportSelectedBtn');
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    
    if (bulkEmailBtn) {
        bulkEmailBtn.addEventListener('click', function() {
            if (selectedCustomers.length > 0) {
                showBulkEmailModal();
            }
        });
    }
    
    if (bulkStatusBtn) {
        bulkStatusBtn.addEventListener('click', function() {
            if (selectedCustomers.length > 0) {
                showBulkStatusModal();
            }
        });
    }
    
    if (exportSelectedBtn) {
        exportSelectedBtn.addEventListener('click', function() {
            if (selectedCustomers.length > 0) {
                exportSelectedCustomers();
            }
        });
    }
    
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', function() {
            if (selectedCustomers.length > 0) {
                showDeleteConfirmModal(true);
            }
        });
    }
    
    // Export all customers
    const exportCustomersBtn = document.getElementById('exportCustomersBtn');
    if (exportCustomersBtn) {
        exportCustomersBtn.addEventListener('click', function() {
            exportAllCustomers();
        });
    }
    
    // Select all checkbox
    const selectAllCheckbox = document.getElementById('selectAll');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.customer-checkbox');
            
            checkboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
                
                // Update selected customers array
                const customerId = checkbox.value;
                if (this.checked) {
                    if (!selectedCustomers.includes(customerId)) {
                        selectedCustomers.push(customerId);
                    }
                } else {
                    const index = selectedCustomers.indexOf(customerId);
                    if (index > -1) {
                        selectedCustomers.splice(index, 1);
                    }
                }
            });
            
            updateSelectedCount();
            updateBulkActionButtons();
        });
    }
    
    // Search input
    const customerSearch = document.getElementById('customerSearch');
    const searchBtn = document.getElementById('searchBtn');
    
    if (customerSearch && searchBtn) {
        searchBtn.addEventListener('click', function() {
            currentFilters.searchTerm = customerSearch.value.trim().toLowerCase();
            filterCustomers();
        });
        
        customerSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                currentFilters.searchTerm = this.value.trim().toLowerCase();
                filterCustomers();
            }
        });
    }
    
    // Reset filters
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const resetFiltersEmptyBtn = document.getElementById('resetFiltersEmptyBtn');
    
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }
    
    if (resetFiltersEmptyBtn) {
        resetFiltersEmptyBtn.addEventListener('click', resetFilters);
    }
    
    // Customer details actions
    const saveNotesBtn = document.getElementById('saveNotesBtn');
    if (saveNotesBtn) {
        saveNotesBtn.addEventListener('click', function() {
            saveCustomerNotes();
        });
    }
    
    // Customer actions in details modal
    const editCustomerBtn = document.getElementById('editCustomerBtn');
    const emailCustomerBtn = document.getElementById('emailCustomerBtn');
    const loginAsCustomerBtn = document.getElementById('loginAsCustomerBtn');
    const deleteCustomerBtn = document.getElementById('deleteCustomerBtn');
    
    if (editCustomerBtn) {
        editCustomerBtn.addEventListener('click', function() {
            if (currentCustomerId) {
                showEditCustomerModal(currentCustomerId);
            }
        });
    }
    
    if (emailCustomerBtn) {
        emailCustomerBtn.addEventListener('click', function() {
            if (currentCustomerId) {
                showEmailCustomerModal(currentCustomerId);
            }
        });
    }
    
    if (loginAsCustomerBtn) {
        loginAsCustomerBtn.addEventListener('click', function() {
            if (currentCustomerId) {
                loginAsCustomer(currentCustomerId);
            }
        });
    }
    
    if (deleteCustomerBtn) {
        deleteCustomerBtn.addEventListener('click', function() {
            if (currentCustomerId) {
                showDeleteConfirmModal();
            }
        });
    }
}

/**
 * Initialize tabs in customer details
 */
function initDetailsTabs() {
    const tabs = document.querySelectorAll('.tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Get active tab content
            const tabName = this.getAttribute('data-tab');
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Hide all tab contents
            const tabContents = document.querySelectorAll('.tab-content');
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Show selected tab content
            const activeContent = document.getElementById(`${tabName}-tab`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });
}

/**
 * Setup filtering for customers
 */
function setupFiltering() {
    // Status filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            currentFilters.status = this.value;
            filterCustomers();
        });
    }
    
    // Membership filter
    const membershipFilter = document.getElementById('membershipFilter');
    if (membershipFilter) {
        membershipFilter.addEventListener('change', function() {
            currentFilters.membership = this.value;
            filterCustomers();
        });
    }
    
    // Registration filter
    const registrationFilter = document.getElementById('registrationFilter');
    if (registrationFilter) {
        registrationFilter.addEventListener('change', function() {
            currentFilters.registration = this.value;
            filterCustomers();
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
            displayCustomers();
        });
    }
    
    // Handle page navigation
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                displayCustomers();
            }
        });
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                displayCustomers();
            }
        });
    }
}

/**
 * Load customers from localStorage
 */
function loadCustomers() {
    try {
        // In a real application, this would be an API call
        // For this demo, we'll use the users from localStorage
        
        // Get all users
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Transform users to customers with additional info
        const customers = users.map((user, index) => {
            // Generate a customer ID if not present
            const customerId = user.id || (index + 1).toString();
            
            // Get registration date
            const regDate = user.registrationDate || new Date().toISOString();
            
            // Get order history
            const orderHistoryKey = `orders_${user.email}`;
            const orderHistory = JSON.parse(localStorage.getItem(orderHistoryKey)) || [];
            
            // Calculate total spent
            const totalSpent = orderHistory.reduce((total, order) => {
                // Handle different total formats
                let orderTotal = 0;
                if (typeof order.total === 'string') {
                    // Extract numeric value from string like "3,600,000₫"
                    orderTotal = parseInt(order.total.replace(/\D/g, '')) || 0;
                } else if (typeof order.total === 'number') {
                    orderTotal = order.total;
                }
                return total + orderTotal;
            }, 0);
            
            // Get wishlist
            const wishlistKey = `wishlist_${user.email}`;
            const wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || [];
            
            // Get addresses
            const addressKey = user.email;
            const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
            const addresses = addressesData[addressKey] ? [addressesData[addressKey]] : [];
            
            // Determine status based on activity
            const lastActivity = orderHistory.length > 0 ? 
                new Date(Math.max(...orderHistory.map(o => new Date(o.date)))) : 
                new Date(regDate);
            
            // If last activity was within 3 months, consider active
            const threeMonthsAgo = new Date();
            threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
            
            const status = lastActivity > threeMonthsAgo ? 'active' : 'inactive';
            
            // Generate activity log
            const activity = [];
            
            // Add registration activity
            activity.push({
                type: 'registration',
                title: 'Account Created',
                description: 'Customer registered an account',
                date: regDate
            });
            
            // Add order activities
            orderHistory.forEach(order => {
                activity.push({
                    type: 'order',
                    title: `Order #${order.id} Placed`,
                    description: `Order total: ${order.total}`,
                    date: order.date,
                    orderId: order.id
                });
            });
            
            // Add wishlist activities if any
            if (wishlist.length > 0) {
                wishlist.forEach(item => {
                    if (item.addedAt) {
                        activity.push({
                            type: 'wishlist',
                            title: 'Added to Wishlist',
                            description: `Product: ${item.name}`,
                            date: item.addedAt
                        });
                    }
                });
            }
            
            // Sort activity by date (newest first)
            activity.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            return {
                id: customerId,
                name: user.name || user.email.split('@')[0],
                email: user.email,
                phone: user.phone || '',
                registrationDate: regDate,
                orders: orderHistory,
                totalSpent: totalSpent,
                orderCount: orderHistory.length,
                wishlist: wishlist,
                addresses: addresses,
                status: status,
                membership: user.membership || 'standard',
                notes: user.notes || '',
                activity: activity
            };
        });
        
        // If no customers, create sample data
        if (customers.length === 0) {
            createSampleCustomers();
            allCustomers = getSampleCustomers();
        } else {
            allCustomers = customers;
        }
        
        // Update customer stats
        updateCustomerStats();
        
        // Apply initial filtering
        filterCustomers();
    } catch (error) {
        console.error('Error loading customers:', error);
        showToast('Error loading customers', 'error');
    }
}

/**
 * Create sample customers if none exist
 */
function createSampleCustomers() {
    // In a real application, this would not be necessary
    // This is just for demo purposes
    localStorage.setItem('sampleCustomers', JSON.stringify(getSampleCustomers()));
}

/**
 * Get sample customers for demonstration
 */
function getSampleCustomers() {
    // Get sample customers from localStorage or create new ones
    const sampleCustomers = JSON.parse(localStorage.getItem('sampleCustomers'));
    if (sampleCustomers) return sampleCustomers;
    
    // Define new sample customers
    const now = new Date();
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const oneYearAgo = new Date(now);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    return [
        {
            id: '1',
            name: 'Nguyễn Văn A',
            email: 'nguyen.van.a@example.com',
            phone: '0123456789',
            registrationDate: now.toISOString(),
            orders: [
                {
                    id: 'ORD-8901',
                    date: now.toISOString(),
                    total: '3,600,000₫',
                    status: 'Pending',
                    items: [
                        {
                            name: 'MG 1/100 GUNDAM BARBATOS',
                            price: 3600000,
                            quantity: 1,
                            image: '../assets/images/mohinh7.jpg'
                        }
                    ]
                }
            ],
            totalSpent: 3600000,
            orderCount: 1,
            wishlist: [
                {
                    name: 'PG 1/60 RX-78-2 GUNDAM',
                    price: 8500000,
                    image: '../assets/images/mohinh4.jpg',
                    addedAt: now.toISOString()
                }
            ],
            addresses: [
                {
                    firstName: 'Nguyễn Văn A',
                    phone: '0123456789',
                    address: '123 Đường ABC',
                    city: 'Quận 1, TP. Hồ Chí Minh'
                }
            ],
            status: 'active',
            membership: 'standard',
            notes: 'New customer, first purchase on Gundam models',
            activity: [
                {
                    type: 'registration',
                    title: 'Account Created',
                    description: 'Customer registered an account',
                    date: now.toISOString()
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8901 Placed',
                    description: 'Order total: 3,600,000₫',
                    date: now.toISOString(),
                    orderId: 'ORD-8901'
                },
                {
                    type: 'wishlist',
                    title: 'Added to Wishlist',
                    description: 'Product: PG 1/60 RX-78-2 GUNDAM',
                    date: now.toISOString()
                }
            ]
        },
        {
            id: '2',
            name: 'Trần Thị B',
            email: 'tran.thi.b@example.com',
            phone: '0987654321',
            registrationDate: lastMonth.toISOString(),
            orders: [
                {
                    id: 'ORD-8900',
                    date: lastMonth.toISOString(),
                    total: '4,200,000₫',
                    status: 'Completed',
                    items: [
                        {
                            name: 'MG 1/100 GUNDAM WING ZERO CUSTOM',
                            price: 4200000,
                            quantity: 1,
                            image: '../assets/images/mohinh5.jpg'
                        }
                    ]
                },
                {
                    id: 'ORD-8925',
                    date: now.toISOString(),
                    total: '3,000,000₫',
                    status: 'Pending',
                    items: [
                        {
                            name: 'RG 1/144 UNICORN GUNDAM',
                            price: 3000000,
                            quantity: 1,
                            image: '../assets/images/mohinh6.jpg'
                        }
                    ]
                }
            ],
            totalSpent: 7200000,
            orderCount: 2,
            wishlist: [],
            addresses: [
                {
                    firstName: 'Trần Thị B',
                    phone: '0987654321',
                    address: '456 Đường DEF',
                    city: 'Quận 2, TP. Hồ Chí Minh'
                }
            ],
            status: 'active',
            membership: 'vip',
            notes: 'VIP customer, interested in Gundam Wing series',
            activity: [
                {
                    type: 'registration',
                    title: 'Account Created',
                    description: 'Customer registered an account',
                    date: lastMonth.toISOString()
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8900 Placed',
                    description: 'Order total: 4,200,000₫',
                    date: lastMonth.toISOString(),
                    orderId: 'ORD-8900'
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8925 Placed',
                    description: 'Order total: 3,000,000₫',
                    date: now.toISOString(),
                    orderId: 'ORD-8925'
                }
            ]
        },
        {
            id: '3',
            name: 'Lê Minh C',
            email: 'le.minh.c@example.com',
            phone: '0369852147',
            registrationDate: threeMonthsAgo.toISOString(),
            orders: [
                {
                    id: 'ORD-8899',
                    date: threeMonthsAgo.toISOString(),
                    total: '2,800,000₫',
                    status: 'Completed',
                    items: [
                        {
                            name: 'RG 1/144 STRIKE FREEDOM GUNDAM',
                            price: 2800000,
                            quantity: 1,
                            image: '../assets/images/mohinh2.jpg'
                        }
                    ]
                }
            ],
            totalSpent: 2800000,
            orderCount: 1,
            wishlist: [
                {
                    name: 'MG 1/100 GUNDAM EXIA',
                    price: 3600000,
                    image: '../assets/images/mohinh2.jpg',
                    addedAt: threeMonthsAgo.toISOString()
                },
                {
                    name: 'HG 1/144 GUNDAM AERIAL',
                    price: 1800000,
                    image: '../assets/images/mohinh3.jpg',
                    addedAt: threeMonthsAgo.toISOString()
                }
            ],
            addresses: [
                {
                    firstName: 'Lê Minh C',
                    phone: '0369852147',
                    address: '789 Đường GHI',
                    city: 'Quận 3, TP. Hồ Chí Minh'
                }
            ],
            status: 'active',
            membership: 'standard',
            notes: '',
            activity: [
                {
                    type: 'registration',
                    title: 'Account Created',
                    description: 'Customer registered an account',
                    date: threeMonthsAgo.toISOString()
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8899 Placed',
                    description: 'Order total: 2,800,000₫',
                    date: threeMonthsAgo.toISOString(),
                    orderId: 'ORD-8899'
                },
                {
                    type: 'wishlist',
                    title: 'Added to Wishlist',
                    description: 'Product: MG 1/100 GUNDAM EXIA',
                    date: threeMonthsAgo.toISOString()
                },
                {
                    type: 'wishlist',
                    title: 'Added to Wishlist',
                    description: 'Product: HG 1/144 GUNDAM AERIAL',
                    date: threeMonthsAgo.toISOString()
                }
            ]
        },
        {
            id: '4',
            name: 'Phạm Thu D',
            email: 'pham.thu.d@example.com',
            phone: '0741852963',
            registrationDate: sixMonthsAgo.toISOString(),
            orders: [
                {
                    id: 'ORD-8898',
                    date: sixMonthsAgo.toISOString(),
                    total: '8,500,000₫',
                    status: 'Completed',
                    items: [
                        {
                            name: 'PG 1/60 RX-78-2 GUNDAM',
                            price: 8500000,
                            quantity: 1,
                            image: '../assets/images/mohinh4.jpg'
                        }
                    ]
                }
            ],
            totalSpent: 8500000,
            orderCount: 1,
            wishlist: [],
            addresses: [
                {
                    firstName: 'Phạm Thu D',
                    phone: '0741852963',
                    address: '012 Đường JKL',
                    city: 'Quận 4, TP. Hồ Chí Minh'
                }
            ],
            status: 'inactive',
            membership: 'premium',
            notes: 'Premium customer, prefers Perfect Grade models',
            activity: [
                {
                    type: 'registration',
                    title: 'Account Created',
                    description: 'Customer registered an account',
                    date: sixMonthsAgo.toISOString()
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8898 Placed',
                    description: 'Order total: 8,500,000₫',
                    date: sixMonthsAgo.toISOString(),
                    orderId: 'ORD-8898'
                }
            ]
        },
        {
            id: '5',
            name: 'Hoàng Văn E',
            email: 'hoang.van.e@example.com',
            phone: '0258963147',
            registrationDate: oneYearAgo.toISOString(),
            orders: [
                {
                    id: 'ORD-8897',
                    date: oneYearAgo.toISOString(),
                    total: '1,500,000₫',
                    status: 'Cancelled',
                    items: [
                        {
                            name: 'HG 1/144 GUNDAM EXIA',
                            price: 1500000,
                            quantity: 1,
                            image: '../assets/images/mohinh3.jpg'
                        }
                    ]
                }
            ],
            totalSpent: 0, // Cancelled order
            orderCount: 1,
            wishlist: [],
            addresses: [],
            status: 'inactive',
            membership: 'standard',
            notes: 'Inactive customer, last order was cancelled',
            activity: [
                {
                    type: 'registration',
                    title: 'Account Created',
                    description: 'Customer registered an account',
                    date: oneYearAgo.toISOString()
                },
                {
                    type: 'order',
                    title: 'Order #ORD-8897 Placed',
                    description: 'Order total: 1,500,000₫',
                    date: oneYearAgo.toISOString(),
                    orderId: 'ORD-8897'
                },
                {
                    type: 'order_cancelled',
                    title: 'Order #ORD-8897 Cancelled',
                    description: 'Order was cancelled by customer',
                    date: oneYearAgo.toISOString(),
                    orderId: 'ORD-8897'
                }
            ]
        }
    ];
}

/**
 * Update customer statistics
 */
function updateCustomerStats() {
    const totalCustomers = allCustomers.length;
    const activeCustomers = allCustomers.filter(customer => customer.status === 'active').length;
    const inactiveCustomers = totalCustomers - activeCustomers;
    
    // Calculate new customers this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newCustomers = allCustomers.filter(customer => {
        const regDate = new Date(customer.registrationDate);
        return regDate >= startOfMonth;
    }).length;
    
    // Update display
    document.getElementById('totalCustomers').textContent = totalCustomers;
    document.getElementById('activeCustomers').textContent = activeCustomers;
    document.getElementById('inactiveCustomers').textContent = inactiveCustomers;
    document.getElementById('newCustomers').textContent = newCustomers;
}

/**
 * Apply filtering to customers
 */
function filterCustomers() {
    // Reset current page when filtering
    currentPage = 1;
    
    // Start with all customers
    let filtered = [...allCustomers];
    
    // Apply status filter
    if (currentFilters.status) {
        filtered = filtered.filter(customer => 
            customer.status === currentFilters.status
        );
    }
    
    // Apply membership filter
    if (currentFilters.membership) {
        filtered = filtered.filter(customer => 
            customer.membership === currentFilters.membership
        );
    }
    
    // Apply registration filter
    if (currentFilters.registration) {
        const now = new Date();
        let startDate;
        
        switch (currentFilters.registration) {
            case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0));
                break;
            case 'week':
                startDate = new Date(now);
                startDate.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = null;
        }
        
        if (startDate) {
            filtered = filtered.filter(customer => {
                const regDate = new Date(customer.registrationDate);
                return regDate >= startDate;
            });
        }
    }
    
    // Apply search filter
    if (currentFilters.searchTerm) {
        filtered = filtered.filter(customer => {
            const term = currentFilters.searchTerm.toLowerCase();
            
            // Search in name
            if (customer.name.toLowerCase().includes(term)) return true;
            
            // Search in email
            if (customer.email.toLowerCase().includes(term)) return true;
            
            // Search in phone
            if (customer.phone.includes(term)) return true;
            
            return false;
        });
    }
    
    // Sort by registration date (newest first by default)
    filtered.sort((a, b) => new Date(b.registrationDate) - new Date(a.registrationDate));
    
    // Update current customers
    currentCustomers = filtered;
    
    // Display customers
    displayCustomers();
}

/**
 * Display customers with pagination
 */
function displayCustomers() {
    const tableBody = document.getElementById('customersTableBody');
    const noCustomersMessage = document.getElementById('noCustomersMessage');
    
    if (!tableBody || !noCustomersMessage) return;
    
    // Calculate total pages
    totalPages = Math.ceil(currentCustomers.length / itemsPerPage);
    
    // Update pagination controls
    updatePaginationControls();
    
    // Show/hide no customers message
    if (currentCustomers.length === 0) {
        tableBody.innerHTML = '';
        noCustomersMessage.style.display = 'block';
        document.querySelector('.customers-table-container').style.display = 'none';
        document.querySelector('.bulk-actions-container').style.display = 'none';
        document.querySelector('.pagination-container').style.display = 'none';
        return;
    }
    
    // Show customers table
    noCustomersMessage.style.display = 'none';
    document.querySelector('.customers-table-container').style.display = 'block';
    document.querySelector('.bulk-actions-container').style.display = 'flex';
    document.querySelector('.pagination-container').style.display = 'flex';
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get customers for current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, currentCustomers.length);
    const pageCustomers = currentCustomers.slice(startIndex, endIndex);
    
    // Add customers to table
    pageCustomers.forEach(customer => {
        const row = document.createElement('tr');
        
        // Format registration date
        const regDate = new Date(customer.registrationDate);
        const formattedDate = regDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        // Format total spent
        const totalSpent = customer.totalSpent.toLocaleString() + '₫';
        
        row.innerHTML = `
            <td>
                <input type="checkbox" class="customer-checkbox" value="${customer.id}">
            </td>
            <td>
                <div class="customer-info">
                    <img src="../assets/images/user.jpg" alt="${customer.name}" class="customer-avatar-small">
                    <span>${customer.name}</span>
                </div>
            </td>
            <td>${customer.email}</td>
            <td>${customer.phone || '-'}</td>
            <td>${formattedDate}</td>
            <td>${customer.orderCount}</td>
            <td>${totalSpent}</td>
            <td>
                <span class="status-badge ${customer.status}">${capitalize(customer.status)}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view" data-id="${customer.id}" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit" data-id="${customer.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn email" data-id="${customer.id}" title="Email">
                        <i class="fas fa-envelope"></i>
                    </button>
                    <button class="action-btn delete" data-id="${customer.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to checkboxes
    const checkboxes = document.querySelectorAll('.customer-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const customerId = this.value;
            
            if (this.checked) {
                // Add to selected customers
                if (!selectedCustomers.includes(customerId)) {
                    selectedCustomers.push(customerId);
                }
            } else {
                // Remove from selected customers
                const index = selectedCustomers.indexOf(customerId);
                if (index > -1) {
                    selectedCustomers.splice(index, 1);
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
            const customerId = this.getAttribute('data-id');
            viewCustomerDetails(customerId);
        });
    });
    
    const editButtons = document.querySelectorAll('.action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const customerId = this.getAttribute('data-id');
            showEditCustomerModal(customerId);
        });
    });
    
    const emailButtons = document.querySelectorAll('.action-btn.email');
    emailButtons.forEach(button => {
        button.addEventListener('click', function() {
            const customerId = this.getAttribute('data-id');
            showEmailCustomerModal(customerId);
        });
    });
    
    const deleteButtons = document.querySelectorAll('.action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const customerId = this.getAttribute('data-id');
            currentCustomerId = customerId;
            showDeleteConfirmModal();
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
        selectedCountElem.textContent = `${selectedCustomers.length} customers selected`;
    }
    
    // Update count in bulk email modal
    const emailCustomerCount = document.getElementById('emailCustomerCount');
    if (emailCustomerCount) {
        emailCustomerCount.textContent = selectedCustomers.length;
    }
    
    // Update count in bulk status modal
    const bulkStatusCount = document.getElementById('bulkStatusCount');
    if (bulkStatusCount) {
        bulkStatusCount.textContent = selectedCustomers.length;
    }
}

/**
 * Update bulk action buttons enabled state
 */
function updateBulkActionButtons() {
    const bulkButtons = document.querySelectorAll('.bulk-action-btn');
    const hasSelected = selectedCustomers.length > 0;
    
    bulkButtons.forEach(button => {
        button.disabled = !hasSelected;
    });
}

/**
 * Reset all filters
 */
function resetFilters() {
    // Reset filter selections
    const statusFilter = document.getElementById('statusFilter');
    const membershipFilter = document.getElementById('membershipFilter');
    const registrationFilter = document.getElementById('registrationFilter');
    const customerSearch = document.getElementById('customerSearch');
    
    if (statusFilter) statusFilter.value = '';
    if (membershipFilter) membershipFilter.value = '';
    if (registrationFilter) registrationFilter.value = '';
    if (customerSearch) customerSearch.value = '';
    
    // Reset filter values
    currentFilters = {
        status: '',
        membership: '',
        registration: '',
        searchTerm: ''
    };
    
    // Apply filters
    filterCustomers();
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
 * View customer details
 */
function viewCustomerDetails(customerId) {
    const customer = allCustomers.find(c => c.id === customerId);
    if (!customer) return;
    
    // Set current customer ID
    currentCustomerId = customerId;
    
    // Update modal content
    document.getElementById('modalCustomerName').textContent = customer.name;
    document.getElementById('modalCustomerEmail').innerHTML = `<i class="fas fa-envelope"></i> ${customer.email}`;
    document.getElementById('modalCustomerPhone').innerHTML = `<i class="fas fa-phone"></i> ${customer.phone || 'N/A'}`;
    
    // Format registration date
    const regDate = new Date(customer.registrationDate);
    const formattedDate = regDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
    document.getElementById('modalCustomerRegDate').innerHTML = `<i class="fas fa-calendar-alt"></i> Registered on ${formattedDate}`;
    
    // Set membership badge
    const membershipBadge = document.getElementById('modalCustomerMembership');
    membershipBadge.textContent = `${capitalize(customer.membership)} Member`;
    membershipBadge.className = `membership-badge ${customer.membership}`;
    
    // Set customer status
    const statusBadge = document.getElementById('modalCustomerStatus');
    statusBadge.textContent = capitalize(customer.status);
    statusBadge.className = `status-badge ${customer.status}`;
    
    // Load customer orders
    loadCustomerOrders(customer);
    
    // Load customer activity
    loadCustomerActivity(customer);
    
    // Load customer addresses
    loadCustomerAddresses(customer);
    
    // Load customer wishlist
    loadCustomerWishlist(customer);
    
    // Set customer notes
    document.getElementById('customerNotes').value = customer.notes || '';
    
    // Load admin notes (if any)
    loadAdminNotes(customer);
    
    // Reset active tab to Orders (first tab)
    document.querySelector('.tab[data-tab="orders"]').click();
    
    // Show modal
    showModal(document.getElementById('customerDetailsModal'));
}

/**
 * Load customer orders in details modal
 */
function loadCustomerOrders(customer) {
    const ordersList = document.getElementById('customerOrdersList');
    const noOrdersMessage = document.getElementById('noOrdersMessage');
    
    if (!ordersList || !noOrdersMessage) return;
    
    // Check if customer has orders
    if (!customer.orders || customer.orders.length === 0) {
        ordersList.innerHTML = '';
        noOrdersMessage.style.display = 'block';
        return;
    }
    
    // Show orders list
    noOrdersMessage.style.display = 'none';
    ordersList.innerHTML = '';
    
    // Sort orders by date (newest first)
    const sortedOrders = [...customer.orders].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    // Add orders to list
    sortedOrders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        
        // Get status class
        let statusClass = 'pending';
        let statusText = 'Pending';
        
        if (order.status) {
            const status = order.status.toLowerCase();
            if (status.includes('process') || status.includes('shipping')) {
                statusClass = 'processing';
                statusText = 'Processing';
            } else if (status.includes('complet') || status.includes('deliver')) {
                statusClass = 'completed';
                statusText = 'Completed';
            } else if (status.includes('cancel')) {
                statusClass = 'cancelled';
                statusText = 'Cancelled';
            }
        }
        
        // Create HTML for order products
        let productsHTML = '';
        if (order.items && order.items.length > 0) {
            order.items.forEach(item => {
                productsHTML += `
                    <div class="order-product">
                        <img src="${item.image}" alt="${item.name}">
                        <span class="order-product-quantity">x${item.quantity}</span>
                    </div>
                `;
            });
        }
        
        orderItem.innerHTML = `
            <div class="order-item-header">
                <span class="order-id">${order.id}</span>
                <span class="order-date">${formattedDate}</span>
            </div>
            <div class="order-details">
                <div class="order-products">
                    ${productsHTML}
                </div>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="order-footer">
                <span class="order-total">${order.total}</span>
                <div class="order-item-actions">
                    <button class="order-item-action view" data-id="${order.id}">View</button>
                </div>
            </div>
        `;
        
        // Add event listener to view button
        const viewButton = orderItem.querySelector('.order-item-action.view');
        if (viewButton) {
            viewButton.addEventListener('click', function() {
                const orderId = this.getAttribute('data-id');
                viewOrderDetails(orderId);
            });
        }
        
        ordersList.appendChild(orderItem);
    });
}

/**
 * Load customer activity in details modal
 */
function loadCustomerActivity(customer) {
    const activityList = document.getElementById('customerActivityList');
    const noActivityMessage = document.getElementById('noActivityMessage');
    
    if (!activityList || !noActivityMessage) return;
    
    // Check if customer has activity
    if (!customer.activity || customer.activity.length === 0) {
        activityList.innerHTML = '';
        noActivityMessage.style.display = 'block';
        return;
    }
    
    // Show activity list
    noActivityMessage.style.display = 'none';
    activityList.innerHTML = '';
    
    // Sort activity by date (newest first)
    const sortedActivity = [...customer.activity].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    // Add activity to list
    sortedActivity.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        // Format date
        const activityDate = new Date(activity.date);
        const formattedDate = activityDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Get icon based on activity type
        let icon = 'user';
        if (activity.type.includes('order')) icon = 'shopping-cart';
        else if (activity.type.includes('wishlist')) icon = 'heart';
        else if (activity.type.includes('address')) icon = 'map-marker-alt';
        
        activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="fas fa-${icon}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-header">
                    <span class="activity-title">${activity.title}</span>
                    <span class="activity-time">${formattedDate}</span>
                </div>
                <p class="activity-description">${activity.description}</p>
            </div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

/**
 * Load customer addresses in details modal
 */
function loadCustomerAddresses(customer) {
    const addressesList = document.getElementById('customerAddressesList');
    const noAddressesMessage = document.getElementById('noAddressesMessage');
    
    if (!addressesList || !noAddressesMessage) return;
    
    // Check if customer has addresses
    if (!customer.addresses || customer.addresses.length === 0) {
        addressesList.innerHTML = '';
        noAddressesMessage.style.display = 'block';
        return;
    }
    
    // Show addresses list
    noAddressesMessage.style.display = 'none';
    addressesList.innerHTML = '';
    
    // Add addresses to list
    customer.addresses.forEach((address, index) => {
        const addressCard = document.createElement('div');
        addressCard.className = 'address-card';
        
        // Assume first address is default
        const isDefault = index === 0;
        
        addressCard.innerHTML = `
            ${isDefault ? '<div class="address-default">Default</div>' : ''}
            <div class="address-name">${address.firstName || customer.name}</div>
            <div class="address-lines">
                <p>${address.address || ''}</p>
                <p>${address.city || ''}</p>
                <p>${address.phone || customer.phone || ''}</p>
            </div>
            <div class="address-actions">
                <button class="address-action edit" data-index="${index}">Edit</button>
                ${!isDefault ? `<button class="address-action set-default" data-index="${index}">Set as Default</button>` : ''}
                <button class="address-action delete" data-index="${index}">Delete</button>
            </div>
        `;
        
        // Add event listeners to buttons
        const editButton = addressCard.querySelector('.address-action.edit');
        if (editButton) {
            editButton.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                editAddress(index);
            });
        }
        
        const setDefaultButton = addressCard.querySelector('.address-action.set-default');
        if (setDefaultButton) {
            setDefaultButton.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                setDefaultAddress(index);
            });
        }
        
        const deleteButton = addressCard.querySelector('.address-action.delete');
        if (deleteButton) {
            deleteButton.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                deleteAddress(index);
            });
        }
        
        addressesList.appendChild(addressCard);
    });
}

/**
 * Load customer wishlist in details modal
 */
function loadCustomerWishlist(customer) {
    const wishlistItems = document.getElementById('customerWishlistItems');
    const noWishlistMessage = document.getElementById('noWishlistMessage');
    
    if (!wishlistItems || !noWishlistMessage) return;
    
    // Check if customer has wishlist items
    if (!customer.wishlist || customer.wishlist.length === 0) {
        wishlistItems.innerHTML = '';
        noWishlistMessage.style.display = 'block';
        return;
    }
    
    // Show wishlist items
    noWishlistMessage.style.display = 'none';
    wishlistItems.innerHTML = '';
    
    // Add wishlist items
    customer.wishlist.forEach(item => {
        const wishlistItem = document.createElement('div');
        wishlistItem.className = 'wishlist-item';
        
        // Format price
        let priceText = '';
        if (typeof item.price === 'number') {
            priceText = item.price.toLocaleString() + '₫';
        } else {
            priceText = item.price;
        }
        
        wishlistItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="wishlist-item-image">
            <div class="wishlist-item-name">${item.name}</div>
            <div class="wishlist-item-price">${priceText}</div>
            <div class="wishlist-item-actions">
                <button class="wishlist-action view-product" data-name="${item.name}">View</button>
                <button class="wishlist-action add-to-cart" data-name="${item.name}">Add to Cart</button>
            </div>
        `;
        
        // Add event listeners to buttons
        const viewButton = wishlistItem.querySelector('.wishlist-action.view-product');
        if (viewButton) {
            viewButton.addEventListener('click', function() {
                const productName = this.getAttribute('data-name');
                viewProductDetails(productName);
            });
        }
        
        const addToCartButton = wishlistItem.querySelector('.wishlist-action.add-to-cart');
        if (addToCartButton) {
            addToCartButton.addEventListener('click', function() {
                const productName = this.getAttribute('data-name');
                addToCartFromWishlist(productName, customer);
            });
        }
        
        wishlistItems.appendChild(wishlistItem);
    });
}

/**
 * Load admin notes in details modal
 */
function loadAdminNotes(customer) {
    const adminNotesList = document.getElementById('adminNotesList');
    if (!adminNotesList) return;
    
    // Clear notes list
    adminNotesList.innerHTML = '';
    
    // Check if customer has admin notes
    if (!customer.adminNotes || customer.adminNotes.length === 0) return;
    
    // Sort notes by date (newest first)
    const sortedNotes = [...customer.adminNotes].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    // Add notes to list
    sortedNotes.forEach(note => {
        const noteItem = document.createElement('div');
        noteItem.className = 'admin-note';
        
        // Format date
        const noteDate = new Date(note.date);
        const formattedDate = noteDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        noteItem.innerHTML = `
            <div class="admin-note-header">
                <span class="admin-note-author">${note.author}</span>
                <span class="admin-note-date">${formattedDate}</span>
            </div>
            <div class="admin-note-content">${note.content}</div>
        `;
        
        adminNotesList.appendChild(noteItem);
    });
}

/**
 * Show add customer modal
 */
function showAddCustomerModal() {
    const modal = document.getElementById('customerFormModal');
    const modalTitle = document.getElementById('customerFormTitle');
    const customerForm = document.getElementById('customerForm');
    
    // Reset form
    if (customerForm) {
        customerForm.reset();
    }
    
    // Change title
    if (modalTitle) {
        modalTitle.textContent = 'Add New Customer';
    }
    
    // Show password field (required for new customer)
    document.querySelector('.password-hint').style.display = 'none';
    
    // Reset customer ID
    currentCustomerId = null;
    
    // Show modal
    showModal(modal);
}

/**
 * Show edit customer modal
 */
function showEditCustomerModal(customerId) {
    const customer = allCustomers.find(c => c.id === customerId);
    if (!customer) return;
    
    const modal = document.getElementById('customerFormModal');
    const modalTitle = document.getElementById('customerFormTitle');
    
    // Set modal title
    if (modalTitle) {
        modalTitle.textContent = 'Edit Customer';
    }
    
    // Set current customer ID
    currentCustomerId = customerId;
    
    // Fill form with customer data
    document.getElementById('customerId').value = customer.id;
    document.getElementById('customerName').value = customer.name;
    document.getElementById('customerEmail').value = customer.email;
    document.getElementById('customerPhone').value = customer.phone || '';
    document.getElementById('customerPassword').value = '';
    document.getElementById('customerMembership').value = customer.membership;
    document.getElementById('customerNotesInput').value = customer.notes || '';
    
    // Set status radio
    const statusRadios = document.getElementsByName('customerStatus');
    for (let radio of statusRadios) {
        if (radio.value === customer.status) {
            radio.checked = true;
            break;
        }
    }
    
    // Show password hint (optional for edit)
    document.querySelector('.password-hint').style.display = 'block';
    
    // Show modal
    showModal(modal);
}

/**
 * Show bulk email modal
 */
function showBulkEmailModal() {
    const modal = document.getElementById('bulkEmailModal');
    
    // Reset form
    document.getElementById('emailSubject').value = '';
    document.getElementById('emailContent').value = '';
    document.getElementById('emailTemplate').value = '';
    document.getElementById('saveAsTemplate').checked = false;
    
    // Update selected count
    document.getElementById('emailCustomerCount').textContent = selectedCustomers.length;
    
    // Show modal
    showModal(modal);
}

/**
 * Show email customer modal (from details)
 */
function showEmailCustomerModal(customerId) {
    const customer = allCustomers.find(c => c.id === customerId);
    if (!customer) return;
    
    // Use bulk email modal for single customer
    const modal = document.getElementById('bulkEmailModal');
    const modalTitle = modal.querySelector('.modal-header h2');
    
    // Change title
    if (modalTitle) {
        modalTitle.textContent = `Send Email to ${customer.name}`;
    }
    
    // Reset form
    document.getElementById('emailSubject').value = '';
    document.getElementById('emailContent').value = '';
    document.getElementById('emailTemplate').value = '';
    document.getElementById('saveAsTemplate').checked = false;
    
    // Set customer count to 1
    document.getElementById('emailCustomerCount').textContent = '1';
    
    // Add customer ID to selected customers temporarily
    selectedCustomers = [customerId];
    
    // Show modal
    showModal(modal);
}

/**
 * Show bulk status update modal
 */
function showBulkStatusModal() {
    const modal = document.getElementById('bulkStatusModal');
    
    // Reset form
    const statusRadios = document.getElementsByName('bulkStatus');
    statusRadios[0].checked = true;
    document.getElementById('notifyStatusChange').checked = true;
    
    // Update selected count
    document.getElementById('bulkStatusCount').textContent = selectedCustomers.length;
    
    // Show modal
    showModal(modal);
}

/**
 * Show delete confirmation modal
 */
function showDeleteConfirmModal(isMultiple = false) {
    const modal = document.getElementById('deleteConfirmModal');
    const message = document.getElementById('deleteConfirmMessage');
    
    if (isMultiple) {
        message.textContent = `Are you sure you want to delete ${selectedCustomers.length} selected customers? This action cannot be undone.`;
    } else {
        const customer = allCustomers.find(c => c.id === currentCustomerId);
        if (customer) {
            message.textContent = `Are you sure you want to delete ${customer.name}? This action cannot be undone.`;
        } else {
            message.textContent = 'Are you sure you want to delete this customer? This action cannot be undone.';
        }
    }
    
    // Show modal
    showModal(modal);
}

/**
 * Save customer (add or update)
 */
function saveCustomer() {
    try {
        // Get form data
        const customerId = document.getElementById('customerId').value;
        const customerName = document.getElementById('customerName').value;
        const customerEmail = document.getElementById('customerEmail').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerPassword = document.getElementById('customerPassword').value;
        const customerMembership = document.getElementById('customerMembership').value;
        const customerNotes = document.getElementById('customerNotesInput').value;
        
        // Get status
        const statusRadios = document.getElementsByName('customerStatus');
        let customerStatus = 'active';
        for (let radio of statusRadios) {
            if (radio.checked) {
                customerStatus = radio.value;
                break;
            }
        }
        
        if (currentCustomerId) {
            // Update existing customer
            updateCustomer(
                currentCustomerId,
                customerName,
                customerEmail,
                customerPhone,
                customerPassword,
                customerMembership,
                customerStatus,
                customerNotes
            );
        } else {
            // Add new customer
            addCustomer(
                customerName,
                customerEmail,
                customerPhone,
                customerPassword,
                customerMembership,
                customerStatus,
                customerNotes
            );
        }
        
        // Hide modal
        hideModal(document.getElementById('customerFormModal'));
    } catch (error) {
        console.error('Error saving customer:', error);
        showToast('Error saving customer', 'error');
    }
}

/**
 * Add new customer
 */
function addCustomer(name, email, phone, password, membership, status, notes) {
    // Check if email already exists
    const existingCustomer = allCustomers.find(c => c.email.toLowerCase() === email.toLowerCase());
    if (existingCustomer) {
        showToast('Email already exists', 'error');
        return;
    }
    
    // Validate required fields
    if (!name || !email || !password) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    // Generate customer ID
    const newId = generateCustomerId();
    
    // Create new customer object
    const newCustomer = {
        id: newId,
        name: name,
        email: email,
        phone: phone || '',
        registrationDate: new Date().toISOString(),
        orders: [],
        totalSpent: 0,
        orderCount: 0,
        wishlist: [],
        addresses: [],
        status: status,
        membership: membership,
        notes: notes,
        activity: [
            {
                type: 'registration',
                title: 'Account Created',
                description: 'Customer registered an account',
                date: new Date().toISOString()
            }
        ]
    };
    
    // Add to customers array
    allCustomers.push(newCustomer);
    
    // Save to localStorage
    saveCustomersToLocalStorage();
    
    // Create user in users array (for login)
    const users = JSON.parse(localStorage.getItem('users')) || [];
    users.push({
        email: email,
        password: password,
        name: name,
        phone: phone,
        registrationDate: new Date().toISOString(),
        membership: membership
    });
    localStorage.setItem('users', JSON.stringify(users));
    
    // Update customer stats
    updateCustomerStats();
    
    // Refresh customer list
    filterCustomers();
    
    // Show success message
    showToast('Customer added successfully');
}

/**
 * Update existing customer
 */
function updateCustomer(id, name, email, phone, password, membership, status, notes) {
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === id);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Check if email already exists for different customer
    const existingCustomer = allCustomers.find(c => 
        c.email.toLowerCase() === email.toLowerCase() && c.id !== id
    );
    
    if (existingCustomer) {
        showToast('Email already exists', 'error');
        return;
    }
    
    // Update customer data
    customer.name = name;
    customer.email = email;
    customer.phone = phone || '';
    customer.membership = membership;
    customer.status = status;
    customer.notes = notes;
    
    // Add activity for status change if status changed
    if (status !== customer.status) {
        customer.activity.push({
            type: 'status_change',
            title: 'Status Changed',
            description: `Status changed to ${capitalize(status)}`,
            date: new Date().toISOString()
        });
    }
    
    // Update users array for login
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === customer.email);
    
    if (userIndex !== -1) {
        // Update user data
        users[userIndex].name = name;
        users[userIndex].phone = phone;
        users[userIndex].membership = membership;
        
        // Update password if provided
        if (password) {
            users[userIndex].password = password;
        }
        
        // If email changed, update email in user and all related data
        if (email !== customer.email) {
            // Save old email for reference
            const oldEmail = customer.email;
            
            // Update user email
            users[userIndex].email = email;
            
            // Update customer email
            customer.email = email;
            
            // Update any related data with the email (orders, wishlist, etc.)
            updateCustomerEmail(oldEmail, email);
        }
        
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Save to localStorage
    saveCustomersToLocalStorage();
    
    // If currently viewing this customer, update the details
    if (currentCustomerId === id) {
        viewCustomerDetails(id);
    }
    
    // Refresh customer list
    filterCustomers();
    
    // Show success message
    showToast('Customer updated successfully');
}

/**
 * Update customer email in related data
 */
function updateCustomerEmail(oldEmail, newEmail) {
    // Update orders
    const orderHistoryKey = `orders_${oldEmail}`;
    const orders = JSON.parse(localStorage.getItem(orderHistoryKey)) || [];
    
    if (orders.length > 0) {
        // Save orders with new email key
        localStorage.setItem(`orders_${newEmail}`, JSON.stringify(orders));
        // Remove old orders key
        localStorage.removeItem(orderHistoryKey);
    }
    
    // Update wishlist
    const wishlistKey = `wishlist_${oldEmail}`;
    const wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || [];
    
    if (wishlist.length > 0) {
        // Save wishlist with new email key
        localStorage.setItem(`wishlist_${newEmail}`, JSON.stringify(wishlist));
        // Remove old wishlist key
        localStorage.removeItem(wishlistKey);
    }
    
    // Update addresses
    const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
    
    if (addressesData[oldEmail]) {
        // Save addresses with new email key
        addressesData[newEmail] = addressesData[oldEmail];
        // Remove old email key
        delete addressesData[oldEmail];
        
        localStorage.setItem('userAddresses', JSON.stringify(addressesData));
    }
    
    // Update cart
    const cartKey = `cart_${oldEmail}`;
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    
    if (cart.length > 0) {
        // Save cart with new email key
        localStorage.setItem(`cart_${newEmail}`, JSON.stringify(cart));
        // Remove old cart key
        localStorage.removeItem(cartKey);
    }
}

/**
 * Delete customer
 */
function deleteCustomer(customerId) {
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Remove from users array
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === customer.email);
    
    if (userIndex !== -1) {
        users.splice(userIndex, 1);
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Remove related data (orders, wishlist, etc.)
    const email = customer.email;
    
    // Remove orders (just customer association, keep anonymous orders)
    const orderHistoryKey = `orders_${email}`;
    localStorage.removeItem(orderHistoryKey);
    
    // Remove wishlist
    const wishlistKey = `wishlist_${email}`;
    localStorage.removeItem(wishlistKey);
    
    // Remove addresses
    const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
    delete addressesData[email];
    localStorage.setItem('userAddresses', JSON.stringify(addressesData));
    
    // Remove cart
    const cartKey = `cart_${email}`;
    localStorage.removeItem(cartKey);
    
    // Remove from customers array
    allCustomers.splice(customerIndex, 1);
    
    // Save to localStorage
    saveCustomersToLocalStorage();
    
    // Clear current customer ID if deleted
    if (currentCustomerId === customerId) {
        currentCustomerId = null;
        hideModal(document.getElementById('customerDetailsModal'));
    }
    
    // Remove from selected customers
    const selectedIndex = selectedCustomers.indexOf(customerId);
    if (selectedIndex > -1) {
        selectedCustomers.splice(selectedIndex, 1);
        updateSelectedCount();
        updateBulkActionButtons();
    }
    
    // Update customer stats
    updateCustomerStats();
    
    // Refresh customer list
    filterCustomers();
    
    // Show success message
    showToast('Customer deleted successfully');
}

/**
 * Delete selected customers
 */
function deleteSelectedCustomers() {
    if (selectedCustomers.length === 0) return;
    
    // Delete each selected customer
    let deletedCount = 0;
    
    selectedCustomers.forEach(customerId => {
        // Find customer by ID
        const customerIndex = allCustomers.findIndex(c => c.id === customerId);
        if (customerIndex === -1) return;
        
        const customer = allCustomers[customerIndex];
        
        // Remove from users array
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(u => u.email === customer.email);
        
        if (userIndex !== -1) {
            users.splice(userIndex, 1);
        }
        
        // Remove related data (orders, wishlist, etc.)
        const email = customer.email;
        
        // Remove orders (just customer association, keep anonymous orders)
        const orderHistoryKey = `orders_${email}`;
        localStorage.removeItem(orderHistoryKey);
        
        // Remove wishlist
        const wishlistKey = `wishlist_${email}`;
        localStorage.removeItem(wishlistKey);
        
        // Remove addresses
        const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
        delete addressesData[email];
        
        // Remove cart
        const cartKey = `cart_${email}`;
        localStorage.removeItem(cartKey);
        
        // Remove from customers array
        allCustomers.splice(customerIndex, 1);
        
        deletedCount++;
    });
    
    // Save changes
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('userAddresses', JSON.stringify(addressesData));
    saveCustomersToLocalStorage();
    
    // Clear selected customers
    selectedCustomers = [];
    updateSelectedCount();
    updateBulkActionButtons();
    
    // Update customer stats
    updateCustomerStats();
    
    // Refresh customer list
    filterCustomers();
    
    // Show success message
    showToast(`${deletedCount} customers deleted successfully`);
}

/**
 * Update selected customers' status
 */
function updateSelectedCustomersStatus() {
    if (selectedCustomers.length === 0) return;
    
    // Get new status
    const statusRadios = document.getElementsByName('bulkStatus');
    let newStatus = 'active';
    for (let radio of statusRadios) {
        if (radio.checked) {
            newStatus = radio.value;
            break;
        }
    }
    
    const notify = document.getElementById('notifyStatusChange').checked;
    
    // Update status for each selected customer
    let updatedCount = 0;
    
    selectedCustomers.forEach(customerId => {
        // Find customer by ID
        const customerIndex = allCustomers.findIndex(c => c.id === customerId);
        if (customerIndex === -1) return;
        
        const customer = allCustomers[customerIndex];
        
        // Skip if status is already the same
        if (customer.status === newStatus) return;
        
        // Update status
        customer.status = newStatus;
        
        // Add activity for status change
        customer.activity.push({
            type: 'status_change',
            title: 'Status Changed',
            description: `Status changed to ${capitalize(newStatus)}`,
            date: new Date().toISOString()
        });
        
        updatedCount++;
    });
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Clear selected customers
    selectedCustomers = [];
    updateSelectedCount();
    updateBulkActionButtons();
    
    // Refresh customer list
    filterCustomers();
    
    // Show success message
    showToast(`${updatedCount} customers updated successfully`);
    
    // Hide modal
    hideModal(document.getElementById('bulkStatusModal'));
}

/**
 * Send email to selected customers
 */
function sendBulkEmail() {
    if (selectedCustomers.length === 0) return;
    
    // Get email data
    const subject = document.getElementById('emailSubject').value;
    const content = document.getElementById('emailContent').value;
    const saveTemplate = document.getElementById('saveAsTemplate').checked;
    
    // Validate required fields
    if (!subject || !content) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    // In a real application, this would call an API to send emails
    // For this demo, we'll just show a success message
    
    // Add activity for email sent
    let sentCount = 0;
    
    selectedCustomers.forEach(customerId => {
        // Find customer by ID
        const customerIndex = allCustomers.findIndex(c => c.id === customerId);
        if (customerIndex === -1) return;
        
        const customer = allCustomers[customerIndex];
        
        // Add activity
        customer.activity.push({
            type: 'email',
            title: 'Email Sent',
            description: `Subject: ${subject}`,
            date: new Date().toISOString()
        });
        
        sentCount++;
    });
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Save email template if requested
    if (saveTemplate) {
        const emailTemplates = JSON.parse(localStorage.getItem('emailTemplates')) || [];
        
        emailTemplates.push({
            name: subject,
            subject: subject,
            content: content,
            createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('emailTemplates', JSON.stringify(emailTemplates));
    }
    
    // Hide modal
    hideModal(document.getElementById('bulkEmailModal'));
    
    // Show success message
    showToast(`Email sent to ${sentCount} customers`);
    
    // If currently viewing a customer, update the details
    if (currentCustomerId) {
        viewCustomerDetails(currentCustomerId);
    }
}

/**
 * Load email template
 */
function loadEmailTemplate(templateName) {
    if (!templateName) return;
    
    // For demo purposes, we'll have some predefined templates
    let subject = '';
    let content = '';
    
    switch (templateName) {
        case 'welcome':
            subject = 'Welcome to Gundam UP&GO!';
            content = `Dear {customer_name},

Thank you for registering with Gundam UP&GO, your one-stop shop for all Gundam models and accessories.

We're excited to have you as part of our growing community of Gundam enthusiasts. Browse our extensive collection of Gundam models from all series and grades.

As a welcome gift, use the code WELCOME10 for 10% off your first purchase.

Happy building!

The Gundam UP&GO Team`;
            break;
            
        case 'promotion':
            subject = 'Special Promotion: 15% Off All MG Models!';
            content = `Dear {customer_name},

For a limited time only, enjoy 15% off all Master Grade (MG) models in our store!

This special offer is valid until the end of the month. Don't miss this opportunity to add some amazing MG kits to your collection.

Use code MG15OFF at checkout to claim your discount.

Happy building!

The Gundam UP&GO Team`;
            break;
            
        case 'newsletter':
            subject = 'Gundam UP&GO Monthly Newsletter';
            content = `Dear {customer_name},

Here's what's new this month at Gundam UP&GO:

NEW ARRIVALS:
- PG Unleashed RX-78-2 Gundam
- RG Hi-Nu Gundam
- MG Gundam Barbatos

COMING SOON:
- MG God Gundam
- RG Wing Gundam Zero EW
- HG The Witch from Mercury Series

BUILDING TIPS:
This month's building tip: Use a glass file for nub removal to achieve a smooth finish without damaging the plastic.

Check out our website for more details on these new releases and restocks.

Happy building!

The Gundam UP&GO Team`;
            break;
            
        case 'custom':
            // Load saved templates from localStorage
            const emailTemplates = JSON.parse(localStorage.getItem('emailTemplates')) || [];
            
            // Show a modal or dropdown to select a saved template
            const templateNames = emailTemplates.map(t => t.name);
            
            if (templateNames.length === 0) {
                showToast('No saved templates found', 'error');
                return;
            }
            
            // For simplicity, we'll just use the first template
            subject = emailTemplates[0].subject;
            content = emailTemplates[0].content;
            break;
    }
    
    // Set the form values
    document.getElementById('emailSubject').value = subject;
    document.getElementById('emailContent').value = content;
}

/**
 * Save customer notes
 */
function saveCustomerNotes() {
    if (!currentCustomerId) return;
    
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === currentCustomerId);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Get notes
    const notes = document.getElementById('customerNotes').value;
    
    // Update customer notes
    customer.notes = notes;
    
    // Add to admin notes if not empty
    if (notes.trim() !== '') {
        if (!customer.adminNotes) {
            customer.adminNotes = [];
        }
        
        customer.adminNotes.push({
            author: 'Admin',
            content: notes,
            date: new Date().toISOString()
        });
    }
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Refresh notes section
    loadAdminNotes(customer);
    
    // Clear notes textarea
    document.getElementById('customerNotes').value = '';
    
    // Show success message
    showToast('Notes saved successfully');
}

/**
 * Edit address
 */
function editAddress(index) {
    if (!currentCustomerId) return;
    
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === currentCustomerId);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Get address
    if (!customer.addresses || !customer.addresses[index]) return;
    
    const address = customer.addresses[index];
    
    // Create a dialog for editing
    const dialog = document.createElement('div');
    dialog.className = 'edit-address-dialog';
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
        min-width: 400px;
    `;
    
    dialog.innerHTML = `
        <h3>Edit Address</h3>
        <div class="form-group" style="margin: 15px 0;">
            <label for="addressName" style="display: block; margin-bottom: 8px;">Name:</label>
            <input type="text" id="addressName" value="${address.firstName || customer.name}" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="addressPhone" style="display: block; margin-bottom: 8px;">Phone:</label>
            <input type="text" id="addressPhone" value="${address.phone || customer.phone || ''}" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="addressStreet" style="display: block; margin-bottom: 8px;">Address:</label>
            <input type="text" id="addressStreet" value="${address.address || ''}" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="addressCity" style="display: block; margin-bottom: 8px;">City:</label>
            <input type="text" id="addressCity" value="${address.city || ''}" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelAddressBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveAddressBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Save</button>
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
    document.getElementById('cancelAddressBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle save
    document.getElementById('saveAddressBtn').addEventListener('click', function() {
        // Get form data
        const addressName = document.getElementById('addressName').value;
        const addressPhone = document.getElementById('addressPhone').value;
        const addressStreet = document.getElementById('addressStreet').value;
        const addressCity = document.getElementById('addressCity').value;
        
        // Update address
        customer.addresses[index] = {
            firstName: addressName,
            phone: addressPhone,
            address: addressStreet,
            city: addressCity
        };
        
        // Save changes
        saveCustomersToLocalStorage();
        
        // Update address in localStorage
        const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
        if (!addressesData[customer.email]) {
            addressesData[customer.email] = {};
        }
        
        addressesData[customer.email] = customer.addresses[0]; // Save first address as default
        localStorage.setItem('userAddresses', JSON.stringify(addressesData));
        
        // Refresh addresses
        loadCustomerAddresses(customer);
        
        // Add activity
        customer.activity.push({
            type: 'address_edit',
            title: 'Address Updated',
            description: 'Customer updated an address',
            date: new Date().toISOString()
        });
        
        // Show success message
        showToast('Address updated successfully');
        
        // Remove dialog
        overlay.remove();
        dialog.remove();
    });
}

/**
 * Set default address
 */
function setDefaultAddress(index) {
    if (!currentCustomerId) return;
    
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === currentCustomerId);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Get address
    if (!customer.addresses || !customer.addresses[index]) return;
    
    // Move address to first position (default)
    const address = customer.addresses[index];
    customer.addresses.splice(index, 1);
    customer.addresses.unshift(address);
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Update address in localStorage
    const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
    addressesData[customer.email] = address; // Save as default
    localStorage.setItem('userAddresses', JSON.stringify(addressesData));
    
    // Refresh addresses
    loadCustomerAddresses(customer);
    
    // Show success message
    showToast('Default address updated');
}

/**
 * Delete address
 */
function deleteAddress(index) {
    if (!currentCustomerId) return;
    
    // Find customer by ID
    const customerIndex = allCustomers.findIndex(c => c.id === currentCustomerId);
    if (customerIndex === -1) return;
    
    const customer = allCustomers[customerIndex];
    
    // Get address
    if (!customer.addresses || !customer.addresses[index]) return;
    
    // Remove address
    customer.addresses.splice(index, 1);
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Update address in localStorage
    const addressesData = JSON.parse(localStorage.getItem('userAddresses')) || {};
    
    if (customer.addresses.length > 0) {
        addressesData[customer.email] = customer.addresses[0]; // Save first address as default
    } else {
        delete addressesData[customer.email]; // Remove if no addresses
    }
    
    localStorage.setItem('userAddresses', JSON.stringify(addressesData));
    
    // Refresh addresses
    loadCustomerAddresses(customer);
    
    // Add activity
    customer.activity.push({
        type: 'address_delete',
        title: 'Address Deleted',
        description: 'Customer deleted an address',
        date: new Date().toISOString()
    });
    
    // Show success message
    showToast('Address deleted');
}

/**
 * View product details
 */
function viewProductDetails(productName) {
    // Find product in wishlist
    if (!currentCustomerId) return;
    
    const customer = allCustomers.find(c => c.id === currentCustomerId);
    if (!customer || !customer.wishlist) return;
    
    const product = customer.wishlist.find(item => item.name === productName);
    if (!product) return;
    
    // In a real application, this would navigate to the product page
    // For this demo, we'll just store the product and open in a new tab
    localStorage.setItem('selectedProduct', JSON.stringify(product));
    window.open('product.html', '_blank');
}

/**
 * Add product to cart from wishlist
 */
function addToCartFromWishlist(productName, customer) {
    // Find product in wishlist
    if (!customer || !customer.wishlist) return;
    
    const product = customer.wishlist.find(item => item.name === productName);
    if (!product) return;
    
    // Add to cart
    const cartKey = `cart_${customer.email}`;
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    
    // Check if product already in cart
    const existingProduct = cart.find(item => item.name === product.name);
    
    if (existingProduct) {
        // Increment quantity
        existingProduct.quantity = (parseInt(existingProduct.quantity) || 1) + 1;
    } else {
        // Add new product
        cart.push({
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    // Save cart
    localStorage.setItem(cartKey, JSON.stringify(cart));
    
    // Add activity
    customer.activity.push({
        type: 'cart_add',
        title: 'Added to Cart',
        description: `Product: ${product.name}`,
        date: new Date().toISOString()
    });
    
    // Save changes
    saveCustomersToLocalStorage();
    
    // Show success message
    showToast('Product added to cart');
}

/**
 * View order details
 */
function viewOrderDetails(orderId) {
    hideModal(document.getElementById('customerDetailsModal'));
    
    // Redirect to orders page with order ID
    // In a real application, this would navigate to the order details page
    // For this demo, we'll just store the order ID and redirect
    localStorage.setItem('viewOrderId', orderId);
    window.location.href = 'orders.html?order=' + orderId;
}

/**
 * Login as customer
 */
function loginAsCustomer(customerId) {
    const customer = allCustomers.find(c => c.id === customerId);
    if (!customer) return;
    
    // In a real application, this would create a temporary admin session as the customer
    // For this demo, we'll just navigate to the customer's account
    
    // Find user
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === customer.email);
    
    if (user) {
        // Store original admin user
        localStorage.setItem('adminUser', JSON.stringify(JSON.parse(localStorage.getItem('loggedInUser')) || {}));
        
        // Login as customer
        localStorage.setItem('loggedInUser', JSON.stringify(user));
        
        // Navigate to customer account
        window.location.href = '../pages/account.html';
    } else {
        showToast('User not found', 'error');
    }
}

/**
 * Export selected customers
 */
function exportSelectedCustomers() {
    if (selectedCustomers.length === 0) return;
    
    // Get selected customers data
    const customers = allCustomers.filter(c => selectedCustomers.includes(c.id));
    
    // Prepare CSV data
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    // Add CSV header
    csvContent += 'Name,Email,Phone,Registration Date,Orders,Total Spent,Status,Membership\n';
    
    // Add customer data
    customers.forEach(customer => {
        // Format registration date
        const regDate = new Date(customer.registrationDate);
        const formattedDate = regDate.toISOString().split('T')[0];
        
        // Format total spent
        const totalSpent = customer.totalSpent.toLocaleString();
        
        // Escape commas in fields
        const row = [
            `"${customer.name}"`,
            `"${customer.email}"`,
            `"${customer.phone || ''}"`,
            `"${formattedDate}"`,
            `"${customer.orderCount}"`,
            `"${totalSpent}₫"`,
            `"${capitalize(customer.status)}"`,
            `"${capitalize(customer.membership)}"`
        ];
        
        csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    
    // Trigger download
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    
    // Show success message
    showToast(`Exported ${customers.length} customers`);
}

/**
 * Export all customers
 */
function exportAllCustomers() {
    // Similar to exportSelectedCustomers but with all customers
    
    // Prepare CSV data
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    // Add CSV header
    csvContent += 'Name,Email,Phone,Registration Date,Orders,Total Spent,Status,Membership\n';
    
    // Add customer data
    allCustomers.forEach(customer => {
        // Format registration date
        const regDate = new Date(customer.registrationDate);
        const formattedDate = regDate.toISOString().split('T')[0];
        
        // Format total spent
        const totalSpent = customer.totalSpent.toLocaleString();
        
        // Escape commas in fields
        const row = [
            `"${customer.name}"`,
            `"${customer.email}"`,
            `"${customer.phone || ''}"`,
            `"${formattedDate}"`,
            `"${customer.orderCount}"`,
            `"${totalSpent}₫"`,
            `"${capitalize(customer.status)}"`,
            `"${capitalize(customer.membership)}"`
        ];
        
        csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `all_customers_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    
    // Trigger download
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    
    // Show success message
    showToast(`Exported ${allCustomers.length} customers`);
}

/**
 * Generate unique customer ID
 */
function generateCustomerId() {
    // Find highest existing ID
    const highestId = allCustomers.reduce((max, customer) => {
        const id = parseInt(customer.id);
        return isNaN(id) ? max : Math.max(max, id);
    }, 0);
    
    // Return next ID
    return (highestId + 1).toString();
}

/**
 * Save customers to localStorage
 */
function saveCustomersToLocalStorage() {
    localStorage.setItem('sampleCustomers', JSON.stringify(allCustomers));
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
