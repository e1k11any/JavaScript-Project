import { getState, getLoggedInUser, getCart, getUsers, setState } from './state.js';
import { applyFilters } from './logic.js';

// DOM Elements
const loader = document.getElementById('loader');
const navLinks = document.getElementById('nav-links');
const toast = document.getElementById('toast');

export const showLoader = () => {
    if (loader) loader.style.display = 'flex';
};

export const hideLoader = () => {
    if (loader) loader.style.display = 'none';
};

export const showToast = (text, options = { type: 'info', timeout: 2500 }) => {
    if (!toast) return;
    toast.textContent = text;
    const colors = {
        error: 'linear-gradient(45deg, var(--danger), #ff6b6b)',
        success: 'linear-gradient(45deg, var(--success), #3dd17a)',
        info: 'linear-gradient(45deg, var(--accent), var(--accent-2))'
    };
    toast.style.background = colors[options.type] || colors.info;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), options.timeout);
};

export const updateNavbar = () => {
    if (!navLinks) return;
    const loggedInUser = getLoggedInUser();
    if (loggedInUser) {
        const users = getUsers();
        const userName = users[loggedInUser]?.name || 'User';
        const cart = getCart();
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        navLinks.innerHTML = `
            <a href="#home" data-page="home">Home</a>
            <a href="#categories" data-page="categories">Products</a>
            <a href="#contacts" data-page="contacts">Contact</a>
            <a href="#cart" data-page="cart">Cart <span class="cart-count">${cartCount}</span></a>
            <span>Hi, ${userName.split(' ')[0]}</span>
            <span id="logout" data-page="logout" style="cursor:pointer;">Logout</span>
        `;
    } else {
        navLinks.innerHTML = `
            <a href="#home" data-page="home">Home</a>
            <a href="#register" data-page="register">Register</a>
            <a href="#login" data-page="login">Login</a>
        `;
    }
};

export const renderPage = (page) => {
    const { products, filteredProducts } = getState();
    if (page.startsWith('product/')) {
        const productId = page.split('/')[1];
        document.getElementById('product-details-page')?.classList.add('active');
        renderProductDetails(productId);
    } else {
        const pageElement = document.getElementById(`${page}-page`);
        if (pageElement) {
            pageElement.classList.add('active');
            // Page-specific render functions
            if (page === 'categories') {
                applyFilters();
            }
            if (page === 'home') {
                renderMiniFeature();
                renderCategoryCards();
                const heroButtonGroup = document.querySelector('.hero-card .button-group');
                if (heroButtonGroup) {
                    heroButtonGroup.style.display = getLoggedInUser() ? 'none' : 'flex';
                }
            }
            if (page === 'cart') renderCart();
        }
    }
};

export const renderMiniFeature = () => {
    const el = document.getElementById('mini-feature');
    const { products } = getState();
    if (!el || products.length === 0) return;
    const p = products[Math.floor(Math.random() * products.length)];
    el.innerHTML = `<div style="display:flex;gap:12px;align-items:center">
        <img src="${p.thumbnail}" style="width:64px;height:54px;object-fit:cover;border-radius:8px" alt="Featured product: ${p.title}">
        <div><div style="font-weight:700">${p.title}</div><div style="color:var(--muted)">$${p.price}</div></div>
    </div>`;
};

export const renderCategoryCards = () => {
    const grid = document.getElementById('category-grid');
    const { products } = getState();
    if (!grid || products.length === 0) return;
    const categories = [...new Set(products.map(p => p.category))].sort().slice(0, 6);
    grid.innerHTML = categories.map(category => {
        const sampleProduct = products.find(p => p.category === category);
        return `
            <div class="category-card" data-category="${category}">
                <img src="${sampleProduct.thumbnail}" alt="${category} category image">
                <h4>${category.charAt(0).toUpperCase() + category.slice(1)}</h4>
            </div>
        `;
    }).join('');
};

export const populateCategorySelect = () => {
    const select = document.getElementById('category-select');
    const { products } = getState();
    if (!select) return;
    const categories = [...new Set(products.map(p => p.category))].sort();
    select.innerHTML = '<option value="">All</option>' + categories.map(c => `<option value="${c}">${c}</option>`).join('');
};

