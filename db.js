const fs = require('fs');
const path = require('path');

// Mantenemos tu ruta exacta dentro de la carpeta 'data'
const usersPath = path.join(__dirname, 'data', 'users.json');
// Los productos también los guardaremos seguros en la carpeta 'data'
const productsPath = path.join(__dirname, 'data', 'products.json');

function ensureUsersFile() {
  if (!fs.existsSync(usersPath)) {
    fs.writeFileSync(usersPath, '[]', 'utf8');
  }
}

// Nueva función para asegurar que exista el archivo de productos
function ensureProductsFile() {
  if (!fs.existsSync(productsPath)) {
    // Productos iniciales por defecto para Mundo Lashes
    const defaultProducts = [
      { id: "PES-001", nombre: "Pestañas Mink Mix 0.07 C", precio: "$12.50", stock: 45 },
      { id: "PES-002", nombre: "Pestañas Seda Individuales 0.15 D", precio: "$14.00", stock: 30 }
    ];
    fs.writeFileSync(productsPath, JSON.stringify(defaultProducts, null, 2), 'utf8');
  }
}

function loadUsers() {
  ensureUsersFile();
  const raw = fs.readFileSync(usersPath, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
}

function findUserByLogin(login) {
  const users = loadUsers();
  return users.find((user) => user.login === login);
}

function saveUser(user) {
  const users = loadUsers();
  const id = users.length > 0 ? users[users.length - 1].id + 1 : 1;
  const newUser = { id, ...user };
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

// === NUEVAS FUNCIONES SEGURAS PARA PRODUCTOS ===

function loadProducts() {
  ensureProductsFile();
  const raw = fs.readFileSync(productsPath, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (error) {
    return [];
  }
}

function updateProductStock(id, newStock) {
  const products = loadProducts();
  const product = products.find(p => p.id === id);
  if (product) {
    product.stock = parseInt(newStock, 10);
    fs.writeFileSync(productsPath, JSON.stringify(products, null, 2), 'utf8');
    return true;
  }
  return false;
}

// Exportamos tus funciones de siempre MÁS las nuevas de productos
module.exports = {
  findUserByLogin,
  saveUser,
  loadProducts,
  updateProductStock
};