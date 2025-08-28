import { setState, getState } from './state.js';
import { showToast } from './render.js';

export const fetchProducts = async () => {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=192');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        const products = data.products || [];
        setState({ products, filteredProducts: [...products] });
    } catch (error) {
        console.error("Failed to fetch products:", error);
        showToast('Could not load products. Please check your connection.', { type: 'error' });
        throw error; // Re-throw to be caught by the main initializer
    }
};