export const renderSlider = () => {
    const el = document.getElementById('slider');
    const { filteredProducts, sliderInterval } = getState();
    if (!el) return;
    clearInterval(sliderInterval);

    if (filteredProducts.length === 0) {
        el.innerHTML = '<p style="text-align:center;color:var(--muted);">No featured products available.</p>';
        return;
    }

    const buildSlide = () => {
        const { filteredProducts, currentSlideIndex } = getState();
        const p = filteredProducts[currentSlideIndex];
        if (!p) return;
        el.innerHTML = `<div class="slide-inner">
            <img src="${p.thumbnail}" alt="${p.title}">
            <div class="slide-meta">
                <h3>${p.title}</h3>
                <p>${p.description.slice(0, 120)}...</p>
                <div style="margin-top:8px;font-weight:800;color:var(--accent); font-size: 1.2rem;">$${p.price}</div>
                <div style="margin-top:12px; display:flex; gap: 8px;">
                    <button class="small-btn see-more" data-id="${p.id}">Details</button>
                    <button class="small-btn add-to-cart" data-id="${p.id}">Add to Cart</button>
                </div>
            </div>
        </div>`;
    };

    const nextSlide = () => {
        const { filteredProducts, currentSlideIndex } = getState();
        setState({ currentSlideIndex: (currentSlideIndex + 1) % filteredProducts.length });
        buildSlide();
    };

    buildSlide();
    const newInterval = setInterval(nextSlide, 2500);
    setState({ sliderInterval: newInterval });
};

export const renderProductCards = () => {
    const grid = document.getElementById('product-grid');
    const { filteredProducts } = getState();
    if (!grid) return;
    if (filteredProducts.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;color:var(--muted);">No products match your filters.</p>';
        return;
    }
    grid.innerHTML = filteredProducts.map(p => `
        <div class="product-card">
            <img src="${p.thumbnail}" alt="${p.title}">
            <h3>${p.title}</h3>
            <div class="price">$${p.price}</div>
            <div class="card-actions">
                <button class="small-btn see-more" data-id="${p.id}">See</button>
                <button class="small-btn add-to-cart" data-id="${p.id}">Add</button>
            </div>
        </div>
    `).join('');
};

export const renderProductDetails = (id) => {
    const { products } = getState();
    const product = products.find(p => String(p.id) === String(id));
    const container = document.getElementById('product-details-content');
    if (!container) return;
    if (!product) {
        showToast('Product not found', { type: 'error' });
        navigate('categories');
        return;
    }
    container.innerHTML = `
        <div class="gallery"><img src="${product.images[0] || product.thumbnail}" alt="${product.title}"></div>
        <div class="details">
            <h2>${product.title}</h2>
            <div class="meta">Category: ${product.category} • Rating: ${product.rating} ★</div>
            <p>${product.description}</p>
            <div class="price">$${product.price}</div>
            <div class="button-group">
                <button class="btn btn-primary" data-id="${product.id}" id="pd-add-to-cart">Add to Cart</button>
                <button class="btn btn-ghost" data-page="categories">Back to Products</button>
            </div>
        </div>`;
};

export const renderCart = () => {
    const holder = document.getElementById('cart-content');
    const totalEl = document.getElementById('cart-total');
    const actionsEl = document.getElementById('cart-actions');
    const { cart, products } = getState();
    if (!holder || !totalEl || !actionsEl) return;

    if (cart.length === 0) {
        holder.innerHTML = '<p style="text-align:center;color:var(--muted);padding:2rem;">Your cart is empty.</p>';
        totalEl.textContent = 'Total: $0.00';
        actionsEl.style.display = 'none';
        return;
    }

    actionsEl.style.display = 'flex';
    let total = 0;
    holder.innerHTML = cart.map(cartItem => {
        const product = products.find(p => p.id === cartItem.id);
        if (!product) return '';
        total += product.price * cartItem.quantity;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                   <img src="${product.thumbnail}" alt="${product.title}">
                   <div>
                       <div style="font-weight:700">${product.title}</div>
                       <div style="color:var(--muted)">Price: $${product.price}</div>
                   </div>
                </div>
                <div class="quantity-controls">
                    <button class="qbtn" data-id="${product.id}" data-op="dec">-</button>
                    <span>${cartItem.quantity}</span>
                    <button class="qbtn" data-id="${product.id}" data-op="inc">+</button>
                </div>
                <div style="font-weight:800; min-width: 80px; text-align:right;">$${(product.price * cartItem.quantity).toFixed(2)}</div>
            </div>`;
    }).join('');
    totalEl.textContent = `Total: $${total.toFixed(2)}`;
};