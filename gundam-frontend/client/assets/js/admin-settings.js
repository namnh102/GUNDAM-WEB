/**
 * Gundam UP&GO Admin
 * Settings Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize settings page
    initSettingsPage();
});

/**
 * Initialize settings page functionality
 */
function initSettingsPage() {
    // Initialize tab navigation
    initTabNavigation();
    
    // Initialize logo and favicon upload
    initImageUploads();
    
    // Initialize color pickers
    initColorPickers();
    
    // Initialize theme options
    initThemeOptions();
    
    // Initialize payment methods
    initPaymentMethods();
    
    // Initialize sortable sections
    initSortableSections();
    
    // Initialize form actions
    initFormActions();
}

/**
 * Initialize tab navigation
 */
function initTabNavigation() {
    const navItems = document.querySelectorAll('.settings-nav li');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            navItems.forEach(i => i.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get tab ID
            const tabId = this.getAttribute('data-tab');
            
            // Hide all tabs
            const tabs = document.querySelectorAll('.settings-tab');
            tabs.forEach(tab => tab.classList.remove('active'));
            
            // Show selected tab
            const selectedTab = document.getElementById(`${tabId}-tab`);
            if (selectedTab) {
                selectedTab.classList.add('active');
            }
            
            // Save current tab to localStorage
            localStorage.setItem('activeSettingsTab', tabId);
        });
    });
    
    // Check if there's a saved tab
    const savedTab = localStorage.getItem('activeSettingsTab');
    if (savedTab) {
        const savedTabItem = document.querySelector(`.settings-nav li[data-tab="${savedTab}"]`);
        if (savedTabItem) {
            savedTabItem.click();
        }
    }
}

/**
 * Initialize logo and favicon uploads
 */
