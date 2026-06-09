const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
const htmlEl      = document.documentElement;

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  themeIcon.className = theme === 'dark' ? 'bi bi-moon-stars-fill' : 'bi bi-sun-fill';
  themeToggle.title   = theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
  localStorage.setItem('velvet-theme', theme);
}

applyTheme(localStorage.getItem('velvet-theme') || 'dark');

themeToggle.addEventListener('click', () => {
  applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

window.addEventListener('scroll', () => {
  document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 40);
});

/* ── FILTRO DE CATÁLOGO ── */
function filterCat(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  if (!document.getElementById('fadeStyle')) {
    const s = document.createElement('style');
    s.id = 'fadeStyle';
    s.textContent = `@keyframes fadeInUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`;
    document.head.appendChild(s);
  }

  document.querySelectorAll('.cat-item').forEach(item => {
    if (cat === 'all' || item.dataset.cat === cat) {
      item.classList.remove('hidden');
      item.style.animation = 'none';
      item.offsetHeight;
      item.style.animation = 'fadeInUp 0.4s ease forwards';
    } else {
      item.classList.add('hidden');
    }
  });
}

function startCountdown() {
  const elH = document.getElementById('cd-h');
  const elM = document.getElementById('cd-m');
  const elS = document.getElementById('cd-s');
  if (!elH) return;

  let total = 48 * 3600;
  const update = () => {
    if (total <= 0) { clearInterval(timer); return; }
    elH.textContent = String(Math.floor(total / 3600)).padStart(2,'0');
    elM.textContent = String(Math.floor((total % 3600) / 60)).padStart(2,'0');
    elS.textContent = String(total % 60).padStart(2,'0');
    total--;
  };
  update();
  const timer = setInterval(update, 1000);
}
startCountdown();

function registrar() {
  const inputs = document.querySelectorAll('#registroModal .form-control-custom');
  let ok = true;
  inputs.forEach(i => { i.style.borderColor = ''; if (!i.value.trim()) { i.style.borderColor = '#ef4444'; ok = false; } });
  const check = document.getElementById('terminos');
  if (check && !check.checked) { showToast('Debes aceptar los términos y condiciones', 'error'); return; }
  if (!ok) { showToast('Por favor, completa todos los campos', 'error'); return; }
  const modal = bootstrap.Modal.getInstance(document.getElementById('registroModal'));
  if (modal) modal.hide();
  showToast('¡Cuenta creada con éxito! Bienvenida a Boutique Violette ✨', 'success');
  inputs.forEach(i => i.value = '');
  if (check) check.checked = false;
}

function enviarMensaje() {
  const inputs = document.querySelectorAll('.contact-form-card .form-control-custom');
  let ok = true;
  inputs.forEach(i => { i.style.borderColor = ''; if (!i.value.trim()) { i.style.borderColor = '#ef4444'; ok = false; } });
  if (!ok) { showToast('Por favor, completa todos los campos del formulario', 'error'); return; }
  showToast('¡Mensaje enviado! Te contactaremos pronto 💜', 'success');
  inputs.forEach(i => i.value = '');
}

/* ── CARRITO ── */
let cart = JSON.parse(localStorage.getItem('velvet-cart') || '[]');

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = cart.length;
}
updateCartBadge();

