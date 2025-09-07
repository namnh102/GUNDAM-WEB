/**
 * Gundam UP&GO Admin
 * Inventory Management JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize inventory management
    initInventoryPage();
});

/**
 * Initialize inventory page functionality
 */
function initInventoryPage() {
    // Initialize tabs
    initTabs();
    
    // Initialize modals
    initModals();
    
    // Load inventory data
    loadInventoryData();
    
    // Setup view toggle
    setupViewToggle();
    
    // Setup filters
    setupFilters();
    
    // Setup pagination
    setupPagination();
    
    // Initialize date range picker
    initDateRangePicker();
    
    // Initialize reorder settings
    initReorderSettings();
}

// Global variables
let allProducts = [];
let filteredProducts = [];
let inventoryHistory = [];
let filteredHistory = [];

// Pagination variables
let currentPage = 1;
let itemsPerPage = 10;
let totalPages = 1;

let gridCurrentPage = 1;
let gridItemsPerPage = 12;
let gridTotalPages = 1;

let historyCurrentPage = 1;
let historyItemsPerPage = 10;
let historyTotalPages = 1;

let reorderCurrentPage = 1;
let reorderItemsPerPage = 10;
let reorderTotalPages = 1;

// Filters
let currentFilters = {
    category: '',
    stockStatus: ''
};

/**
 * Initialize tabs
 */
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    if (tabButtons.length === 0 || tabPanes.length === 0) return;
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show corresponding pane
            const tabId = this.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
            
            // Load tab-specific data if needed
            if (tabId === 'inventory-history') {
                loadInventoryHistory();
            } else if (tabId === 'reorder-settings') {
                loadReorderSettings();
            }
        });
    });
}

/**
 * Initialize modals
 */
function initModals() {
    // Add Stock Modal
    const addStockModal = document.getElementById('addStockModal');
    const addStockBtn = document.getElementById('addStockBtn');
    const closeAddStockModal = document.getElementById('closeAddStockModal');
    const cancelAddStock = document.getElementById('cancelAddStock');
    const addStockForm = document.getElementById('addStockForm');
    
    if (addStockBtn) {
        addStockBtn.addEventListener('click', function() {
            showAddStockModal();
        });
    }
    
    if (closeAddStockModal) {
        closeAddStockModal.addEventListener('click', function() {
            hideModal(addStockModal);
        });
    }
    
    if (cancelAddStock) {
        cancelAddStock.addEventListener('click', function() {
            hideModal(addStockModal);
        });
    }
    
    if (addStockForm) {
        addStockForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addStock();
        });
    }
    
    // Update Stock Modal
    const updateStockModal = document.getElementById('updateStockModal');
    const closeUpdateStockModal = document.getElementById('closeUpdateStockModal');
    const cancelUpdateStock = document.getElementById('cancelUpdateStock');
    const updateStockForm = document.getElementById('updateStockForm');
    
    if (closeUpdateStockModal) {
        closeUpdateStockModal.addEventListener('click', function() {
            hideModal(updateStockModal);
        });
    }
    
    if (cancelUpdateStock) {
        cancelUpdateStock.addEventListener('click', function() {
            hideModal(updateStockModal);
        });
    }
    
    if (updateStockForm) {
        updateStockForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateStock();
        });
    }
    
    // Toast notification close
    const toastNotification = document.getElementById('toastNotification');
    const toastClose = document.querySelector('.toast-close');
    
    if (toastClose) {
        toastClose.addEventListener('click', function() {
            toastNotification.classList.remove('show');
        });
    }
}

/**
 * Setup view toggle between table and grid views
 */
function setupViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const inventoryViews = document.querySelectorAll('.inventory-view');
    
    if (viewButtons.length === 0 || inventoryViews.length === 0) return;
    
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons and views
            viewButtons.forEach(btn => btn.classList.remove('active'));
            inventoryViews.forEach(view => view.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show corresponding view
            const viewType = this.getAttribute('data-view');
            const view = document.querySelector(`.${viewType}-view`);
            if (view) {
                view.classList.add('active');
                
                // Refresh view data if needed
                if (viewType === 'grid') {
                    displayGridInventory();
                } else {
                    displayTableInventory();
                }
            }
        });
    });
}

/**
 * Setup filters for inventory data
 */
function setupFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const stockFilter = document.getElementById('stockFilter');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            currentFilters.category = this.value;
            filterInventory();
        });
    }
    
    if (stockFilter) {
        stockFilter.addEventListener('change', function() {
            currentFilters.stockStatus = this.value;
            filterInventory();
        });
    }
    
    // History filters
    const actionFilter = document.getElementById('actionFilter');
    const productFilter = document.getElementById('productFilter');
    
    if (actionFilter) {
        actionFilter.addEventListener('change', function() {
            filterHistory();
        });
    }
    
    if (productFilter) {
        productFilter.addEventListener('change', function() {
            filterHistory();
        });
    }
    
    // Reorder settings filters
    const reorderSearchInput = document.getElementById('reorderSearchInput');
    const reorderCategoryFilter = document.getElementById('reorderCategoryFilter');
    
    if (reorderSearchInput) {
        reorderSearchInput.addEventListener('input', function() {
            filterReorderSettings();
        });
    }
    
    if (reorderCategoryFilter) {
        reorderCategoryFilter.addEventListener('change', function() {
            filterReorderSettings();
        });
    }
}

/**
 * Setup pagination controls
 */
