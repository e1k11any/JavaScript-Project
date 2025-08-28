import { navigate } from './router.js';
import { applyFilters, clearFilters, updateCartQuantity, addToCart, handleRegister, handleLogin, handleLogout, handleBuyNow } from './logic.js';

const getElement = (id) => document.getElementById(id);

export const initializeEventListeners = () => {
    document.body.addEventListener('click', (e) => {
        const target = e.target;
        const pageTarget = target.closest('[data-page]');
        const addToCartBtn = target.closest('.add-to-cart, #pd-add-to-cart');
        const seeMoreBtn = target.closest('.see-more');
        const quantityBtn = target.closest('.qbtn');
        const categoryCard = target.closest('.category-card');

        if (pageTarget) {
            e.preventDefault();
            const page = pageTarget.getAttribute('data-page');
            if (page === 'logout') handleLogout();
            else navigate(page);
        }
        if (addToCartBtn) addToCart(addToCartBtn.dataset.id);
        if (seeMoreBtn) navigate(`product/${seeMoreBtn.dataset.id}`);
        if (quantityBtn) {
            const id = quantityBtn.dataset.id;
            const op = quantityBtn.dataset.op;
            updateCartQuantity(id, op === 'inc' ? 1 : -1);
        }
        if (categoryCard) {
            const category = categoryCard.dataset.category;
            navigate('categories');
            const select = getElement('category-select');
            if (select) {
                select.value = category;
                applyFilters();
            }
        }
    });

    getElement('register-form')?.addEventListener('submit', (e) => { e.preventDefault(); handleRegister(); });
    getElement('login-form')?.addEventListener('submit', (e) => { e.preventDefault(); handleLogin(); });

    getElement('clear-filters')?.addEventListener('click', clearFilters);
    ['search-input', 'price-min', 'price-max'].forEach(id => {
        getElement(id)?.addEventListener('input', applyFilters);
    });
    ['category-select', 'rating-select', 'sort-select'].forEach(id => {
        getElement(id)?.addEventListener('change', applyFilters);
    });

    getElement('buy-now-button')?.addEventListener('click', handleBuyNow);

    const scrollTopBtn = getElement('scroll-to-top');
    window.addEventListener('scroll', () => {
        if (scrollTopBtn) scrollTopBtn.classList.toggle('show', window.scrollY > 300);
    });
    scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
};