function addToCart(name, price) {
  cart.push({ name, price });
  localStorage.setItem('velvet-cart', JSON.stringify(cart));
  updateCartBadge();
  showToast(`🛒 "${name}" agregado al carrito`, 'success');
}
function openCart() {
  // Crear modal del carrito si no existe
  if (!document.getElementById('cartModal')) {
    const m = document.createElement('div');
    m.innerHTML = `
      <div class="modal fade" id="cartModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content modal-custom">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title playfair">Tu carrito 🛒</h5>
              <button type="button" class="btn-close btn-close-custom" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body pt-2" id="cartBody"></div>
            <div class="modal-footer border-0" id="cartFooter"></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  }
  const body   = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');

  if (cart.length === 0) {
    body.innerHTML = `<div class="text-center py-4"><i class="bi bi-bag-x" style="font-size:3rem;color:var(--violet-light)"></i><p class="mt-3" style="color:var(--text-muted)">Tu carrito está vacío.<br/>¡Agrega algunas prendas!</p><a href="form_compra.html" class="btn btn-register mt-2" data-bs-dismiss="modal">Ver formulario de compra</a></div>`;
    footer.innerHTML = '';
  } else {
    let total = 0;
    body.innerHTML = cart.map((item, i) => {
      total += item.price;
      return `<div class="cart-item d-flex align-items-center justify-content-between mb-3">
        <div><p class="mb-0 fw-600" style="color:var(--text);font-size:.92rem">${item.name}</p><span style="color:var(--violet-light);font-weight:700">Bs. ${item.price}</span></div>
        <button class="btn-remove-cart" onclick="removeFromCart(${i})"><i class="bi bi-trash3"></i></button>
      </div>`;
    }).join('');
    footer.innerHTML = `
      <div class="w-100">
        <div class="d-flex justify-content-between mb-3">
          <span style="color:var(--text-muted);font-size:.9rem">Total</span>
          <span class="playfair" style="color:var(--violet-light);font-size:1.2rem;font-weight:700">Bs. ${total}</span>
        </div>
        <button class="btn btn-register w-100 py-2" onclick="checkout()"><i class="bi bi-credit-card me-2"></i>Proceder al pago</button>
        <button class="btn btn-outline-violet w-100 mt-2 py-2" onclick="clearCart()">Vaciar carrito</button>
      </div>`;
  }

  new bootstrap.Modal(document.getElementById('cartModal')).show();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem('velvet-cart', JSON.stringify(cart));
  updateCartBadge();
  openCart();
}

function clearCart() {
  cart = [];
  localStorage.setItem('velvet-cart', JSON.stringify(cart));
  updateCartBadge();
  openCart();
}

function checkout() {
  cart = [];
  localStorage.setItem('velvet-cart', JSON.stringify(cart));
  updateCartBadge();
  const modal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
  if (modal) modal.hide();
  showToast('🎉 ¡Pedido realizado con éxito! Te contactaremos pronto.', 'success');
}
//tarjetas
function showToast(msg, type = 'success') {
  document.querySelectorAll('.velvet-toast').forEach(t => t.remove());
  if (!document.getElementById('toastStyle')) {
    const s = document.createElement('style');
    s.id = 'toastStyle';
    s.textContent = `
      @keyframes slideInToast{from{opacity:0;transform:translateY(20px) scale(.95)}to{opacity:1;transform:translateY(0) scale(1)}}
      .velvet-toast{position:fixed;bottom:2rem;right:2rem;display:flex;align-items:center;gap:10px;padding:1rem 1.5rem;border-radius:14px;box-shadow:0 8px 32px rgba(0,0,0,.4);font-size:.9rem;font-weight:600;z-index:9999;max-width:360px;animation:slideInToast .4s ease;font-family:'DM Sans',sans-serif;color:#fff;transition:opacity .4s,transform .4s}
      .velvet-toast.success{background:linear-gradient(135deg,#7c3aed,#4c1d95)}
      .velvet-toast.error{background:linear-gradient(135deg,#ef4444,#b91c1c)}
      .cart-item{border-bottom:1px solid var(--border);padding-bottom:12px}
      .btn-remove-cart{background:rgba(239,68,68,.12);border:none;color:#ef4444;width:32px;height:32px;border-radius:8px;cursor:pointer;transition:all .2s}
      .btn-remove-cart:hover{background:#ef4444;color:#fff}`;
    document.head.appendChild(s);
  }
  const toast = document.createElement('div');
  toast.className = `velvet-toast ${type}`;
  toast.innerHTML = `<i class="bi ${type==='success'?'bi-check-circle-fill':'bi-exclamation-circle-fill'}"></i><span>${msg}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity='0'; toast.style.transform='translateY(10px)'; setTimeout(()=>toast.remove(),400); }, 3500);
}
//animacion de las tarjetas
function observeCards() {
  if (!('IntersectionObserver' in window)) return;
  if (!document.getElementById('cardAnimStyle')) {
    const s = document.createElement('style');
    s.id = 'cardAnimStyle';
    s.textContent = `.anim-card{opacity:0;transform:translateY(24px);transition:opacity .5s,transform .5s}.anim-card.visible{opacity:1;transform:translateY(0)}`;
    document.head.appendChild(s);
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.product-card, .combo-card, .contact-info-card').forEach((el, i) => {
    el.classList.add('anim-card');
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    obs.observe(el);
  });
}
document.addEventListener('DOMContentLoaded', observeCards);