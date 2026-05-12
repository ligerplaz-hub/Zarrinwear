// --- PURANA CODE (SUPABASE CONFIG) --- (STRICTLY NO CHANGES)
const supabaseUrl = 'https://komvykskrebzfqukmplq.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvbXZ5a3NrcmViemZxdWttcGxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4MTExMzEsImV4cCI6MjA5MzM4NzEzMX0.CocX9MX_OoG8JcIRTIzeOEyIFIx6AaJkFJKs_wK-kuY';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// --- GLOBAL STATE ---
let allProducts = [];
let currentFilter = 'all';
let cart = JSON.parse(localStorage.getItem('zarrin_cart')) || []; 

// --- UI TOGGLES ---
function toggleSearch() {
    const searchBar = document.getElementById('search-bar');
    searchBar.classList.toggle('active');
    if(searchBar.classList.contains('active')) document.getElementById('main-search').focus();
}

function toggleProfile() {
    document.getElementById('profile-panel').classList.toggle('active');
    toggleOverlay();
}

function toggleCart() {
    document.getElementById('cart-panel').classList.toggle('active');
    toggleOverlay();
    renderCart(); 
}

function toggleOverlay() {
    const overlay = document.getElementById('ui-overlay');
    overlay.style.display = (overlay.style.display === 'block') ? 'none' : 'block';
}

function closePanels() {
    document.getElementById('profile-panel').classList.remove('active');
    document.getElementById('cart-panel').classList.remove('active');
    document.getElementById('ui-overlay').style.display = 'none';
}

// --- PERFECT PAGE SWITCHER ---
function showPage(pageId) {
    // UPDATED: Added 'payment-methods-page' to the list
    const pages = ['home-content', 'about-section', 'collection-page', 'brands-page', 'product-detail-page', 'checkout-page', 'orders-page', 'my-profile-page', 'address-book-page', 'payment-methods-page'];
    
    pages.forEach(p => {
        const el = document.getElementById(p);
        if(el) el.style.display = 'none';
    });

    const target = document.getElementById(pageId);
    if(target) {
        target.style.display = 'block';
        if(pageId === 'collection-page') {
            renderProducts(allProducts, 'full-collection-list');
        } 
        else if(pageId === 'home-content') {
            renderProducts(allProducts.slice(0, 8), 'product-list');
        }
        else if(pageId === 'checkout-page') {
            updateCheckoutSummary();
        }
        else if(pageId === 'orders-page') {
            renderOrders();
        }
        else if(pageId === 'address-book-page') {
            loadAddresses();
        }
    }
    window.scrollTo(0, 0);
}

// --- LOAD DATA ---
async function loadProducts() {
    const { data, error } = await supabaseClient.from('products').select('*');
    if (error) {
        console.log("Error:", error);
        return;
    }
    allProducts = data;
    
    const collPage = document.getElementById('collection-page');
    if (collPage && collPage.style.display === 'block') {
        renderProducts(allProducts, 'full-collection-list');
    } else {
        const homeList = document.getElementById('product-list');
        if(homeList) renderProducts(allProducts.slice(0, 8), 'product-list');
    }
}

// --- RENDER PRODUCTS ---
function renderProducts(list, targetId) {
    const grid = document.getElementById(targetId);
    if(!grid) return;
    grid.innerHTML = '';

    if(!list || list.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%; color:#888; padding:50px;">No products available.</p>';
        return;
    }

    list.forEach(item => {
        grid.innerHTML += `
            <div class="product-card">
                <div class="product-img" onclick="openProductDetail(${item.id})">
                    <img src="${item.image_url}" style="width:100%; height:100%; object-fit:cover; cursor:pointer;">
                </div>
                <div class="card-info">
                    <h3>${item.name}</h3>
                    <p>PKR ${item.price}</p>
                    <button class="buy-btn" onclick="openProductDetail(${item.id})">View Product</button>
                </div>
            </div>`;
    });
}

// --- FILTER & SORT ---
function filterCollection(category, btn) {
    let filterValue = category.toLowerCase().trim();
    if (filterValue === 'kids') filterValue = 'child';
    if (filterValue === 'all items') filterValue = 'all';

    currentFilter = filterValue;
    
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    if(btn) btn.classList.add('active');

    let filtered = (currentFilter === 'all') 
        ? allProducts 
        : allProducts.filter(p => p.category && p.category.toLowerCase().trim() === currentFilter);

    renderProducts(filtered, 'full-collection-list');
}

