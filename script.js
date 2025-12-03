// Data Produk
const products = [
    { id: 1, name: 'Air Max 270', brand: 'Nike', price: 2150000, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop' },
    { id: 2, name: 'Air Jordan 1', brand: 'Nike', price: 2850000, image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=400&h=400&fit=crop' },
    { id: 3, name: 'React Infinity', brand: 'Nike', price: 1950000, image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop' },
    { id: 4, name: 'Ultraboost 22', brand: 'Adidas', price: 2450000, image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&h=400&fit=crop' },
    { id: 5, name: 'NMD R1', brand: 'Adidas', price: 1850000, image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=400&h=400&fit=crop' },
    { id: 6, name: 'Superstar Classic', brand: 'Adidas', price: 1250000, image: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=400&h=400&fit=crop' },
    { id: 7, name: 'RS-X', brand: 'Puma', price: 1650000, image: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=400&h=400&fit=crop' },
    { id: 8, name: 'Suede Classic', brand: 'Puma', price: 950000, image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop' },
    { id: 9, name: 'Future Rider', brand: 'Puma', price: 1350000, image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=400&h=400&fit=crop' },
];

// State
let cart = [];
let currentFilter = 'all';
let orderHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');

// Utility Functions
function formatPrice(price) {
    return 'Rp ' + price.toLocaleString('id-ID');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Product Functions
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const filtered = currentFilter === 'all' 
        ? products 
        : products.filter(p => p.brand === currentFilter);

    grid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-image">
                <span class="brand-badge">${product.brand}</span>
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/400x400/667eea/ffffff?text=${product.brand}+${encodeURIComponent(product.name)}'">
            </div>
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">${formatPrice(product.price)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    🛒 Tambah ke Keranjang
                </button>
            </div>
        </div>
    `).join('');
}

function filterProducts(brand) {
    currentFilter = brand;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    renderProducts();
}

// Cart Functions
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartCount();
    showNotification('✅ Produk ditambahkan ke keranjang!');
}

function changeQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartCount();
            openCart();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    openCart();
}

function openCart() {
    const modal = document.getElementById('cartModal');
    const body = document.getElementById('cartBody');

    if (cart.length === 0) {
        body.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Keranjang Kosong</h3>
                <p>Belum ada produk di keranjang belanja Anda</p>
            </div>
        `;
    } else {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = 50000;
        const total = subtotal + shipping;

        body.innerHTML = `
            ${cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80x80/667eea/ffffff?text=${item.brand}'">
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-brand">${item.brand}</div>
                        <div class="cart-item-price">${formatPrice(item.price)}</div>
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                            <span style="padding: 0 1rem; font-weight: bold;">${item.quantity}</span>
                            <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">Hapus</button>
                </div>
            `).join('')}
            <div class="cart-total">
                <div class="cart-total-row">
                    <span>Subtotal:</span>
                    <span>${formatPrice(subtotal)}</span>
                </div>
                <div class="cart-total-row">
                    <span>Ongkir:</span>
                    <span>${formatPrice(shipping)}</span>
                </div>
                <div class="cart-total-row grand-total">
                    <span>Total:</span>
                    <span>${formatPrice(total)}</span>
                </div>
                <button class="checkout-btn" onclick="goToCheckout()">
                    💳 Lanjut ke Pembayaran
                </button>
            </div>
        `;
    }

    modal.classList.add('active');
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

// Checkout Functions
function goToCheckout() {
    closeCart();
    const modal = document.getElementById('checkoutModal');
    const body = document.getElementById('checkoutBody');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50000;
    const total = subtotal + shipping;

    body.innerHTML = `
        <div class="order-summary">
            <h3 style="margin-bottom: 1rem; color: #667eea;">Ringkasan Pesanan</h3>
            ${cart.map(item => `
                <div class="order-item">
                    <span>${item.brand} ${item.name} (x${item.quantity})</span>
                    <span>${formatPrice(item.price * item.quantity)}</span>
                </div>
            `).join('')}
            <div class="order-item" style="font-weight: bold; border-top: 2px solid #667eea; padding-top: 1rem; margin-top: 1rem;">
                <span>Total Pembayaran</span>
                <span style="color: #667eea; font-size: 1.2rem;">${formatPrice(total)}</span>
            </div>
        </div>

        <form class="checkout-form" id="checkoutForm">
            <h3 style="color: #667eea; margin-bottom: 1rem;">Informasi Pengiriman</h3>
            
            <div class="form-group">
                <label>Nama Lengkap *</label>
                <input type="text" name="name" id="name" required placeholder="Masukkan nama lengkap">
            </div>

            <div class="form-group">
                <label>Nomor Telepon *</label>
                <input type="tel" name="phone" id="phone" required placeholder="08xxxxxxxxxx">
            </div>

            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" id="email" placeholder="email@example.com">
            </div>

            <div class="form-group">
                <label>Alamat Lengkap *</label>
                <textarea name="address" id="address" required rows="3" placeholder="Jalan, RT/RW, Kelurahan, Kecamatan"></textarea>
            </div>

            <div class="form-group">
                <label>Kota *</label>
                <input type="text" name="city" id="city" required placeholder="Nama kota">
            </div>

            <div class="form-group">
                <label>Kode Pos *</label>
                <input type="text" name="postalCode" id="postalCode" required placeholder="12345">
            </div>

            <div class="form-group">
                <label>Metode Pembayaran *</label>
                <select name="paymentMethod" id="paymentMethod" required>
                    <option value="">Pilih metode pembayaran</option>
                    <option value="transfer">Transfer Bank</option>
                    <option value="cod">COD (Cash on Delivery)</option>
                    <option value="ewallet">E-Wallet (GoPay/OVO/Dana)</option>
                    <option value="credit">Kartu Kredit</option>
                </select>
            </div>

            <div class="form-group">
                <label>Catatan Pesanan (Opsional)</label>
                <textarea name="notes" id="notes" rows="2" placeholder="Tambahkan catatan untuk pesanan Anda"></textarea>
            </div>

            <button type="submit" class="checkout-btn">
                ✅ Proses Pesanan (${formatPrice(total)})
            </button>
        </form>
    `;

    // Add form submit handler
    document.getElementById('checkoutForm').addEventListener('submit', processOrder);

    modal.classList.add('active');
}

function closeCheckout() {
    document.getElementById('checkoutModal').classList.remove('active');
}

function processOrder(event) {
    event.preventDefault();
    
    // Get form data
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postalCode = document.getElementById('postalCode').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('notes').value;

    // Validate
    if (!name || !phone || !address || !city || !postalCode || !paymentMethod) {
        alert('⚠️ Mohon lengkapi semua field yang wajib diisi!');
        return;
    }
    
    const body = document.getElementById('checkoutBody');
    const orderNumber = 'RSH' + Date.now();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50000;
    const total = subtotal + shipping;
    const date = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    const time = new Date().toLocaleTimeString('id-ID');

    const paymentMethods = {
        'transfer': 'Transfer Bank',
        'cod': 'COD (Cash on Delivery)',
        'ewallet': 'E-Wallet (GoPay/OVO/Dana)',
        'credit': 'Kartu Kredit'
    };
    const paymentMethodName = paymentMethods[paymentMethod];

    const orderData = {
        orderNumber,
        date,
        time,
        customer: { name, phone, email, address, city, postalCode, paymentMethod: paymentMethodName, notes },
        items: cart.map(item => ({
            name: item.name,
            brand: item.brand,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity
        })),
        subtotal,
        shipping,
        total
    };

    body.innerHTML = `
        <div class="success-message">
            <div class="success-icon">✅</div>
            <h2>Pesanan Berhasil Dibuat!</h2>
            <p style="color: #666; margin-bottom: 1rem;">Terima kasih telah berbelanja di RasuShoes</p>
            
            <div style="background: #f0f0f0; padding: 1.5rem; border-radius: 10px; margin: 1.5rem 0; text-align: left;">
                <h3 style="color: #667eea; margin-bottom: 1rem;">📋 Detail Pesanan</h3>
                <div style="margin-bottom: 0.5rem;"><strong>Nomor Pesanan:</strong> ${orderNumber}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Tanggal:</strong> ${date}, ${time}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Nama:</strong> ${name}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Telepon:</strong> ${phone}</div>
                ${email ? `<div style="margin-bottom: 0.5rem;"><strong>Email:</strong> ${email}</div>` : ''}
                <div style="margin-bottom: 0.5rem;"><strong>Alamat:</strong> ${address}</div>
                <div style="margin-bottom: 1rem;"><strong>Kota:</strong> ${city}, ${postalCode}</div>
                
                <h4 style="color: #667eea; margin: 1rem 0 0.5rem 0;">🛍️ Produk:</h4>
                ${cart.map(item => `
                    <div style="padding: 0.5rem 0; border-bottom: 1px solid #ddd;">
                        <div style="font-weight: 600;">${item.brand} ${item.name}</div>
                        <div style="color: #666; font-size: 0.9rem;">
                            ${item.quantity} x ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}
                        </div>
                    </div>
                `).join('')}
                
                <div style="border-top: 2px solid #667eea; padding-top: 1rem; margin-top: 1rem;">
                    <div style="margin-bottom: 0.5rem;"><strong>Subtotal:</strong> ${formatPrice(subtotal)}</div>
                    <div style="margin-bottom: 0.5rem;"><strong>Ongkir:</strong> ${formatPrice(shipping)}</div>
                    <div style="font-size: 1.3rem; color: #667eea; margin-top: 0.5rem;"><strong>Total Pembayaran:</strong> ${formatPrice(total)}</div>
                </div>
                
                <div style="margin-top: 1rem; padding: 1rem; background: #fff; border-radius: 5px;">
                    <strong>💳 Metode Pembayaran:</strong> ${paymentMethodName}
                </div>
                ${notes ? `<div style="margin-top: 0.5rem;"><strong>Catatan:</strong> ${notes}</div>` : ''}
                <div style="margin-top: 1rem; font-size: 1.1rem;">
                    <strong>Status:</strong> <span style="color: #f39c12; font-weight: bold;">⏳ Menunggu Pembayaran</span>
                </div>
            </div>

            <div style="background: #fff3cd; border-left: 4px solid #f39c12; padding: 1rem; border-radius: 5px; margin-bottom: 1.5rem; text-align: left;">
                <strong style="color: #856404;">📢 Informasi Pembayaran:</strong>
                <p style="margin-top: 0.5rem; font-size: 0.9rem; color: #856404; line-height: 1.6;">
                    ${paymentMethod === 'transfer' ? 
                        'Silakan transfer ke rekening:<br><strong>BCA: 1234567890 a.n. RasuShoes</strong><br><strong>Mandiri: 0987654321 a.n. RasuShoes</strong><br>Konfirmasi pembayaran ke WhatsApp: 081234567890' : 
                    paymentMethod === 'cod' ? 
                        'Pembayaran akan dilakukan saat barang diterima. <strong>Siapkan uang pas.</strong><br>Kurir akan menghubungi Anda sebelum pengiriman.' :
                    paymentMethod === 'ewallet' ?
                        'Link pembayaran akan dikirim ke nomor WhatsApp/Email Anda dalam 5 menit.<br>Selesaikan pembayaran maksimal 24 jam.' :
                        'Tim kami akan menghubungi Anda untuk proses pembayaran kartu kredit dalam 1x24 jam.'}
                </p>
            </div>

            <p style="color: #666; font-size: 0.9rem; margin-bottom: 1.5rem;">
                ${email ? `Konfirmasi pesanan telah dikirim ke <strong>${email}</strong>` : 'Kami akan menghubungi Anda melalui WhatsApp'}.<br>
                Tim kami akan segera memproses pesanan Anda. 🚀
            </p>

            <button class="checkout-btn" onclick="finishOrder()" style="margin-bottom: 0.5rem;">
                🏠 Kembali ke Beranda
            </button>
            <button class="checkout-btn" onclick='downloadInvoice(${JSON.stringify(orderData).replace(/'/g, "\\'")} )' style="background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);">
                📄 Download Invoice
            </button>
        </div>
    `;

    // Save order to history
    orderHistory.unshift(orderData);
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));

    // Clear cart
    cart = [];
    updateCartCount();
}

function finishOrder() {
    closeCheckout();
    showNotification('✅ Terima kasih! Pesanan Anda sedang diproses.');
    setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 500);
}

function downloadInvoice(orderData) {
    const invoiceText = `
===========================================
           INVOICE RASUSHOES
===========================================

No. Pesanan: ${orderData.orderNumber}
Tanggal: ${orderData.date}
Waktu: ${orderData.time}

===========================================
           DETAIL PELANGGAN
===========================================
Nama        : ${orderData.customer.name}
Telepon     : ${orderData.customer.phone}
Email       : ${orderData.customer.email || '-'}
Alamat      : ${orderData.customer.address}
Kota        : ${orderData.customer.city}
Kode Pos    : ${orderData.customer.postalCode}

===========================================
           DETAIL PESANAN
===========================================
${orderData.items.map(item => 
`${item.brand} ${item.name}
Qty: ${item.quantity} x ${formatPrice(item.price)}
Subtotal: ${formatPrice(item.subtotal)}`
).join('\n\n')}

-------------------------------------------
Subtotal Produk  : ${formatPrice(orderData.subtotal)}
Ongkos Kirim     : ${formatPrice(orderData.shipping)}
-------------------------------------------
TOTAL PEMBAYARAN : ${formatPrice(orderData.total)}
-------------------------------------------

Metode Pembayaran: ${orderData.customer.paymentMethod}
Status           : Menunggu Pembayaran

${orderData.customer.notes ? `Catatan: ${orderData.customer.notes}` : ''}

===========================================
  Terima kasih telah berbelanja di
            RasuShoes!
     
   Website: www.rasushoes.com
   WhatsApp: 08974467878
   Email: info@rasushoes.com
===========================================
    `;

    const blob = new Blob([invoiceText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice_RasuShoes_${orderData.orderNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('📄 Invoice berhasil didownload!');
}

// Order History Functions
function openOrderHistory() {
    const modal = document.getElementById('orderHistoryModal');
    const body = document.getElementById('orderHistoryBody');
    
    if (orderHistory.length === 0) {
        body.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">📦</div>
                <h3>Belum Ada Riwayat Pesanan</h3>
                <p>Anda belum pernah melakukan pemesanan</p>
            </div>
        `;
    } else {
        body.innerHTML = orderHistory.map((order, index) => `
            <div class="order-history-card" style="background: white; border-radius: 15px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem;">
                    <div>
                        <h3 style="color: #667eea; margin-bottom: 0.5rem;">📋 ${order.orderNumber}</h3>
                        <p style="color: #666; font-size: 0.9rem; margin: 0;">${order.date} - ${order.time}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="background: #f39c12; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem; font-weight: bold; display: inline-block;">
                            ⏳ Menunggu Pembayaran
                        </div>
                    </div>
                </div>
                
                <div style="border-top: 2px solid #f0f0f0; padding-top: 1rem; margin-bottom: 1rem;">
                    <h4 style="color: #333; margin-bottom: 0.5rem; font-size: 1rem;">👤 ${order.customer.name}</h4>
                    <p style="color: #666; font-size: 0.9rem; margin: 0.3rem 0;">📞 ${order.customer.phone}</p>
                    <p style="color: #666; font-size: 0.9rem; margin: 0.3rem 0;">📍 ${order.customer.address}, ${order.customer.city}</p>
                    <p style="color: #666; font-size: 0.9rem; margin: 0.3rem 0;">💳 ${order.customer.paymentMethod}</p>
                </div>
                
                <div style="border-top: 2px solid #f0f0f0; padding-top: 1rem; margin-bottom: 1rem;">
                    <h4 style="color: #333; margin-bottom: 0.8rem; font-size: 1rem;">🛍️ Produk (${order.items.length} item)</h4>
                    ${order.items.map(item => `
                        <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #f0f0f0;">
                            <div>
                                <div style="font-weight: 600; color: #333;">${item.brand} ${item.name}</div>
                                <div style="color: #666; font-size: 0.9rem;">${item.quantity} x ${formatPrice(item.price)}</div>
                            </div>
                            <div style="font-weight: 600; color: #667eea;">${formatPrice(item.subtotal)}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="border-top: 2px solid #667eea; padding-top: 1rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span style="color: #666;">Subtotal:</span>
                        <span style="font-weight: 600;">${formatPrice(order.subtotal)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span style="color: #666;">Ongkir:</span>
                        <span style="font-weight: 600;">${formatPrice(order.shipping)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; padding-top: 0.5rem; border-top: 2px solid #f0f0f0;">
                        <span style="font-weight: bold; color: #333; font-size: 1.1rem;">Total:</span>
                        <span style="font-weight: bold; color: #667eea; font-size: 1.2rem;">${formatPrice(order.total)}</span>
                    </div>
                </div>
                
                <div style="display: flex; gap: 1rem; margin-top: 1.5rem; flex-wrap: wrap;">
                    <button onclick='downloadInvoice(${JSON.stringify(order).replace(/'/g, "\\'")} )' style="flex: 1; min-width: 150px; padding: 0.8rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 10px; font-weight: bold; cursor: pointer; transition: all 0.3s;">
                        📄 Download Invoice
                    </button>
                    <button onclick="deleteOrder(${index})" style="flex: 1; min-width: 150px; padding: 0.8rem; background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; border: none; border-radius: 10px; font-weight: bold; cursor: pointer; transition: all 0.3s;">
                        🗑️ Hapus Riwayat
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    modal.classList.add('active');
}

function closeOrderHistory() {
    document.getElementById('orderHistoryModal').classList.remove('active');
}

function deleteOrder(index) {
    if (confirm('Apakah Anda yakin ingin menghapus riwayat pesanan ini?')) {
        orderHistory.splice(index, 1);
        localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
        openOrderHistory();
        showNotification('🗑️ Riwayat pesanan berhasil dihapus!');
    }
}

// Initialize
renderProducts();