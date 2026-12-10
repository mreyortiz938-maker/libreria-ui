/* =========================================================
   LIBRERÍA — Lógica de la interfaz
   Sin base de datos: todo se guarda en localStorage
   ========================================================= */

// ---------- CATÁLOGO ----------
const libros = [
  { id: 1,  titulo: "El verano de Valentina",       autor: "María Torres",   precio: 249, categoria: "infantil",  color: "#F8D7DC", tinta: "#8B4A5A" },
  { id: 2,  titulo: "Un universo de posibilidades", autor: "Diego Ramírez",  precio: 329, categoria: "ciencia",   color: "#DCD6F2", tinta: "#5A4A8B" },
  { id: 3,  titulo: "El bosque de los amigos",      autor: "Laura Sánchez",  precio: 219, categoria: "infantil",  color: "#D3E8D5", tinta: "#3F6B4A" },
  { id: 4,  titulo: "Lo que el mar cuenta",         autor: "Sofía Valdés",   precio: 289, categoria: "ficcion",   color: "#CFE3F2", tinta: "#2F5A7A" },
  { id: 5,  titulo: "Pequeños sueños grandes",      autor: "Ana Beltrán",    precio: 199, categoria: "infantil",  color: "#F8D7DC", tinta: "#8B4A5A" },
  { id: 6,  titulo: "El poder de la ciencia",       autor: "Raúl Medina",    precio: 359, categoria: "novedades", color: "#DCD6F2", tinta: "#5A4A8B" },
  { id: 7,  titulo: "Historias para crecer",        autor: "Carla Ruiz",     precio: 239, categoria: "infantil",  color: "#D3E8D5", tinta: "#3F6B4A" },
  { id: 8,  titulo: "Aventuras sin límites",        autor: "Tomás Ibarra",   precio: 279, categoria: "novedades", color: "#F8E8B8", tinta: "#8B6B2A" },
  { id: 9,  titulo: "Física para curiosos",         autor: "Elena Vargas",   precio: 399, categoria: "ciencia",   color: "#CFE3F2", tinta: "#2F5A7A" },
  { id: 10, titulo: "La casa de los susurros",      autor: "Julián Ortega",  precio: 309, categoria: "ficcion",   color: "#E8D5C4", tinta: "#7A4A2A" },
  { id: 11, titulo: "El jardín de las estrellas",   autor: "Paula Núñez",    precio: 259, categoria: "ficcion",   color: "#DCD6F2", tinta: "#5A4A8B" },
  { id: 12, titulo: "Ciencia en la cocina",         autor: "Hugo Salas",     precio: 349, categoria: "ciencia",   color: "#F8E8B8", tinta: "#8B6B2A" }
];

// ---------- ESTADO ----------
let carrito = cargar("libreria_carrito", []);      // [{ id, cantidad }]
let favoritos = cargar("libreria_favoritos", []);  // [id, id, ...]
let sesion = cargar("libreria_sesion", null);      // { nombre, email }
let usuarios = cargar("libreria_usuarios", []);    // [{ nombre, email, pass }]
let historial = cargar("libreria_historial", []);  // [{ folio, fecha, email, libros, total }]
let categoriaActiva = "todos";
let modoAuth = "login";

// ---------- UTILIDADES DE ALMACENAMIENTO ----------
function cargar(clave, porDefecto) {
  try {
    const dato = localStorage.getItem(clave);
    return dato ? JSON.parse(dato) : porDefecto;
  } catch (e) {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    mostrarToast("No se pudo guardar en este navegador");
  }
}

