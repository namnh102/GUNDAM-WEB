/**
 * Gundam UP&GO Admin
 * Categories Management JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize categories management
    initCategoriesPage();
});

/**
 * Initialize categories page functionality
 */
function initCategoriesPage() {
    // Initialize tabs
    initTabs();
    
    // Initialize modals
    initModals();
    
    // Initialize category type specific handlers
    initGradesTab();
    initSeriesTab();
    initFeaturesTab();
    
    // Initialize form handlers
    initCategoryForm();
    
    // Initialize search functionality
    initSearch();
}

/**
 * Initialize tabs
 */
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Get tab ID
            const tabId = this.getAttribute('data-tab');
            
            // Hide all tab contents
            const tabContents = document.querySelectorAll('.tab-content');
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Show selected tab content
            const activeContent = document.getElementById(`${tabId}-tab`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });
}

/**
 * Initialize modals
 */
function initModals() {
    // Category form modal
    const categoryFormModal = document.getElementById('categoryFormModal');
    const closeCategoryModalBtn = document.getElementById('closeCategoryModalBtn');
    const cancelCategoryBtn = document.getElementById('cancelCategoryBtn');
    
    if (closeCategoryModalBtn) {
        closeCategoryModalBtn.addEventListener('click', function() {
            hideModal(categoryFormModal);
        });
    }
    
    if (cancelCategoryBtn) {
        cancelCategoryBtn.addEventListener('click', function() {
            hideModal(categoryFormModal);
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
            deleteCategory();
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
 * Current category for editing or deleting
 */
let currentCategory = {
    id: null,
    type: null,
    name: null
};

/**
 * Initialize grades tab
 */
function initGradesTab() {
    // Add grade button
    const addGradeBtn = document.getElementById('addGradeBtn');
    if (addGradeBtn) {
        addGradeBtn.addEventListener('click', function() {
            showAddCategoryModal('grade');
        });
    }
    
    // Edit buttons
    const editButtons = document.querySelectorAll('#grades-tab .action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const gradeId = this.getAttribute('data-id');
            showEditCategoryModal('grade', gradeId);
        });
    });
    
    // Delete buttons
    const deleteButtons = document.querySelectorAll('#grades-tab .action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const gradeId = this.getAttribute('data-id');
            const gradeName = this.closest('.category-card').querySelector('h3').textContent;
            
            // Set current category
            currentCategory = {
                id: gradeId,
                type: 'grade',
                name: gradeName
            };
            
            // Show delete confirmation
            showDeleteConfirmModal(gradeName, 'grade');
        });
    });
}

/**
 * Initialize series tab
 */
function initSeriesTab() {
    // Add series button
    const addSeriesBtn = document.getElementById('addSeriesBtn');
    if (addSeriesBtn) {
        addSeriesBtn.addEventListener('click', function() {
            showAddCategoryModal('series');
        });
    }
    
    // Add timeline button
    const addTimelineBtn = document.getElementById('addTimelineBtn');
    if (addTimelineBtn) {
        addTimelineBtn.addEventListener('click', function() {
            showAddTimelineModal();
        });
    }
    
    // Add series to timeline buttons
    const addToTimelineButtons = document.querySelectorAll('.add-series-btn');
    addToTimelineButtons.forEach(button => {
        button.addEventListener('click', function() {
            const timeline = this.getAttribute('data-timeline');
            showAddSeriesToTimelineModal(timeline);
        });
    });
    
    // Edit buttons
    const editButtons = document.querySelectorAll('#series-tab .action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const seriesId = this.getAttribute('data-id');
            showEditCategoryModal('series', seriesId);
        });
    });
    
    // Delete buttons
    const deleteButtons = document.querySelectorAll('#series-tab .action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const seriesId = this.getAttribute('data-id');
            const seriesName = this.closest('.series-item').querySelector('h4').textContent;
            
            // Set current category
            currentCategory = {
                id: seriesId,
                type: 'series',
                name: seriesName
            };
            
            // Show delete confirmation
            showDeleteConfirmModal(seriesName, 'series');
        });
    });
}

