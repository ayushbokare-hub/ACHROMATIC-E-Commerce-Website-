document.addEventListener('DOMContentLoaded', () => {
    // 1. Check Authentication
    const activeUserJSON = localStorage.getItem('activeUser');
    if (!activeUserJSON) {
        window.location.href = 'index.html'; // Kick out if not logged in
        return;
    }

    const activeUser = JSON.parse(activeUserJSON);
    const greeting = document.getElementById('user-greeting');
    if (greeting) {
        greeting.textContent = `Welcome, ${activeUser.fullName.split(' ')[0]}`;
    }

    // 2. Handle Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('activeUser');
            window.location.href = 'index.html';
        });
    }

    // 3. Load Products
    let products = JSON.parse(localStorage.getItem('products')) || [];

    // 4. Render Products
    const productsGrid = document.getElementById('products-grid');
    
    if (products.length === 0) {
        productsGrid.innerHTML = `<div class="empty-state">No products available yet. Sellers are cooking!</div>`;
    } else {
        productsGrid.innerHTML = products.map(product => `
            <div class="product-card" onclick="openProductModal(${product.id})" style="cursor:pointer;">
                <img src="${product.imageUrl}" alt="${product.title}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${product.title}</h3>
                    <p class="product-desc">${product.description}</p>
                    <div class="product-footer">
                        <span class="product-price">$${product.price}</span>
                        <button class="add-to-cart" onclick="event.stopPropagation(); openProductModal(${product.id})">Add to Cart</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 5. Product Modal Logic
    const modalOverlay = document.getElementById('product-modal-overlay');
    const modalClose = document.getElementById('modal-close');
    let currentModalProduct = null;

    window.openProductModal = function(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        currentModalProduct = product;

        document.getElementById('modal-img').src = product.imageUrl;
        document.getElementById('modal-img').alt = product.title;
        document.getElementById('modal-title').textContent = product.title;
        document.getElementById('modal-price').textContent = '$' + product.price;
        document.getElementById('modal-desc').textContent = product.description;

        document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('selected'));

        modalOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    };

    window.selectSize = function(btn) {
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
    };

    function closeModal() {
        modalOverlay.classList.remove('show');
        document.body.style.overflow = '';
        currentModalProduct = null;
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    document.getElementById('modal-add-btn').addEventListener('click', () => {
        if (!currentModalProduct) return;
        const selectedSize = document.querySelector('.size-btn.selected');
        if (!selectedSize) {
            document.querySelector('.modal-size-label').style.color = '#ef4444';
            setTimeout(() => document.querySelector('.modal-size-label').style.color = '', 1000);
            return;
        }
        const itemWithSize = { ...currentModalProduct, size: selectedSize.textContent };
        cart.push(itemWithSize);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
        closeModal();
        openCart();
    });

    // 5. Cart Logic
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const cartOverlay = document.getElementById('cart-overlay');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartIcon = document.getElementById('cart-icon');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const cartBadge = document.getElementById('cart-badge');

    function openCart() {
        if(cartOverlay) cartOverlay.classList.add('show');
        if(cartSidebar) cartSidebar.classList.add('open');
    }

    function closeCart() {
        if(cartOverlay) cartOverlay.classList.remove('show');
        if(cartSidebar) cartSidebar.classList.remove('open');
    }

    if(cartIcon) cartIcon.addEventListener('click', openCart);
    if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if(cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Make addToCart and removeFromCart globally accessible
    window.addToCart = function(productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            cart.push(product);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            openCart();
        }
    };

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
    };

    function updateCartUI() {
        if (!cartBadge) return;
        
        cartBadge.textContent = cart.length;
        cartBadge.style.display = cart.length > 0 ? 'block' : 'none';

        const itemCount = document.getElementById('cart-item-count');
        const cartSubtotal = document.getElementById('cart-subtotal');
        const cartTax = document.getElementById('cart-tax');

        if (cart.length === 0) {
            if(cartItemsContainer) cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
            if(cartTotalPrice) cartTotalPrice.textContent = '$0.00';
            if(itemCount) itemCount.textContent = '0';
            if(cartSubtotal) cartSubtotal.textContent = '$0.00';
            if(cartTax) cartTax.textContent = '$0.00';
            return;
        }

        let subtotal = 0;
        if(cartItemsContainer) {
            cartItemsContainer.innerHTML = cart.map((item, index) => {
                subtotal += parseFloat(item.price);
                return `
                    <div class="cart-item">
                        <img src="${item.imageUrl}" alt="${item.title}">
                        <div class="cart-item-details">
                            <div class="cart-item-title">${item.title}</div>
                            <div class="cart-item-price">$${item.price}${item.size ? ' · Size ' + item.size : ''}</div>
                            <button class="cart-item-delete" onclick="removeFromCart(${index})">Remove</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        const tax = subtotal * 0.08;
        const total = subtotal + tax;

        if(itemCount) itemCount.textContent = cart.length;
        if(cartSubtotal) cartSubtotal.textContent = '$' + subtotal.toFixed(2);
        if(cartTax) cartTax.textContent = '$' + tax.toFixed(2);
        if(cartTotalPrice) cartTotalPrice.textContent = '$' + total.toFixed(2);
    }

    // Initialize cart UI
    updateCartUI();
});