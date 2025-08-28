import { getLoggedInUser } from './state.js';
import { showToast, renderPage, updateNavbar } from './render.js';

export const navigate = (page, skipHashUpdate = false) => {
    const loggedInUser = getLoggedInUser();
    const restrictedPages = ['categories', 'cart', 'contacts', 'order-confirmation'];

    if (restrictedPages.includes(page.split('/')[0]) && !loggedInUser) {
        navigate('login');
        showToast('Please log in to continue.', { type: 'error' });
        return;
    }

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    renderPage(page);

    if (!skipHashUpdate) {
        window.location.hash = page;
    }
    updateNavbar();
    window.scrollTo(0, 0);
};

export const initializeRouter = () => {
    window.addEventListener('hashchange', () => {
        const page = window.location.hash.replace('#', '') || 'home';
        navigate(page, true);
    });
    const initialPage = window.location.hash.replace('#', '') || 'home';
    navigate(initialPage, true);
};