/**
 * Initialize features tab
 */
function initFeaturesTab() {
    // Add feature button
    const addFeatureBtn = document.getElementById('addFeatureBtn');
    if (addFeatureBtn) {
        addFeatureBtn.addEventListener('click', function() {
            showAddCategoryModal('feature');
        });
    }
    
    // Add section button
    const addSectionBtn = document.getElementById('addSectionBtn');
    if (addSectionBtn) {
        addSectionBtn.addEventListener('click', function() {
            showAddSectionModal();
        });
    }
    
    // Add feature to section buttons
    const addToSectionButtons = document.querySelectorAll('.add-feature-btn');
    addToSectionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            showAddFeatureToSectionModal(section);
        });
    });
    
    // Edit buttons
    const editButtons = document.querySelectorAll('#features-tab .action-btn.edit');
    editButtons.forEach(button => {
        button.addEventListener('click', function() {
            const featureId = this.getAttribute('data-id');
            showEditCategoryModal('feature', featureId);
        });
    });
    
    // Delete buttons
    const deleteButtons = document.querySelectorAll('#features-tab .action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const featureId = this.getAttribute('data-id');
            const featureName = this.closest('.feature-card').querySelector('h4').textContent;
            
            // Set current category
            currentCategory = {
                id: featureId,
                type: 'feature',
                name: featureName
            };
            
            // Show delete confirmation
            showDeleteConfirmModal(featureName, 'feature');
        });
    });
}

/**
 * Initialize category form
 */
function initCategoryForm() {
    const categoryForm = document.getElementById('categoryForm');
    const categoryName = document.getElementById('categoryName');
    const categorySlug = document.getElementById('categorySlug');
    const categoryImage = document.getElementById('categoryImage');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    
    // Auto-generate slug from name
    if (categoryName && categorySlug) {
        categoryName.addEventListener('input', function() {
            categorySlug.value = generateSlug(this.value);
        });
    }
    
    // Handle form submission
    if (categoryForm) {
        categoryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveCategory();
        });
    }
    
    // Handle image preview
    if (categoryImage && imagePreview && previewImg && uploadPlaceholder) {
        categoryImage.addEventListener('change', function(e) {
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
        
        // Handle drag and drop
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
                const dt = new DataTransfer();
                dt.items.add(file);
                categoryImage.files = dt.files;
                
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
 * Initialize search functionality
 */
function initSearch() {
    const categorySearch = document.getElementById('categorySearch');
    const searchBtn = document.getElementById('searchBtn');
    
    if (categorySearch && searchBtn) {
        searchBtn.addEventListener('click', function() {
            searchCategories(categorySearch.value);
        });
        
        categorySearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchCategories(this.value);
            }
        });
    }
}

/**
 * Search categories
 * @param {string} term - Search term
 */
function searchCategories(term) {
    if (!term) return;
    
    term = term.toLowerCase();
    
    // Search in all tabs
    searchInGradesTab(term);
    searchInSeriesTab(term);
    searchInFeaturesTab(term);
    
    // Show toast with results
    showToast(`Search results for "${term}"`);
}

/**
 * Search in grades tab
 * @param {string} term - Search term
 */
function searchInGradesTab(term) {
    const grades = document.querySelectorAll('#grades-tab .category-card');
    let found = 0;
    
    grades.forEach(grade => {
        const name = grade.querySelector('h3').textContent.toLowerCase();
        const description = grade.querySelector('p').textContent.toLowerCase();
        
        if (name.includes(term) || description.includes(term)) {
            grade.style.display = '';
            found++;
        } else {
            grade.style.display = 'none';
        }
    });
    
    return found;
}

/**
 * Search in series tab
 * @param {string} term - Search term
 */