function setupPagination() {
    // Table view pagination
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    
    if (itemsPerPageSelect) {
        itemsPerPageSelect.addEventListener('change', function() {
            itemsPerPage = parseInt(this.value);
            currentPage = 1;
            displayTableInventory();
        });
    }
    
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                displayTableInventory();
            }
        });
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                displayTableInventory();
            }
        });
    }
    
    // Grid view pagination
    const gridItemsPerPageSelect = document.getElementById('gridItemsPerPage');
    const gridPrevPageBtn = document.getElementById('gridPrevPage');
    const gridNextPageBtn = document.getElementById('gridNextPage');
    
    if (gridItemsPerPageSelect) {
        gridItemsPerPageSelect.addEventListener('change', function() {
            gridItemsPerPage = parseInt(this.value);
            gridCurrentPage = 1;
            displayGridInventory();
        });
    }
    
    if (gridPrevPageBtn) {
        gridPrevPageBtn.addEventListener('click', function() {
            if (gridCurrentPage > 1) {
                gridCurrentPage--;
                displayGridInventory();
            }
        });
    }
    
    if (gridNextPageBtn) {
        gridNextPageBtn.addEventListener('click', function() {
            if (gridCurrentPage < gridTotalPages) {
                gridCurrentPage++;
                displayGridInventory();
            }
        });
    }
    
    // History pagination
    const historyItemsPerPageSelect = document.getElementById('historyItemsPerPage');
    const historyPrevPageBtn = document.getElementById('historyPrevPage');
    const historyNextPageBtn = document.getElementById('historyNextPage');
    
    if (historyItemsPerPageSelect) {
        historyItemsPerPageSelect.addEventListener('change', function() {
            historyItemsPerPage = parseInt(this.value);
            historyCurrentPage = 1;
            displayInventoryHistory();
        });
    }
    
    if (historyPrevPageBtn) {
        historyPrevPageBtn.addEventListener('click', function() {
            if (historyCurrentPage > 1) {
                historyCurrentPage--;
                displayInventoryHistory();
            }
        });
    }
    
    if (historyNextPageBtn) {
        historyNextPageBtn.addEventListener('click', function() {
            if (historyCurrentPage < historyTotalPages) {
                historyCurrentPage++;
                displayInventoryHistory();
            }
        });
    }
    
    // Reorder settings pagination
    const reorderItemsPerPageSelect = document.getElementById('reorderItemsPerPage');
    const reorderPrevPageBtn = document.getElementById('reorderPrevPage');
    const reorderNextPageBtn = document.getElementById('reorderNextPage');
    
    if (reorderItemsPerPageSelect) {
        reorderItemsPerPageSelect.addEventListener('change', function() {
            reorderItemsPerPage = parseInt(this.value);
            reorderCurrentPage = 1;
            displayReorderSettings();
        });
    }
    
    if (reorderPrevPageBtn) {
        reorderPrevPageBtn.addEventListener('click', function() {
            if (reorderCurrentPage > 1) {
                reorderCurrentPage--;
                displayReorderSettings();
            }
        });
    }
    
    if (reorderNextPageBtn) {
        reorderNextPageBtn.addEventListener('click', function() {
            if (reorderCurrentPage < reorderTotalPages) {
                reorderCurrentPage++;
                displayReorderSettings();
            }
        });
    }
}

/**
 * Initialize date range picker
 */
function initDateRangePicker() {
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const datePresetButtons = document.querySelectorAll('.date-preset-btn');
    
    // Set default dates to last 7 days
    if (startDateInput && endDateInput) {
        const today = new Date();
        const last7Days = new Date();
        last7Days.setDate(today.getDate() - 7);
        
        endDateInput.valueAsDate = today;
        startDateInput.valueAsDate = last7Days;
    }
    
    // Handle date preset buttons
    if (datePresetButtons.length > 0) {
        datePresetButtons.forEach(button => {
            button.addEventListener('click', function() {
                const range = this.getAttribute('data-range');
                
                if (range === 'apply') {
                    // Apply custom date range
                    filterHistory();
                    return;
                }
                
                const today = new Date();
                let startDate = new Date();
                
                if (range === 'today') {
                    // Today only
                    startDate = new Date(today);
                } else if (range === 'yesterday') {
                    // Yesterday only
                    startDate = new Date(today);
                    startDate.setDate(today.getDate() - 1);
                    endDateInput.valueAsDate = startDate;
                } else if (range === '7days') {
                    // Last 7 days
                    startDate.setDate(today.getDate() - 7);
                } else if (range === '30days') {
                    // Last 30 days
                    startDate.setDate(today.getDate() - 30);
                } else if (range === 'thismonth') {
                    // This month
                    startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                } else if (range === 'lastmonth') {
                    // Last month
                    startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                    endDateInput.valueAsDate = new Date(today.getFullYear(), today.getMonth(), 0);
                }
                
                startDateInput.valueAsDate = startDate;
                if (range !== 'yesterday' && range !== 'lastmonth') {
                    endDateInput.valueAsDate = today;
                }
                
                filterHistory();
            });
        });
    }
}

/**
 * Initialize reorder settings
 */
function initReorderSettings() {
    // Handle toggle switch
    const autoReorderToggle = document.getElementById('autoReorderToggle');
    
    if (autoReorderToggle) {
        // Load saved state from localStorage
        const autoReorderEnabled = localStorage.getItem('autoReorderEnabled') === 'true';
        autoReorderToggle.checked = autoReorderEnabled;
        
        autoReorderToggle.addEventListener('change', function() {
            localStorage.setItem('autoReorderEnabled', this.checked);
        });
    }
    
    // Handle number inputs with plus/minus buttons
    const minusButtons = document.querySelectorAll('.minus-btn');
    const plusButtons = document.querySelectorAll('.plus-btn');
    
    minusButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            if (input) {
                const currentValue = parseInt(input.value);
                if (currentValue > parseInt(input.min)) {
                    input.value = currentValue - 1;
                }
            }
        });
    });
    
    plusButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            if (input) {
                const currentValue = parseInt(input.value);
                input.value = currentValue + 1;
            }
        });
    });
    
    // Handle save global settings button
    const saveGlobalSettingsBtn = document.getElementById('saveGlobalSettings');
    
    if (saveGlobalSettingsBtn) {
        saveGlobalSettingsBtn.addEventListener('click', function() {
            saveGlobalSettings();
        });
    }
    
    // Handle apply to all products button
    const applyToAllProductsBtn = document.getElementById('applyToAllProducts');
    
    if (applyToAllProductsBtn) {
        applyToAllProductsBtn.addEventListener('click', function() {
            applySettingsToAllProducts();
        });
    }
}

/**
 * Load inventory data from localStorage or API
 */
function loadInventoryData() {
    // In a real application, this would be an API call
    try {
        // Get products data (reusing from products page)
        const savedProducts = JSON.parse(localStorage.getItem('allProducts')) || [];
        
        // If there are no products, create sample data (from products.js)
        if (savedProducts.length === 0) {
            createSampleProducts();
            allProducts = JSON.parse(localStorage.getItem('allProducts')) || [];
        } else {
            allProducts = savedProducts;
        }
        
        // Add reorder point if not exists
        allProducts = allProducts.map(product => ({
            ...product,
            reorderPoint: product.reorderPoint || Math.max(2, Math.floor(product.stock * 0.2)), // Default 20% of stock or minimum 2
            reorderQuantity: product.reorderQuantity || Math.max(5, product.stock), // Default same as stock or minimum 5
            autoReorder: product.autoReorder !== undefined ? product.autoReorder : true,
            sku: product.sku || generateSKU(product),
            lastUpdated: product.lastUpdated || new Date().toISOString()
        }));
        
        // Save enhanced products back to localStorage
        localStorage.setItem('allProducts', JSON.stringify(allProducts));
        
        // Filter and display inventory
        filterInventory();
        
        // Update summary counts
        updateInventorySummary();
    } catch (error) {
        console.error('Error loading inventory data:', error);
        showToast('Error loading inventory data', 'error');
    }
}

/**
 * Create sample products if none exist (from products.js)
 */
