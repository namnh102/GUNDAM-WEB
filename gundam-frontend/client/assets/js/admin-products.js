/**
 * Gundam UP&GO Admin
 * Products Management JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize products management
    initProductsPage();
});

/**
 * Initialize products page functionality
 */
function initProductsPage() {
    // Initialize modals
    initModals();
    
    // Initialize product form
    initProductForm();
    
    // Initialize bulk actions
    initBulkActions();
    
    // Load products data
    loadProducts();
    
    // Setup filtering and sorting
    setupFiltering();
    
    // Setup pagination
    setupPagination();
}

// Global variables
let allProducts = [];
let currentProducts = [];
let selectedProducts = [];
let currentPage = 1;
let itemsPerPage = 10;
let totalPages = 1;
let currentFilters = {
    category: '',
    series: '',
    stockStatus: ''
};
let currentSort = 'name-asc';

// IDs for operations
let currentProductId = null;
let deleteProductId = null;

/**
 * Initialize modal dialogs
 */
function initModals() {
    // Product form modal
    const productFormModal = document.getElementById('productFormModal');
    const addProductBtn = document.getElementById('addProductBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    
    if (addProductBtn) {
        addProductBtn.addEventListener('click', function() {
            showAddProductModal();
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            hideModal(productFormModal);
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            hideModal(productFormModal);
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
            if (deleteProductId) {
                deleteProduct(deleteProductId);
                hideModal(deleteConfirmModal);
            } else if (selectedProducts.length > 0) {
                deleteSelectedProducts();
                hideModal(deleteConfirmModal);
            }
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
            updateSelectedProductsStatus();
            hideModal(bulkStatusModal);
        });
    }
    
    // Bulk price update modal
    const bulkPriceModal = document.getElementById('bulkPriceModal');
    const closeBulkPriceBtn = document.getElementById('closeBulkPriceBtn');
    const cancelBulkPriceBtn = document.getElementById('cancelBulkPriceBtn');
    const saveBulkPriceBtn = document.getElementById('saveBulkPriceBtn');
    
    if (closeBulkPriceBtn) {
        closeBulkPriceBtn.addEventListener('click', function() {
            hideModal(bulkPriceModal);
        });
    }
    
    if (cancelBulkPriceBtn) {
        cancelBulkPriceBtn.addEventListener('click', function() {
            hideModal(bulkPriceModal);
        });
    }
    
    if (saveBulkPriceBtn) {
        saveBulkPriceBtn.addEventListener('click', function() {
            updateSelectedProductsPrices();
            hideModal(bulkPriceModal);
        });
    }
    
    // Setup price update type change handler
    const bulkPriceType = document.getElementById('bulkPriceType');
    const bulkPriceOperation = document.getElementById('bulkPriceOperation');
    const pricePrefix = document.getElementById('pricePrefix');
    const priceSuffix = document.getElementById('priceSuffix');
    
    if (bulkPriceType && bulkPriceOperation) {
        bulkPriceType.addEventListener('change', function() {
            if (this.value === 'set') {
                bulkPriceOperation.disabled = true;
                pricePrefix.style.display = 'none';
                priceSuffix.textContent = '₫';
            } else {
                bulkPriceOperation.disabled = false;
                pricePrefix.style.display = 'inline-block';
                priceSuffix.textContent = this.value === 'percentage' ? '%' : '₫';
            }
            
            updatePricePrefix();
        });
        
        bulkPriceOperation.addEventListener('change', function() {
            updatePricePrefix();
        });
        
        function updatePricePrefix() {
            pricePrefix.textContent = bulkPriceOperation.value === 'increase' ? '+' : '-';
        }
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
 * Initialize product form
 */
function initProductForm() {
    const productForm = document.getElementById('productForm');
    const productImage = document.getElementById('productImage');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const productRating = document.getElementById('productRating');
    const ratingValue = document.getElementById('ratingValue');
    
    // Handle form submission
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProduct();
        });
    }
    
    // Handle image upload preview
    if (productImage) {
        productImage.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    previewImg.src = e.target.result;
                    previewImg.style.display = 'block';
                    uploadPlaceholder.style.display = 'none';
                }
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Handle rating slider
    if (productRating && ratingValue) {
        productRating.addEventListener('input', function() {
            ratingValue.textContent = this.value;
        });
    }
    
    // Handle drag and drop for image upload
    if (imagePreview) {
        imagePreview.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--primary-color)';
            this.style.backgroundColor = 'rgba(255, 0, 72, 0.05)';
        });
        
        imagePreview.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = '';
            this.style.backgroundColor = '';
        });
        
        imagePreview.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = '';
            this.style.backgroundColor = '';
            
            const file = e.dataTransfer.files[0];
            if (file && file.type.match('image.*')) {
                productImage.files = e.dataTransfer.files;
                
                const reader = new FileReader();
                reader.onload = function(e) {
                    previewImg.src = e.target.result;
                    previewImg.style.display = 'block';
                    uploadPlaceholder.style.display = 'none';
                }
                reader.readAsDataURL(file);
            }
        });
    }
}