function searchInSeriesTab(term) {
    const series = document.querySelectorAll('#series-tab .series-item');
    let found = 0;
    
    series.forEach(item => {
        const name = item.querySelector('h4').textContent.toLowerCase();
        const description = item.querySelector('p').textContent.toLowerCase();
        
        if (name.includes(term) || description.includes(term)) {
            item.style.display = '';
            found++;
        } else {
            item.style.display = 'none';
        }
    });
    
    return found;
}

/**
 * Search in features tab
 * @param {string} term - Search term
 */
function searchInFeaturesTab(term) {
    const features = document.querySelectorAll('#features-tab .feature-card');
    let found = 0;
    
    features.forEach(feature => {
        const name = feature.querySelector('h4').textContent.toLowerCase();
        const description = feature.querySelector('p').textContent.toLowerCase();
        
        if (name.includes(term) || description.includes(term)) {
            feature.style.display = '';
            found++;
        } else {
            feature.style.display = 'none';
        }
    });
    
    return found;
}

/**
 * Generate slug from string
 * @param {string} str - String to convert to slug
 * @returns {string} - Slug
 */
function generateSlug(str) {
    return str
        .toLowerCase()
        .replace(/[^\w\s-]/g, '') // Remove non-word chars
        .replace(/[\s_-]+/g, '-') // Replace spaces, underscores and hyphens with a single hyphen
        .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Show modal dialog
 * @param {HTMLElement} modal - Modal element
 */
function showModal(modal) {
    if (modal) {
        modal.classList.add('show');
    }
}

/**
 * Hide modal dialog
 * @param {HTMLElement} modal - Modal element
 */
function hideModal(modal) {
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * Show add category modal
 * @param {string} type - Category type (grade, series, feature)
 */
function showAddCategoryModal(type) {
    const modal = document.getElementById('categoryFormModal');
    const modalTitle = document.getElementById('categoryModalTitle');
    const categoryForm = document.getElementById('categoryForm');
    const categoryType = document.getElementById('categoryType');
    const parentCategoryGroup = document.getElementById('parentCategoryGroup');
    
    // Reset form
    if (categoryForm) {
        categoryForm.reset();
    }
    
    // Reset image preview
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    
    if (previewImg && uploadPlaceholder) {
        previewImg.src = '';
        previewImg.style.display = 'none';
        uploadPlaceholder.style.display = 'flex';
    }
    
    // Set modal title and category type
    if (modalTitle) {
        modalTitle.textContent = `Add New ${capitalize(type)}`;
    }
    
    if (categoryType) {
        categoryType.value = type;
    }
    
    // Show/hide parent category based on type
    if (parentCategoryGroup) {
        if (type === 'series') {
            parentCategoryGroup.style.display = 'flex';
            populateParentCategoryDropdown('series');
        } else if (type === 'feature') {
            parentCategoryGroup.style.display = 'flex';
            populateParentCategoryDropdown('feature');
        } else {
            parentCategoryGroup.style.display = 'none';
        }
    }
    
    // Show modal
    showModal(modal);
}

/**
 * Show edit category modal
 * @param {string} type - Category type (grade, series, feature)
 * @param {string} id - Category ID
 */
function showEditCategoryModal(type, id) {
    const modal = document.getElementById('categoryFormModal');
    const modalTitle = document.getElementById('categoryModalTitle');
    const categoryId = document.getElementById('categoryId');
    const categoryType = document.getElementById('categoryType');
    const parentCategoryGroup = document.getElementById('parentCategoryGroup');
    
    // Set current category for reference
    currentCategory = {
        id: id,
        type: type,
        name: getCategoryNameById(type, id)
    };
    
    // Set modal title
    if (modalTitle) {
        modalTitle.textContent = `Edit ${capitalize(type)}`;
    }
    
    // Set form values
    if (categoryId && categoryType) {
        categoryId.value = id;
        categoryType.value = type;
    }
    
    // Show/hide parent category based on type
    if (parentCategoryGroup) {
        if (type === 'series') {
            parentCategoryGroup.style.display = 'flex';
            populateParentCategoryDropdown('series');
        } else if (type === 'feature') {
            parentCategoryGroup.style.display = 'flex';
            populateParentCategoryDropdown('feature');
        } else {
            parentCategoryGroup.style.display = 'none';
        }
    }
    
    // Load category data
    loadCategoryData(type, id);
    
    // Show modal
    showModal(modal);
}

/**
 * Load category data for editing
 * @param {string} type - Category type
 * @param {string} id - Category ID
 */
function loadCategoryData(type, id) {
    // In a real application, this would be an API call
    // For this demo, we'll use hardcoded data for the examples
    
    let data = {};
    
    switch (type) {
        case 'grade':
            if (id === 'pg') {
                data = {
                    name: 'Perfect Grade (PG)',
                    slug: 'perfect-grade',
                    description: '1/60 scale flagship models with the highest detail and articulation',
                    image: '../assets/images/pg-category.jpg',
                    status: 'active',
                    displayOrder: 1
                };
            } else if (id === 'mg') {
                data = {
                    name: 'Master Grade (MG)',
                    slug: 'master-grade',
                    description: '1/100 scale models with exceptional detail and full inner frames',
                    image: '../assets/images/mg-category.jpg',
                    status: 'active',
                    displayOrder: 2
                };
            } else if (id === 'rg') {
                data = {
                    name: 'Real Grade (RG)',
                    slug: 'real-grade',
                    description: '1/144 scale models with the detail of MG but in a smaller size',
                    image: '../assets/images/rg-category.jpg',
                    status: 'active',
                    displayOrder: 3
                };
            } else if (id === 'hg') {
                data = {
                    name: 'High Grade (HG)',
                    slug: 'high-grade',
                    description: '1/144 scale entry-level models with good balance of detail and affordability',
                    image: '../assets/images/hg-category.jpg',
                    status: 'active',
                    displayOrder: 4
                };
            } else if (id === 'sd') {
                data = {
                    name: 'SD Gundam',
                    slug: 'sd-gundam',
                    description: 'Super-deformed chibi style Gundam models with exaggerated proportions',
                    image: '../assets/images/sd-category.jpg',
                    status: 'active',
                    displayOrder: 5
                };
            } else if (id === 're100') {
                data = {
                    name: 'RE/100',
                    slug: 're100',
                    description: '1/100 scale models with simpler construction than MG but great detail',
                    image: '../assets/images/re-category.jpg',
                    status: 'inactive',
                    displayOrder: 6
                };
            }
            break;
            
        case 'series':
            if (id === 'msg') {
                data = {
                    name: 'Mobile Suit Gundam',
                    slug: 'mobile-suit-gundam',
                    description: 'The original Gundam series that started it all',
                    parent: 'uc',
                    status: 'active',
                    displayOrder: 1
                };
            } else if (id === 'zeta') {
                data = {
                    name: 'Mobile Suit Zeta Gundam',
                    slug: 'zeta-gundam',
                    description: 'Follow-up to the original series with new mobile suits',
                    parent: 'uc',
                    status: 'active',
                    displayOrder: 2
                };
            } else if (id === 'wing') {
                data = {
                    name: 'Mobile Suit Gundam Wing',
                    slug: 'gundam-wing',
                    description: 'Five Gundams sent to Earth to fight for the colonies',
                    parent: 'au',
                    status: 'active',
                    displayOrder: 2
                };
            }
            break;
            
        case 'feature':
            if (id === 'preorders') {
                data = {
                    name: 'Pre-orders',
                    slug: 'pre-orders',
                    description: 'Upcoming releases available for pre-order',
                    image: '../assets/images/mohinh1.jpg',
                    parent: 'featured',
                    status: 'active',
                    displayOrder: 1
                };
            } else if (id === 'bestsellers') {
                data = {
                    name: 'Best Sellers',
                    slug: 'best-sellers',
                    description: 'Our most popular Gundam models',
                    image: '../assets/images/mohinh5.jpg',
                    parent: 'featured',
                    status: 'active',
                    displayOrder: 5
                };
            }
            break;
    }
    
    // Set form values
    document.getElementById('categoryName').value = data.name || '';
    document.getElementById('categorySlug').value = data.slug || '';
    document.getElementById('categoryDescription').value = data.description || '';
    document.getElementById('displayOrder').value = data.displayOrder || 0;
    
    // Set parent category if exists
    const parentCategory = document.getElementById('parentCategory');
    if (parentCategory && data.parent) {
        parentCategory.value = data.parent;
    }
    
    // Set status
    const statusRadios = document.getElementsByName('categoryStatus');
    for (let radio of statusRadios) {
        if (radio.value === data.status) {
            radio.checked = true;
            break;
        }
    }
    
    // Set image if exists
    if (data.image) {
        const previewImg = document.getElementById('previewImg');
        const uploadPlaceholder = document.getElementById('uploadPlaceholder');
        
        if (previewImg && uploadPlaceholder) {
            previewImg.src = data.image;
            previewImg.style.display = 'block';
            uploadPlaceholder.style.display = 'none';
        }
    }
}

/**
 * Populate parent category dropdown based on type
 * @param {string} type - Category type
 */
function populateParentCategoryDropdown(type) {
    const parentCategory = document.getElementById('parentCategory');
    if (!parentCategory) return;
    
    // Clear options
    parentCategory.innerHTML = '<option value="">None (Top Level)</option>';
    
    // Add options based on type
    if (type === 'series') {
        // Add timelines
        const timelines = [
            { id: 'uc', name: 'Universal Century (UC)' },
            { id: 'au', name: 'Alternate Universes' }
        ];
        
        timelines.forEach(timeline => {
            const option = document.createElement('option');
            option.value = timeline.id;
            option.textContent = timeline.name;
            parentCategory.appendChild(option);
        });
    } else if (type === 'feature') {
        // Add feature sections
        const sections = [
            { id: 'featured', name: 'New & Featured' },
            { id: 'mega', name: 'MEGA Collections' }
        ];
        
        sections.forEach(section => {
            const option = document.createElement('option');
            option.value = section.id;
            option.textContent = section.name;
            parentCategory.appendChild(option);
        });
    }
}

/**
 * Show add timeline modal
 */
function showAddTimelineModal() {
    // Create a dialog for adding timeline
    const dialog = document.createElement('div');
    dialog.className = 'add-timeline-dialog';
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
        <h3>Add New Timeline</h3>
        <div class="form-group" style="margin: 15px 0;">
            <label for="timelineName" style="display: block; margin-bottom: 8px;">Timeline Name:</label>
            <input type="text" id="timelineName" placeholder="e.g., Future Century (FC)" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="timelineSlug" style="display: block; margin-bottom: 8px;">Slug:</label>
            <input type="text" id="timelineSlug" placeholder="e.g., future-century" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
            <small style="font-size: 0.8rem; color: #777;">Used in URLs. Use lowercase letters, numbers, and hyphens only.</small>
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelTimelineBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveTimelineBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Save Timeline</button>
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
    
    // Auto-generate slug
    const timelineName = document.getElementById('timelineName');
    const timelineSlug = document.getElementById('timelineSlug');
    
    if (timelineName && timelineSlug) {
        timelineName.addEventListener('input', function() {
            timelineSlug.value = generateSlug(this.value);
        });
    }
    
    // Handle cancel
    document.getElementById('cancelTimelineBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle save
    document.getElementById('saveTimelineBtn').addEventListener('click', function() {
        const name = document.getElementById('timelineName').value;
        const slug = document.getElementById('timelineSlug').value;
        
        if (name && slug) {
            // Save timeline (in a real app, this would be an API call)
            // For demo, just show a success message
            showToast(`Timeline "${name}" added successfully`);
            
            // In a real app, we would refresh the timelines list
            
            // Remove dialog
            overlay.remove();
            dialog.remove();
        } else {
            showToast('Please fill all fields', 'error');
        }
    });
}

/**
 * Show add series to timeline modal
 * @param {string} timeline - Timeline ID
 */
function showAddSeriesToTimelineModal(timeline) {
    // Get timeline name
    let timelineName = 'Timeline';
    if (timeline === 'uc') {
        timelineName = 'Universal Century';
    } else if (timeline === 'au') {
        timelineName = 'Alternate Universes';
    }
    
    // Create a dialog for adding series
    const dialog = document.createElement('div');
    dialog.className = 'add-series-dialog';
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
        <h3>Add Series to ${timelineName}</h3>
        <div class="form-group" style="margin: 15px 0;">
            <label for="seriesName" style="display: block; margin-bottom: 8px;">Series Name:</label>
            <input type="text" id="seriesName" placeholder="e.g., Mobile Suit Gundam ZZ" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="seriesSlug" style="display: block; margin-bottom: 8px;">Slug:</label>
            <input type="text" id="seriesSlug" placeholder="e.g., gundam-zz" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
            <small style="font-size: 0.8rem; color: #777;">Used in URLs. Use lowercase letters, numbers, and hyphens only.</small>
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="seriesDescription" style="display: block; margin-bottom: 8px;">Description:</label>
            <textarea id="seriesDescription" placeholder="Brief description..." style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd; height: 80px;"></textarea>
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelSeriesBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveSeriesBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Save Series</button>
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
    
    // Auto-generate slug
    const seriesName = document.getElementById('seriesName');
    const seriesSlug = document.getElementById('seriesSlug');
    
    if (seriesName && seriesSlug) {
        seriesName.addEventListener('input', function() {
            seriesSlug.value = generateSlug(this.value);
        });
    }
    
    // Handle cancel
    document.getElementById('cancelSeriesBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle save
    document.getElementById('saveSeriesBtn').addEventListener('click', function() {
        const name = document.getElementById('seriesName').value;
        const slug = document.getElementById('seriesSlug').value;
        const description = document.getElementById('seriesDescription').value;
        
        if (name && slug) {
            // Save series (in a real app, this would be an API call)
            // For demo, just show a success message
            showToast(`Series "${name}" added successfully`);
            
            // In a real app, we would refresh the series list
            
            // Remove dialog
            overlay.remove();
            dialog.remove();
        } else {
            showToast('Please fill all required fields', 'error');
        }
    });
}

/**
 * Show add section modal
 */
function showAddSectionModal() {
    // Create a dialog for adding section
    const dialog = document.createElement('div');
    dialog.className = 'add-section-dialog';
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
        <h3>Add New Section</h3>
        <div class="form-group" style="margin: 15px 0;">
            <label for="sectionName" style="display: block; margin-bottom: 8px;">Section Name:</label>
            <input type="text" id="sectionName" placeholder="e.g., Recommended" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="sectionSlug" style="display: block; margin-bottom: 8px;">Slug:</label>
            <input type="text" id="sectionSlug" placeholder="e.g., recommended" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
            <small style="font-size: 0.8rem; color: #777;">Used in URLs. Use lowercase letters, numbers, and hyphens only.</small>
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="sectionDescription" style="display: block; margin-bottom: 8px;">Description:</label>
            <textarea id="sectionDescription" placeholder="Brief description..." style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd; height: 80px;"></textarea>
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelSectionBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveSectionBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Save Section</button>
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
    
    // Auto-generate slug
    const sectionName = document.getElementById('sectionName');
    const sectionSlug = document.getElementById('sectionSlug');
    
    if (sectionName && sectionSlug) {
        sectionName.addEventListener('input', function() {
            sectionSlug.value = generateSlug(this.value);
        });
    }
    
    // Handle cancel
    document.getElementById('cancelSectionBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle save
    document.getElementById('saveSectionBtn').addEventListener('click', function() {
        const name = document.getElementById('sectionName').value;
        const slug = document.getElementById('sectionSlug').value;
        const description = document.getElementById('sectionDescription').value;
        
        if (name && slug) {
            // Save section (in a real app, this would be an API call)
            // For demo, just show a success message
            showToast(`Section "${name}" added successfully`);
            
            // In a real app, we would refresh the sections list
            
            // Remove dialog
            overlay.remove();
            dialog.remove();
        } else {
            showToast('Please fill all required fields', 'error');
        }
    });
}

/**
 * Show add feature to section modal
 * @param {string} section - Section ID
 */
function showAddFeatureToSectionModal(section) {
    // Get section name
    let sectionName = 'Section';
    if (section === 'featured') {
        sectionName = 'New & Featured';
    } else if (section === 'mega') {
        sectionName = 'MEGA Collections';
    }
    
    // Create a dialog for adding feature
    const dialog = document.createElement('div');
    dialog.className = 'add-feature-dialog';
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
        <h3>Add Feature to ${sectionName}</h3>
        <div class="form-group" style="margin: 15px 0;">
            <label for="featureName" style="display: block; margin-bottom: 8px;">Feature Name:</label>
            <input type="text" id="featureName" placeholder="e.g., Summer Collection" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="featureSlug" style="display: block; margin-bottom: 8px;">Slug:</label>
            <input type="text" id="featureSlug" placeholder="e.g., summer-collection" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">
            <small style="font-size: 0.8rem; color: #777;">Used in URLs. Use lowercase letters, numbers, and hyphens only.</small>
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="featureDescription" style="display: block; margin-bottom: 8px;">Description:</label>
            <textarea id="featureDescription" placeholder="Brief description..." style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ddd; height: 80px;"></textarea>
        </div>
        <div class="form-group" style="margin: 15px 0;">
            <label for="featureImage" style="display: block; margin-bottom: 8px;">Image:</label>
            <input type="file" id="featureImage" accept="image/*" style="width: 100%; padding: 8px;">
            <small style="font-size: 0.8rem; color: #777;">Recommended size: 600x400px. Max size: 2MB</small>
        </div>
        <div class="dialog-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button id="cancelFeatureBtn" style="padding: 8px 15px; border-radius: 4px; border: 1px solid #ddd; background: white; cursor: pointer;">Cancel</button>
            <button id="saveFeatureBtn" style="padding: 8px 15px; border-radius: 4px; border: none; background: #FF0048; color: white; cursor: pointer;">Save Feature</button>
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
    
    // Auto-generate slug
    const featureName = document.getElementById('featureName');
    const featureSlug = document.getElementById('featureSlug');
    
    if (featureName && featureSlug) {
        featureName.addEventListener('input', function() {
            featureSlug.value = generateSlug(this.value);
        });
    }
    
    // Handle cancel
    document.getElementById('cancelFeatureBtn').addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle click outside
    overlay.addEventListener('click', function() {
        overlay.remove();
        dialog.remove();
    });
    
    // Handle save
    document.getElementById('saveFeatureBtn').addEventListener('click', function() {
        const name = document.getElementById('featureName').value;
        const slug = document.getElementById('featureSlug').value;
        const description = document.getElementById('featureDescription').value;
        
        if (name && slug) {
            // Save feature (in a real app, this would be an API call)
            // For demo, just show a success message
            showToast(`Feature "${name}" added successfully`);
            
            // In a real app, we would refresh the features list
            
            // Remove dialog
            overlay.remove();
            dialog.remove();
        } else {
            showToast('Please fill all required fields', 'error');
        }
    });
}

/**
 * Show delete confirmation modal
 * @param {string} name - Category name
 * @param {string} type - Category type
 */
function showDeleteConfirmModal(name, type) {
    const modal = document.getElementById('deleteConfirmModal');
    const message = document.getElementById('deleteConfirmMessage');
    
    if (message) {
        message.textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
    }
    
    showModal(modal);
}

/**
 * Save category from form
 */
function saveCategory() {
    // Get form data
    const categoryId = document.getElementById('categoryId').value;
    const categoryType = document.getElementById('categoryType').value;
    const categoryName = document.getElementById('categoryName').value;
    const categorySlug = document.getElementById('categorySlug').value;
    const categoryDescription = document.getElementById('categoryDescription').value;
    const displayOrder = document.getElementById('displayOrder').value;
    
    // Get parent category if exists
    const parentCategory = document.getElementById('parentCategory');
    let parent = '';
    if (parentCategory) {
        parent = parentCategory.value;
    }
    
    // Get status
    const statusRadios = document.getElementsByName('categoryStatus');
    let status = 'active';
    for (let radio of statusRadios) {
        if (radio.checked) {
            status = radio.value;
            break;
        }
    }
    
    // Get image
    const categoryImage = document.getElementById('categoryImage');
    const previewImg = document.getElementById('previewImg');
    
    // Validate required fields
    if (!categoryName || !categorySlug) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    // Create category object
    const category = {
        name: categoryName,
        slug: categorySlug,
        description: categoryDescription,
        parent: parent,
        status: status,
        displayOrder: parseInt(displayOrder) || 0
    };
    
    // Add image if present
    if (previewImg && previewImg.style.display !== 'none') {
        category.image = previewImg.src;
    }
    
    // Save category (in a real app, this would be an API call)
    // For this demo, we'll just show a success message
    if (categoryId) {
        showToast(`${capitalize(categoryType)} "${categoryName}" updated successfully`);
    } else {
        showToast(`${capitalize(categoryType)} "${categoryName}" added successfully`);
    }
    
    // Hide modal
    hideModal(document.getElementById('categoryFormModal'));
}

/**
 * Delete category
 */
function deleteCategory() {
    if (!currentCategory.id || !currentCategory.type || !currentCategory.name) return;
    
    // Delete category (in a real app, this would be an API call)
    // For this demo, we'll just show a success message
    showToast(`${capitalize(currentCategory.type)} "${currentCategory.name}" deleted successfully`);
    
    // Reset current category
    currentCategory = { id: null, type: null, name: null };
}

/**
 * Get category name by ID
 * @param {string} type - Category type
 * @param {string} id - Category ID
 * @returns {string} - Category name
 */
function getCategoryNameById(type, id) {
    // This function would get the name from the database
    // For this demo, we'll use hardcoded values
    const nameMap = {
        grade: {
            pg: 'Perfect Grade (PG)',
            mg: 'Master Grade (MG)',
            rg: 'Real Grade (RG)',
            hg: 'High Grade (HG)',
            sd: 'SD Gundam',
            re100: 'RE/100'
        },
        series: {
            msg: 'Mobile Suit Gundam',
            zeta: 'Mobile Suit Zeta Gundam',
            chars: 'Mobile Suit Gundam: Char\'s Counterattack',
            unicorn: 'Mobile Suit Gundam Unicorn',
            g: 'Mobile Fighter G Gundam',
            wing: 'Mobile Suit Gundam Wing',
            seed: 'Mobile Suit Gundam SEED',
            '00': 'Mobile Suit Gundam 00',
            ibo: 'Mobile Suit Gundam Iron-Blooded Orphans'
        },
        feature: {
            preorders: 'Pre-orders',
            exclusives: 'Exclusives',
            offers: 'Special Offers',
            new: 'New Releases',
            bestsellers: 'Best Sellers',
            limited: 'Limited Edition',
            megasize: 'MEGA Size (1/48)',
            megacollection: 'MEGA Collection'
        }
    };
    
    return nameMap[type] && nameMap[type][id] ? nameMap[type][id] : `Unknown ${type}`;
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {string} type - Toast type (success or error)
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
 * @param {string} str - String to capitalize
 * @returns {string} - Capitalized string
 */
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}