function createSampleProducts() {
    const sampleProducts = [
        { 
            id: 1,
            name: "MG 1/100 GUNDAM BARBATOS", 
            price: 3600000, 
            image: "../assets/images/mohinh7.jpg", 
            type: "MG", 
            series: "Iron-Blooded Orphans", 
            rating: 4.8,
            stock: 3,
            status: "active",
            keywords: ["barbatos", "iron blooded", "orphans", "mg", "master grade", "1/100"],
            description: "Highly detailed Master Grade Barbatos model with full articulation"
        },
        { 
            id: 2,
            name: "MG 1/100 RX-78-2 GUNDAM", 
            price: 3200000, 
            image: "../assets/images/mohinh1.jpg", 
            type: "MG", 
            series: "Mobile Suit Gundam", 
            rating: 4.5,
            stock: 15,
            status: "bestseller",
            keywords: ["rx-78", "rx78", "gundam", "original", "mg", "master grade", "classic"],
            description: "The original Gundam in Master Grade format"
        },
        { 
            id: 3,
            name: "RG 1/144 STRIKE FREEDOM GUNDAM", 
            price: 2800000, 
            image: "../assets/images/mohinh2.jpg", 
            type: "RG", 
            series: "Gundam SEED", 
            rating: 4.7,
            stock: 8,
            status: "featured",
            keywords: ["strike freedom", "freedom", "seed", "rg", "real grade", "wings"],
            description: "Strike Freedom with amazing wing details"
        },
        { 
            id: 4,
            name: "HG 1/144 GUNDAM EXIA", 
            price: 1500000, 
            image: "../assets/images/mohinh3.jpg", 
            type: "HG", 
            series: "Gundam 00", 
            rating: 4.3,
            stock: 20,
            status: "active",
            keywords: ["exia", "00", "double o", "hg", "high grade", "setsuna"],
            description: "Setsuna's Gundam Exia in High Grade"
        },
        { 
            id: 5,
            name: "PG 1/60 RX-78-2 GUNDAM", 
            price: 8500000, 
            image: "../assets/images/mohinh4.jpg", 
            type: "PG", 
            series: "Mobile Suit Gundam", 
            rating: 4.9,
            stock: 2,
            status: "active",
            keywords: ["rx-78", "rx78", "perfect grade", "pg", "1/60", "ultimate"],
            description: "The ultimate Perfect Grade RX-78-2 experience"
        },
        { 
            id: 6,
            name: "MG 1/100 GUNDAM WING ZERO CUSTOM", 
            price: 4200000, 
            image: "../assets/images/mohinh5.jpg", 
            type: "MG", 
            series: "Gundam Wing", 
            rating: 4.6,
            stock: 5,
            status: "featured",
            keywords: ["wing zero", "wing", "endless waltz", "zero custom", "angel wings"],
            description: "Wing Zero with beautiful angel wing design"
        },
        { 
            id: 7,
            name: "RG 1/144 UNICORN GUNDAM", 
            price: 3000000, 
            image: "../assets/images/mohinh6.jpg", 
            type: "RG", 
            series: "Gundam Unicorn", 
            rating: 4.4,
            stock: 0,
            status: "inactive",
            keywords: ["unicorn", "banagher", "nt-d", "psychoframe", "transformation"],
            description: "Transformable Unicorn Gundam with LED compatible psychoframe"
        },
        { 
            id: 8,
            name: "HG 1/144 GUNDAM BARBATOS LUPUS", 
            price: 1800000, 
            image: "../assets/images/mohinh8.jpg", 
            type: "HG", 
            series: "Iron-Blooded Orphans", 
            rating: 4.2,
            stock: 12,
            status: "sale",
            keywords: ["barbatos lupus", "lupus", "iron blooded", "wolf", "mikazuki"],
            description: "Barbatos evolved form with enhanced weaponry"
        }
    ];
    
    localStorage.setItem('allProducts', JSON.stringify(sampleProducts));
}

/**
 * Generate SKU for a product
 */
function generateSKU(product) {
    const type = product.type || 'XX';
    const id = String(product.id).padStart(4, '0');
    const namePart = product.name.slice(0, 3).toUpperCase();
    
    return `${type}-${namePart}-${id}`;
}

/**
 * Filter inventory based on current filters
 */
function filterInventory() {
    // Start with all products
    filteredProducts = [...allProducts];
    
    // Apply category filter
    if (currentFilters.category) {
        filteredProducts = filteredProducts.filter(product => 
            product.type === currentFilters.category
        );
    }
    
    // Apply stock status filter
    if (currentFilters.stockStatus) {
        if (currentFilters.stockStatus === 'in-stock') {
            filteredProducts = filteredProducts.filter(product => product.stock > 5);
        } else if (currentFilters.stockStatus === 'low-stock') {
            filteredProducts = filteredProducts.filter(product => product.stock > 0 && product.stock <= 5);
        } else if (currentFilters.stockStatus === 'out-of-stock') {
            filteredProducts = filteredProducts.filter(product => product.stock === 0);
        }
    }
    
    // Reset pagination
    currentPage = 1;
    gridCurrentPage = 1;
    
    // Display in current view
    const tableView = document.querySelector('.table-view');
    const gridView = document.querySelector('.grid-view');
    
    if (tableView && tableView.classList.contains('active')) {
        displayTableInventory();
    } else if (gridView && gridView.classList.contains('active')) {
        displayGridInventory();
    }
}

/**
 * Update inventory summary counts
 */
function updateInventorySummary() {
    const totalProducts = document.getElementById('totalProducts');
    const inStockProducts = document.getElementById('inStockProducts');
    const lowStockProducts = document.getElementById('lowStockProducts');
    const outOfStockProducts = document.getElementById('outOfStockProducts');
    
    if (totalProducts) {
        totalProducts.textContent = allProducts.length;
    }
    
    if (inStockProducts) {
        const count = allProducts.filter(product => product.stock > 5).length;
        inStockProducts.textContent = count;
    }
    
    if (lowStockProducts) {
        const count = allProducts.filter(product => product.stock > 0 && product.stock <= 5).length;
        lowStockProducts.textContent = count;
    }
    
    if (outOfStockProducts) {
        const count = allProducts.filter(product => product.stock === 0).length;
        outOfStockProducts.textContent = count;
    }
}

/**
 * Display inventory in table view
 */