function initImageUploads() {
    // Logo upload
    const logoUpload = document.getElementById('logo-upload');
    const logoPreview = document.getElementById('logo-preview-img');
    const removeLogo = document.getElementById('remove-logo');
    
    if (logoUpload && logoPreview) {
        logoUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    logoPreview.src = e.target.result;
                    
                    // Save to localStorage
                    localStorage.setItem('storeLogo', e.target.result);
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    if (removeLogo && logoPreview) {
        removeLogo.addEventListener('click', function() {
            // Reset to default logo
            logoPreview.src = '../assets/images/logo.png';
            
            // Clear from localStorage
            localStorage.removeItem('storeLogo');
        });
    }
    
    // Favicon upload
    const faviconUpload = document.getElementById('favicon-upload');
    const faviconPreview = document.getElementById('favicon-preview-img');
    const removeFavicon = document.getElementById('remove-favicon');
    
    if (faviconUpload && faviconPreview) {
        faviconUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    faviconPreview.src = e.target.result;
                    
                    // Save to localStorage
                    localStorage.setItem('storeFavicon', e.target.result);
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    if (removeFavicon && faviconPreview) {
        removeFavicon.addEventListener('click', function() {
            // Reset to default favicon
            faviconPreview.src = '../assets/images/favicon.png';
            
            // Clear from localStorage
            localStorage.removeItem('storeFavicon');
        });
    }
    
    // Load saved images from localStorage
    const savedLogo = localStorage.getItem('storeLogo');
    if (savedLogo && logoPreview) {
        logoPreview.src = savedLogo;
    }
    
    const savedFavicon = localStorage.getItem('storeFavicon');
    if (savedFavicon && faviconPreview) {
        faviconPreview.src = savedFavicon;
    }
}

/**
 * Initialize color pickers
 */
function initColorPickers() {
    // Primary color
    const primaryColorPicker = document.getElementById('primary-color');
    const primaryColorText = primaryColorPicker?.nextElementSibling;
    
    if (primaryColorPicker && primaryColorText) {
        // Load saved color from localStorage
        const savedPrimaryColor = localStorage.getItem('primaryColor') || '#FF0048';
        primaryColorPicker.value = savedPrimaryColor;
        primaryColorText.value = savedPrimaryColor;
        
        // Update theme preview
        updateThemePreview();
        
        // Event listeners
        primaryColorPicker.addEventListener('input', function() {
            primaryColorText.value = this.value;
            updateThemePreview();
        });
        
        primaryColorText.addEventListener('input', function() {
            if (isValidHexColor(this.value)) {
                primaryColorPicker.value = this.value;
                updateThemePreview();
            }
        });
    }
    
    // Secondary color
    const secondaryColorPicker = document.getElementById('secondary-color');
    const secondaryColorText = secondaryColorPicker?.nextElementSibling;
    
    if (secondaryColorPicker && secondaryColorText) {
        // Load saved color from localStorage
        const savedSecondaryColor = localStorage.getItem('secondaryColor') || '#1F1F1F';
        secondaryColorPicker.value = savedSecondaryColor;
        secondaryColorText.value = savedSecondaryColor;
        
        // Event listeners
        secondaryColorPicker.addEventListener('input', function() {
            secondaryColorText.value = this.value;
            updateThemePreview();
        });
        
        secondaryColorText.addEventListener('input', function() {
            if (isValidHexColor(this.value)) {
                secondaryColorPicker.value = this.value;
                updateThemePreview();
            }
        });
    }
    
    // Accent color
    const accentColorPicker = document.getElementById('accent-color');
    const accentColorText = accentColorPicker?.nextElementSibling;
    
    if (accentColorPicker && accentColorText) {
        // Load saved color from localStorage
        const savedAccentColor = localStorage.getItem('accentColor') || '#FFFFFF';
        accentColorPicker.value = savedAccentColor;
        accentColorText.value = savedAccentColor;
        
        // Event listeners
        accentColorPicker.addEventListener('input', function() {
            accentColorText.value = this.value;
            updateThemePreview();
        });
        
        accentColorText.addEventListener('input', function() {
            if (isValidHexColor(this.value)) {
                accentColorPicker.value = this.value;
                updateThemePreview();
            }
        });
    }
}

/**
 * Initialize theme options
 */
function initThemeOptions() {
    const themeOptions = document.querySelectorAll('.theme-option');
    const activateButtons = document.querySelectorAll('.activate-theme');
    
    activateButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get theme option element
            const themeOption = this.closest('.theme-option');
            
            // Remove active class from all theme options
            themeOptions.forEach(option => option.classList.remove('active'));
            
            // Add active class to selected theme option
            themeOption.classList.add('active');
            
            // Update button content
            activateButtons.forEach(btn => {
                btn.textContent = 'Activate';
            });
            
            // Change this button to "Active" badge
            button.innerHTML = '<span class="theme-badge active">Active</span>';
            
            // Get theme name
            const themeName = themeOption.querySelector('h4').textContent;
            
            // Save selected theme to localStorage
            localStorage.setItem('selectedTheme', themeName);
            
            // Show success toast
            showToast(`Theme changed to ${themeName}`);
        });
    });
    
    // Check if there's a saved theme
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme) {
        themeOptions.forEach(option => {
            const themeName = option.querySelector('h4').textContent;
            if (themeName === savedTheme) {
                // Simulate click on the activate button
                const activateButton = option.querySelector('.activate-theme');
                if (activateButton) {
                    activateButton.click();
                }
            }
        });
    }
}

/**
 * Initialize payment methods
 */
