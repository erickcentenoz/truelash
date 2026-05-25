const productGrid = document.getElementById('productGrid');
const categoryFilter = document.getElementById('categoryFilter');
const accountNavLink = document.getElementById('accountNavLink');
const logoutNavLink = document.getElementById('logoutNavLink');
const navWelcome = document.getElementById('navWelcome');

// Elementos de la nueva tabla de gestión (productos.html)
const tableBody = document.getElementById('table-body');
const productForm = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const btnSave = document.getElementById('btn-save');
const btnCancel = document.getElementById('btn-cancel');

// Campos del formulario
const prodCodeInput = document.getElementById('prod-code');
const prodNameInput = document.getElementById('prod-name');
const prodCategoryInput = document.getElementById('prod-category');
const prodPriceInput = document.getElementById('prod-price');
const prodStockInput = document.getElementById('prod-stock');

// Variable para saber si estamos editando un producto existente
let editModeId = null;

// Lista base de productos de Mundo Lashes (Sincronizada con tus tablas)
let products = [
  { id: 1, code: "#PES-001", name: "Pestañas Mix Classic", category: "Pestañas", price: "$12.50", stock: 24, details: "Longitud 8-14 mm, volumen ligero" },
  { id: 2, code: "#PES-002", name: "Pestañas Mega Volume", category: "Pestañas", price: "$14.00", stock: 12, details: "Densidad ultra con acabado natural" },
  { id: 3, code: "#ADH-002", name: "Adhesivo Ultra Bonding (1s)", category: "Adhesivos", price: "$24.00", stock: 18, details: "Secado rápido con extra fijación" },
  { id: 4, code: "#PIN-003", name: "Pinza de Precisión Curva Gold", category: "Accesorios", price: "$15.00", stock: 3, details: "Acero inoxidable con punta precisa" },
  { id: 5, code: "#REM-004", name: "Removedor en Crema Tipo Gel", category: "Adhesivos", price: "$10.50", stock: 0, details: "Fórmula suave para remover extensiones" }
];

const STORAGE_KEY = 'mundoLashesUser';
const ADMIN_KEY = 'mundoLashesIsAdmin';

function getLoggedUser() {
  return localStorage.getItem(STORAGE_KEY);
}

function checkIsAdmin() {
  const currentUser = getLoggedUser();
  return currentUser === "erickcenteno01@gmail.com" || currentUser === "84825773";
}

function clearLoggedUser() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

function updateNavAuthState() {
  const currentUser = getLoggedUser();

  if (currentUser) {
    accountNavLink?.classList.add('hidden');
    logoutNavLink?.classList.remove('hidden');
    navWelcome?.classList.remove('hidden');
    if (navWelcome) navWelcome.textContent = `Hola, ${currentUser}`;
  } else {
    accountNavLink?.classList.remove('hidden');
    logoutNavLink?.classList.add('hidden');
    navWelcome?.classList.add('hidden');
    if (navWelcome) navWelcome.textContent = '';
  }
}

function handleLogout(event) {
  event.preventDefault();
  clearLoggedUser();
  updateNavAuthState();
  location.reload();
}

if (logoutNavLink) {
  logoutNavLink.addEventListener('click', handleLogout);
}

// ==========================================================================
// RENDERIZADO DE VISTAS (DETECTA SI ESTÁ EN INICIO O EN PRODUCTOS)
// ==========================================================================

function renderGridProducts(filterCategory = 'all') {
  if (!productGrid) return; 
  
  const filtered = filterCategory === 'all'
    ? products
    : products.filter((item) => item.category === filterCategory);

  const isMaster = checkIsAdmin();

  productGrid.innerHTML = filtered.map((item) => {
    const lowStock = item.stock <= 10 ? 'Bajo stock' : 'Stock suficiente';
    
    const adminControls = isMaster 
      ? `
        <div class="admin-stock-control" style="margin-top: 10px;">
          <label style="font-size: 0.9rem;">Editar Stock: </label>
          <input type="number" id="input-stock-${item.id}" value="${item.stock}" style="width: 60px; padding: 4px; text-align: center;">
          <button onclick="updateStockInGrid(${item.id})" style="padding: 4px 8px; background-color: #800020; color: white; border: none; cursor: pointer; border-radius: 4px;">Guardar</button>
        </div>
      `
      : `<p><strong>Stock disponible:</strong> ${item.stock}</p>`;

    return `
      <article class="product-card">
        <h3>${item.name}</h3>
        <p>${item.details || 'Producto premium'}</p>
        <p><strong>Categoría:</strong> ${item.category}</p>
        <p><strong>Precio:</strong> ${item.price}</p>
        ${adminControls}
        <span class="status" style="display: inline-block; margin-top: 8px;">${lowStock}</span>
      </article>
    `;
  }).join('');
}