function displayTableInventory() {
    const tableBody = document.getElementById('inventoryTableBody');
    if (!tableBody) return;
    
    // Calculate total pages
    totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    // Update pagination controls
    updatePaginationControls();
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get products for current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredProducts.length);
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Add products to table
    pageProducts.forEach(product => {
        const row = document.createElement('tr');
        
        // Stock status
        let stockStatus = '';
        let stockClass = '';
        if (product.stock === 0) {
            stockStatus = 'Out of Stock';
            stockClass = 'out-of-stock';
        } else if (product.stock <= 5) {
            stockStatus = 'Low Stock';
            stockClass = 'low-stock';
        } else {
            stockStatus = 'In Stock';
            stockClass = 'in-stock';
        }
        
        // Format last updated date
        const lastUpdated = new Date(product.lastUpdated);
        const formattedDate = lastUpdated.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        row.innerHTML = `
            <td>
                <img src="${product.image}" alt="${product.name}" class="product-thumbnail">
            </td>
            <td>${product.name}</td>
            <td>${product.sku}</td>
            <td>${product.type}</td>
            <td>${product.stock}</td>
            <td>${product.reorderPoint}</td>
            <td>
                <span class="stock-badge ${stockClass}">${stockStatus}</span>
            </td>
            <td>${formattedDate}</td>
            <td>
                <div class="inv-action-buttons">
                    <button class="inv-action-btn update" data-id="${product.id}" title="Update Stock">
                        <i class="fas fa-plus-minus"></i>
                    </button>
                    <button class="inv-action-btn adjust" data-id="${product.id}" title="Adjust Settings">
                        <i class="fas fa-sliders-h"></i>
                    </button>
                    <button class="inv-action-btn view" data-id="${product.id}" title="View History">
                        <i class="fas fa-history"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    const updateButtons = document.querySelectorAll('.inv-action-btn.update');
    updateButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            showUpdateStockModal(productId);
        });
    });
    
    const adjustButtons = document.querySelectorAll('.inv-action-btn.adjust');
    adjustButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            // Redirect to reorder settings tab with focus on this product
            const tabBtn = document.querySelector('.tab-btn[data-tab="reorder-settings"]');
            if (tabBtn) {
                tabBtn.click();
                
                // Scroll to product in reorder table
                // This would need to be implemented after reorder table is loaded
                setTimeout(() => {
                    highlightReorderRow(productId);
                }, 500);
            }
        });
    });
    
    const viewButtons = document.querySelectorAll('.inv-action-btn.view');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            // Redirect to history tab filtered for this product
            const tabBtn = document.querySelector('.tab-btn[data-tab="inventory-history"]');
            if (tabBtn) {
                tabBtn.click();
                
                // Set product filter to this product
                const productFilter = document.getElementById('productFilter');
                if (productFilter) {
                    productFilter.value = productId;
                    filterHistory();
                }
            }
        });
    });
}

/**
 * Display inventory in grid view
 */
function displayGridInventory() {
    const gridContainer = document.getElementById('inventoryGrid');
    if (!gridContainer) return;
    
    // Calculate total pages
    gridTotalPages = Math.ceil(filteredProducts.length / gridItemsPerPage);
    
    // Update pagination controls
    updateGridPaginationControls();
    
    // Clear grid container
    gridContainer.innerHTML = '';
    
    // Get products for current page
    const startIndex = (gridCurrentPage - 1) * gridItemsPerPage;
    const endIndex = Math.min(startIndex + gridItemsPerPage, filteredProducts.length);
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Add products to grid
    pageProducts.forEach(product => {
        // Stock status
        let stockStatus = '';
        let stockClass = '';
        if (product.stock === 0) {
            stockStatus = 'Out of Stock';
            stockClass = 'out-of-stock';
        } else if (product.stock <= 5) {
            stockStatus = 'Low Stock';
            stockClass = 'low-stock';
        } else {
            stockStatus = 'In Stock';
            stockClass = 'in-stock';
        }
        
        // Calculate progress percentage
        let progressPercentage = 0;
        let progressClass = 'danger';
        
        if (product.stock > 0) {
            // If reorder point is 0, avoid division by zero
            const safeReorderPoint = product.reorderPoint || 1;
            progressPercentage = Math.min(100, (product.stock / (safeReorderPoint * 3)) * 100);
            
            if (progressPercentage >= 66) {
                progressClass = 'good';
            } else if (progressPercentage >= 33) {
                progressClass = 'warning';
            }
        }
        
        const itemElement = document.createElement('div');
        itemElement.className = 'inventory-item';
        
        itemElement.innerHTML = `
            <div class="item-image">
                <img src="${product.image}" alt="${product.name}">
                <div class="item-status">
                    <span class="stock-badge ${stockClass}">${stockStatus}</span>
                </div>
            </div>
            <div class="item-content">
                <h3 class="item-title">${product.name}</h3>
                <div class="item-category">
                    <i class="fas fa-tag"></i> ${product.type}
                </div>
                <div class="item-sku">SKU: ${product.sku}</div>
                <div class="item-stock">
                    <div class="stock-level">Stock: ${product.stock}</div>
                    <div class="reorder-level">Reorder at: ${product.reorderPoint}</div>
                </div>
                <div class="item-progress">
                    <div class="progress-bar ${progressClass}" style="width: ${progressPercentage}%"></div>
                </div>
                <div class="item-actions">
                    <button class="item-action-btn update-btn" data-id="${product.id}">
                        <i class="fas fa-plus-minus"></i> Update
                    </button>
                    <button class="item-action-btn history-btn" data-id="${product.id}">
                        <i class="fas fa-history"></i> History
                    </button>
                </div>
            </div>
        `;
        
        gridContainer.appendChild(itemElement);
    });
    
    // Add event listeners to action buttons
    const updateButtons = document.querySelectorAll('.update-btn');
    updateButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            showUpdateStockModal(productId);
        });
    });
    
    const historyButtons = document.querySelectorAll('.history-btn');
    historyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            // Redirect to history tab filtered for this product
            const tabBtn = document.querySelector('.tab-btn[data-tab="inventory-history"]');
            if (tabBtn) {
                tabBtn.click();
                
                // Set product filter to this product
                const productFilter = document.getElementById('productFilter');
                if (productFilter) {
                    productFilter.value = productId;
                    filterHistory();
                }
            }
        });
    });
}

/**
 * Update pagination controls for table view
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
        nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;
    }
}

/**
 * Update pagination controls for grid view
 */
function updateGridPaginationControls() {
    const currentPageElem = document.getElementById('gridCurrentPage');
    const totalPagesElem = document.getElementById('gridTotalPages');
    const prevPageBtn = document.getElementById('gridPrevPage');
    const nextPageBtn = document.getElementById('gridNextPage');
    
    if (currentPageElem) {
        currentPageElem.textContent = gridCurrentPage;
    }
    
    if (totalPagesElem) {
        totalPagesElem.textContent = gridTotalPages;
    }
    
    if (prevPageBtn) {
        prevPageBtn.disabled = gridCurrentPage === 1;
    }
    
    if (nextPageBtn) {
        nextPageBtn.disabled = gridCurrentPage === gridTotalPages || gridTotalPages === 0;
    }
}

/**
 * Load inventory history data
 */
function loadInventoryHistory() {
    // Check if we already have history data
    if (inventoryHistory.length > 0) {
        // Just update product filter dropdown and display
        updateProductFilterDropdown();
        filterHistory();
        return;
    }
    
    // In a real application, this would be an API call
    try {
        // Get history from localStorage
        const savedHistory = JSON.parse(localStorage.getItem('inventoryHistory')) || [];
        
        // If there's no history, create sample data
        if (savedHistory.length === 0) {
            createSampleInventoryHistory();
            inventoryHistory = JSON.parse(localStorage.getItem('inventoryHistory')) || [];
        } else {
            inventoryHistory = savedHistory;
        }
        
        // Update product filter dropdown
        updateProductFilterDropdown();
        
        // Filter and display history
        filterHistory();
    } catch (error) {
        console.error('Error loading inventory history:', error);
        showToast('Error loading inventory history', 'error');
    }
}

/**
 * Create sample inventory history if none exists
 */
function createSampleInventoryHistory() {
    // Get products
    const products = JSON.parse(localStorage.getItem('allProducts')) || [];
    
    if (products.length === 0) {
        return;
    }
    
    const sampleHistory = [];
    const now = new Date();
    
    // Generate history entries for each product
    products.forEach(product => {
        // Initial stock entry (from 30 days ago)
        const initialDate = new Date(now);
        initialDate.setDate(initialDate.getDate() - 30);
        
        sampleHistory.push({
            id: generateHistoryId(),
            productId: product.id,
            productName: product.name,
            action: 'stock-in',
            quantity: product.stock + 5, // Initial stock higher than current
            previousStock: 0,
            currentStock: product.stock + 5,
            reference: 'Initial inventory',
            user: 'Admin',
            notes: 'Initial stock count',
            date: initialDate.toISOString()
        });
        
        // Stock out entries (sales)
        const salesCount = Math.min(5, product.stock + 5);
        for (let i = 0; i < salesCount; i++) {
            const saleDate = new Date(now);
            saleDate.setDate(saleDate.getDate() - Math.floor(Math.random() * 30));
            
            const previousStock = product.stock + 5 - i;
            const currentStock = previousStock - 1;
            
            sampleHistory.push({
                id: generateHistoryId(),
                productId: product.id,
                productName: product.name,
                action: 'stock-out',
                quantity: 1,
                previousStock,
                currentStock,
                reference: `Order #${10000 + Math.floor(Math.random() * 5000)}`,
                user: 'System',
                notes: 'Automatic deduction from sales',
                date: saleDate.toISOString()
            });
        }
        
        // Add a few random entries
        const actionTypes = ['stock-in', 'adjustment', 'return'];
        const randomCount = Math.floor(Math.random() * 3) + 1;
        
        for (let i = 0; i < randomCount; i++) {
            const actionDate = new Date(now);
            actionDate.setDate(actionDate.getDate() - Math.floor(Math.random() * 20));
            
            const action = actionTypes[Math.floor(Math.random() * actionTypes.length)];
            const quantity = Math.floor(Math.random() * 5) + 1;
            
            let previousStock, currentStock;
            
            if (action === 'stock-in' || action === 'return') {
                previousStock = product.stock - quantity;
                currentStock = product.stock;
            } else {
                // Adjustment
                previousStock = product.stock + quantity;
                currentStock = product.stock;
            }
            
            sampleHistory.push({
                id: generateHistoryId(),
                productId: product.id,
                productName: product.name,
                action,
                quantity,
                previousStock,
                currentStock,
                reference: action === 'stock-in' ? 'Supplier Delivery' : 
                          (action === 'return' ? 'Customer Return' : 'Inventory Count'),
                user: 'Admin',
                notes: action === 'stock-in' ? 'Restocking inventory' : 
                      (action === 'return' ? 'Product returned by customer' : 'Inventory adjustment after physical count'),
                date: actionDate.toISOString()
            });
        }
    });
    
    // Sort by date (newest first)
    sampleHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Save to localStorage
    localStorage.setItem('inventoryHistory', JSON.stringify(sampleHistory));
}

