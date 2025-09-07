// Product Review System
document.addEventListener("DOMContentLoaded", function() {
    // Các phần tử DOM
    const reviewFormContainer = document.getElementById("review-form-container");
    const loginRequiredMessage = document.getElementById("login-required-message");
    const reviewForm = document.getElementById("review-form");
    const starRating = document.querySelector(".star-rating");
    const ratingValue = document.getElementById("rating-value");
    const reviewTitle = document.getElementById("review-title");
    const reviewContent = document.getElementById("review-content");
    const submitReviewBtn = document.getElementById("submit-review");
    const reviewsContainer = document.getElementById("reviews-container");
    const loadMoreBtn = document.getElementById("load-more-reviews");
    const reviewCountEl = document.getElementById("review-count");

    // Biến toàn cục
    let currentRating = 0;
    let currentPage = 1;
    const reviewsPerPage = 5;
    const productId = getProductIdFromUrl() || "default-product";

    // Kiểm tra trạng thái đăng nhập và hiển thị form đánh giá
    function checkLoginStatus() {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        
        if (loggedInUser) {
            // Người dùng đã đăng nhập
            loginRequiredMessage.style.display = "none";
            reviewForm.style.display = "block";
        } else {
            // Người dùng chưa đăng nhập
            loginRequiredMessage.style.display = "block";
            reviewForm.style.display = "none";
        }
    }

    // Lấy ID sản phẩm từ URL (giả lập - trong thực tế cần triển khai theo URL thực)
    function getProductIdFromUrl() {
        // Ví dụ: URL có dạng product.html?id=123
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get("id");
    }

    // Lấy tên sản phẩm để sử dụng trong reviews
    function getProductName() {
        const productTitleElement = document.querySelector(".product-info h1");
        return productTitleElement ? productTitleElement.innerText : "Sản phẩm Gundam";
    }

    // Xử lý sự kiện chọn đánh giá sao
    function setupStarRating() {
        const stars = starRating.querySelectorAll(".star");
        
        stars.forEach(star => {
            star.addEventListener("mouseover", function() {
                const ratingValue = parseInt(this.getAttribute("data-rating"));
                highlightStars(ratingValue);
            });
            
            star.addEventListener("mouseout", function() {
                highlightStars(currentRating);
            });
            
            star.addEventListener("click", function() {
                currentRating = parseInt(this.getAttribute("data-rating"));
                highlightStars(currentRating);
                updateRatingValue(currentRating);
            });
        });
    }

    // Highlight stars based on rating
    function highlightStars(rating) {
        const stars = starRating.querySelectorAll(".star");
        
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add("filled");
            } else {
                star.classList.remove("filled");
            }
        });
    }

    // Cập nhật hiển thị giá trị đánh giá
    function updateRatingValue(rating) {
        ratingValue.textContent = `${rating}/5`;
    }

    // Lưu đánh giá vào localStorage
    function saveReview(review) {
        // Lấy danh sách đánh giá hiện có
        let reviews = getReviews();
        
        // Thêm đánh giá mới
        reviews.push(review);
        
        // Lưu lại vào localStorage
        localStorage.setItem(`reviews_${productId}`, JSON.stringify(reviews));
        
        // Cập nhật số lượng đánh giá
        updateReviewCount(reviews.length);
        
        // Cập nhật tổng hợp đánh giá
        updateRatingSummary(reviews);
    }

    // Lấy danh sách đánh giá từ localStorage
    function getReviews() {
        return JSON.parse(localStorage.getItem(`reviews_${productId}`)) || [];
    }

    // Cập nhật số lượng đánh giá
    function updateReviewCount(count) {
        if (reviewCountEl) {
            reviewCountEl.textContent = count;
        }
    }

    // Tải và hiển thị đánh giá
    function loadReviews(page = 1) {
        const reviews = getReviews();
        
        // Nếu không có đánh giá, hiển thị thông báo
        if (reviews.length === 0 && page === 1) {
            reviewsContainer.innerHTML = `
                <div class="no-reviews">
                    <p>Sản phẩm này chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</p>
                </div>
            `;
            loadMoreBtn.style.display = "none";
            return;
        }
        
        // Tính số lượng trang
        const totalPages = Math.ceil(reviews.length / reviewsPerPage);
        
        // Sắp xếp theo thời gian giảm dần (mới nhất trước)
        const sortedReviews = [...reviews].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Lấy các đánh giá cho trang hiện tại
        const startIndex = (page - 1) * reviewsPerPage;
        const endIndex = startIndex + reviewsPerPage;
        const pageReviews = sortedReviews.slice(startIndex, endIndex);
        
        // Xóa nội dung cũ nếu đang tải trang đầu tiên
        if (page === 1) {
            reviewsContainer.innerHTML = "";
        }
        
        // Thêm các đánh giá vào container
        pageReviews.forEach(review => {
            const reviewElement = createReviewElement(review);
            reviewsContainer.appendChild(reviewElement);
        });
        
        // Ẩn/Hiện nút "Xem thêm" tùy thuộc vào số lượng trang
        if (page >= totalPages) {
            loadMoreBtn.style.display = "none";
        } else {
            loadMoreBtn.style.display = "block";
        }
        
        // Cập nhật trang hiện tại
        currentPage = page;
    }

    // Tạo phần tử HTML cho một đánh giá
    function createReviewElement(review) {
        const div = document.createElement("div");
        div.className = "review-item";
        
        // Format date
        const date = new Date(review.date);
        const formattedDate = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
        
        // Tạo HTML cho các sao
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= review.rating) {
                starsHtml += '<i class="star filled"></i>';
            } else {
                starsHtml += '<i class="star"></i>';
            }
        }
        
        div.innerHTML = `
            <div class="review-header">
                <div class="reviewer-info">
                    <img src="../assets/images/user.jpg" alt="User" class="reviewer-avatar">
                    <div>
                        <div class="reviewer-name">${review.userName}</div>
                        <div class="review-date">${formattedDate}</div>
                    </div>
                </div>
                <div class="review-rating">
                    ${starsHtml}
                    <span>${review.rating}.0</span>
                </div>
            </div>
            <div class="review-title">${review.title}</div>
            <div class="review-content">${review.content}</div>
        `;
        
        return div;
    }

    // Cập nhật tổng hợp đánh giá
    function updateRatingSummary(reviews = null) {
        if (!reviews) {
            reviews = getReviews();
        }
        
        if (reviews.length === 0) return;
        
        // Tính trung bình đánh giá
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = (totalRating / reviews.length).toFixed(1);
        
        // Đếm số lượng mỗi loại đánh giá
        const ratingCounts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};
        reviews.forEach(review => {
            ratingCounts[review.rating]++;
        });
        
        // Cập nhật HTML
        const bigRatingEl = document.querySelector(".big-rating");
        if (bigRatingEl) {
            bigRatingEl.textContent = averageRating;
        }
        
        // Cập nhật thanh đánh giá
        for (let i = 1; i <= 5; i++) {
            const percent = (ratingCounts[i] / reviews.length) * 100;
            const progressBar = document.querySelector(`.rating-bar-item:nth-child(${6-i}) .progress`);
            const ratingCount = document.querySelector(`.rating-bar-item:nth-child(${6-i}) .rating-count`);
            
            if (progressBar) {
                progressBar.style.width = `${percent}%`;
            }
            
            if (ratingCount) {
                ratingCount.textContent = ratingCounts[i];
            }
        }
        
        // Cập nhật số lượng đánh giá
        updateReviewCount(reviews.length);
        
        // Cập nhật hiển thị sao trung bình
        updateAverageStars(parseFloat(averageRating));
    }

    // Cập nhật hiển thị sao trung bình
    function updateAverageStars(rating) {
        const starsContainer = document.querySelector(".average-rating .rating-stars");
        if (!starsContainer) return;
        
        starsContainer.innerHTML = "";
        
        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("i");
            star.className = "star";
            
            if (i <= Math.floor(rating)) {
                star.classList.add("filled");
            } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
                star.classList.add("half-filled");
            }
            
            starsContainer.appendChild(star);
        }
    }

    // Xử lý sự kiện gửi đánh giá
    function handleSubmitReview(e) {
        e.preventDefault();
        
        // Kiểm tra người dùng đã đăng nhập chưa
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!loggedInUser) {
            alert("Vui lòng đăng nhập để gửi đánh giá!");
            return;
        }
        
        // Validate form
        if (currentRating === 0) {
            alert("Vui lòng chọn số sao đánh giá!");
            return;
        }
        
        if (!reviewTitle.value.trim()) {
            alert("Vui lòng nhập tiêu đề đánh giá!");
            reviewTitle.focus();
            return;
        }
        
        if (!reviewContent.value.trim()) {
            alert("Vui lòng nhập nội dung đánh giá!");
            reviewContent.focus();
            return;
        }
        
        // Tạo object đánh giá
        const review = {
            id: Date.now().toString(),
            userId: loggedInUser.email,
            userName: loggedInUser.name || loggedInUser.email.split('@')[0],
            productId: productId,
            productName: getProductName(),
            rating: currentRating,
            title: reviewTitle.value.trim(),
            content: reviewContent.value.trim(),
            date: new Date().toISOString()
        };
        
        // Lưu đánh giá
        saveReview(review);
        
        // Reset form
        currentRating = 0;
        highlightStars(0);
        updateRatingValue(0);
        reviewTitle.value = "";
        reviewContent.value = "";
        
        // Tải lại danh sách đánh giá
        loadReviews(1);
        
        // Hiển thị thông báo thành công
        alert("Cảm ơn bạn đã gửi đánh giá!");
    }

    // Thiết lập các event listeners
    function setupEventListeners() {
        // Sự kiện gửi đánh giá
        if (submitReviewBtn) {
            submitReviewBtn.addEventListener("click", handleSubmitReview);
        }
        
        // Sự kiện xem thêm đánh giá
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener("click", function() {
                loadReviews(currentPage + 1);
            });
        }
    }

    // Khởi tạo trang
    function initReviewSystem() {
        checkLoginStatus();
        setupStarRating();
        setupEventListeners();
        loadReviews(1);
        updateRatingSummary();
    }

    // Chạy khởi tạo
    initReviewSystem();
});