function sortProducts(val) {
    let list = (currentFilter === 'all') 
        ? [...allProducts] 
        : allProducts.filter(p => p.category && p.category.toLowerCase().trim() === currentFilter);

    if (val === 'low') {
        list.sort((a, b) => parseFloat(a.price.toString().replace(/,/g, '')) - parseFloat(b.price.toString().replace(/,/g, '')));
    } else if (val === 'high') {
        list.sort((a, b) => parseFloat(b.price.toString().replace(/,/g, '')) - parseFloat(a.price.toString().replace(/,/g, '')));
    } else if (val === 'new') {
        list.sort((a, b) => b.id - a.id);
    }
    renderProducts(list, 'full-collection-list');
}

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.onclick = (e) => {
            const text = link.innerText.toLowerCase();
            if(text === 'home') { e.preventDefault(); showPage('home-content'); }
            else if(text === 'collection') { e.preventDefault(); showPage('collection-page'); }
            else if(text === 'brands') { e.preventDefault(); showPage('brands-page'); }
            else if(text === 'about us') { e.preventDefault(); showPage('about-section'); }
            
            const sideNav = document.querySelector('.nav-links');
            if(sideNav.classList.contains('mobile-active')) {
                toggleMobileMenu();
            }
        };
    });

    const exploreBtn = document.querySelector('.gold-btn');
    if(exploreBtn) exploreBtn.onclick = () => showPage('collection-page');

    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => {
        tab.onclick = function() { 
            filterCollection(this.innerText, this); 
        };
    });

    const sortDropdown = document.querySelector('.custom-sort');
    if(sortDropdown) {
        sortDropdown.onchange = (e) => sortProducts(e.target.value);
    }

    loadProducts();
    loadProfileData(); 
    updateBagCounter(); 
    renderCart(); 
});

function closeWelcomeModal() {
    const modal = document.getElementById('welcome-modal');
    if(modal) {
        modal.style.transition = "0.5s";
        modal.style.opacity = "0";
        setTimeout(() => { modal.style.display = 'none'; }, 500);
    }
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;
    navLinks.classList.toggle('mobile-active');
    body.classList.toggle('no-scroll');
}

// --- POPUP & BAG LOGIC ---
let currentProduct = null;

function openProductDetail(id) {
    const product = allProducts.find(p => p.id === id);
    if(!product) return;
    
    currentProduct = product;
    document.getElementById('detail-main-img').src = product.image_url;
    document.getElementById('detail-title').innerText = product.name;
    document.getElementById('detail-price').innerText = `PKR ${product.price}`;
    document.getElementById('detail-desc').innerText = product.description || "Premium luxury fabric crafted for the elite.";
    
    showPage('product-detail-page');
}

function handleAddToCart() {
    if(!currentProduct) return;
    cart.push(currentProduct);
    localStorage.setItem('zarrin_cart', JSON.stringify(cart));
    showLuxuryPopup(`${currentProduct.name} added to bag!`);
    updateBagCounter();
    renderCart();
}

function showLuxuryPopup(message) {
    const oldPopup = document.getElementById('luxury-popup');
    if(oldPopup) oldPopup.remove();

    const popup = document.createElement('div');
    popup.id = 'luxury-popup';
    popup.style.cssText = `
        position: fixed; bottom: 30px; right: 30px;
        background: #000; border: 1px solid #D4AF37;
        color: #fff; padding: 15px 25px; z-index: 99999;
        font-family: 'Poppins', sans-serif; font-size: 13px;
        letter-spacing: 1px; display: flex; align-items: center; gap: 15px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.5); border-left: 4px solid #D4AF37;
        animation: slideIn 0.5s ease-out;
    `;
    popup.innerHTML = `<i class="fas fa-check-circle" style="color:#D4AF37"></i> ${message}`;
    document.body.appendChild(popup);

    setTimeout(() => {
        popup.style.opacity = "0";
        popup.style.transition = "0.8s";
        setTimeout(() => popup.remove(), 800);
    }, 3000);
}

function updateBagCounter() {
    const counter = document.getElementById('bag-count');
    if(counter) counter.innerText = cart.length;
}

