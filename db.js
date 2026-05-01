// db.js - Mock Database using localStorage

const defaultProducts = [
    { id: 'p1', name: 'Web Development', category: 'Services', price: 299, icon: 'fa-globe' },
    { id: 'p2', name: 'Photo Editing', category: 'Services', price: 49, icon: 'fa-image' },
    { id: 'p3', name: 'Video Editing', category: 'Services', price: 99, icon: 'fa-film' },
    { id: 'p4', name: 'Logo Design', category: 'Services', price: 79, icon: 'fa-pen-nib' },
    { id: 'p5', name: 'YouTube Thumbnails', category: 'Services', price: 25, icon: 'fa-youtube' },
    { id: 'p6', name: 'Custom Discord Bots', category: 'Services', price: 150, icon: 'fa-robot' },
    { id: 'p7', name: 'Discord Server Setup', category: 'Services', price: 120, icon: 'fa-server' },
    { id: 'p8', name: 'FiveM Custom Scripts', category: 'Services', price: 200, icon: 'fa-code' },
    { id: 'p9', name: 'Vehicle Liveries & More!', category: 'Services', price: 60, icon: 'fa-car' },
    { id: 'p10', name: 'Discord Server Boost', category: 'Products', price: 10, icon: 'fa-rocket' },
    { id: 'p11', name: 'Nitro FA Trial Accounts', category: 'Products', price: 5, icon: 'fa-bolt' },
    { id: 'p12', name: 'Nitro FA Accounts', category: 'Products', price: 15, icon: 'fa-star' },
    { id: 'p13', name: 'Discord Decorations', category: 'Products', price: 8, icon: 'fa-palette' },
    { id: 'p14', name: 'Discord Nitro Via Login', category: 'Products', price: 25, icon: 'fa-sign-in-alt' }
];

// Initialize DB
if (!localStorage.getItem('blazely_products')) {
    localStorage.setItem('blazely_products', JSON.stringify(defaultProducts));
}

if (!localStorage.getItem('blazely_cart')) {
    localStorage.setItem('blazely_cart', JSON.stringify([]));
}

// Default Admin User
if (!localStorage.getItem('blazely_users')) {
    localStorage.setItem('blazely_users', JSON.stringify([
        { username: 'admin', password: 'password123', role: 'staff' },
        { username: 'user', password: 'password', role: 'customer' }
    ]));
}

const DB = {
    getProducts: () => JSON.parse(localStorage.getItem('blazely_products')),
    setProducts: (products) => localStorage.setItem('blazely_products', JSON.stringify(products)),
    getProductById: (id) => {
        const products = DB.getProducts();
        return products.find(p => p.id === id) || null;
    },
    
    getCart: () => JSON.parse(localStorage.getItem('blazely_cart')),
    setCart: (cart) => {
        localStorage.setItem('blazely_cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('cartUpdated'));
    },
    
    addToCart: (productId) => {
        const cart = DB.getCart();
        const product = DB.getProducts().find(p => p.id === productId);
        if(product) {
            const existingItem = cart.find(item => item.id === productId);
            if(existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ ...product, quantity: 1 });
            }
            DB.setCart(cart);
            alert(`Added ${product.name} to cart!`);
        }
    },
    
    removeFromCart: (productId) => {
        let cart = DB.getCart();
        cart = cart.filter(item => item.id !== productId);
        DB.setCart(cart);
    },
    
    updateProductPrice: (productId, newPrice) => {
        const products = DB.getProducts();
        const index = products.findIndex(p => p.id === productId);
        if(index !== -1) {
            products[index].price = parseFloat(newPrice);
            DB.setProducts(products);
        }
    },

    login: (username, password) => {
        const users = JSON.parse(localStorage.getItem('blazely_users'));
        const user = users.find(u => u.username === username && u.password === password);
        if(user) {
            localStorage.setItem('blazely_current_user', JSON.stringify(user));
            return user;
        }
        return null;
    },

    logout: () => {
        localStorage.removeItem('blazely_current_user');
    },

    getCurrentUser: () => {
        return JSON.parse(localStorage.getItem('blazely_current_user'));
    },

    signup: (username, email, password) => {
        const users = JSON.parse(localStorage.getItem('blazely_users'));
        const userExists = users.find(u => u.username === username || u.email === email);
        if(userExists) {
            return { success: false, message: 'Username or Email already exists!' };
        }
        
        const newUser = { username, email, password, role: 'customer' };
        users.push(newUser);
        localStorage.setItem('blazely_users', JSON.stringify(users));
        
        // Auto-login
        localStorage.setItem('blazely_current_user', JSON.stringify(newUser));
        return { success: true, user: newUser };
    }
};