/**
 * Generate a unique ID for history entries
 */
function generateHistoryId() {
    return 'hist_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}

/**
 * Update product filter dropdown with available products
 */
function updateProductFilterDropdown() {
    const productFilter = document.getElementById('productFilter');
    if (!productFilter) return;
    
    // Clear existing options except the first one
    while (productFilter.options.length > 1) {
        productFilter.remove(1);
    }
    
    // Get unique product IDs from history
    const productIds = [...new Set(inventoryHistory.map(item => item.productId))];
    
    // Add options for each product
    productIds.forEach(productId => {
        const historyItem = inventoryHistory.find(item => item.productId === productId);
        if (historyItem) {
            const option = document.createElement('option');
            option.value = productId;
            option.textContent = historyItem.productName;
            productFilter.appendChild(option);
        }
    });
}

/**
 * Filter inventory history based on selected filters
 */
function filterHistory() {
    // Get filter values
    const actionFilter = document.getElementById('actionFilter');
    const productFilter = document.getElementById('productFilter');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    
    let actionType = '';
    let productId = '';
    let startDate = null;
    let endDate = null;
    
    if (actionFilter) {
        actionType = actionFilter.value;
    }
    
    if (productFilter) {
        productId = productFilter.value;
    }
    
    if (startDateInput && startDateInput.value) {
        startDate = new Date(startDateInput.value);
        startDate.setHours(0, 0, 0, 0);
    }
    
    if (endDateInput && endDateInput.value) {
        endDate = new Date(endDateInput.value);
        endDate.setHours(23, 59, 59, 999);
    }
    
    // Filter history
    filteredHistory = [...inventoryHistory];
    
    if (actionType) {
        filteredHistory = filteredHistory.filter(item => item.action === actionType);
    }
    
    if (productId) {
        filteredHistory = filteredHistory.filter(item => item.productId.toString() === productId);
    }
    
    if (startDate && endDate) {
        filteredHistory = filteredHistory.filter(item => {
            const itemDate = new Date(item.date);
            return itemDate >= startDate && itemDate <= endDate;
        });
    }
    
    // Reset pagination
    historyCurrentPage = 1;
    
    // Display history
    displayInventoryHistory();
}

/**
 * Display filtered inventory history
 */
function displayInventoryHistory() {
    const tableBody = document.getElementById('historyTableBody');
    if (!tableBody) return;
    
    // Calculate total pages
    historyTotalPages = Math.ceil(filteredHistory.length / historyItemsPerPage);
    
    // Update pagination controls
    updateHistoryPaginationControls();
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get history entries for current page
    const startIndex = (historyCurrentPage - 1) * historyItemsPerPage;
    const endIndex = Math.min(startIndex + historyItemsPerPage, filteredHistory.length);
    const pageHistory = filteredHistory.slice(startIndex, endIndex);
    
    // Add history entries to table
    pageHistory.forEach(entry => {
        const row = document.createElement('tr');
        
        // Format date
        const entryDate = new Date(entry.date);
        const formattedDate = entryDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${entry.productName}</td>
            <td><span class="action-badge ${entry.action}">${formatActionType(entry.action)}</span></td>
            <td>${entry.quantity}</td>
            <td>${entry.previousStock}</td>
            <td>${entry.currentStock}</td>
            <td>${entry.reference}</td>
            <td>${entry.user}</td>
            <td>${entry.notes}</td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Show message if no entries found
    if (pageHistory.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="9" style="text-align: center; padding: 20px;">
                No inventory history found matching the selected filters.
            </td>
        `;
        tableBody.appendChild(row);
    }
}

/**
 * Update pagination controls for history
 */
function updateHistoryPaginationControls() {
    const currentPageElem = document.getElementById('historyCurrentPage');
    const totalPagesElem = document.getElementById('historyTotalPages');
    const prevPageBtn = document.getElementById('historyPrevPage');
    const nextPageBtn = document.getElementById('historyNextPage');
    
    if (currentPageElem) {
        currentPageElem.textContent = historyCurrentPage;
    }
    
    if (totalPagesElem) {
        totalPagesElem.textContent = historyTotalPages;
    }
    
    if (prevPageBtn) {
        prevPageBtn.disabled = historyCurrentPage === 1;
    }
    
    if (nextPageBtn) {
        nextPageBtn.disabled = historyCurrentPage === historyTotalPages || historyTotalPages === 0;
    }
}

/**
 * Format action type for display
 */
function formatActionType(action) {
    switch (action) {
        case 'stock-in':
            return 'Stock In';
        case 'stock-out':
            return 'Stock Out';
        case 'adjustment':
            return 'Adjustment';
        case 'return':
            return 'Return';
        default:
            return action;
    }
}

/**
 * Load reorder settings for all products
 */
function loadReorderSettings() {
    // We already have product data in allProducts
    // Just display the reorder settings
    displayReorderSettings();
    
    // Load saved global settings
    loadGlobalSettings();
}

/**
 * Display reorder settings
 */
function displayReorderSettings() {
    const tableBody = document.getElementById('reorderTableBody');
    if (!tableBody) return;
    
    // Sort products by stock status (low stock first)
    const sortedProducts = [...allProducts].sort((a, b) => {
        // Out of stock products first
        if (a.stock === 0 && b.stock !== 0) return -1;
        if (a.stock !== 0 && b.stock === 0) return 1;
        
        // Then low stock products
        if (a.stock <= a.reorderPoint && b.stock > b.reorderPoint) return -1;
        if (a.stock > a.reorderPoint && b.stock <= b.reorderPoint) return 1;
        
        // Then by stock level
        return a.stock - b.stock;
    });
    
    // Calculate total pages
    reorderTotalPages = Math.ceil(sortedProducts.length / reorderItemsPerPage);
    
    // Update pagination controls
    updateReorderPaginationControls();
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get products for current page
    const startIndex = (reorderCurrentPage - 1) * reorderItemsPerPage;
    const endIndex = Math.min(startIndex + reorderItemsPerPage, sortedProducts.length);
    const pageProducts = sortedProducts.slice(startIndex, endIndex);
    
    // Add products to table
    pageProducts.forEach(product => {
        const row = document.createElement('tr');
        
        // Highlight row if stock is below reorder point
        if (product.stock <= product.reorderPoint) {
            row.classList.add('low-stock-row');
            row.style.backgroundColor = 'rgba(255, 193, 7, 0.1)';
        }
        
        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.type}</td>
            <td>${product.stock}</td>
            <td>
                <div class="editable-field">
                    <input type="number" class="reorder-point-input" 
                           data-id="${product.id}" value="${product.reorderPoint}" min="0">
                    <button class="save-reorder-point" data-id="${product.id}">
                        <i class="fas fa-save"></i>
                    </button>
                </div>
            </td>
            <td>
                <div class="editable-field">
                    <input type="number" class="reorder-quantity-input" 
                           data-id="${product.id}" value="${product.reorderQuantity}" min="1">
                    <button class="save-reorder-quantity" data-id="${product.id}">
                        <i class="fas fa-save"></i>
                    </button>
                </div>
            </td>
            <td>
                <div class="toggle-switch">
                    <input type="checkbox" id="reorderToggle${product.id}" 
                           class="toggle-input reorder-toggle" data-id="${product.id}" 
                           ${product.autoReorder ? 'checked' : ''}>
                    <label for="reorderToggle${product.id}" class="toggle-label"></label>
                </div>
            </td>
            <td>
                <button class="inv-action-btn update" data-id="${product.id}" title="Update Stock">
                    <i class="fas fa-plus-minus"></i>
                </button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to inputs and buttons
    const reorderPointInputs = document.querySelectorAll('.reorder-point-input');
    const saveReorderPointButtons = document.querySelectorAll('.save-reorder-point');
    const reorderQuantityInputs = document.querySelectorAll('.reorder-quantity-input');
    const saveReorderQuantityButtons = document.querySelectorAll('.save-reorder-quantity');
    const reorderToggles = document.querySelectorAll('.reorder-toggle');
    const updateButtons = document.querySelectorAll('.inv-action-btn.update');
    
    // Save reorder point when button clicked
    saveReorderPointButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            const input = document.querySelector(`.reorder-point-input[data-id="${productId}"]`);
            
            if (input) {
                saveReorderPoint(productId, parseInt(input.value));
            }
        });
    });
    
    // Save reorder point when Enter key pressed
    reorderPointInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const productId = this.getAttribute('data-id');
                saveReorderPoint(productId, parseInt(this.value));
            }
        });
    });
    
    // Save reorder quantity when button clicked
    saveReorderQuantityButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            const input = document.querySelector(`.reorder-quantity-input[data-id="${productId}"]`);
            
            if (input) {
                saveReorderQuantity(productId, parseInt(input.value));
            }
        });
    });
    
    // Save reorder quantity when Enter key pressed
    reorderQuantityInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const productId = this.getAttribute('data-id');
                saveReorderQuantity(productId, parseInt(this.value));
            }
        });
    });
    
    // Save auto reorder toggle state
    reorderToggles.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const productId = this.getAttribute('data-id');
            saveAutoReorder(productId, this.checked);
        });
    });
    
    // Update stock button
    updateButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            showUpdateStockModal(productId);
        });
    });
    
    // Show message if no products found
    if (pageProducts.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td colspan="7" style="text-align: center; padding: 20px;">
                No products found.
            </td>
        `;
        tableBody.appendChild(row);
    }
}

/**
 * Update pagination controls for reorder settings
 */
function updateReorderPaginationControls() {
    const currentPageElem = document.getElementById('reorderCurrentPage');
    const totalPagesElem = document.getElementById('reorderTotalPages');
    const prevPageBtn = document.getElementById('reorderPrevPage');
    const nextPageBtn = document.getElementById('reorderNextPage');
    
    if (currentPageElem) {
        currentPageElem.textContent = reorderCurrentPage;
    }
    
    if (totalPagesElem) {
        totalPagesElem.textContent = reorderTotalPages;
    }
    
    if (prevPageBtn) {
        prevPageBtn.disabled = reorderCurrentPage === 1;
    }
    
    if (nextPageBtn) {
        nextPageBtn.disabled = reorderCurrentPage === reorderTotalPages || reorderTotalPages === 0;
    }
}

/**
 * Save reorder point for a product
 */
function saveReorderPoint(productId, value) {
    // Find product
    const index = allProducts.findIndex(p => p.id == productId);
    if (index === -1) return;
    
    // Update reorder point
    allProducts[index].reorderPoint = value;
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Show success message
    showToast('Reorder point updated successfully');
    
    // Refresh display
    displayReorderSettings();
}

/**
 * Save reorder quantity for a product
 */
function saveReorderQuantity(productId, value) {
    // Find product
    const index = allProducts.findIndex(p => p.id == productId);
    if (index === -1) return;
    
    // Update reorder quantity
    allProducts[index].reorderQuantity = value;
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Show success message
    showToast('Reorder quantity updated successfully');
    
    // Refresh display
    displayReorderSettings();
}

/**
 * Save auto reorder setting for a product
 */
function saveAutoReorder(productId, enabled) {
    // Find product
    const index = allProducts.findIndex(p => p.id == productId);
    if (index === -1) return;
    
    // Update auto reorder setting
    allProducts[index].autoReorder = enabled;
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Show success message
    showToast(`Auto reorder ${enabled ? 'enabled' : 'disabled'} for this product`);
}

/**
 * Load global settings from localStorage
 */
function loadGlobalSettings() {
    // Get saved settings
    const settings = JSON.parse(localStorage.getItem('inventorySettings')) || {
        defaultReorderPoint: 5,
        defaultReorderQuantity: 10,
        notificationThreshold: 'critical',
        notificationMethod: 'email'
    };
    
    // Set form values
    const defaultReorderPoint = document.getElementById('defaultReorderPoint');
    const reorderQuantity = document.getElementById('reorderQuantity');
    const notificationThreshold = document.getElementById('notificationThreshold');
    const notificationMethod = document.getElementById('notificationMethod');
    
    if (defaultReorderPoint) {
        defaultReorderPoint.value = settings.defaultReorderPoint;
    }
    
    if (reorderQuantity) {
        reorderQuantity.value = settings.defaultReorderQuantity;
    }
    
    if (notificationThreshold) {
        notificationThreshold.value = settings.notificationThreshold;
    }
    
    if (notificationMethod) {
        notificationMethod.value = settings.notificationMethod;
    }
}

/**
 * Save global settings to localStorage
 */
function saveGlobalSettings() {
    // Get form values
    const defaultReorderPoint = document.getElementById('defaultReorderPoint');
    const reorderQuantity = document.getElementById('reorderQuantity');
    const notificationThreshold = document.getElementById('notificationThreshold');
    const notificationMethod = document.getElementById('notificationMethod');
    
    // Create settings object
    const settings = {
        defaultReorderPoint: parseInt(defaultReorderPoint.value),
        defaultReorderQuantity: parseInt(reorderQuantity.value),
        notificationThreshold: notificationThreshold.value,
        notificationMethod: notificationMethod.value
    };
    
    // Save to localStorage
    localStorage.setItem('inventorySettings', JSON.stringify(settings));
    
    // Show success message
    showToast('Global settings saved successfully');
}

/**
 * Apply global settings to all products
 */
function applySettingsToAllProducts() {
    // Get global settings
    const settings = JSON.parse(localStorage.getItem('inventorySettings')) || {
        defaultReorderPoint: 5,
        defaultReorderQuantity: 10
    };
    
    // Apply to all products
    allProducts = allProducts.map(product => ({
        ...product,
        reorderPoint: settings.defaultReorderPoint,
        reorderQuantity: settings.defaultReorderQuantity
    }));
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Show success message
    showToast('Settings applied to all products');
    
    // Refresh display
    displayReorderSettings();
}

/**
 * Filter reorder settings based on search and category
 */
function filterReorderSettings() {
    // Get filter values
    const searchInput = document.getElementById('reorderSearchInput');
    const categoryFilter = document.getElementById('reorderCategoryFilter');
    
    let searchTerm = '';
    let category = '';
    
    if (searchInput) {
        searchTerm = searchInput.value.toLowerCase();
    }
    
    if (categoryFilter) {
        category = categoryFilter.value;
    }
    
    // Filter products
    let filteredProducts = [...allProducts];
    
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.sku.toLowerCase().includes(searchTerm)
        );
    }
    
    if (category) {
        filteredProducts = filteredProducts.filter(product =>
            product.type === category
        );
    }
    
    // Set to global variable for display
    allProducts = filteredProducts;
    
    // Reset pagination
    reorderCurrentPage = 1;
    
    // Display filtered settings
    displayReorderSettings();
    
    // Restore full product list after display
    allProducts = JSON.parse(localStorage.getItem('allProducts')) || [];
}

/**
 * Highlight a specific row in the reorder settings table
 */
function highlightReorderRow(productId) {
    // Find all products per page
    const itemsPerPage = parseInt(document.getElementById('reorderItemsPerPage').value) || 10;
    
    // Find product index in sorted list
    const sortedProducts = [...allProducts].sort((a, b) => {
        if (a.stock === 0 && b.stock !== 0) return -1;
        if (a.stock !== 0 && b.stock === 0) return 1;
        if (a.stock <= a.reorderPoint && b.stock > b.reorderPoint) return -1;
        if (a.stock > a.reorderPoint && b.stock <= b.reorderPoint) return 1;
        return a.stock - b.stock;
    });
    
    const productIndex = sortedProducts.findIndex(p => p.id == productId);
    
    if (productIndex === -1) return;
    
    // Calculate page number
    const pageNumber = Math.floor(productIndex / itemsPerPage) + 1;
    
    // Set current page
    reorderCurrentPage = pageNumber;
    
    // Refresh display
    displayReorderSettings();
    
    // Find and highlight the row
    setTimeout(() => {
        const row = document.querySelector(`#reorderTableBody .reorder-point-input[data-id="${productId}"]`).closest('tr');
        if (row) {
            row.style.backgroundColor = 'rgba(33, 150, 243, 0.2)';
            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Remove highlight after 3 seconds
            setTimeout(() => {
                if (row.classList.contains('low-stock-row')) {
                    row.style.backgroundColor = 'rgba(255, 193, 7, 0.1)';
                } else {
                    row.style.backgroundColor = '';
                }
            }, 3000);
        }
    }, 100);
}

/**
 * Show modal to add stock
 */
function showAddStockModal() {
    const modal = document.getElementById('addStockModal');
    const productSelect = document.getElementById('stockProduct');
    
    // Reset form
    document.getElementById('addStockForm').reset();
    
    // Populate product dropdown
    if (productSelect) {
        // Clear existing options
        while (productSelect.options.length > 1) {
            productSelect.remove(1);
        }
        
        // Add options for each product
        allProducts.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = `${product.name} (${product.sku})`;
            productSelect.appendChild(option);
        });
    }
    
    // Show modal
    showModal(modal);
}