function renderCart() {
    const container = document.getElementById('cart-items-list');
    if(!container) return;
    
    if(cart.length === 0) {
        container.innerHTML = `<div id="cart-content" style="color:#666; text-align:center; margin-top:50px">bag is empty</div>`;
    } else {
        container.innerHTML = cart.map((item, index) => `
            <div style="display:flex; gap:10px; padding:15px; border-bottom:1px solid #111; align-items:center;">
                <img src="${item.image_url}" style="width:50px; height:50px; object-fit:cover; border:1px solid #D4AF37;">
                <div style="flex:1">
                    <h4 style="font-size:12px; color:white; margin:0;">${item.name}</h4>
                    <p style="color:#D4AF37; font-size:11px; margin:0;">PKR ${item.price}</p>
                </div>
                <i class="fas fa-trash" style="color:#444; cursor:pointer;" onclick="removeFromCart(${index})"></i>
            </div>
        `).join('') + `<button class="buy-btn" style="width:100%; margin-top:15px" onclick="showPage('checkout-page'); toggleCart()">Checkout Now</button>`;
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('zarrin_cart', JSON.stringify(cart));
    updateBagCounter();
    renderCart();
}

function updateCheckoutSummary() {
    const summary = document.getElementById('checkout-summary');
    if(!summary) return;
    let total = cart.reduce((sum, item) => sum + parseFloat(item.price.toString().replace(/,/g, '')), 0);
    summary.innerHTML = cart.map(item => `<p><span>${item.name}</span> <span>PKR ${item.price}</span></p>`).join('') + `<h3>TOTAL <span>PKR ${total.toLocaleString()}</span></h3>`;
}

// --- PROFILE LOGIC ---
async function loadProfileData() {
    const { data, error } = await supabaseClient.from('profiles').select('*').eq('user_id', 'guest').single();
    if (data) {
        if(data.full_name) document.getElementById('display-user-name').innerText = data.full_name;
        if(data.avatar_url) document.getElementById('user-profile-pic').src = data.avatar_url;
    }
}

async function changeUserName() {
    const newName = prompt("Apna naya naam likhein:");
    if (!newName) return;

    const { error } = await supabaseClient.from('profiles').upsert({ 
        user_id: 'guest', 
        full_name: newName 
    }, { onConflict: 'user_id' });

    if (!error) {
        document.getElementById('display-user-name').innerText = newName;
        showLuxuryPopup("Elegance Updated: Name saved!");
    }
}

async function triggerImageUpload() {
    document.getElementById('profile-upload-input').click();
}

async function previewProfileImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    showLuxuryPopup("Uploading your profile essence...");
    const reader = new FileReader();
    reader.onloadend = async function() {
        const base64String = reader.result;
        const { error } = await supabaseClient.from('profiles').upsert({ 
            user_id: 'guest', 
            avatar_url: base64String 
        }, { onConflict: 'user_id' });
        if (!error) {
            document.getElementById('user-profile-pic').src = base64String;
            showLuxuryPopup("Visual Profile updated!");
        }
    }
    reader.readAsDataURL(file);
}

