import { fetchProducts } from './api.js';
import { initializeState } from './state.js';
import { initializeRouter } from './router.js';
import { initializeEventListeners } from './dom.js';
import { showLoader, hideLoader, showToast } from './render.js';

document.addEventListener('DOMContentLoaded', async () => {
    showLoader();
    try {
        await fetchProducts();
    } catch (error) {
        console.error("Initialization failed:", error);
        showToast('Failed to load application data.', { type: 'error' });
    } finally {
        hideLoader();
    }

    initializeState();
    initializeRouter();
    initializeEventListeners();
});