/**
 * Show modal to update stock for a specific product
 */
function showUpdateStockModal(productId) {
    const modal = document.getElementById('updateStockModal');
    const productImage = document.getElementById('updateProductImage');
    const productName = document.getElementById('updateProductName');
    const productCategory = document.getElementById('updateProductCategory');
    const productSKU = document.getElementById('updateProductSKU');
    const currentStock = document.getElementById('updateCurrentStock');
    const reorderPoint = document.getElementById('updateReorderPoint');
    const updateProductId = document.getElementById('updateProductId');
    const updateReorderPointValue = document.getElementById('updateReorderPointValue');
    
    // Find product
    const product = allProducts.find(p => p.id == productId);
    if (!product) return;
    
    // Reset form
    document.getElementById('updateStockForm').reset();
    
    // Set product details
    productImage.src = product.image;
    productName.textContent = product.name;
    productCategory.textContent = product.type;
    productSKU.textContent = `SKU: ${product.sku}`;
    currentStock.textContent = product.stock;
    reorderPoint.textContent = product.reorderPoint;
    updateProductId.value = productId;
    updateReorderPointValue.value = product.reorderPoint;
    
    // Show modal
    showModal(modal);
}

/**
 * Add stock (create new inventory history entry)
 */
function addStock() {
    try {
        // Get form data
        const productId = document.getElementById('stockProduct').value;
        const actionType = document.getElementById('stockActionType').value;
        const quantity = parseInt(document.getElementById('stockQuantity').value);
        const reference = document.getElementById('stockReference').value;
        const notes = document.getElementById('stockNotes').value;
        
        if (!productId || !quantity) {
            showToast('Please select a product and enter quantity', 'error');
            return;
        }
        
        // Find product
        const productIndex = allProducts.findIndex(p => p.id == productId);
        if (productIndex === -1) {
            showToast('Product not found', 'error');
            return;
        }
        
        const product = allProducts[productIndex];
        
        // Calculate new stock level
        let newStock = product.stock;
        
        if (actionType === 'stock-in' || actionType === 'return') {
            newStock += quantity;
        } else if (actionType === 'stock-out') {
            if (product.stock < quantity) {
                showToast('Not enough stock available', 'error');
                return;
            }
            newStock -= quantity;
        } else if (actionType === 'adjustment') {
            // For adjustment, set new stock directly
            newStock = quantity;
        }
        
        // Update product stock
        allProducts[productIndex].stock = newStock;
        allProducts[productIndex].lastUpdated = new Date().toISOString();
        
        // Save updated products
        localStorage.setItem('allProducts', JSON.stringify(allProducts));
        
        // Create history entry
        const historyEntry = {
            id: generateHistoryId(),
            productId: product.id,
            productName: product.name,
            action: actionType,
            quantity: actionType === 'adjustment' ? Math.abs(newStock - product.stock) : quantity,
            previousStock: product.stock,
            currentStock: newStock,
            reference: reference || formatActionType(actionType),
            user: 'Admin',
            notes: notes || `Stock ${actionType} transaction`,
            date: new Date().toISOString()
        };
        
        // Add to history
        inventoryHistory = [historyEntry, ...inventoryHistory];
        
        // Save history
        localStorage.setItem('inventoryHistory', JSON.stringify(inventoryHistory));
        
        // Hide modal
        hideModal(document.getElementById('addStockModal'));
        
        // Show success message
        showToast('Stock updated successfully');
        
        // Refresh inventory display
        filterInventory();
        
        // Update summary counts
        updateInventorySummary();
    } catch (error) {
        console.error('Error adding stock:', error);
        showToast('Error updating stock', 'error');
    }
}

