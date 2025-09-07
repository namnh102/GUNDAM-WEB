document.addEventListener("DOMContentLoaded", function() {
    // Sample expanded product database
    const allProducts = [
        { 
            name: "MG 1/100 GUNDAM BARBATOS", 
            price: 3600000, 
            image: "../assets/images/mohinh7.jpg", 
            type: "MG", 
            series: "Iron-Blooded Orphans", 
            rating: 4.8,
            keywords: ["barbatos", "iron blooded", "orphans", "mg", "master grade", "1/100"],
            description: "Highly detailed Master Grade Barbatos model with full articulation"
        },
        { 
            name: "MG 1/100 RX-78-2 GUNDAM", 
            price: 3200000, 
            image: "../assets/images/mohinh1.jpg", 
            type: "MG", 
            series: "Mobile Suit Gundam", 
            rating: 4.5,
            keywords: ["rx-78", "rx78", "gundam", "original", "mg", "master grade", "classic"],
            description: "The original Gundam in Master Grade format"
        },
        { 
            name: "RG 1/144 STRIKE FREEDOM GUNDAM", 
            price: 2800000, 
            image: "../assets/images/mohinh2.jpg", 
            type: "RG", 
            series: "Gundam SEED", 
            rating: 4.7,
            keywords: ["strike freedom", "freedom", "seed", "rg", "real grade", "wings"],
            description: "Strike Freedom with amazing wing details"
        },
        { 
            name: "HG 1/144 GUNDAM EXIA", 
            price: 1500000, 
            image: "../assets/images/mohinh3.jpg", 
            type: "HG", 
            series: "Gundam 00", 
            rating: 4.3,
            keywords: ["exia", "00", "double o", "hg", "high grade", "setsuna"],
            description: "Setsuna's Gundam Exia in High Grade"
        },
        { 
            name: "PG 1/60 RX-78-2 GUNDAM", 
            price: 8500000, 
            image: "../assets/images/mohinh4.jpg", 
            type: "PG", 
            series: "Mobile Suit Gundam", 
            rating: 4.9,
            keywords: ["rx-78", "rx78", "perfect grade", "pg", "1/60", "ultimate"],
            description: "The ultimate Perfect Grade RX-78-2 experience"
        },
        { 
            name: "MG 1/100 GUNDAM WING ZERO CUSTOM", 
            price: 4200000, 
            image: "../assets/images/mohinh5.jpg", 
            type: "MG", 
            series: "Gundam Wing", 
            rating: 4.6,
            keywords: ["wing zero", "wing", "endless waltz", "zero custom", "angel wings"],
            description: "Wing Zero with beautiful angel wing design"
        },
        { 
            name: "RG 1/144 UNICORN GUNDAM", 
            price: 3000000, 
            image: "../assets/images/mohinh6.jpg", 
            type: "RG", 
            series: "Gundam Unicorn", 
            rating: 4.4,
            keywords: ["unicorn", "banagher", "nt-d", "psychoframe", "transformation"],
            description: "Transformable Unicorn Gundam with LED compatible psychoframe"
        },
        { 
            name: "HG 1/144 GUNDAM BARBATOS LUPUS", 
            price: 1800000, 
            image: "../assets/images/mohinh8.jpg", 
            type: "HG", 
            series: "Iron-Blooded Orphans", 
            rating: 4.2,
            keywords: ["barbatos lupus", "lupus", "iron blooded", "wolf", "mikazuki"],
            description: "Barbatos evolved form with enhanced weaponry"
        },
        // Additional products for better search results
        { 
            name: "MG 1/100 GUNDAM DYNAMES", 
            price: 3700000, 
            image: "../assets/images/mohinh3.jpg", 
            type: "MG", 
            series: "Gundam 00", 
            rating: 4.3,
            keywords: ["dynames", "lockon", "sniper", "00", "double o", "neil"],
            description: "Precision sniper-type Gundam Dynames"
        },
        { 
            name: "HG 1/144 GUNDAM AERIAL", 
            price: 1600000, 
            image: "../assets/images/mohinh1.jpg", 
            type: "HG", 
            series: "Witch from Mercury", 
            rating: 4.5,
            keywords: ["aerial", "witch mercury", "suletta", "permet", "gund"],
            description: "Latest Gundam from Witch from Mercury series"
        }
    ];

    // DOM Elements
    const searchTitle = document.getElementById("search-title");
    const resultsCount = document.getElementById("results-count");
    const searchResultsGrid = document.getElementById("search-results-grid");
    const noResults = document.getElementById("no-results");
    const searchSuggestions = document.getElementById("search-suggestions");
    const suggestionsList = document.getElementById("suggestions-list");
    const relatedTags = document.getElementById("related-tags");
    const categoryFilter = document.getElementById("category-filter");
    const priceFilter = document.getElementById("price-filter");
    const sortFilter = document.getElementById("sort-filter");

    // Search state
    let currentResults = [];
    let currentSearchTerm = "";
    let appliedFilters = {
        category: "",
        priceRange: "",
        sortBy: "relevance"
    };

    // Initialize search
    function initializeSearch() {
        // Get search term from URL
        const urlParams = new URLSearchParams(window.location.search);
        currentSearchTerm = urlParams.get('q') || urlParams.get('search') || "";
        
        if (currentSearchTerm) {
            // Update search input
            const searchInput = document.getElementById("search-input");
            if (searchInput) {
                searchInput.value = currentSearchTerm;
            }
            
            // Perform search
            performSearch(currentSearchTerm);
            
            // Save search history
            saveSearchHistory(currentSearchTerm);
            
            // Track recently viewed products
            displayRecentlyViewed();
        } else {
            // Show all products if no search term
            currentResults = [...allProducts];
            displayResults();
        }
        
        // Setup event listeners
        setupEventListeners();
    }

    // Perform search with fuzzy matching
    function performSearch(searchTerm) {
        if (!searchTerm.trim()) {
            currentResults = [...allProducts];
            displayResults();
            return;
        }

        searchTerm = searchTerm.toLowerCase().trim();
        currentResults = [];

        allProducts.forEach(product => {
            let score = 0;
            
            // Exact name match (highest priority)
            if (product.name.toLowerCase().includes(searchTerm)) {
                score += 100;
            }
            
            // Keywords match
            if (product.keywords) {
                product.keywords.forEach(keyword => {
                    if (keyword.toLowerCase().includes(searchTerm)) {
                        score += 50;
                    }
                });
            }
            
            // Type match
            if (product.type.toLowerCase().includes(searchTerm)) {
                score += 30;
            }
            
            // Series match
            if (product.series.toLowerCase().includes(searchTerm)) {
                score += 40;
            }
            
            // Description match
            if (product.description && product.description.toLowerCase().includes(searchTerm)) {
                score += 20;
            }
            
            // Fuzzy matching for typos
            if (score === 0) {
                const fuzzyScore = calculateFuzzyScore(searchTerm, product.name.toLowerCase());
                if (fuzzyScore > 0.5) {
                    score += fuzzyScore * 30;
                }
            }
            
            if (score > 0) {
                currentResults.push({ ...product, searchScore: score });
            }
        });

        // Sort by search score initially
        currentResults.sort((a, b) => (b.searchScore || 0) - (a.searchScore || 0));
        
        // Generate search suggestions if no results
        if (currentResults.length === 0) {
            generateSearchSuggestions(searchTerm);
        }
        
        // Apply current filters and display
        applyFilters();
        displayResults();
        generateRelatedSearches(searchTerm);
    }

    // Fuzzy matching algorithm
    function calculateFuzzyScore(searchTerm, productName) {
        const distance = levenshteinDistance(searchTerm, productName);
        const maxLength = Math.max(searchTerm.length, productName.length);
        return 1 - (distance / maxLength);
    }

    // Levenshtein distance for fuzzy matching
    function levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str1.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str2.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str1.length; i++) {
            for (let j = 1; j <= str2.length; j++) {
                if (str1.charAt(i - 1) === str2.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str1.length][str2.length];
    }

    // Apply filters
    function applyFilters() {
        let filteredResults = [...currentResults];
        
        // Category filter
        if (appliedFilters.category) {
            filteredResults = filteredResults.filter(product => 
                product.type === appliedFilters.category
            );
        }
        
        // Price filter
        if (appliedFilters.priceRange) {
            switch (appliedFilters.priceRange) {
                case "under-2m":
                    filteredResults = filteredResults.filter(product => product.price < 2000000);
                    break;
                case "2m-5m":
                    filteredResults = filteredResults.filter(product => 
                        product.price >= 2000000 && product.price <= 5000000
                    );
                    break;
                case "over-5m":
                    filteredResults = filteredResults.filter(product => product.price > 5000000);
                    break;
            }
        }
        
        // Sort filter
        switch (appliedFilters.sortBy) {
            case "price-low":
                filteredResults.sort((a, b) => a.price - b.price);
                break;
            case "price-high":
                filteredResults.sort((a, b) => b.price - a.price);
                break;
            case "name-az":
                filteredResults.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "name-za":
                filteredResults.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case "relevance":
            default:
                // Already sorted by search score
                break;
        }
        
        currentResults = filteredResults;
    }

    // Display search results
    function displayResults() {
        // Update title and count
        if (currentSearchTerm) {
            searchTitle.textContent = `Search results for "${currentSearchTerm}"`;
        } else {
            searchTitle.textContent = "All Products";
        }
        
        resultsCount.textContent = `${currentResults.length} ${currentResults.length === 1 ? 'result' : 'results'} found`;
        
        // Clear grid
        searchResultsGrid.innerHTML = "";
        
        if (currentResults.length === 0) {
            noResults.style.display = "block";
            searchResultsGrid.style.display = "none";
            return;
        }
        
        noResults.style.display = "none";
        searchResultsGrid.style.display = "grid";
        
        // Display each result
        currentResults.forEach((product, index) => {
            const resultItem = createResultItem(product, index);
            searchResultsGrid.appendChild(resultItem);
        });
    }

    // Create result item element
    function createResultItem(product, index) {
        const item = document.createElement("div");
        item.className = "search-result-item";
        item.style.animationDelay = `${index * 0.1}s`;
        
        // Highlight search terms in name
        const highlightedName = highlightSearchTerms(product.name, currentSearchTerm);
        
        item.innerHTML = `
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <h4>${highlightedName}</h4>
            <div class="search-result-price">${product.price.toLocaleString()}₫</div>
            <div class="search-result-meta">
                <span class="search-result-type">${product.type}</span>
                <div class="search-result-rating">
                    ${generateStars(product.rating)}
                    <span>${product.rating}</span>
                </div>
            </div>
        `;
        
        // Add click event
        item.addEventListener("click", () => {
            viewProduct(product);
        });
        
        return item;
    }

    // Highlight search terms
    function highlightSearchTerms(text, searchTerm) {
        if (!searchTerm) return text;
        
        const regex = new RegExp(`(${searchTerm})`, 'gi');
        return text.replace(regex, '<span class="highlight">$1</span>');
    }

    // Generate star rating
    function generateStars(rating) {
        let starsHtml = "";
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<span style="color: #ffd700;">★</span>';
        }
        
        if (hasHalfStar) {
            starsHtml += '<span style="color: #ffd700;">☆</span>';
        }
        
        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<span style="color: #ddd;">☆</span>';
        }

        return starsHtml;
    }

    // Generate search suggestions
    function generateSearchSuggestions(searchTerm) {
        const suggestions = [];
        
        // Common typos and alternatives
        const suggestionMap = {
            "gundam": ["gunpla", "model", "figure"],
            "barbatos": ["barbatos lupus", "iron blooded orphans"],
            "exia": ["00", "double o", "setsuna"],
            "freedom": ["strike freedom", "seed", "kira"],
            "wing": ["wing zero", "endless waltz", "heero"],
            "mg": ["master grade", "1/100"],
            "rg": ["real grade", "1/144"],
            "hg": ["high grade", "1/144"],
            "pg": ["perfect grade", "1/60"]
        };
        
        for (const [key, values] of Object.entries(suggestionMap)) {
            if (searchTerm.toLowerCase().includes(key)) {
                suggestions.push(...values);
            }
        }
        
        // Remove duplicates and limit
        const uniqueSuggestions = [...new Set(suggestions)].slice(0, 5);
        
        if (uniqueSuggestions.length > 0) {
            searchSuggestions.style.display = "block";
            suggestionsList.innerHTML = "";
            
            uniqueSuggestions.forEach(suggestion => {
                const suggestionItem = document.createElement("span");
                suggestionItem.className = "suggestion-item";
                suggestionItem.textContent = suggestion;
                suggestionItem.addEventListener("click", () => {
                    performNewSearch(suggestion);
                });
                suggestionsList.appendChild(suggestionItem);
            });
        } else {
            searchSuggestions.style.display = "none";
        }
    }

    // Generate related searches
    function generateRelatedSearches(searchTerm) {
        const related = [];
        
        // Extract related terms from current results
        currentResults.forEach(product => {
            if (product.keywords) {
                related.push(...product.keywords);
            }
            related.push(product.type, product.series);
        });
        
        // Remove duplicates and current search term
        const uniqueRelated = [...new Set(related)]
            .filter(term => term.toLowerCase() !== searchTerm.toLowerCase())
            .slice(0, 8);
        
        relatedTags.innerHTML = "";
        uniqueRelated.forEach(term => {
            const tag = document.createElement("a");
            tag.className = "related-tag";
            tag.textContent = term;
            tag.href = "#";
            tag.addEventListener("click", (e) => {
                e.preventDefault();
                performNewSearch(term);
            });
            relatedTags.appendChild(tag);
        });
    }

    // Perform new search
    function performNewSearch(searchTerm) {
        // Update URL
        const newUrl = new URL(window.location);
        newUrl.searchParams.set('q', searchTerm);
        history.pushState({}, '', newUrl);
        
        // Update current search term and perform search
        currentSearchTerm = searchTerm;
        const searchInput = document.getElementById("search-input");
        if (searchInput) {
            searchInput.value = searchTerm;
        }
        
        performSearch(searchTerm);
        saveSearchHistory(searchTerm);
    }

    // Setup event listeners
    function setupEventListeners() {
        // Filter event listeners
        if (categoryFilter) {
            categoryFilter.addEventListener("change", () => {
                appliedFilters.category = categoryFilter.value;
                applyFilters();
                displayResults();
            });
        }
        
        if (priceFilter) {
            priceFilter.addEventListener("change", () => {
                appliedFilters.priceRange = priceFilter.value;
                applyFilters();
                displayResults();
            });
        }
        
        if (sortFilter) {
            sortFilter.addEventListener("change", () => {
                appliedFilters.sortBy = sortFilter.value;
                applyFilters();
                displayResults();
            });
        }
        
        // Search input
        const searchInput = document.getElementById("search-input");
        if (searchInput) {
            searchInput.addEventListener("keypress", (e) => {
                if (e.key === "Enter") {
                    const searchTerm = searchInput.value.trim();
                    if (searchTerm) {
                        performNewSearch(searchTerm);
                    }
                }
            });
        }
        
        // Suggestion tags
        document.querySelectorAll(".suggestion-tag").forEach(tag => {
            tag.addEventListener("click", () => {
                const searchTerm = tag.getAttribute("data-search");
                performNewSearch(searchTerm);
            });
        });
    }

    // View product
    function viewProduct(product) {
        // Save selected product and redirect
        localStorage.setItem("selectedProduct", JSON.stringify(product));
        
        // Track recently viewed
        saveRecentlyViewed(product);
        
        // Redirect to product page
        window.location.href = "product.html";
    }

    // Save search history
    function saveSearchHistory(searchTerm) {
        let searchHistory = JSON.parse(localStorage.getItem("searchHistory") || "[]");
        
        // Remove if already exists
        searchHistory = searchHistory.filter(term => term.toLowerCase() !== searchTerm.toLowerCase());
        
        // Add to beginning
        searchHistory.unshift(searchTerm);
        
        // Limit to 10 searches
        searchHistory = searchHistory.slice(0, 10);
        
        localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
    }

    // Save recently viewed
    function saveRecentlyViewed(product) {
        let recentlyViewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
        
        // Remove if already exists
        recentlyViewed = recentlyViewed.filter(item => item.name !== product.name);
        
        // Add to beginning
        recentlyViewed.unshift(product);
        
        // Limit to 5 products
        recentlyViewed = recentlyViewed.slice(0, 5);
        
        localStorage.setItem("recentlyViewed", JSON.stringify(recentlyViewed));
    }

    // Display recently viewed
    function displayRecentlyViewed() {
        const recentlyViewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
        const recentlyViewedSection = document.getElementById("recently-viewed");
        const recentlyViewedGrid = document.getElementById("recently-viewed-grid");
        
        if (recentlyViewed.length > 0) {
            recentlyViewedSection.style.display = "block";
            recentlyViewedGrid.innerHTML = "";
            
            recentlyViewed.forEach(product => {
                const item = document.createElement("div");
                item.className = "recently-viewed-item";
                
                item.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <h5>${product.name}</h5>
                    <div class="price">${product.price.toLocaleString()}₫</div>
                `;
                
                item.addEventListener("click", () => {
                    viewProduct(product);
                });
                
                recentlyViewedGrid.appendChild(item);
            });
        }
    }

    // Initialize
    initializeSearch();
});