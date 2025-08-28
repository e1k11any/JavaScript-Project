import { getState, setState, saveCart, getCart, getLoggedInUser, saveUser, setLoggedInUser, clearLoggedInUser } from './state.js';
import { renderProductCards, renderSlider, renderCart, updateNavbar, showToast, renderPage, populateCategorySelect } from './render.js';
import { navigate } from './router.js';

export const applyFilters = () => {
    const { products } = getState();
    const search = document.getElementById('search-input')?.value.toLowerCase().trim() || '';
    const category = document.getElementById('category-select')?.value || '';
    const minPrice = parseFloat(document.getElementById('price-min')?.value) || 0;
    const maxPrice = parseFloat(document.getElementById('price-max')?.value) || Infinity;
    const minRating = parseFloat(document.getElementById('rating-select')?.value) || 0;
    const sort = document.getElementById('sort-select')?.value || 'default';

    let filteredProducts = products.filter(p => {
        return (
            p.title.toLowerCase().includes(search) &&
            (category === '' || p.category === category) &&
            p.price >= minPrice &&
            p.price <= maxPrice &&
            p.rating >= minRating
        );
    });

    if (sort === 'price-asc') filteredProducts.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filteredProducts.sort((a, b) => b.price - a.price);
    else if (sort === 'rating-desc') filteredProducts.sort((a, b) => b.rating - a.rating);

    setState({ filteredProducts });
    renderProductCards();
    renderSlider();
};

export const clearFilters = () => {
    document.querySelectorAll('.filters input, .filters select').forEach(el => {
        if (el.tagName === 'SELECT') el.selectedIndex = 0;
        else el.value = '';
    });
    applyFilters();
};

export const addToCart = (productId) => {
    productId = Number(productId);
    if (!getLoggedInUser()) {
        navigate('login');
        showToast('Please log in to add items.', { type: 'error' });
        return;
    }
    const { products } = getState();
    const product = products.find(p => p.id === productId);
    if (!product) {
        showToast('Product not available.', { type: 'error' });
        return;
    }

    const cart = getCart();
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    saveCart(cart);
    updateNavbar();
    showToast(`${product.title} added to cart!`, { type: 'success' });
    if (document.getElementById('cart-page').classList.contains('active')) {
        renderCart();
    }
};

export const updateCartQuantity = (productId, change) => {
    productId = Number(productId);
    let cart = getCart();
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
    }
    saveCart(cart);
    renderCart();
    updateNavbar();
};

export const handleRegister = () => {
    // helper to show/hide error messages
    const showError = (id, message) => {
        const el = document.getElementById(id);
        if (message) {
            el.textContent = message;
            el.style.display = "block";
        } else {
            el.textContent = "";
            el.style.display = "none";
        }
    };

    // Clear all errors first
    showError('reg-name-error', "");
    showError('reg-email-error', "");
    showError('reg-password-error', "");
    showError('reg-confirm-password-error', "");

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm-password').value;

    let valid = true;

    if (!name) {
        showError('reg-name-error', "Full name is required.");
        valid = false;
    }

    if (!email || !/^[\w.-]+@[\w.-]+\.\w+$/.test(email)) {
        showError('reg-email-error', "Enter a valid email address.");
        valid = false;
    }

    if (password.length < 8) {
        showError('reg-password-error', "Password must be at least 8 characters.");
        valid = false;
    }

    if (password !== confirm) {
        showError('reg-confirm-password-error', "Passwords do not match.");
        valid = false;
    }

    if (!valid) return;

    const users = getState().users;
    if (users[email]) {
        showError('reg-email-error', "Email already in use.");
        return;
    }

    // success flow
    saveUser(email, name, password);
    setLoggedInUser(email);
    showToast(`Welcome, ${name}!`, { type: 'success' });
    navigate('categories');
};



export const handleLogin = () => {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    if (!email || !password) {
        errorEl.textContent = 'All fields are required.';
        errorEl.style.display = 'block';
        return;
    }
    const users = getState().users;
    if (!users[email] || users[email].password !== password) {
        errorEl.textContent = 'Invalid credentials.';
        errorEl.style.display = 'block';
        return;
    }

    errorEl.style.display = 'none';
    setLoggedInUser(email);
    showToast('Welcome back!', { type: 'success' });
    navigate('categories');
};

export const handleLogout = () => {
    clearLoggedInUser();
    showToast('You have been logged out.', { type: 'info' });
    navigate('home');
};

export const handleBuyNow = () => {
    if (getCart().length === 0) {
        showToast('Your cart is empty.', { type: 'error' });
        return;
    }
    const orderId = 'ORD' + Date.now().toString().slice(-6);
    saveCart([]);
    navigate('order-confirmation');
    document.getElementById('order-msg').textContent = `Order ${orderId} confirmed. We will email you the receipt.`;
    showToast('Order placed successfully!', { type: 'success' });
    updateNavbar();
};