// --- PLACE ORDER ---
async function placeOrder(event) {
    event.preventDefault();
    if(cart.length === 0) return alert("Your bag is empty!");
    const formData = new FormData(event.target);
    const orderData = {
        customer_name: formData.get('full_name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        payment_method: formData.get('payment_method'),
        items: cart,
        status: 'Pending',
        created_at: new Date()
    };
    const { error } = await supabaseClient.from('orders').insert([orderData]);
    if(error) {
        alert("Error placing order.");
    } else {
        showLuxuryPopup("Order Placed Successfully!");
        cart = [];
        localStorage.removeItem('zarrin_cart');
        updateBagCounter();
        showPage('home-content');
    }
}

function renderOrders() {
    const container = document.getElementById('user-orders-list');
    if(!container) return;
    container.innerHTML = `<div style="text-align:center; padding:50px; color:#555;"><p>No orders yet.</p></div>`;
}

// --- NEW ADDRESS BOOK SECTION (MERGED) ---

async function loadAddresses() {
    const container = document.getElementById('address-list-container');
    if(!container) return;
    
    container.innerHTML = '<div style="text-align:center; padding:20px;"><i class="fas fa-spinner fa-spin" style="color:#D4AF37"></i></div>';

    const { data, error } = await supabaseClient.from('addresses').select('*').eq('user_id', 'guest').order('id', { ascending: false });

    if(error) {
        container.innerHTML = '<p style="color:red; text-align:center;">Failed to load addresses.</p>';
        return;
    }

    if(data.length === 0) {
        container.innerHTML = '<p style="color:#555; text-align:center; padding:30px;">Your address book is empty.</p>';
    } else {
        container.innerHTML = data.map(addr => `
            <div class="address-card" style="background:#0a0a0a; border:1px solid #1a1a1a; padding:20px; margin-bottom:15px; position:relative; border-left: 3px solid #D4AF37;">
                <h4 style="color:#D4AF37; margin-bottom:5px; font-size:14px; text-transform:uppercase;">${addr.label || 'Home'}</h4>
                <p style="font-size:13px; color:#ccc; line-height:1.5;">${addr.full_address}</p>
                <p style="font-size:12px; color:#666; margin-top:5px;"><i class="fas fa-phone"></i> ${addr.phone}</p>
                <button onclick="deleteAddress(${addr.id})" style="position:absolute; top:20px; right:20px; background:transparent; border:none; color:#444; cursor:pointer;"><i class="fas fa-trash-alt"></i></button>
            </div>
        `).join('');
    }
}

function openAddAddressModal() {
    const modal = document.getElementById('address-modal');
    if(modal) modal.style.display = 'flex';
}

function closeAddressModal() {
    const modal = document.getElementById('address-modal');
    if(modal) modal.style.display = 'none';
}

async function saveNewAddress(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button');
    btn.innerText = "SAVING...";
    btn.disabled = true;

    const formData = new FormData(event.target);
    const newAddress = {
        user_id: 'guest',
        label: formData.get('label'),
        full_address: formData.get('full_address'),
        phone: formData.get('phone')
    };

    const { error } = await supabaseClient.from('addresses').insert([newAddress]);

    if(!error) {
        showAddressSuccessPopup("DESTINATION SAVED", "Your new delivery address has been added to the elite records.");
        closeAddressModal();
        event.target.reset();
        loadAddresses();
    } else {
        alert("Database Error: Address save nahi ho saka.");
    }
    btn.innerText = "SAVE ADDRESS";
    btn.disabled = false;
}

async function deleteAddress(id) {
    if(!confirm("Are you sure?")) return;
    const { error } = await supabaseClient.from('addresses').delete().eq('id', id);
    if(!error) {
        showLuxuryPopup("Address Removed");
        loadAddresses();
    }
}

function showAddressSuccessPopup(title, message) {
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed; top: 50%; left: 50%;
        transform: translate(-50%, -50%) scale(0.9);
        background: #000; border: 2px solid #D4AF37;
        padding: 30px; z-index: 100000; text-align: center;
        box-shadow: 0 0 50px rgba(212, 175, 55, 0.3);
        opacity: 0; transition: all 0.4s ease;
        min-width: 300px; font-family: 'Poppins', sans-serif;
    `;
    popup.innerHTML = `
        <div style="font-size: 50px; color: #D4AF37; margin-bottom: 15px;"><i class="fas fa-map-marker-alt"></i></div>
        <h2 style="color: #fff; font-size: 18px; letter-spacing: 2px; margin-bottom: 10px;">${title}</h2>
        <p style="color: #888; font-size: 13px; line-height: 1.6;">${message}</p>
        <button onclick="this.parentElement.remove()" style="margin-top: 20px; background: #D4AF37; border: none; padding: 10px 25px; color: #000; font-weight: bold; cursor: pointer; text-transform: uppercase; font-size: 11px;">Continue</button>
    `;
    document.body.appendChild(popup);
    setTimeout(() => { popup.style.opacity = "1"; popup.style.transform = "translate(-50%, -50%) scale(1)"; }, 10);
    setTimeout(() => { popup.style.opacity = "0"; setTimeout(() => popup.remove(), 400); }, 4000);
}

// --- NEW PAYMENT METHODS SECTION (FOR PAYMENT PAGE) ---

function showPaymentAlert(type) {
    let title = "";
    let message = "";
    let icon = "";

    if (type === 'ZarrinWallet') {
        title = "ZARRIN WALLET AVAILABLE SOON";
        message = "We are crafting a royal digital experience for our elite members. Stay tuned for exclusive perks and instant checkouts.";
        icon = "fa-wallet";
    } else if (type === 'JazzCash') {
        title = "JAZZCASH ON ZARRINWEAR";
        message = "JazzCash payment integration is currently under maintenance. It will be available for seamless transactions very soon.";
        icon = "fa-mobile-alt";
    } else if (type === 'EasyPaisa') {
        title = "EASYPAISA ON ZARRINWEAR";
        message = "EasyPaisa mobile payments are arriving soon to your favourite luxury destination. We appreciate your patience.";
        icon = "fa-money-bill-wave";
    } else if (type === 'Card') {
        title = "CARDS ON ZARRINWEAR";
        message = "Debit and Credit card gateway is being secured for your protection. Direct card payments will be available shortly.";
        icon = "fa-credit-card";
    }

    const alertBox = document.createElement('div');
    alertBox.className = 'payment-alert-overlay';
    alertBox.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.85); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; z-index: 1000000;
        animation: fadeIn 0.4s ease;
    `;

    alertBox.innerHTML = `
        <div style="background: #000; border: 1px solid #D4AF37; padding: 40px; text-align: center; max-width: 450px; width: 90%; box-shadow: 0 0 40px rgba(212,175,55,0.2);">
            <i class="fas ${icon}" style="font-size: 50px; color: #D4AF37; margin-bottom: 20px;"></i>
            <h2 style="color: #fff; font-family: 'Playfair Display'; letter-spacing: 2px; font-size: 20px; margin-bottom: 15px;">${title}</h2>
            <p style="color: #888; font-family: 'Poppins'; font-size: 13px; line-height: 1.6; margin-bottom: 30px;">${message}</p>
            <button onclick="this.closest('.payment-alert-overlay').remove()" style="background: #D4AF37; color: #000; border: none; padding: 12px 40px; font-weight: bold; cursor: pointer; letter-spacing: 2px; font-size: 12px; transition: 0.3s;">OK</button>
        </div>
    `;

    document.body.appendChild(alertBox);
}