function dinero(n) {
  return "$" + n.toLocaleString("es-MX") + " MXN";
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function buscarLibro(id) {
  return libros.find(l => l.id === id);
}

// ---------- RENDER DEL CATÁLOGO ----------
const grid = document.getElementById("grid");
const vacio = document.getElementById("vacio");
const inputBusqueda = document.getElementById("busqueda");

function renderCatalogo() {
  const texto = inputBusqueda.value.trim().toLowerCase();

  const filtrados = libros.filter(libro => {
    const coincideCategoria =
      categoriaActiva === "todos" || libro.categoria === categoriaActiva;
    const coincideTexto =
      texto === "" ||
      libro.titulo.toLowerCase().includes(texto) ||
      libro.autor.toLowerCase().includes(texto) ||
      libro.categoria.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  grid.innerHTML = "";

  if (filtrados.length === 0) {
    grid.style.display = "none";
    vacio.style.display = "block";
    return;
  }

  grid.style.display = "grid";
  vacio.style.display = "none";

  filtrados.forEach(libro => {
    const esFavorito = favoritos.includes(libro.id);
    const articulo = document.createElement("article");
    articulo.className = "libro";
    articulo.innerHTML = `
      <div class="portada" style="background:${libro.color}; color:${libro.tinta};">
        ${escapar(libro.titulo)}
        <button class="favorito ${esFavorito ? "guardado" : ""}"
                onclick="alternarFavorito(event, ${libro.id})"
                aria-label="Favorito">${esFavorito ? "★" : "☆"}</button>
      </div>
      <h3>${escapar(libro.titulo)}</h3>
      <p class="autor">${escapar(libro.autor)}</p>
      <p class="precio">${dinero(libro.precio)}</p>
      <button class="agregar" onclick="agregarAlCarrito(event, ${libro.id})">
        Agregar al carrito
      </button>
    `;
    grid.appendChild(articulo);
  });
}

inputBusqueda.addEventListener("input", renderCatalogo);

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("activo"));
    chip.classList.add("activo");
    categoriaActiva = chip.dataset.categoria;
    renderCatalogo();
  });
});

function verCategorias() {
  inputBusqueda.value = "";
  categoriaActiva = "todos";
  document.querySelectorAll(".chip").forEach(c => {
    c.classList.toggle("activo", c.dataset.categoria === "todos");
  });
  renderCatalogo();
  document.getElementById("categorias").scrollIntoView({ behavior: "smooth" });
}

// ---------- FAVORITOS ----------
function alternarFavorito(evento, id) {
  evento.stopPropagation();
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter(f => f !== id);
    mostrarToast("Quitado de favoritos");
  } else {
    favoritos.push(id);
    mostrarToast("Agregado a favoritos");
  }
  guardar("libreria_favoritos", favoritos);
  renderCatalogo();
}

// ---------- CARRITO ----------
function agregarAlCarrito(evento, id) {
  if (evento) evento.stopPropagation();
  const item = carrito.find(i => i.id === id);
  if (item) {
    item.cantidad += 1;
  } else {
    carrito.push({ id, cantidad: 1 });
  }
  guardar("libreria_carrito", carrito);
  actualizarContador();
  renderCarrito();
  mostrarToast("Libro agregado al carrito");
}

function cambiarCantidad(id, delta) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(i => i.id !== id);
  }
  guardar("libreria_carrito", carrito);
  actualizarContador();
  renderCarrito();
}

function quitarDelCarrito(id) {
  carrito = carrito.filter(i => i.id !== id);
  guardar("libreria_carrito", carrito);
  actualizarContador();
  renderCarrito();
}

function totalCarrito() {
  return carrito.reduce((suma, item) => {
    const libro = buscarLibro(item.id);
    return suma + (libro ? libro.precio * item.cantidad : 0);
  }, 0);
}

function actualizarContador() {
  const unidades = carrito.reduce((n, i) => n + i.cantidad, 0);
  document.getElementById("contador").textContent = unidades;
}

function renderCarrito() {
  const cuerpo = document.getElementById("carritoCuerpo");
  const pie = document.getElementById("carritoFooter");

  if (carrito.length === 0) {
    cuerpo.innerHTML = `
      <div class="vacio-panel">
        <div class="pato-vacio">🦆</div>
        <p>Tu carrito está vacío.</p>
        <p>Explora el catálogo y encuentra tu próxima historia.</p>
      </div>`;
    pie.innerHTML = "";
    return;
  }

  cuerpo.innerHTML = carrito.map(item => {
    const libro = buscarLibro(item.id);
    if (!libro) return "";
    return `
      <div class="item-carrito">
        <div class="item-mini" style="background:${libro.color}; color:${libro.tinta};">
          ${escapar(libro.titulo)}
        </div>
        <div class="item-info">
          <h4>${escapar(libro.titulo)}</h4>
          <p class="item-autor">${escapar(libro.autor)}</p>
          <p class="item-precio">${dinero(libro.precio)}</p>
          <div class="cantidad">
            <button onclick="cambiarCantidad(${libro.id}, -1)">−</button>
            <span>${item.cantidad}</span>
            <button onclick="cambiarCantidad(${libro.id}, 1)">+</button>
          </div>
          <button class="quitar" onclick="quitarDelCarrito(${libro.id})">Quitar</button>
        </div>
      </div>`;
  }).join("");

  const subtotal = totalCarrito();
  const envio = subtotal >= 500 ? 0 : 79;

  pie.innerHTML = `
    <div class="fila-total"><span>Subtotal</span><span>${dinero(subtotal)}</span></div>
    <div class="fila-total"><span>Envío</span><span>${envio === 0 ? "Gratis" : dinero(envio)}</span></div>
    <div class="fila-total total"><span>Total</span><span>${dinero(subtotal + envio)}</span></div>
    <button class="btn btn-relleno btn-bloque" onclick="finalizarCompra()">Finalizar compra</button>
  `;
}

