document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Particles.js Configuration (Gold Theme) ---
    if(window.particlesJS) {
        particlesJS('particles-js', {
            "particles": {
                "number": { "value": 80, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": ["#ffcc00", "#ffffff", "#cccccc"] },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.3, "random": true, "anim": { "enable": true, "speed": 1, "opacity_min": 0.1, "sync": false } },
                "size": { "value": 3, "random": true, "anim": { "enable": false } },
                "line_linked": { "enable": true, "distance": 150, "color": "#ffcc00", "opacity": 0.05, "width": 1 },
                "move": { "enable": true, "speed": 1, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": { "onhover": { "enable": true, "mode": "grab" }, "onclick": { "enable": true, "mode": "push" }, "resize": true },
                "modes": { "grab": { "distance": 140, "line_linked": { "opacity": 0.5 } }, "push": { "particles_nb": 2 } }
            },
            "retina_detect": true
        });
    }

    // --- 2. Custom BW Cursor ---
    let cursor = document.querySelector('.custom-cursor');
    if (!cursor) {
        cursor = document.createElement('div');
        cursor.classList.add('custom-cursor');
        cursor.innerText = 'BW';
        document.body.appendChild(cursor);
    }
    
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    // Add hover effects to the custom cursor
    const interactiveElements = document.querySelectorAll('a, button, input');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
    });

    // --- 3. Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { root: null, threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- 4. Render Products from DB (NFT Theme) ---
    const collectionsGrid = document.getElementById('collections-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    if (collectionsGrid && typeof DB !== 'undefined') {
        let allProducts = DB.getProducts();
        
        const renderNFTCard = (product) => {
            // Pick a random avatar image based on ID for demo purposes
            const imgId = (parseInt(product.id.replace('p', '')) % 3) + 1;
            return `
            <div class="nft-card">
                <div class="nft-author">
                    <img src="https://ui-avatars.com/api/?name=Blazely&background=ff5500&color=fff&rounded=true" alt="Author">
                    <span>Blazely Official</span>
                </div>
                <div class="nft-image">
                    ${product.category === 'Services' ? `<img src="images/avatar${imgId}.png" alt="${product.name}">` : `<i class="fa-solid ${product.icon}"></i>`}
                </div>
                <div class="nft-info">
                    <h3>${product.name}</h3>
                </div>
                <div class="nft-bottom">
                    <div class="nft-price">$${product.price}</div>
                    <button class="btn-buy" onclick="DB.addToCart('${product.id}')">Add to Cart</button>
                </div>
            </div>
            `;
        };
        
        const renderGrid = (filter) => {
            let filtered = allProducts;
            if(filter !== 'all') {
                filtered = allProducts.filter(p => p.category === filter);
            }
            collectionsGrid.innerHTML = filtered.map(renderNFTCard).join('');
        };
        
        // Initial render
        renderGrid('all');
        
        // Filter logic
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderGrid(btn.getAttribute('data-filter'));
            });
        });
    }

    // --- 5. Countdown Timer (Trending) ---
    const timerEl = document.querySelector('.timer');
    if(timerEl) {
        let hours = 18, mins = 13, secs = 56;
        setInterval(() => {
            secs--;
            if(secs < 0) { secs = 59; mins--; }
            if(mins < 0) { mins = 59; hours--; }
            timerEl.innerText = `${hours.toString().padStart(2, '0')} : ${mins.toString().padStart(2, '0')} : ${secs.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // --- 6. Cart Badge Update ---
    const updateCartBadge = () => {
        const countEl = document.getElementById('cart-count');
        if(countEl && typeof DB !== 'undefined') {
            const cart = DB.getCart();
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            countEl.innerText = totalItems;
        }
    };
    
    window.addEventListener('cartUpdated', updateCartBadge);
    updateCartBadge(); 
    
    // Check Auth State
    if(typeof DB !== 'undefined') {
        const user = DB.getCurrentUser();
        if(user) {
            const authLink = document.getElementById('auth-link');
            if(authLink) {
                authLink.innerHTML = `<i class="fa-solid fa-user-check"></i> ${user.role === 'staff' ? 'Admin' : 'Profile'}`;
                authLink.href = user.role === 'staff' ? 'admin.html' : '#';
            }
        }
    }

    // --- 7. Enquiry Modal Logic ---
    const modal = document.getElementById('enquiry-modal');
    const btn = document.getElementById('enquiry-btn');
    const span = document.getElementsByClassName('close-modal')[0];

    if(btn && modal && span) {
        btn.onclick = (e) => { e.preventDefault(); modal.style.display = "block"; }
        span.onclick = () => { modal.style.display = "none"; }
        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = "none";
            }
        }
    }

    // --- 8. Dynamic Cart Rendering ---
    const cartContainer = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('checkout-total');
    const payBtn = document.getElementById('pay-btn');

    const renderCart = () => {
        if (!cartContainer || typeof DB === 'undefined') return;
        
        const cart = DB.getCart();
        cartContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartContainer.innerHTML = '<p style="text-align:center; color:rgba(255,255,255,0.5); padding: 20px;">Your cart is empty.</p>';
            if(totalEl) totalEl.innerText = '$0.00';
            if(payBtn) payBtn.innerText = 'Pay Now';
            return;
        }

        let total = 0;
        
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            // Random colors for dynamic cart items
            const colors = ['bg-discord', 'bg-blue', 'bg-nitro', 'bg-pink', 'bg-purple', 'bg-orange'];
            const color = colors[index % colors.length];

            const cartItemHTML = `
                <div class="cart-item">
                    <div class="cart-item-icon ${color}"><i class="fa-solid ${item.icon || 'fa-box'}"></i></div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>Qty: ${item.quantity}</p>
                    </div>
                    <div class="cart-item-price">$${itemTotal.toFixed(2)}</div>
                    <button class="btn-remove" onclick="window.removeItem('${item.id}')"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            cartContainer.innerHTML += cartItemHTML;
        });

        if(totalEl) totalEl.innerText = `$${total.toFixed(2)}`;
        if(payBtn) payBtn.innerText = `Pay $${total.toFixed(2)} Now`;
    };

    // Global wrapper for remove button
    window.removeItem = (id) => {
        if(typeof DB !== 'undefined') {
            DB.removeFromCart(id);
            renderCart();
            updateCartBadge();
        }
    };

    // Hook up checkout
    if (payBtn) {
        payBtn.addEventListener('click', () => {
            const cart = DB.getCart();
            if(cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            // Simulate Payment Processing
            payBtn.innerText = 'Processing...';
            payBtn.style.opacity = '0.7';
            payBtn.style.pointerEvents = 'none';
            
            setTimeout(() => {
                alert('Payment Successful! Thank you for your purchase.');
                DB.setCart([]); // Clear cart
                window.location.href = 'index.html'; // Redirect
            }, 2000);
        });
    }

    // Payment Methods active state
    const methodBtns = document.querySelectorAll('.method-btn');
    methodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            methodBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Render cart on page load if container exists
    renderCart();

});