/**
 * Initialize bulk actions
 */
function initBulkActions() {
    const selectAllCheckbox = document.getElementById('selectAll');
    const deleteSelectedBtn = document.querySelector('.delete-selected');
    const updateStatusBtn = document.querySelector('.update-status');
    const updatePriceBtn = document.querySelector('.update-price');
    
    // Handle select all checkbox
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.product-checkbox');
            checkboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
                
                // Update selected products array
                const productId = checkbox.value;
                if (this.checked) {
                    if (!selectedProducts.includes(productId)) {
                        selectedProducts.push(productId);
                    }
                } else {
                    const index = selectedProducts.indexOf(productId);
                    if (index > -1) {
                        selectedProducts.splice(index, 1);
                    }
                }
            });
            
            updateSelectedCount();
            updateBulkActionButtons();
        });
    }
    
    // Handle bulk delete button
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', function() {
            if (selectedProducts.length > 0) {
                showDeleteConfirmModal(null, selectedProducts.length);
            }
        });
    }
    
    // Handle bulk status update button
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener('click', function() {
            if (selectedProducts.length > 0) {
                showBulkStatusModal();
            }
        });
    }
    
    // Handle bulk price update button
    if (updatePriceBtn) {
        updatePriceBtn.addEventListener('click', function() {
            if (selectedProducts.length > 0) {
                showBulkPriceModal();
            }
        });
    }
}

/**
 * Setup filtering and sorting functionality
 */
function setupFiltering() {
    const categoryFilter = document.getElementById('categoryFilter');
    const seriesFilter = document.getElementById('seriesFilter');
    const stockFilter = document.getElementById('stockFilter');
    const sortBy = document.getElementById('sortBy');
    
    // Apply filters when changed
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            currentFilters.category = this.value;
            filterAndSortProducts();
        });
    }
    
    if (seriesFilter) {
        seriesFilter.addEventListener('change', function() {
            currentFilters.series = this.value;
            filterAndSortProducts();
        });
    }
    
    if (stockFilter) {
        stockFilter.addEventListener('change', function() {
            currentFilters.stockStatus = this.value;
            filterAndSortProducts();
        });
    }
    
    // Apply sorting when changed
    if (sortBy) {
        sortBy.addEventListener('change', function() {
            currentSort = this.value;
            filterAndSortProducts();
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
            displayProducts();
        });
    }
    
    // Handle page navigation
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                displayProducts();
            }
        });
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                currentPage++;
                displayProducts();
            }
        });
    }
}

/**
 * Load products from localStorage
 */
function loadProducts() {
    // In a real app, this would be an API call
    try {
        // Get products from localStorage 
        const savedProducts = JSON.parse(localStorage.getItem('allProducts')) || [];
        
        // If there are no products, create sample data
        if (savedProducts.length === 0) {
            createSampleProducts();
            allProducts = JSON.parse(localStorage.getItem('allProducts')) || [];
        } else {
            allProducts = savedProducts;
        }
        
        // Filter, sort and display products
        filterAndSortProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        showToast('Error loading products', 'error');
    }
}

/**
 * Create sample products if none exist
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
 * Apply filters and sorting to products
 */
