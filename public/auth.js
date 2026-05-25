const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const registerMessage = document.getElementById('registerMessage');
const loginMessage = document.getElementById('loginMessage');
const authStatus = document.getElementById('authStatus');
const authColumns = document.getElementById('authColumns');

const STORAGE_KEY = 'mundoLashesUser';

function getLoggedUser() {
  return localStorage.getItem(STORAGE_KEY);
}

function setLoggedUser(login) {
  localStorage.setItem(STORAGE_KEY, login);
}

function clearLoggedUser() {
  localStorage.removeItem(STORAGE_KEY);
}

function renderAuthStatus() {
  const currentUser = getLoggedUser();
  if (!authStatus || !authColumns) return;

  if (currentUser) {
    authColumns.classList.add('hidden');
    authStatus.classList.remove('hidden');
    authStatus.innerHTML = `
      <h2>Bienvenido, ${currentUser}</h2>
      <p>Ya has iniciado sesión correctamente.</p>
      <button id="logoutButton" class="hero-button">Cerrar sesión</button>
    `;
    document.getElementById('logoutButton')?.addEventListener('click', () => {
      clearLoggedUser();
      renderAuthStatus();
      location.reload();
    });
  } else {
    authColumns.classList.remove('hidden');
    authStatus.classList.add('hidden');
    authStatus.innerHTML = '';
  }
}

async function handleRegister(event) {
  event.preventDefault();
  registerMessage.textContent = '';
  registerMessage.style.color = '';

  const nameValue = document.getElementById('nameInput').value.trim();
  const phoneValue = document.getElementById('phoneInput').value.trim();
  const loginValue = document.getElementById('loginInput').value.trim();
  const passwordValue = document.getElementById('passwordInput').value.trim();

  if (!nameValue || !loginValue || !passwordValue) {
    registerMessage.textContent = 'Por favor, completa todos los campos obligatorios.';
    return;
  }

  const phoneRegex = /^\+?[0-9]{7,15}$/;
  if (phoneValue && !phoneRegex.test(phoneValue)) {
    registerMessage.textContent = 'El teléfono opcional debe ser un número válido.';
    return;
  }

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameValue, phone: phoneValue, login: loginValue, password: passwordValue }),
    });

    const result = await response.json();
    if (!response.ok) {
      registerMessage.textContent = result.message || 'No se pudo crear la cuenta.';
      return;
    }

    registerMessage.textContent = 'Cuenta creada correctamente. ¡Ya puedes iniciar sesión!';
    registerMessage.style.color = '#1d7a3f';
    registerForm.reset();
  } catch (error) {
    registerMessage.textContent = 'Error de red. Intenta de nuevo.';
  }
}

async function handleLogin(event) {
  event.preventDefault();
  loginMessage.textContent = '';
  loginMessage.style.color = '';

  const loginValue = document.getElementById('loginLoginInput').value.trim();
  const passwordValue = document.getElementById('loginPasswordInput').value.trim();

  if (!loginValue || !passwordValue) {
    loginMessage.textContent = 'Por favor, completa todos los campos.';
    return;
  }

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: loginValue, password: passwordValue }),
    });

    const result = await response.json();
    if (!response.ok) {
      loginMessage.textContent = result.message || 'No se pudo iniciar sesión.';
      return;
    }

    setLoggedUser(loginValue);
    loginMessage.textContent = 'Inicio de sesión exitoso. Redirigiendo...';
    loginMessage.style.color = '#1d7a3f';
    loginForm.reset();
    renderAuthStatus();
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  } catch (error) {
    loginMessage.textContent = 'Error de red. Intenta de nuevo.';
  }
}

registerForm?.addEventListener('submit', handleRegister);
loginForm?.addEventListener('submit', handleLogin);
renderAuthStatus();
