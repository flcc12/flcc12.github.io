const state = {
  currentSection: 1,
  totalSections: 3,
};
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initCategoryCards();
  initSizeButtons();
  initColorButtons();
  initQtyControls();
  initPaymentTabs();
  initCardPreview();
  initShippingRadios();
  initFormSubmit();
  updateStepBar();
});
function initThemeToggle() {
  const btn  = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  const html = document.documentElement;

  const saved = localStorage.getItem('vortex-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  icon.textContent = saved === 'dark' ? '☀️' : '🌙';

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    icon.textContent = next === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('vortex-theme', next);
  });
}
function initCategoryCards() {
  const cards = document.querySelectorAll('.cat-card');
  const input = document.getElementById('categoria');

  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      input.value = card.dataset.value;
      clearError('categoriaError');
    });
  });
}

function initSizeButtons() {
  const btns  = document.querySelectorAll('.size-btn');
  const input = document.getElementById('talla');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      input.value = btn.dataset.size;
      clearError('tallaError');
    });
  });
}
function initColorButtons() {
  const btns  = document.querySelectorAll('.color-btn');
  const input = document.getElementById('color');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      input.value = btn.dataset.color;
      clearError('colorError');
    });
  });
}
function initQtyControls() {
  const input = document.getElementById('cantidad');
  const minus = document.getElementById('qtyMinus');
  const plus  = document.getElementById('qtyPlus');

  minus.addEventListener('click', () => {
    const val = parseInt(input.value) || 1;
    if (val > 1) input.value = val - 1;
  });

  plus.addEventListener('click', () => {
    const val = parseInt(input.value) || 1;
    if (val < 99) input.value = val + 1;
  });

  input.addEventListener('input', () => {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 1) input.value = 1;
    if (val > 99) input.value = 99;
  });
}

function initPaymentTabs() {
  const tabs   = document.querySelectorAll('.pay-tab');
  const panels = document.querySelectorAll('.pay-panel');
  const input  = document.getElementById('metodoPago');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      input.value = tab.dataset.pay;
      const panel = document.getElementById('panel' + capitalize(tab.dataset.pay));
      if (panel) panel.classList.add('active');
    });
  });
}

function initCardPreview() {
  const numInput      = document.getElementById('numTarjeta');
  const nameInput     = document.getElementById('titularTarjeta');
  const expInput      = document.getElementById('expTarjeta');
  const previewNum    = document.getElementById('previewNum');
  const previewName   = document.getElementById('previewName');
  const previewExp    = document.getElementById('previewExp');

  numInput && numInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 16);
    v = v.match(/.{1,4}/g)?.join(' ') || v;
    e.target.value = v;
    previewNum.textContent = v.padEnd(19, '•').replace(/[^• ]/g, (c, i) => c) || '•••• •••• •••• ••••';
    const filled = v.replace(/\s/g, '');
    let display = '';
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) display += ' ';
      display += filled[i] ? filled[i] : '•';
    }
    previewNum.textContent = display;
  });

  nameInput && nameInput.addEventListener('input', e => {
    previewName.textContent = e.target.value.toUpperCase() || 'NOMBRE APELLIDO';
  });

  expInput && expInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (v.length > 2) v = v.substring(0,2) + '/' + v.substring(2);
    e.target.value = v;
    previewExp.textContent = v || 'MM/AA';
  });
}

function initShippingRadios() {
  const radios = document.querySelectorAll('input[name="envio"]');
  radios.forEach(r => r.addEventListener('change', () => clearError('envioError')));
}
function nextSection(current) {
  if (!validateSection(current)) return;

  const curr = document.getElementById('section' + current);
  const next = document.getElementById('section' + (current + 1));
  if (!next) return;

  curr.classList.remove('active');
  next.classList.add('active');
  state.currentSection = current + 1;

  updateStepBar();
  if (state.currentSection === 3) updateSummary();
  scrollToTop();
}

function prevSection(current) {
  const curr = document.getElementById('section' + current);
  const prev = document.getElementById('section' + (current - 1));
  if (!prev) return;

  curr.classList.remove('active');
  prev.classList.add('active');
  state.currentSection = current - 1;

  updateStepBar();
  scrollToTop();
}