function filterAndSortProducts() {
    // Reset current page when filters change
    currentPage = 1;
    
    // Start with all products
    let filtered = [...allProducts];
    
    // Apply category filter
    if (currentFilters.category) {
        filtered = filtered.filter(product => 
            product.type === currentFilters.category
        );
    }
    
    // Apply series filter
    if (currentFilters.series) {
        filtered = filtered.filter(product => 
            product.series === currentFilters.series
        );
    }
    
    // Apply stock status filter
    if (currentFilters.stockStatus) {
        if (currentFilters.stockStatus === 'in-stock') {
            filtered = filtered.filter(product => product.stock > 5);
        } else if (currentFilters.stockStatus === 'low-stock') {
            filtered = filtered.filter(product => product.stock > 0 && product.stock <= 5);
        } else if (currentFilters.stockStatus === 'out-of-stock') {
            filtered = filtered.filter(product => product.stock === 0);
        }
    }
    
    // Apply sorting
    if (currentSort === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === 'name-desc') {
        filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else if (currentSort === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'stock-asc') {
        filtered.sort((a, b) => a.stock - b.stock);
    } else if (currentSort === 'stock-desc') {
        filtered.sort((a, b) => b.stock - a.stock);
    }
    
    // Update current products
    currentProducts = filtered;
    
    // Update display
    displayProducts();
}

/**
 * Display products with pagination
 */
function displayProducts() {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    // Calculate total pages
    totalPages = Math.ceil(currentProducts.length / itemsPerPage);
    
    // Update pagination controls
    updatePaginationControls();
    
    // Clear table body
    tableBody.innerHTML = '';
    
    // Get products for current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, currentProducts.length);
    const pageProducts = currentProducts.slice(startIndex, endIndex);
    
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
        
        row.innerHTML = `
            <td>
                <input type="checkbox" class="product-checkbox" value="${product.id}">
            </td>
            <td>
                <img src="${product.image}" alt="${product.name}" class="product-image">
            </td>
            <td>${product.name}</td>
            <td>${product.type}</td>
            <td>${product.series}</td>
            <td>${product.price.toLocaleString()}₫</td>
            <td>${product.stock}</td>
            <td>
                <span class="status-badge ${product.status}">${capitalize(product.status)}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" data-id="${product.id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" data-id="${product.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="action-btn view" data-id="${product.id}" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Add event listeners to checkboxes
    const checkboxes = document.querySelectorAll('.product-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const productId = this.value;
            
            if (this.checked) {
                // Add to selected products
                if (!selectedProducts.includes(productId)) {
                    selectedProducts.push(productId);
                }
            } else {
                // Remove from selected products
                const index = selectedProducts.indexOf(productId);
                if (index > -1) {
                    selectedProducts.splice(index, 1);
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
    const editButtons = document.querySelectorAll('.action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            showEditProductModal(productId);
        });
    });
    
    const deleteButtons = document.querySelectorAll('.action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            showDeleteConfirmModal(productId);
        });
    });
    
    const viewButtons = document.querySelectorAll('.action-btn.view');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            viewProduct(productId);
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
        selectedCountElem.textContent = `${selectedProducts.length} items selected`;
    }
    
    // Update counts in bulk modals
    const bulkStatusCount = document.getElementById('bulkStatusCount');
    if (bulkStatusCount) {
        bulkStatusCount.textContent = selectedProducts.length;
    }
    
    const bulkPriceCount = document.getElementById('bulkPriceCount');
    if (bulkPriceCount) {
        bulkPriceCount.textContent = selectedProducts.length;
    }
}

/**
 * Update bulk action buttons enabled state
 */
function updateBulkActionButtons() {
    const bulkButtons = document.querySelectorAll('.bulk-action-btn');
    const hasSelected = selectedProducts.length > 0;
    
    bulkButtons.forEach(button => {
        button.disabled = !hasSelected;
    });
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
 * Show add product modal
 */
function showAddProductModal() {
    const modal = document.getElementById('productFormModal');
    const modalTitle = document.getElementById('modalTitle');
    const productForm = document.getElementById('productForm');
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    
    // Reset form
    if (productForm) {
        productForm.reset();
    }
    
    // Reset image preview
    if (previewImg && uploadPlaceholder) {
        previewImg.style.display = 'none';
        uploadPlaceholder.style.display = 'flex';
    }
    
    // Set modal title
    if (modalTitle) {
        modalTitle.textContent = 'Add New Product';
    }
    
    // Reset product ID
    currentProductId = null;
    
    // Show modal
    showModal(modal);
}

/**
 * Show edit product modal
 */
function showEditProductModal(productId) {
    const modal = document.getElementById('productFormModal');
    const modalTitle = document.getElementById('modalTitle');
    
    // Set modal title
    if (modalTitle) {
        modalTitle.textContent = 'Edit Product';
    }
    
    // Find product by ID
    const product = allProducts.find(p => p.id == productId);
    if (!product) return;
    
    // Set current product ID
    currentProductId = productId;
    
    // Fill form with product data
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productType').value = product.type;
    document.getElementById('productSeries').value = product.series;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productKeywords').value = product.keywords ? product.keywords.join(', ') : '';
    document.getElementById('productRating').value = product.rating;
    document.getElementById('ratingValue').textContent = product.rating;
    
    // Show product image
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    
    if (previewImg && uploadPlaceholder && product.image) {
        previewImg.src = product.image;
        previewImg.style.display = 'block';
        uploadPlaceholder.style.display = 'none';
    }
    
    // Show modal
    showModal(modal);
}

/**
 * Show delete confirmation modal
 */
function showDeleteConfirmModal(productId, count = null) {
    const modal = document.getElementById('deleteConfirmModal');
    const message = document.getElementById('deleteConfirmMessage');
    
    if (productId) {
        // Single product delete
        deleteProductId = productId;
        
        if (message) {
            const product = allProducts.find(p => p.id == productId);
            if (product) {
                message.textContent = `Are you sure you want to delete "${product.name}"? This action cannot be undone.`;
            } else {
                message.textContent = 'Are you sure you want to delete this product? This action cannot be undone.';
            }
        }
    } else if (count) {
        // Bulk delete
        deleteProductId = null;
        
        if (message) {
            message.textContent = `Are you sure you want to delete ${count} selected products? This action cannot be undone.`;
        }
    }
    
    // Show modal
    showModal(modal);
}

/**
 * Show bulk status update modal
 */
function showBulkStatusModal() {
    const modal = document.getElementById('bulkStatusModal');
    
    // Show modal
    showModal(modal);
}

/**
 * Show bulk price update modal
 */
function showBulkPriceModal() {
    const modal = document.getElementById('bulkPriceModal');
    
    // Reset form
    document.getElementById('bulkPriceType').value = 'percentage';
    document.getElementById('bulkPriceOperation').value = 'increase';
    document.getElementById('bulkPriceValue').value = '';
    
    // Update price prefix and suffix
    document.getElementById('pricePrefix').textContent = '+';
    document.getElementById('priceSuffix').textContent = '%';
    
    // Show modal
    showModal(modal);
}

/**
 * Save product (add or update)
 */
function saveProduct() {
    try {
        // Get form data
        const productId = document.getElementById('productId').value;
        const productName = document.getElementById('productName').value;
        const productType = document.getElementById('productType').value;
        const productSeries = document.getElementById('productSeries').value;
        const productPrice = parseFloat(document.getElementById('productPrice').value);
        const productStock = parseInt(document.getElementById('productStock').value);
        const productDescription = document.getElementById('productDescription').value;
        const productKeywords = document.getElementById('productKeywords').value
            .split(',')
            .map(keyword => keyword.trim())
            .filter(keyword => keyword);
        const productRating = parseFloat(document.getElementById('productRating').value);
        
        // Get image
        const productImageInput = document.getElementById('productImage');
        let productImage = '';
        
        // If editing, get existing image
        if (currentProductId) {
            const existingProduct = allProducts.find(p => p.id == currentProductId);
            if (existingProduct) {
                productImage = existingProduct.image;
            }
        }
        
        // If new image selected, read it
        if (productImageInput.files && productImageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                productImage = e.target.result;
                
                // Continue with saving product
                continueProductSave(productId, productName, productType, productSeries, 
                    productPrice, productStock, productDescription, productKeywords, 
                    productRating, productImage);
            };
            reader.readAsDataURL(productImageInput.files[0]);
        } else {
            // No new image, use existing or default
            if (!productImage) {
                // Use a default image if no image selected
                productImage = '../assets/images/mohinh1.jpg';
            }
            
            continueProductSave(productId, productName, productType, productSeries, 
                productPrice, productStock, productDescription, productKeywords, 
                productRating, productImage);
        }
    } catch (error) {
        console.error('Error saving product:', error);
        showToast('Error saving product', 'error');
    }
}

/**
 * Continue saving product after image is processed
 */
function continueProductSave(productId, productName, productType, productSeries, 
    productPrice, productStock, productDescription, productKeywords, 
    productRating, productImage) {
    
    // Create product object
    const product = {
        name: productName,
        type: productType,
        series: productSeries,
        price: productPrice,
        stock: productStock,
        description: productDescription,
        keywords: productKeywords,
        rating: productRating,
        image: productImage,
        status: 'active' // Default status for new products
    };
    
    if (currentProductId) {
        // Updating existing product
        product.id = parseInt(currentProductId);
        
        // Find product index
        const index = allProducts.findIndex(p => p.id == currentProductId);
        if (index !== -1) {
            // Preserve existing status
            product.status = allProducts[index].status;
            
            // Update product
            allProducts[index] = product;
        }
    } else {
        // Adding new product
        product.id = generateProductId();
        allProducts.push(product);
    }
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Refresh products list
    filterAndSortProducts();
    
    // Hide modal
    hideModal(document.getElementById('productFormModal'));
    
    // Show success message
    showToast(currentProductId ? 'Product updated successfully!' : 'Product added successfully!');
}

/**
 * Delete product
 */
function deleteProduct(productId) {
    // Find product index
    const index = allProducts.findIndex(p => p.id == productId);
    if (index === -1) return;
    
    // Remove product
    allProducts.splice(index, 1);
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Clear from selected products if present
    const selectedIndex = selectedProducts.indexOf(productId);
    if (selectedIndex > -1) {
        selectedProducts.splice(selectedIndex, 1);
        updateSelectedCount();
        updateBulkActionButtons();
    }
    
    // Refresh products list
    filterAndSortProducts();
    
    // Show success message
    showToast('Product deleted successfully!');
}

/**
 * Delete selected products
 */
function deleteSelectedProducts() {
    if (selectedProducts.length === 0) return;
    
    // Filter out selected products
    allProducts = allProducts.filter(product => 
        !selectedProducts.includes(product.id.toString())
    );
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Clear selected products
    selectedProducts = [];
    updateSelectedCount();
    updateBulkActionButtons();
    
    // Refresh products list
    filterAndSortProducts();
    
    // Show success message
    showToast('Selected products deleted successfully!');
}

/**
 * Update status for selected products
 */
function updateSelectedProductsStatus() {
    if (selectedProducts.length === 0) return;
    
    // Get new status
    const newStatus = document.getElementById('bulkStatus').value;
    
    // Update status for each selected product
    allProducts = allProducts.map(product => {
        if (selectedProducts.includes(product.id.toString())) {
            return { ...product, status: newStatus };
        }
        return product;
    });
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Refresh products list
    filterAndSortProducts();
    
    // Show success message
    showToast('Product status updated successfully!');
}

/**
 * Update prices for selected products
 */
function updateSelectedProductsPrices() {
    if (selectedProducts.length === 0) return;
    
    // Get price update parameters
    const updateType = document.getElementById('bulkPriceType').value;
    const operation = document.getElementById('bulkPriceOperation').value;
    const value = parseFloat(document.getElementById('bulkPriceValue').value);
    
    if (isNaN(value)) {
        showToast('Please enter a valid number', 'error');
        return;
    }
    
    // Update price for each selected product
    allProducts = allProducts.map(product => {
        if (selectedProducts.includes(product.id.toString())) {
            let newPrice = product.price;
            
            if (updateType === 'percentage') {
                // Percentage change
                const changeAmount = product.price * (value / 100);
                newPrice = operation === 'increase' ? 
                    product.price + changeAmount : 
                    product.price - changeAmount;
            } else if (updateType === 'fixed') {
                // Fixed amount change
                newPrice = operation === 'increase' ? 
                    product.price + value : 
                    product.price - value;
            } else if (updateType === 'set') {
                // Set exact price
                newPrice = value;
            }
            
            // Ensure price is not negative
            newPrice = Math.max(0, newPrice);
            
            return { ...product, price: newPrice };
        }
        return product;
    });
    
    // Save to localStorage
    localStorage.setItem('allProducts', JSON.stringify(allProducts));
    
    // Refresh products list
    filterAndSortProducts();
    
    // Show success message
    showToast('Product prices updated successfully!');
}

/**
 * View product details
 */
function viewProduct(productId) {
    // Find product
    const product = allProducts.find(p => p.id == productId);
    if (!product) return;
    
    // In a real application, this would open a product detail view
    // For now, we'll just store the product in localStorage and redirect to product page
    localStorage.setItem('selectedProduct', JSON.stringify(product));
    
    // Open product page in new tab
    window.open('product-details.html', '_blank');
}

/**
 * Generate unique product ID
 */
function generateProductId() {
    // Find highest existing ID
    const maxId = allProducts.reduce((max, product) => 
        Math.max(max, product.id || 0), 0
    );
    
    // Return next ID
    return maxId + 1;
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
    return string.charAt(0).toUpperCase() + string.slice(1);
}