// AQUÍ EMPEZABA EL RECORTE - REPARADO COMPLETO:
function renderTableProducts() {
  if (!tableBody) return; 

  tableBody.innerHTML = products.map((p) => {
    let estadoColor = "#28a745";
    let estadoTexto = "● Disponible";
    let stockStyle = "font-weight: bold;";

    if (parseInt(p.stock) === 0) {
      estadoColor = "#dc3545";
      estadoTexto = "● Agotado";
    } else if (parseInt(p.stock) <= 10) {
      estadoColor = "#ffc107";
      estadoTexto = "● Stock Bajo";
      stockStyle += " color: #dc3545;";
    }

    let catStyle = "background: #e8f5e9; color: #1b5e20;"; 
    if (p.category === "Pestañas") catStyle = "background: #ffe9ec; color: #ff5a79;";
    if (p.category === "Adhesivos") catStyle = "background: #e3f2fd; color: #0d47a1;";

    return `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 12px 15px; font-weight: bold; color: #555;">${p.code || '#GEN-000'}</td>
        <td style="padding: 12px 15px;">${p.name}</td>
        <td style="padding: 12px 15px;"><span style="${catStyle} padding: 4px 8px; border-radius: 4px; font-size: 0.85em;">${p.category}</span></td>
        <td style="padding: 12px 15px; font-weight: bold;">${p.price.includes('$') ? p.price : '$' + p.price}</td>
        <td style="padding: 12px 15px; ${stockStyle}">${p.stock} uds</td>
        <td style="padding: 12px 15px;"><span style="color: ${estadoColor}; font-weight: bold; font-size: 0.9em;">${estadoTexto}</span></td>
        <td style="padding: 12px 15px; text-align: center;">
            <button onclick="editProduct(${p.id})" style="background: #007bff; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; margin-right: 5px; font-weight: bold;">Editar</button>
            <button onclick="deleteProduct(${p.id})" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-weight: bold;">Eliminar</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ==========================================================================
// CONTROLADORES DE ACCIONES (FORMULARIO, EDITAR Y ELIMINAR)
// ==========================================================================

if (productForm) {
  productForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const nuevoProd = {
      code: prodCodeInput.value.trim(),
      name: prodNameInput.value.trim(),
      category: prodCategoryInput.value,
      price: prodPriceInput.value.trim().includes('$') ? prodPriceInput.value.trim() : '$' + prodPriceInput.value.trim(),
      stock: parseInt(prodStockInput.value),
      details: "Producto premium de Mundo Lashes"
    };

    if (editModeId === null) {
      // Agregar nuevo producto
      nuevoProd.id = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
      products.push(nuevoProd);
    } else {
      // Guardar cambios del editado
      const index = products.findIndex(p => p.id === editModeId);
      if (index !== -1) {
        nuevoProd.id = editModeId;
        products[index] = nuevoProd;
      }
      editModeId = null;
      btnSave.innerText = "Guardar";
      if (btnCancel) btnCancel.style.display = "none";
      if (formTitle) formTitle.innerText = "Gestionar Producto";
    }

    renderTableProducts();
    renderGridProducts();
    productForm.reset();
  });
}

window.editProduct = function(id) {
  const p = products.find(prod => prod.id === id);
  if (!p) return;

  prodCodeInput.value = p.code;
  prodNameInput.value = p.name;
  prodCategoryInput.value = p.category;
  prodPriceInput.value = p.price.replace('$', '');
  prodStockInput.value = p.stock;

  editModeId = id;
  if (btnSave) btnSave.innerText = "Actualizar";
  if (btnCancel) btnCancel.style.display = "inline-block";
  if (formTitle) formTitle.innerText = "Modificar Producto";
};

if (btnCancel) {
  btnCancel.addEventListener('click', function() {
    productForm.reset();
    editModeId = null;
    btnSave.innerText = "Guardar";
    btnCancel.style.display = "none";
    if (formTitle) formTitle.innerText = "Gestionar Producto";
  });
}

window.deleteProduct = function(id) {
  if (confirm("¿Estás seguro de que quieres eliminar este producto de Mundo Lashes?")) {
    products = products.filter(p => p.id !== id);
    renderTableProducts();
    renderGridProducts();
  }
};

window.updateStockInGrid = function(id) {
  const input = document.getElementById(`input-stock-${id}`);
  if (!input) return;
  
  const nuevoStock = parseInt(input.value);
  const p = products.find(prod => prod.id === id);
  if (p) {
    p.stock = nuevoStock;
    renderTableProducts();
    renderGridProducts();
    alert("Stock actualizado con éxito.");
  }
};

if (categoryFilter) {
  categoryFilter.addEventListener('change', (e) => {
    renderGridProducts(e.target.value);
  });
}

// Inicializar vistas dependiendo de la pestaña activa
updateNavAuthState();
renderGridProducts();
renderTableProducts();

// ==========================================================================
// AUTOMATIZACIÓN DEL CARRUSEL (MÁS VENDIDOS - CADA 5 SEGUNDOS)
// ==========================================================================
let indexCarrusel = 0;

function rotarMasVendidos() {
    const display = document.getElementById('product-display');
    const nameEl = document.getElementById('p-name');
    const descEl = document.getElementById('p-desc');
    const priceEl = document.getElementById('p-price');

    // Si no estamos en el index.html, frena la función pacíficamente
    if (!display || !nameEl || !descEl || !priceEl) return;

    // Filtra los primeros 4 productos del inventario para usarlos como "Más vendidos"
    const destacados = products.slice(0, 4); 
    const p = destacados[indexCarrusel];

    display.style.opacity = 0;

    setTimeout(() => {
        nameEl.innerText = p.name;
        descEl.innerText = p.details || "Producto Premium de Mundo Lashes";
        priceEl.innerText = p.price;
        display.style.opacity = 1;
    }, 500);

    indexCarrusel = (indexCarrusel + 1) % destacados.length;
}

// Inicia el carrusel automáticamente si detecta el cuadro de "Más Vendidos"
if (document.getElementById('product-display')) {
    rotarMasVendidos();
    setInterval(rotarMasVendidos, 5000);
}