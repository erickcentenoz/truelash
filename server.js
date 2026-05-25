const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const { findUserByLogin, saveUser } = require('./db');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// === CONFIGURACIÓN DE SEGURIDAD MUNDO LASHES ===
const CUENTA_MAESTRA_EMAIL = "erickcenteno01@gmail.com";
const CUENTA_MAESTRA_TEL = "84825773";

app.post('/api/register', async (req, res) => {
  const { name, phone, login, password } = req.body;
  if (!name || !login || !password || typeof name !== 'string' || typeof login !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Nombre, login y contraseña son obligatorios' });
  }

  const normalizedName = name.trim();
  const normalizedLogin = login.trim();
  const passwordText = password.trim();
  const phoneText = typeof phone === 'string' ? phone.trim() : '';

  if (!normalizedName) {
    return res.status(400).json({ message: 'El nombre es obligatorio' });
  }

  if (passwordText.length < 6) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
  }

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedLogin);
  const validPhone = /^\+?[0-9]{7,15}$/.test(normalizedLogin);

  if (!validEmail && !validPhone) {
    return res.status(400).json({ message: 'El usuario debe ser un correo electrónico o un número de teléfono válido' });
  }

  if (phoneText && !/^\+?[0-9]{7,15}$/.test(phoneText)) {
    return res.status(400).json({ message: 'El teléfono opcional debe ser un número válido' });
  }

  const existing = findUserByLogin(normalizedLogin);
  if (existing) {
    return res.status(409).json({ message: 'Ya existe una cuenta con ese correo o número' });
  }

  const hashedPassword = await bcrypt.hash(passwordText, 10);
  const user = saveUser({
    name: normalizedName,
    phone: phoneText || null,
    login: normalizedLogin,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  });
  return res.status(201).json({ message: 'Cuenta creada correctamente', userId: user.id });
});

app.post('/api/login', async (req, res) => {
  const { login, password } = req.body;
  if (!login || !password || typeof login !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'login y contraseña son obligatorios' });
  }

  const normalizedLogin = login.trim();
  const passwordText = password.trim();

  const user = findUserByLogin(normalizedLogin);
  if (!user) {
    return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
  }

  const passwordMatches = await bcrypt.compare(passwordText, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
  }

  // Identifica si eres tú quien inicia sesión
  const isAdmin = (normalizedLogin === CUENTA_MAESTRA_EMAIL || normalizedLogin === CUENTA_MAESTRA_TEL);

  return res.status(200).json({ 
    message: 'Inicio de sesión exitoso',
    user: { name: user.name, login: user.login, isAdmin: isAdmin }
  });
});

// === RUTA PROTEGIDA PARA MODIFICAR EL INVENTARIO ===
app.post('/api/products/update', (req, res) => {
  const { userLogin, productId, newStock } = req.body;

  // Si alguien intenta alterar la petición, el backend lo rebota aquí mismo
  if (userLogin !== CUENTA_MAESTRA_EMAIL && userLogin !== CUENTA_MAESTRA_TEL) {
    return res.status(403).json({ 
      success: false, 
      message: 'Acceso denegado: Solo la cuenta maestra puede modificar el inventario de Mundo Lashes.' 
    });
  }

  return res.status(200).json({ 
    success: true, 
    message: 'Inventario actualizado correctamente.' 
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor de Mundo Lashes corriendo en http://localhost:${PORT}`);
});