/**
 * Update stock for a specific product
 */
function updateStock() {
    try {
        // Get form data
        const productId = document.getElementById('updateProductId').value;
        const actionType = document.getElementById('updateStockActionType').value;
        const quantity = parseInt(document.getElementById('updateStockQuantity').value);
        const newReorderPoint = parseInt(document.getElementById('updateReorderPointValue').value);
        const reference = document.getElementById('updateStockReference').value;
        const notes = document.getElementById('updateStockNotes').value;
        
        if (!productId || !quantity) {
            showToast('Please enter quantity', 'error');
            return;
        }
        
        // Find product
        const productIndex = allProducts.findIndex(p => p.id == productId);
        if (productIndex === -1) {
            showToast('Product not found', 'error');
            return;
        }
        
        const product = allProducts[productIndex];
        
        // Calculate new stock level
        let newStock = product.stock;
        
        if (actionType === 'stock-in' || actionType === 'return') {
            newStock += quantity;
        } else if (actionType === 'stock-out') {
            if (product.stock < quantity) {
                showToast('Not enough stock available', 'error');
                return;
            }
            newStock -= quantity;
        } else if (actionType === 'adjustment') {
            // For adjustment, set new stock directly
            newStock = quantity;
        }
        
        // Update product stock and reorder point
        allProducts[productIndex].stock = newStock;
        allProducts[productIndex].reorderPoint = newReorderPoint;
        allProducts[productIndex].lastUpdated = new Date().toISOString();
        
        // Save updated products
        localStorage.setItem('allProducts', JSON.stringify(allProducts));
        
        // Create history entry
        const historyEntry = {
            id: generateHistoryId(),
            productId: product.id,
            productName: product.name,
            action: actionType,
            quantity: actionType === 'adjustment' ? Math.abs(newStock - product.stock) : quantity,
            previousStock: product.stock,
            currentStock: newStock,
            reference: reference || formatActionType(actionType),
            user: 'Admin',
            notes: notes || `Stock ${actionType} transaction`,
            date: new Date().toISOString()
        };
        
        // Add to history
        inventoryHistory = [historyEntry, ...inventoryHistory];
        
        // Save history
        localStorage.setItem('inventoryHistory', JSON.stringify(inventoryHistory));
        
        // Hide modal
        hideModal(document.getElementById('updateStockModal'));
        
        // Show success message
        showToast('Stock updated successfully');
        
        // Refresh inventory display
        filterInventory();
        
        // Update summary counts
        updateInventorySummary();
    } catch (error) {
        console.error('Error updating stock:', error);
        showToast('Error updating stock', 'error');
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
 * Update inventory summary counts
 */
function updateInventorySummary() {
    const totalProducts = document.getElementById('totalProducts');
    const totalStock = document.getElementById('totalStock');
    const lowStockCount = document.getElementById('lowStockCount');
    
    if (totalProducts) {
        totalProducts.textContent = allProducts.length;
    }
    
    if (totalStock) {
        const total = allProducts.reduce((sum, product) => sum + product.stock, 0);
        totalStock.textContent = total;
    }
    
    if (lowStockCount) {
        const lowStock = allProducts.filter(product => product.stock <= product.reorderPoint).length;
        lowStockCount.textContent = lowStock;
    }
}