function abrirCarrito() {
  renderCarrito();
  document.getElementById("overlayCarrito").classList.add("abierto");
}

function cerrarCarrito() {
  document.getElementById("overlayCarrito").classList.remove("abierto");
}

// ---------- COMPRA ----------
function finalizarCompra() {
  if (carrito.length === 0) return;

  if (!sesion) {
    cerrarCarrito();
    abrirAuth("login");
    mostrarToast("Inicia sesión para completar tu compra");
    return;
  }

  const subtotal = totalCarrito();
  const envio = subtotal >= 500 ? 0 : 79;
  const folio = "LIB-" + Date.now().toString().slice(-8);

  const compra = {
    folio,
    fecha: new Date().toISOString(),
    email: sesion.email,
    libros: carrito.map(i => {
      const libro = buscarLibro(i.id);
      return { titulo: libro.titulo, cantidad: i.cantidad, precio: libro.precio };
    }),
    total: subtotal + envio
  };

  historial.unshift(compra);
  guardar("libreria_historial", historial);

  carrito = [];
  guardar("libreria_carrito", carrito);
  actualizarContador();

  cerrarCarrito();
  document.getElementById("compraDetalle").textContent =
    `Folio ${folio} · Total ${dinero(compra.total)}. Te enviamos el resumen a ${sesion.email}.`;
  document.getElementById("overlayCompra").classList.add("abierto");
}

function cerrarCompra() {
  document.getElementById("overlayCompra").classList.remove("abierto");
}

// ---------- SESIÓN ----------
function abrirAuth(modo) {
  modoAuth = modo;
  document.getElementById("authError").textContent = "";
  document.getElementById("formAuth").reset();
  aplicarModoAuth();
  document.getElementById("overlayAuth").classList.add("abierto");
}

function cerrarAuth() {
  document.getElementById("overlayAuth").classList.remove("abierto");
}

function aplicarModoAuth() {
  const esRegistro = modoAuth === "registro";
  document.getElementById("authTitulo").textContent = esRegistro ? "Crea tu cuenta" : "Iniciar sesión";
  document.getElementById("authSub").textContent = esRegistro
    ? "Únete a Librería y empieza a leer."
    : "Bienvenido de vuelta a Librería.";
  document.getElementById("campoNombre").style.display = esRegistro ? "block" : "none";
  document.getElementById("authBoton").textContent = esRegistro ? "Crear cuenta" : "Entrar";
  document.getElementById("authTextoCambio").textContent = esRegistro
    ? "¿Ya tienes cuenta?"
    : "¿No tienes cuenta?";
  document.getElementById("authLinkCambio").textContent = esRegistro ? "Inicia sesión" : "Regístrate";
}

function cambiarModoAuth(evento) {
  evento.preventDefault();
  modoAuth = modoAuth === "login" ? "registro" : "login";
  document.getElementById("authError").textContent = "";
  aplicarModoAuth();
}