function updateStepBar() {
  const steps = document.querySelectorAll('.step');
  steps.forEach((s, idx) => {
    const stepNum = idx + 1;
    s.classList.remove('active', 'done');
    if (stepNum === state.currentSection) s.classList.add('active');
    if (stepNum < state.currentSection)   s.classList.add('done');
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function validateSection(section) {
  let valid = true;

  if (section === 1) {
    if (!document.getElementById('categoria').value) {
      showError('categoriaError'); valid = false;
    }
    const prod = document.getElementById('producto').value.trim();
    if (!prod || prod.length < 3) {
      setInvalid('producto', 'productoError', prod.length > 0 ? 'Mínimo 3 caracteres.' : 'El nombre es obligatorio.');
      valid = false;
    } else { setValid('producto'); }

    const cant = parseInt(document.getElementById('cantidad').value);
    if (isNaN(cant) || cant < 1 || cant > 99) {
      setInvalid('cantidad', 'cantidadError', 'Ingresa entre 1 y 99.'); valid = false;
    } else { setValid('cantidad'); }

    if (!document.getElementById('talla').value) {
      showError('tallaError'); valid = false;
    }

    if (!document.getElementById('color').value) {
      showError('colorError'); valid = false;
    }

    const precio = parseFloat(document.getElementById('precio').value);
    if (isNaN(precio) || precio <= 0) {
      setInvalid('precio', 'precioError', 'Ingresa un precio mayor a 0.'); valid = false;
    } else { setValid('precio'); }
  }

  if (section === 2) {

    if (!validateText('nombre', 'nombreError', 2)) valid = false;

    if (!validateText('apellido', 'apellidoError', 2)) valid = false;

    if (!validateEmail()) valid = false;

    if (!validatePhone()) valid = false;
  
    if (!validateText('direccion', 'direccionError', 5)) valid = false;

    if (!validateText('ciudad', 'ciudadError', 2)) valid = false;

    const envio = document.querySelector('input[name="envio"]:checked');
    if (!envio) { showError('envioError'); valid = false; }
  }

  if (section === 3) {
    if (!validatePayment()) valid = false;
    // Términos
    if (!document.getElementById('terminos').checked) {
      showError('terminosError'); valid = false;
    } else { clearError('terminosError'); }
  }

  return valid;
}
function validateText(id, errId, minLen = 1) {
  const val = document.getElementById(id).value.trim();
  if (!val || val.length < minLen) {
    setInvalid(id, errId);
    return false;
  }
  setValid(id);
  return true;
}

function validateEmail() {
  const val = document.getElementById('email').value.trim();
  const re  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(val)) {
    setInvalid('email', 'emailError', 'Formato de correo inválido.');
    return false;
  }
  setValid('email');
  return true;
}

function validatePhone() {
  const val  = document.getElementById('telefono').value.trim().replace(/\s/g, '');
  const re   = /^(\+?591)?[67]\d{7}$|^\+?[0-9]{7,15}$/;
  if (!re.test(val)) {
    setInvalid('telefono', 'telefonoError', 'Formato de teléfono inválido.');
    return false;
  }
  setValid('telefono');
  return true;
}

function validatePayment() {
  const method = document.getElementById('metodoPago').value;
  let valid = true;

  if (method === 'tarjeta') {

    const num = document.getElementById('numTarjeta').value.replace(/\s/g, '');
    if (num.length !== 16 || !/^\d+$/.test(num)) {
      setInvalid('numTarjeta', 'numTarjetaError', 'Debe tener 16 dígitos.'); valid = false;
    } else { setValid('numTarjeta'); }

    if (!validateText('titularTarjeta', 'titularError', 3)) valid = false;

    const exp = document.getElementById('expTarjeta').value;
    if (!validateExpDate(exp)) {
      setInvalid('expTarjeta', 'expError', 'Fecha inválida o expirada.'); valid = false;
    } else { setValid('expTarjeta'); }

    const cvv = document.getElementById('cvvTarjeta').value;
    if (!/^\d{3,4}$/.test(cvv)) {
      setInvalid('cvvTarjeta', 'cvvError', 'Debe tener 3 o 4 dígitos.'); valid = false;
    } else { setValid('cvvTarjeta'); }
  }

  if (method === 'transferencia') {
    if (!validateText('refTransferencia', 'refError', 4)) valid = false;
  }

  if (method === 'qr') {
    if (!validateText('refQr', 'refQrError', 4)) valid = false;
  }

  return valid;
}

function validateExpDate(val) {
  if (!/^\d{2}\/\d{2}$/.test(val)) return false;
  const [mm, yy] = val.split('/').map(Number);
  if (mm < 1 || mm > 12) return false;
  const now    = new Date();
  const expiry = new Date(2000 + yy, mm - 1, 1);
  return expiry >= new Date(now.getFullYear(), now.getMonth(), 1);
}
function setInvalid(inputId, errId, msg) {
  const input = document.getElementById(inputId);
  const err   = document.getElementById(errId);
  input && input.classList.add('is-invalid');
  input && input.classList.remove('is-valid');
  if (err) {
    if (msg) err.textContent = msg;
    err.classList.add('show');
  }
}

function setValid(inputId) {
  const input = document.getElementById(inputId);
  input && input.classList.remove('is-invalid');
  input && input.classList.add('is-valid');
}

function showError(errId) {
  const el = document.getElementById(errId);
  if (el) el.classList.add('show');
}

function clearError(errId) {
  const el = document.getElementById(errId);
  if (el) el.classList.remove('show');
}
function updateSummary() {
  const producto  = document.getElementById('producto').value;
  const cantidad  = parseInt(document.getElementById('cantidad').value) || 1;
  const precio    = parseFloat(document.getElementById('precio').value) || 0;
  const talla     = document.getElementById('talla').value;
  const color     = document.getElementById('color').value;
  const envioVal  = document.querySelector('input[name="envio"]:checked')?.value || '';

  const envioMap  = { express: 25, estandar: 10, gratis: 0 };
  const envioCost = envioMap[envioVal] ?? 0;
  const subtotal  = precio * cantidad;
  const total     = subtotal + envioCost;

  document.getElementById('sumProducto').textContent   = producto || '—';
  document.getElementById('sumTallaColor').textContent = `${talla || '—'} / ${color || '—'}`;
  document.getElementById('sumCantidad').textContent   = cantidad;
  document.getElementById('sumSubtotal').textContent   = `Bs. ${subtotal.toFixed(2)}`;
  document.getElementById('sumEnvio').textContent      = `Bs. ${envioCost.toFixed(2)}`;
  document.getElementById('sumTotal').textContent      = `Bs. ${total.toFixed(2)}`;
}
function initFormSubmit() {
  const form = document.getElementById('purchaseForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateSection(3)) return;

    const btn      = document.getElementById('submitBtn');
    const btnText  = btn.querySelector('.btn-submit-text');
    const btnLoad  = btn.querySelector('.btn-submit-loader');

    btn.disabled    = true;
    btnText.style.display = 'none';
    btnLoad.style.display = 'inline';

    await sleep(1800);

    btn.disabled    = false;
    btnText.style.display = 'inline';
    btnLoad.style.display = 'none';

    showSuccess();
  });
}
function showSuccess() {
  const overlay  = document.getElementById('successOverlay');
  const orderId  = document.getElementById('successOrderId');
  const cdEl     = document.getElementById('countdown');
  const num = 'VTX-' + Math.floor(100000 + Math.random() * 900000);
  orderId.textContent = `Pedido ${num}`;

  overlay.classList.add('show');
  let secs = 15;
  cdEl.textContent = secs;
  const interval = setInterval(() => {
    secs--;
    cdEl.textContent = secs;
    if (secs <= 0) {
      clearInterval(interval);
      goHome();
    }
  }, 1000);
}
function goHome() {
  const overlay = document.getElementById('successOverlay');
  overlay.classList.remove('show');

  setTimeout(() => {
    resetForm();
    scrollToTop();
  }, 400);
}
function resetForm() {
  const form = document.getElementById('purchaseForm');
  form.reset();

  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
  document.querySelectorAll('.form-ctrl').forEach(i => {
    i.classList.remove('is-invalid', 'is-valid');
  });
  document.querySelectorAll('.invalid-feedback').forEach(e => e.classList.remove('show'));
  document.getElementById('categoria').value = '';
  document.getElementById('talla').value     = '';
  document.getElementById('color').value     = '';
  document.getElementById('cantidad').value  = '1';
  const pn = document.getElementById('previewNum');
  const pname = document.getElementById('previewName');
  const pexp  = document.getElementById('previewExp');
  if (pn) pn.textContent    = '•••• •••• •••• ••••';
  if (pname) pname.textContent = 'NOMBRE APELLIDO';
  if (pexp)  pexp.textContent  = 'MM/AA';
  document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
  document.getElementById('section1').classList.add('active');
  state.currentSection = 1;
  updateStepBar();
  document.querySelectorAll('.pay-tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.pay-tab[data-pay="tarjeta"]').classList.add('active');
  document.querySelectorAll('.pay-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panelTarjeta').classList.add('active');
  document.getElementById('metodoPago').value = 'tarjeta';
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}