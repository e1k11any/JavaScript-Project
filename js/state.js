import { getCookie, setCookie } from './utils.js';

let appState = {
    products: [],
    filteredProducts: [],
    sliderInterval: null,
    currentSlideIndex: 0
};

export const getState = () => appState;

export const setState = (newState) => {
    appState = { ...appState, ...newState };
};

export const initializeState = () => {
    // Initialize cart from localStorage on app start
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    setState({ cart, users });
};

// Data persistence helpers
export const saveUser = (email, name, password) => {
    const users = getState().users;
    users[email] = { name, password };
    localStorage.setItem('users', JSON.stringify(users));
    setState({ users });
};

export const saveCart = (cart) => {
    localStorage.setItem('cart', JSON.stringify(cart));
    setState({ cart });
};

export const getCart = () => getState().cart;
export const getUsers = () => getState().users;

export const setLoggedInUser = (email) => {
    setCookie('loggedInUser', email, 7);
};

export const getLoggedInUser = () => getCookie('loggedInUser');

export const clearLoggedInUser = () => {
    setCookie('loggedInUser', '', -1);
};