function initPaymentMethods() {
    const expandButtons = document.querySelectorAll('.payment-method-header .expand-btn');
    const toggleSwitches = document.querySelectorAll('.payment-method-toggle .switch input');
    
    // Expand/collapse payment method details
    expandButtons.forEach(button => {
        button.addEventListener('click', function() {
            const paymentMethod = this.closest('.payment-method-item');
            
            // Toggle active class
            paymentMethod.classList.toggle('active');
            
            // Update icon
            if (paymentMethod.classList.contains('active')) {
                this.innerHTML = '<i class="fas fa-chevron-up"></i>';
            } else {
                this.innerHTML = '<i class="fas fa-chevron-down"></i>';
            }
        });
    });
    
    // Toggle payment method status
    toggleSwitches.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const paymentMethod = this.closest('.payment-method-item');
            const methodName = paymentMethod.querySelector('.payment-method-info h4').textContent;
            
            if (this.checked) {
                paymentMethod.classList.add('active');
                showToast(`${methodName} payment method enabled`);
            } else {
                paymentMethod.classList.remove('active');
                showToast(`${methodName} payment method disabled`);
            }
        });
    });
    
    // Add payment method button
    const addPaymentBtn = document.querySelector('.add-payment-btn');
    if (addPaymentBtn) {
        addPaymentBtn.addEventListener('click', function() {
            // In a real app, this would open a modal to select payment method to add
            showToast('Add payment method functionality will be implemented soon', 'info');
        });
    }
}

/**
 * Initialize sortable sections
 * Note: In a real app, you'd use a library like SortableJS
 */
function initSortableSections() {
    // For demo purposes, we'll just simulate reordering
    const sectionItems = document.querySelectorAll('.sortable-item');
    const toggleSwitches = document.querySelectorAll('.section-toggle .switch input');
    
    sectionItems.forEach(item => {
        const handle = item.querySelector('.handle');
        
        if (handle) {
            handle.addEventListener('mousedown', function() {
                item.style.opacity = '0.5';
                
                // Simulate reordering after a short delay
                setTimeout(() => {
                    item.style.opacity = '1';
                    showToast('Section order updated');
                }, 500);
            });
        }
    });
    
    // Toggle section visibility
    toggleSwitches.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const sectionName = this.closest('.sortable-item').querySelector('.section-name').textContent;
            
            if (this.checked) {
                showToast(`${sectionName} section enabled`);
            } else {
                showToast(`${sectionName} section disabled`);
            }
        });
    });
}

/**
 * Initialize form actions
 */
function initFormActions() {
    const saveButtons = document.querySelectorAll('.btn-primary');
    const resetButtons = document.querySelectorAll('.btn-secondary');
    
    // Save changes
    saveButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Find closest tab
            const tab = this.closest('.settings-tab');
            if (!tab) return;
            
            // Get tab title
            const tabTitle = tab.querySelector('.settings-header h2').textContent;
            
            // Save form values from current tab to localStorage
            saveFormValues(tab);
            
            // Show success toast
            showToast(`${tabTitle} saved successfully`);
        });
    });
    
    // Reset changes
    resetButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Find closest tab
            const tab = this.closest('.settings-tab');
            if (!tab) return;
            
            // Get tab title
            const tabTitle = tab.querySelector('.settings-header h2').textContent;
            
            // Confirm reset
            if (confirm(`Are you sure you want to reset all ${tabTitle.toLowerCase()} changes?`)) {
                // Reset form values in current tab
                resetFormValues(tab);
                
                // Show success toast
                showToast(`${tabTitle} reset to default values`);
            }
        });
    });
}

/**
 * Save form values from current tab to localStorage
 */
function saveFormValues(tab) {
    // Get tab ID
    const tabId = tab.id.replace('-tab', '');
    
    // Get form input elements
    const inputs = tab.querySelectorAll('input, select, textarea');
    
    // Create object to store values
    const formValues = {};
    
    // Loop through inputs and save values
    inputs.forEach(input => {
        if (input.id) {
            if (input.type === 'checkbox') {
                formValues[input.id] = input.checked;
            } else {
                formValues[input.id] = input.value;
            }
        }
    });
    
    // Save to localStorage
    localStorage.setItem(`${tabId}Settings`, JSON.stringify(formValues));
    
    // Special handling for color settings
    if (tabId === 'store-appearance') {
        const primaryColor = document.getElementById('primary-color')?.value || '#FF0048';
        const secondaryColor = document.getElementById('secondary-color')?.value || '#1F1F1F';
        const accentColor = document.getElementById('accent-color')?.value || '#FFFFFF';
        
        localStorage.setItem('primaryColor', primaryColor);
        localStorage.setItem('secondaryColor', secondaryColor);
        localStorage.setItem('accentColor', accentColor);
    }
}