function enviarAuth(evento) {
  evento.preventDefault();

  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const pass = document.getElementById("authPass").value;
  const nombre = document.getElementById("regNombre").value.trim();
  const error = document.getElementById("authError");

  if (pass.length < 4) {
    error.textContent = "La contraseña debe tener al menos 4 caracteres.";
    return;
  }

  if (modoAuth === "registro") {
    if (nombre.length < 2) {
      error.textContent = "Escribe tu nombre completo.";
      return;
    }
    if (usuarios.some(u => u.email === email)) {
      error.textContent = "Ya existe una cuenta con ese correo. Inicia sesión.";
      return;
    }
    usuarios.push({ nombre, email, pass });
    guardar("libreria_usuarios", usuarios);
    iniciarSesion({ nombre, email });
    mostrarToast("Cuenta creada. ¡Bienvenido a Librería!");
  } else {
    const usuario = usuarios.find(u => u.email === email && u.pass === pass);
    if (!usuario) {
      error.textContent = "Correo o contraseña incorrectos.";
      return;
    }
    iniciarSesion({ nombre: usuario.nombre, email: usuario.email });
    mostrarToast("Sesión iniciada");
  }

  cerrarAuth();
}

function iniciarSesion(datos) {
  sesion = datos;
  guardar("libreria_sesion", sesion);
  pintarSesion();
}

function cerrarSesion() {
  sesion = null;
  guardar("libreria_sesion", null);
  pintarSesion();
  document.getElementById("menuUsuario").classList.remove("abierto");
  mostrarToast("Sesión cerrada");
}

function pintarSesion() {
  const btnLogin = document.getElementById("btnLogin");
  const btnRegistro = document.getElementById("btnRegistro");
  const btnUsuario = document.getElementById("btnUsuario");
  const menuNombre = document.getElementById("menuNombre");

  if (sesion) {
    btnLogin.style.display = "none";
    btnRegistro.style.display = "none";
    btnUsuario.style.display = "grid";
    menuNombre.textContent = sesion.nombre;
  } else {
    btnLogin.style.display = "inline-block";
    btnRegistro.style.display = "inline-block";
    btnUsuario.style.display = "none";
  }
}

document.getElementById("btnUsuario").addEventListener("click", e => {
  e.stopPropagation();
  document.getElementById("menuUsuario").classList.toggle("abierto");
});

document.addEventListener("click", () => {
  document.getElementById("menuUsuario").classList.remove("abierto");
});

// ---------- HISTORIAL ----------
function abrirHistorial() {
  document.getElementById("menuUsuario").classList.remove("abierto");
  if (!sesion) {
    abrirAuth("login");
    return;
  }

  const cuerpo = document.getElementById("historialCuerpo");
  const misCompras = historial.filter(c => c.email === sesion.email);

  if (misCompras.length === 0) {
    cuerpo.innerHTML = `
      <div class="vacio-panel">
        <div class="pato-vacio">🦆</div>
        <p>Aún no tienes compras registradas.</p>
      </div>`;
  } else {
    cuerpo.innerHTML = misCompras.map(c => {
      const fecha = new Date(c.fecha).toLocaleDateString("es-MX", {
        day: "2-digit", month: "long", year: "numeric"
      });
      const detalle = c.libros
        .map(l => `${l.cantidad} × ${escapar(l.titulo)}`)
        .join("<br>");
      return `
        <div class="item-compra">
          <div class="item-compra-top">
            <strong>${c.folio}</strong>
            <span>${fecha}</span>
          </div>
          <div class="item-compra-libros">${detalle}</div>
          <div class="item-compra-total">Total: ${dinero(c.total)}</div>
        </div>`;
    }).join("");
  }

  document.getElementById("overlayHistorial").classList.add("abierto");
}

function cerrarHistorial() {
  document.getElementById("overlayHistorial").classList.remove("abierto");
}

// ---------- TOAST ----------
let temporizadorToast;
function mostrarToast(mensaje) {
  const toast = document.getElementById("toast");
  toast.textContent = mensaje;
  toast.classList.add("visible");
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.remove("visible"), 2200);
}

// ---------- CIERRE DE OVERLAYS ----------
document.querySelectorAll(".overlay").forEach(overlay => {
  overlay.addEventListener("click", e => {
    if (e.target === overlay) overlay.classList.remove("abierto");
  });
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    document.querySelectorAll(".overlay.abierto").forEach(o => o.classList.remove("abierto"));
  }
});

document.getElementById("btnCarrito").addEventListener("click", abrirCarrito);

// ---------- ARRANQUE ----------
renderCatalogo();
actualizarContador();
pintarSesion();
