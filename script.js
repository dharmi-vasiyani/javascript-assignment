// Global variables
let currentProducts = [];
let currentProductId = null;

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  // Initialize sample products if none exist
  //initializeSampleProducts();

  // Check which page is loaded and initialize accordingly
  const pathname = window.location.pathname;

  if (pathname.includes("admin.html")) {
    initializeAdminPage();
  } else if (pathname.includes("product_list.html")) {
    initializeProductListPage();
  } else if (pathname.includes("product.html")) {
    initializeProductDetailPage();
  }
});

// ===== ADMIN PAGE FUNCTIONALITY =====
function initializeAdminPage() {
  const saveProductBtn = document.getElementById("preview-btn");
  const imageInput = document.getElementById("image-input");
  const addImageBtn = document.getElementById("add-image");
  const imagePreview = document.getElementById("image-preview");

  // Handle image upload
  addImageBtn.addEventListener("click", () => {
    imageInput.click();
  });

  imageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Product Image" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">`;
      };
      reader.readAsDataURL(file);
    }
  });

  // Handle product save
  saveProductBtn.addEventListener("click", () => {
    saveProduct();
  });

  // Handle discount toggle
  const discount = document.querySelector(".nav-discount");
  const discountInput = document.querySelector(".Discount");

  if (discount && discountInput) {
    discount.addEventListener("click", (e) => {
      e.preventDefault();
      console.log("discount button selected");
      discountInput.classList.toggle("hidden");
    });
  }
}

function saveProduct() {
  const name = document.getElementById("product-name").value;
  const sku = document.getElementById("product-sku").value;
  const price = document.getElementById("product-price").value;
  const description = document.getElementById("product-description").value;
  const availability = document.getElementById("availability").value;
  const imagePreview = document.getElementById("image-preview");
  

  if (!name || !price) {
    alert("Please fill in required fields (Name and Price)");
    return;
  }

  // Get image source
  let imageSrc = "https://via.placeholder.com/300x300/f8f9fa/666?text=No+Image";
  const imgElement = imagePreview.querySelector("img");
  if (imgElement) {
    imageSrc = imgElement.src;
  }

  // Get discount value if available
  const discountInputValue = document.querySelector("#product-discount");
  let discountValue = 0;
  
  if (discountInputValue && discountInputValue.value) {
    discountValue = parseFloat(discountInputValue.value) || 0;
  }

  const originalPrice = parseFloat(price);
  const finalPrice = discountValue > 0 ? originalPrice - (originalPrice * discountValue / 100) : originalPrice;

  const product = {
    id: Date.now().toString(),
    name: name,
    sku: sku,
    price: finalPrice.toFixed(2),
    description: description,
    image: imageSrc,
    availability: availability,
    rating: (Math.random() * 2 + 3).toFixed(1), // Random rating between 3-5
    originalPrice: discountValue > 0 ? originalPrice.toFixed(2) : null,
    discount: discountValue > 0 ? discountValue : null, 
  };

  const products = getProductsFromLocalStorage();
  products.push(product);
  saveProductsToLocalStorage(products);

  alert("Product added successfully!");
  resetForm();
}

function resetForm() {
  document.getElementById("product-name").value = "";
  document.getElementById("product-sku").value = "";
  document.getElementById("product-price").value = "20.00";
  document.getElementById("product-description").value = "";
  document.getElementById("availability").value = "enabled";
  document.getElementById("image-preview").innerHTML =
    '<div class="upload-icon">+</div>';
}

// ===== PRODUCT LIST PAGE FUNCTIONALITY =====
function initializeProductListPage() {
  loadProducts();
  setupSearch();
  setupFilters();

  // Close banner functionality
  const closeBanner = document.querySelector(".close-banner");
  if (closeBanner) {
    closeBanner.addEventListener("click", () => {
      document.querySelector(".top-banner").style.display = "none";
    });
  }
}

function loadProducts() {
  const products = getProductsFromLocalStorage();
  console.log(products);
  currentProducts = products;
  renderProductGrid(products);
}

function renderProductGrid(products) {
  const productsGrid = document.getElementById("products-grid");

  if (products.length === 0) {
    productsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: #666;">
        <div style="font-size: 48px; margin-bottom: 20px; color: #ddd;">📦</div>
        <h3 style="color: #333; margin-bottom: 10px; font-size: 24px;">No Products Yet</h3>
        <p style="margin-bottom: 20px; font-size: 16px;">Start building your store by adding your first product!</p>
        <a href="admin.html" style="background-color: #3498db; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 500; display: inline-block;">Add Your First Product</a>
      </div>
    `;
    return;
  }

  productsGrid.innerHTML = products
    .map(
      (product) => `
        <div class="product-card" onclick="viewProduct('${product.id}')">
            <img src="${product.image}" alt="${
        product.name
      }" class="product-image">
            <div class="product-details">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">
                        ${generateStars(product.rating)}
                    </div>
                    <span class="rating-text">${product.rating}/5</span>
                </div>
                <div class="product-price">
                    <span class="current-price">$${product.price}</span>
                    ${
                      product.originalPrice
                        ? `<span class="original-price">$${product.originalPrice}</span>`
                        : ""
                    }
                    ${
                      product.discount
                        ? `<span class="discount">-${product.discount}%</span>`
                        : ""
                    }
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  let starsHTML = "";

  // Full stars
  for (let i = 0; i < fullStars; i++) {
    starsHTML += '<span class="star filled">★</span>';
  }

  // Half star
  if (hasHalfStar) {
    starsHTML += '<span class="star half">★</span>';
  }

  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += '<span class="star">★</span>';
  }

  return starsHTML;
}

function setupSearch() {
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const filteredProducts = currentProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm)
      );
      renderProductGrid(filteredProducts);
    });
  }
}

function setupFilters() {
  // Sort functionality
  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      const sortBy = e.target.value;
      let sortedProducts = [...currentProducts];

      switch (sortBy) {
        case "price-low":
          sortedProducts.sort((a, b) => a.price - b.price);
          break;
        case "price-high":
          sortedProducts.sort((a, b) => b.price - a.price);
          break;
        case "newest":
          sortedProducts.sort((a, b) => b.id - a.id);
          break;
        default: // popular
          sortedProducts.sort((a, b) => b.rating - a.rating);
      }

      renderProductGrid(sortedProducts);
    });
  }

  // Color filter functionality
  const colorOptions = document.querySelectorAll(".color-option");
  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // Toggle selection
      option.classList.toggle("selected");
      // You can implement color filtering logic here
    });
  });

  // Size filter functionality
  const sizeButtons = document.querySelectorAll(".filters-sidebar .size-btn");
  sizeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove selected from all buttons
      sizeButtons.forEach((b) => b.classList.remove("selected"));
      // Add selected to clicked button
      btn.classList.add("selected");
      // You can implement size filtering logic here
    });
  });
}

function viewProduct(productId) {
  // Store the product ID in localStorage for the detail page
  localStorage.setItem("currentProductId", productId);
  // Navigate to product detail page
  window.location.href = "product.html";
}

// ===== PRODUCT DETAIL PAGE FUNCTIONALITY =====
function initializeProductDetailPage() {
  const productId = localStorage.getItem("currentProductId");
  if (productId) {
    loadProductDetail(productId);
  } else {
    // If no product ID, redirect to product list
    window.location.href = "product_list.html";
  }

  setupProductDetailInteractions();

  // Close banner functionality
  const closeBanner = document.querySelector(".close-banner");
  if (closeBanner) {
    closeBanner.addEventListener("click", () => {
      document.querySelector(".top-banner").style.display = "none";
    });
  }
}

function loadProductDetail(productId) {
  const products = getProductsFromLocalStorage();
  const product = products.find((p) => p.id === productId);

  if (!product) {
    alert("Product not found!");
    window.location.href = "product_list.html";
    return;
  }

  // Update product information
  document.getElementById("product-title").textContent = product.name;
  document.getElementById("product-price").textContent = `$${product.price}`;
  document.getElementById("product-description").textContent =
    product.description;

  // Update main image
  const mainImage = document.getElementById("main-product-image");
  mainImage.src = product.image;

  // Update rating
  const starsContainer = document.querySelector(".rating .stars");
  starsContainer.innerHTML = generateStars(product.rating);
  document.querySelector(".rating-text").textContent = `${product.rating}/5`;

  // Update price section
  if (product.originalPrice) {
    document.querySelector(
      ".original-price"
    ).textContent = `$${product.originalPrice}`;
  }
  if (product.discount) {
    document.querySelector(".discount").textContent = `-${product.discount}%`;
  }
}

function setupProductDetailInteractions() {
  // Thumbnail image switching
  const thumbnails = document.querySelectorAll(".thumbnail");
  const mainImage = document.getElementById("main-product-image");

  thumbnails.forEach((thumbnail) => {
    thumbnail.addEventListener("click", () => {
      // Remove active class from all thumbnails
      thumbnails.forEach((t) => t.classList.remove("active"));
      // Add active class to clicked thumbnail
      thumbnail.classList.add("active");
      // Update main image
      mainImage.src = thumbnail.dataset.main;
    });
  });

  // Color selection
  const colorOptions = document.querySelectorAll(
    ".color-selection .color-option"
  );
  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // Remove selected from all colors
      colorOptions.forEach((c) => c.classList.remove("selected"));
      // Add selected to clicked color
      option.classList.add("selected");
    });
  });

  // Size selection
  const sizeButtons = document.querySelectorAll(".size-selection .size-btn");
  sizeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove selected from all sizes
      sizeButtons.forEach((b) => b.classList.remove("selected"));
      // Add selected to clicked size
      btn.classList.add("selected");
    });
  });

  // Quantity controls
  const decreaseBtn = document.getElementById("decrease-qty");
  const increaseBtn = document.getElementById("increase-qty");
  const quantityDisplay = document.getElementById("quantity");

  let quantity = 1;

  decreaseBtn.addEventListener("click", () => {
    if (quantity > 1) {
      quantity--;
      quantityDisplay.textContent = quantity;
    }
  });

  increaseBtn.addEventListener("click", () => {
    quantity++;
    quantityDisplay.textContent = quantity;
  });

  // Add to cart functionality
  const addToCartBtn = document.getElementById("add-to-cart");
  addToCartBtn.addEventListener("click", () => {
    const selectedColor =
      document.querySelector(".color-selection .color-option.selected")?.dataset
        .color || "default";
    const selectedSize =
      document.querySelector(".size-selection .size-btn.selected")
        ?.textContent || "Medium";

    alert(
      `Added ${quantity} item(s) to cart!\nColor: ${selectedColor}\nSize: ${selectedSize}`
    );
  });
}

// ===== LOCAL STORAGE FUNCTIONS =====
function getProductsFromLocalStorage() {
  const products = localStorage.getItem("ecommerce_products");
  return products ? JSON.parse(products) : [];
}

function saveProductsToLocalStorage(products) {
  localStorage.setItem("ecommerce_products", JSON.stringify(products));
}

function initializeSampleProducts() {
  // No longer automatically adding sample products
  // Users should add their own products
  const existingProducts = getProductsFromLocalStorage();

  if (false) { // Disabled sample product initialization
    const sampleProducts = [
      {
        id: "1",
        name: "Gradient Graphic T-shirt",
        sku: "GGT001",
        price: 145,
        originalPrice: 180,
        discount: 20,
        description:
          "A vibrant gradient graphic t-shirt perfect for casual wear.",
        image:
          "https://via.placeholder.com/300x300/FF6B6B/FFFFFF?text=Gradient+Tee",
        availability: "enabled",
        rating: 3.5,
      },
      {
        id: "2",
        name: "Polo with Tipping Details",
        sku: "PTD002",
        price: 180,
        originalPrice: 200,
        discount: 10,
        description: "Classic polo shirt with elegant tipping details.",
        image:
          "https://via.placeholder.com/300x300/8B4513/FFFFFF?text=Polo+Shirt",
        availability: "enabled",
        rating: 4.5,
      },
      {
        id: "3",
        name: "Black Striped T-shirt",
        sku: "BST003",
        price: 120,
        originalPrice: 160,
        discount: 30,
        description: "Stylish black striped t-shirt for a modern look.",
        image:
          "https://via.placeholder.com/300x300/000000/FFFFFF?text=Striped+Tee",
        availability: "enabled",
        rating: 5.0,
      },
      {
        id: "4",
        name: "Skinny Fit Jeans",
        sku: "SFJ004",
        price: 240,
        originalPrice: 260,
        discount: 20,
        description: "Comfortable skinny fit jeans for everyday wear.",
        image:
          "https://via.placeholder.com/300x300/4169E1/FFFFFF?text=Skinny+Jeans",
        availability: "enabled",
        rating: 3.5,
      },
      {
        id: "5",
        name: "Checkered Shirt",
        sku: "CS005",
        price: 180,
        originalPrice: 200,
        discount: 10,
        description: "Classic checkered shirt perfect for casual occasions.",
        image:
          "https://via.placeholder.com/300x300/8B0000/FFFFFF?text=Checkered",
        availability: "enabled",
        rating: 4.5,
      },
      {
        id: "6",
        name: "Sleeve Striped T-shirt",
        sku: "SST006",
        price: 130,
        originalPrice: 160,
        discount: 30,
        description: "Trendy sleeve striped t-shirt for a casual look.",
        image:
          "https://via.placeholder.com/300x300/FF4500/FFFFFF?text=Sleeve+Striped",
        availability: "enabled",
        rating: 4.5,
      },
    ];

    saveProductsToLocalStorage(sampleProducts);
  }
}