/**
 * Reset form values in current tab
 */
function resetFormValues(tab) {
    // Get tab ID
    const tabId = tab.id.replace('-tab', '');
    
    // Clear saved values from localStorage
    localStorage.removeItem(`${tabId}Settings`);
    
    // Special handling for appearance settings
    if (tabId === 'store-appearance') {
        localStorage.removeItem('primaryColor');
        localStorage.removeItem('secondaryColor');
        localStorage.removeItem('accentColor');
    }
    
    // Reload the page to reset all form elements
    window.location.reload();
}

/**
 * Update theme preview
 */
function updateThemePreview() {
    const primaryColor = document.getElementById('primary-color')?.value || '#FF0048';
    const secondaryColor = document.getElementById('secondary-color')?.value || '#1F1F1F';
    const accentColor = document.getElementById('accent-color')?.value || '#FFFFFF';
    
    // Update preview elements
    const previewLogo = document.querySelector('.preview-logo');
    const previewSidebar = document.querySelector('.preview-sidebar');
    const previewNav = document.querySelector('.preview-nav');
    const previewHeader = document.querySelector('.preview-header');
    const previewFooter = document.querySelector('.preview-footer');
    const previewCards = document.querySelectorAll('.preview-card');
    
    if (previewLogo) previewLogo.style.backgroundColor = primaryColor;
    if (previewSidebar) previewSidebar.style.backgroundColor = `${secondaryColor}33`; // 20% opacity
    if (previewNav) previewNav.style.backgroundColor = `${secondaryColor}33`;
    if (previewHeader) previewHeader.style.backgroundColor = `${primaryColor}11`; // 7% opacity
    if (previewFooter) previewFooter.style.backgroundColor = `${secondaryColor}33`;
    
    previewCards.forEach(card => {
        card.style.backgroundColor = accentColor;
        card.style.borderColor = `${secondaryColor}22`; // 13% opacity
        
        // Update pseudo-elements with inline styles
        const style = document.createElement('style');
        style.textContent = `
            .preview-card::after {
                background-color: ${secondaryColor}22 !important;
            }
            .preview-card::before {
                background-color: ${primaryColor} !important;
            }
        `;
        document.head.appendChild(style);
    });
    
    // Save colors to localStorage
    localStorage.setItem('primaryColor', primaryColor);
    localStorage.setItem('secondaryColor', secondaryColor);
    localStorage.setItem('accentColor', accentColor);
}

/**
 * Check if string is a valid hex color
 */
function isValidHexColor(color) {
    return /^#([0-9A-F]{3}){1,2}$/i.test(color);
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toastNotification');
    const toastTitle = document.querySelector('.toast-title');
    const toastMessage = document.querySelector('.toast-message');
    const toastIcon = document.querySelector('.toast-icon');
    
    if (toast && toastTitle && toastMessage && toastIcon) {
        // Set content
        toastTitle.textContent = type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Information';
        toastMessage.textContent = message;
        
        // Set icon and style
        if (type === 'success') {
            toastIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
            toastIcon.style.backgroundColor = 'var(--success-color)';
        } else if (type === 'error') {
            toastIcon.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
            toastIcon.style.backgroundColor = 'var(--danger-color)';
        } else {
            toastIcon.innerHTML = '<i class="fas fa-info-circle"></i>';
            toastIcon.style.backgroundColor = 'var(--info-color)';
        }
        
        // Show toast
        toast.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

/**
 * Handle language actions
 */
document.querySelector('.add-language-btn')?.addEventListener('click', function() {
    showToast('Add language functionality will be implemented soon', 'info');
});