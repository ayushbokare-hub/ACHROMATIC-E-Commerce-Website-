document.addEventListener('DOMContentLoaded', () => {

    // ── Auth check ─────────────────────────────────────────
    const activeUserJSON = localStorage.getItem('activeUser');
    if (!activeUserJSON) { window.location.href = 'index.html'; return; }

    const activeUser = JSON.parse(activeUserJSON);
    if (activeUser.role !== 'seller') { window.location.href = 'index.html'; return; }

    window.currentSellerId = activeUser.id;

    const greeting = document.getElementById('user-greeting');
    if (greeting) greeting.textContent = `Welcome, ${activeUser.fullName.split(' ')[0]}`;

    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('activeUser');
        window.location.href = 'index.html';
    });

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modal-overlay')) closeModal();
    });

    // ── Image upload handler ───────────────────────────────
    const fileInput = document.getElementById('f-image');
    const preview   = document.getElementById('image-preview');
    const placeholder = document.getElementById('upload-placeholder');
    const uploadArea  = document.getElementById('image-upload-area');

    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            window.currentImageBase64 = e.target.result;
            preview.src = e.target.result;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
            uploadArea.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    });

    renderProducts();
    renderOrders();
});

// ── Tab switching ──────────────────────────────────────────
window.switchTab = function(tab, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
};

// ── Products (scoped per seller) ───────────────────────────
function getAllProducts() {
    return JSON.parse(localStorage.getItem('products')) || [];
}

function getMyProducts() {
    return getAllProducts().filter(p => p.sellerId === window.currentSellerId);
}

function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
}

function renderProducts() {
    const myProducts = getMyProducts();
    const grid = document.getElementById('seller-products-grid');

    if (myProducts.length === 0) {
        grid.innerHTML = '<div class="empty-state">No products yet. Add your first one!</div>';
        return;
    }

    grid.innerHTML = myProducts.map(p => `
        <div class="seller-product-card">
            <img src="${p.imageUrl}" alt="${p.title}">
            <div class="seller-card-body">
                <div class="seller-card-title">${p.title}</div>
                <div class="seller-card-desc">${p.description}</div>
                <div class="seller-card-footer">
                    <span class="seller-card-price">$${p.price}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="openEditModal(${p.id})">Edit</button>
                        <button class="btn-delete" onclick="deleteProduct(${p.id})">Delete</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// ── Modal ──────────────────────────────────────────────────
let editingId = null;

function resetImageUpload() {
    window.currentImageBase64 = null;
    const preview     = document.getElementById('image-preview');
    const placeholder = document.getElementById('upload-placeholder');
    const uploadArea  = document.getElementById('image-upload-area');
    const fileInput   = document.getElementById('f-image');
    preview.src = '';
    preview.style.display = 'none';
    placeholder.style.display = 'flex';
    uploadArea.classList.remove('has-image');
    fileInput.value = '';
}

function setImagePreview(url) {
    window.currentImageBase64 = url;
    const preview     = document.getElementById('image-preview');
    const placeholder = document.getElementById('upload-placeholder');
    const uploadArea  = document.getElementById('image-upload-area');
    preview.src = url;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    uploadArea.classList.add('has-image');
}

window.openAddModal = function() {
    editingId = null;
    document.getElementById('modal-title').textContent = 'Add New Product';
    document.getElementById('modal-save-btn').textContent = 'Save Product';
    document.getElementById('f-title').value = '';
    document.getElementById('f-desc').value = '';
    document.getElementById('f-price').value = '';
    resetImageUpload();
    document.getElementById('modal-overlay').classList.add('show');
    document.body.style.overflow = 'hidden';
};

window.openEditModal = function(id) {
    const product = getAllProducts().find(p => p.id === id && p.sellerId === window.currentSellerId);
    if (!product) return;
    editingId = id;
    document.getElementById('modal-title').textContent = 'Edit Product';
    document.getElementById('modal-save-btn').textContent = 'Update Product';
    document.getElementById('f-title').value = product.title;
    document.getElementById('f-desc').value = product.description;
    document.getElementById('f-price').value = product.price;
    setImagePreview(product.imageUrl);
    document.getElementById('modal-overlay').classList.add('show');
    document.body.style.overflow = 'hidden';
};

window.closeModal = function() {
    document.getElementById('modal-overlay').classList.remove('show');
    document.body.style.overflow = '';
};

window.saveProduct = function() {
    const title    = document.getElementById('f-title').value.trim();
    const desc     = document.getElementById('f-desc').value.trim();
    const price    = document.getElementById('f-price').value.trim();
    const imageUrl = window.currentImageBase64;

    if (!title || !desc || !price || !imageUrl) {
        alert('Please fill in all fields and upload an image.');
        return;
    }

    let allProducts = getAllProducts();

    if (editingId !== null) {
        allProducts = allProducts.map(p =>
            (p.id === editingId && p.sellerId === window.currentSellerId)
                ? { ...p, title, description: desc, price, imageUrl }
                : p
        );
    } else {
        allProducts.push({
            id: Date.now(),
            sellerId: window.currentSellerId,
            title,
            description: desc,
            price,
            imageUrl
        });
    }

    saveProducts(allProducts);
    renderProducts();
    closeModal();
};

window.deleteProduct = function(id) {
    if (!confirm('Delete this product?')) return;
    saveProducts(getAllProducts().filter(p => !(p.id === id && p.sellerId === window.currentSellerId)));
    renderProducts();
};

// ── Orders ─────────────────────────────────────────────────
function renderOrders() {
    const cart         = JSON.parse(localStorage.getItem('cart')) || [];
    const myProductIds = getMyProducts().map(p => p.id);
    const myOrders     = cart.filter(item => myProductIds.includes(item.id));
    const tbody        = document.getElementById('orders-tbody');

    if (myOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-orders">No orders yet.</td></tr>';
        return;
    }

    const statuses = ['pending', 'shipped', 'delivered'];

    tbody.innerHTML = myOrders.map((item, i) => {
        const status = statuses[i % statuses.length];
        const tax    = parseFloat(item.price) * 0.08;
        const total  = (parseFloat(item.price) + tax).toFixed(2);
        return `
            <tr>
                <td style="font-weight:600;">#${1000 + i + 1}</td>
                <td>${item.title}</td>
                <td>—</td>
                <td>${item.size || '—'}</td>
                <td style="font-weight:600;">$${total}</td>
                <td><span class="status-badge status-${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
            </tr>
        `;
    }).join('');
}