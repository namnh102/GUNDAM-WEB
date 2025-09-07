//slide home
let index = 0;
const slideWidth = 890; 
function showSlide() {
  let slides = document.querySelector(".slides");
  slides.style.transform = `translateX(${-index * slideWidth}px)`;
}

function nextSlide() {
  let totalSlides = document.querySelectorAll(".slide").length;
  index = (index + 1) % totalSlides;
  showSlide();
}

function prevSlide() {
  let totalSlides = document.querySelectorAll(".slide").length;
  index = (index - 1 + totalSlides) % totalSlides;
  showSlide();
}
setInterval(nextSlide, 5000);
//new arial
document.addEventListener("DOMContentLoaded", function () {
  const track = document.querySelector(".carousel-track");
  const items = document.querySelectorAll(".carousel-item");
  const prevBtn = document.querySelector(".carousel-prev");
  const nextBtn = document.querySelector(".carousel-next");

  let index = 0; // Vị trí hiện tại
  const visibleItems = 4; // Số sản phẩm hiển thị trên 1 trang
  const itemWidth = items[0].offsetWidth + 30; // Lấy chiều rộng của mỗi item (10px margin)

  // Xử lý khi nhấn nút Next
  nextBtn.addEventListener("click", function () {
      if (index < items.length - visibleItems) {
          index++;
          track.style.transform = `translateX(-${index * itemWidth}px)`;
      }
  });
  // Xử lý khi nhấn nút Prev
  prevBtn.addEventListener("click", function () {
      if (index > 0) {
          index--;
          track.style.transform = `translateX(-${index * itemWidth}px)`;
      }
  });
});
document.addEventListener("DOMContentLoaded", function () {
  let cartCount = document.getElementById("cart-count");
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  function updateCartCount() {
      let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
      cartCount.textContent = totalItems;
      cartCount.style.display = totalItems > 0 ? "block" : "none";
  }

  updateCartCount();
});
document.querySelector(".add-to-cart").addEventListener("click", function () {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let product = {
      name: "MG 1/100 GUNDAM ASTRAEA",
      price: 3000000,
      quantity: 1
  };

  let existingProduct = cart.find(item => item.name === product.name);
  if (existingProduct) {
      existingProduct.quantity++;
  } else {
      cart.push(product);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  location.reload(); // Cập nhật lại số lượng trên icon
});
  // JavaScript cho dropdown menu
  document.addEventListener("DOMContentLoaded", function() {
    // Xử lý cho thiết bị di động
    if (window.innerWidth < 992) {
        const menuLinks = document.querySelectorAll('.title > a');
        
        menuLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const dropdown = this.nextElementSibling;
                if (dropdown && dropdown.classList.contains('menu-dropdown')) {
                    e.preventDefault();
                    
                    // Đóng tất cả dropdown đang mở
                    document.querySelectorAll('.menu-dropdown').forEach(menu => {
                        if (menu !== dropdown && menu.style.display === 'block') {
                            menu.style.display = 'none';
                        }
                    });
                    
                    // Hiển thị hoặc ẩn dropdown hiện tại
                    if (dropdown.style.display === 'block') {
                        dropdown.style.display = 'none';
                    } else {
                        dropdown.style.display = 'block';
                    }
                }
            });
        });
        
        // Đóng dropdown khi click bên ngoài
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.title')) {
                document.querySelectorAll('.menu-dropdown').forEach(menu => {
                    menu.style.display = 'none';
                });
            }
        });
    }
});
// JavaScript cải tiến cho dropdown menu - thêm vào cuối trang
document.addEventListener("DOMContentLoaded", function() {
  const titles = document.querySelectorAll('.title');
  
  titles.forEach(title => {
      let timeout;
      const dropdown = title.querySelector('.menu-dropdown');
      
      if (dropdown) {
          // Khi hover vào title
          title.addEventListener('mouseenter', function() {
              clearTimeout(timeout);
              
              // Đóng tất cả dropdown khác
              document.querySelectorAll('.menu-dropdown').forEach(menu => {
                  if (menu !== dropdown) {
                      menu.style.display = 'none';
                      menu.style.opacity = '0';
                      menu.style.transform = 'translateY(10px)';
                  }
              });
              
              // Hiển thị dropdown hiện tại với hiệu ứng
              dropdown.style.display = 'block';
              setTimeout(() => {
                  dropdown.style.opacity = '1';
                  dropdown.style.transform = 'translateY(0)';
              }, 10);
          });
          
          // Khi hover vào dropdown
          dropdown.addEventListener('mouseenter', function() {
              clearTimeout(timeout);
          });
          
          // Khi rời khỏi title
          title.addEventListener('mouseleave', function(e) {
              if (!dropdown.contains(e.relatedTarget)) {
                  timeout = setTimeout(function() {
                      dropdown.style.opacity = '0';
                      dropdown.style.transform = 'translateY(10px)';
                      
                      // Ẩn dropdown sau khi hiệu ứng hoàn thành
                      setTimeout(() => {
                          if (!title.matches(':hover') && !dropdown.matches(':hover')) {
                              dropdown.style.display = 'none';
                          }
                      }, 300);
                  }, 150);
              }
          });
          
          // Khi rời khỏi dropdown
          dropdown.addEventListener('mouseleave', function(e) {
              if (!title.contains(e.relatedTarget)) {
                  timeout = setTimeout(function() {
                      dropdown.style.opacity = '0';
                      dropdown.style.transform = 'translateY(10px)';
                      
                      // Ẩn dropdown sau khi hiệu ứng hoàn thành
                      setTimeout(() => {
                          dropdown.style.display = 'none';
                      }, 300);
                  }, 150);
              }
          });
      }
  });
  
  // Xử lý cho thiết bị di động
  if (window.innerWidth < 992) {
      const menuLinks = document.querySelectorAll('.title > a');
      
      menuLinks.forEach(link => {
          link.addEventListener('click', function(e) {
              const dropdown = this.parentNode.querySelector('.menu-dropdown');
              if (dropdown) {
                  e.preventDefault();
                  
                  // Đóng tất cả dropdown đang mở
                  document.querySelectorAll('.menu-dropdown').forEach(menu => {
                      if (menu !== dropdown && menu.style.display === 'block') {
                          menu.style.opacity = '0';
                          menu.style.transform = 'translateY(10px)';
                          
                          setTimeout(() => {
                              menu.style.display = 'none';
                          }, 300);
                      }
                  });
                  
                  // Hiển thị hoặc ẩn dropdown hiện tại
                  if (dropdown.style.display === 'block') {
                      dropdown.style.opacity = '0';
                      dropdown.style.transform = 'translateY(10px)';
                      
                      setTimeout(() => {
                          dropdown.style.display = 'none';
                      }, 300);
                  } else {
                      dropdown.style.display = 'block';
                      
                      setTimeout(() => {
                          dropdown.style.opacity = '1';
                          dropdown.style.transform = 'translateY(0)';
                      }, 10);
                  }
              }
          });
      });
      
      // Đóng dropdown khi click bên ngoài
      document.addEventListener('click', function(e) {
          if (!e.target.closest('.title')) {
              document.querySelectorAll('.menu-dropdown').forEach(menu => {
                  menu.style.opacity = '0';
                  menu.style.transform = 'translateY(10px)';
                  
                  setTimeout(() => {
                      menu.style.display = 'none';
                  }, 300);
              });
          }
      });
  }
});
// Search Functionality
document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.querySelector(".search-container input");
  const searchButton = document.querySelector(".search-container button");
  
  // Enhanced product data for search
  const products = [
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
    }
  ];
  
  // Save products to localStorage for use across pages
  localStorage.setItem("allProducts", JSON.stringify(products));
  
  // Search autocomplete functionality
  function setupSearchAutocomplete() {
    if (!searchInput) return;
    
    const autocompleteContainer = document.createElement("div");
    autocompleteContainer.className = "search-autocomplete";
    autocompleteContainer.style.cssText = `
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 1px solid #ddd;
      border-top: none;
      border-radius: 0 0 15px 15px;
      max-height: 300px;
      overflow-y: auto;
      z-index: 1000;
      display: none;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    `;
    
    searchInput.parentNode.style.position = "relative";
    searchInput.parentNode.appendChild(autocompleteContainer);
    
    let autocompleteTimeout;
    
    searchInput.addEventListener("input", function() {
      clearTimeout(autocompleteTimeout);
      autocompleteTimeout = setTimeout(() => {
        const searchTerm = this.value.trim().toLowerCase();
        
        if (searchTerm.length >= 2) {
          showAutocomplete(searchTerm, autocompleteContainer);
        } else {
          autocompleteContainer.style.display = "none";
        }
      }, 300);
    });
    
    // Hide autocomplete when clicking outside
    document.addEventListener("click", function(e) {
      if (!searchInput.contains(e.target) && !autocompleteContainer.contains(e.target)) {
        autocompleteContainer.style.display = "none";
      }
    });
  }
  
  function showAutocomplete(searchTerm, container) {
    const suggestions = [];
    
    // Search in product names
    products.forEach(product => {
      if (product.name.toLowerCase().includes(searchTerm)) {
        suggestions.push({
          text: product.name,
          type: "product",
          data: product
        });
      }
    });
    
    // Search in keywords
    products.forEach(product => {
      if (product.keywords) {
        product.keywords.forEach(keyword => {
          if (keyword.toLowerCase().includes(searchTerm) && 
              !suggestions.some(s => s.text === keyword)) {
            suggestions.push({
              text: keyword,
              type: "keyword",
              data: product
            });
          }
        });
      }
    });
    
    // Search in types and series
    const types = [...new Set(products.map(p => p.type))];
    const series = [...new Set(products.map(p => p.series))];
    
    types.concat(series).forEach(item => {
      if (item.toLowerCase().includes(searchTerm) && 
          !suggestions.some(s => s.text === item)) {
        suggestions.push({
          text: item,
          type: "category",
          data: null
        });
      }
    });
    
    // Get search history
    const searchHistory = JSON.parse(localStorage.getItem("searchHistory") || "[]");
    searchHistory.forEach(term => {
      if (term.toLowerCase().includes(searchTerm) && 
          !suggestions.some(s => s.text === term)) {
        suggestions.push({
          text: term,
          type: "history",
          data: null
        });
      }
    });
    
    // Limit suggestions and display
    const limitedSuggestions = suggestions.slice(0, 8);
    
    if (limitedSuggestions.length > 0) {
      container.innerHTML = "";
      
      limitedSuggestions.forEach(suggestion => {
        const item = document.createElement("div");
        item.className = "autocomplete-item";
        item.style.cssText = `
          padding: 12px 15px;
          cursor: pointer;
          border-bottom: 1px solid #f0f0f0;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: background-color 0.2s;
        `;
        
        let icon = "";
        switch(suggestion.type) {
          case "product":
            icon = "🔧";
            break;
          case "keyword":
            icon = "🔍";
            break;
          case "category":
            icon = "📁";
            break;
          case "history":
            icon = "🕐";
            break;
        }
        
        item.innerHTML = `
          <span style="opacity: 0.6;">${icon}</span>
          <span>${highlightMatch(suggestion.text, searchTerm)}</span>
        `;
        
        item.addEventListener("mouseenter", () => {
          item.style.backgroundColor = "#f5f5f5";
        });
        
        item.addEventListener("mouseleave", () => {
          item.style.backgroundColor = "white";
        });
        
        item.addEventListener("click", () => {
          searchInput.value = suggestion.text;
          container.style.display = "none";
          performSearch();
        });
        
        container.appendChild(item);
      });
      
      container.style.display = "block";
    } else {
      container.style.display = "none";
    }
  }
  
  function highlightMatch(text, searchTerm) {
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<strong style="color: #FF0048;">$1</strong>');
  }
  
  function performSearch() {
    const searchTerm = searchInput.value.trim();
    if (!searchTerm) {
      alert("Vui lòng nhập từ khóa tìm kiếm!");
      return;
    }
    
    // Save search history
    let searchHistory = JSON.parse(localStorage.getItem("searchHistory") || "[]");
    searchHistory = searchHistory.filter(term => term !== searchTerm);
    searchHistory.unshift(searchTerm);
    searchHistory = searchHistory.slice(0, 10);
    localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
    
    // Redirect to search results page
    window.location.href = `search-results.html?q=${encodeURIComponent(searchTerm)}`;
  }
  
  // Search on button click
  if (searchButton) {
    searchButton.addEventListener("click", performSearch);
  }
  
  // Search on Enter key press
  if (searchInput) {
    searchInput.addEventListener("keypress", function(e) {
      if (e.key === "Enter") {
        performSearch();
      }
    });
  }
  
  // Setup autocomplete
  setupSearchAutocomplete();
});