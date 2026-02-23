// carrito.js
import { cargarProductos } from "./productos.js";
import { mostrarNotificacion } from "./notificaciones.js";

// Burfor's Steak WHATSAPP NUMBER
const WHATSAPP_NUMBER = "50672047787";
//const WHATSAPP_NUMBER = "50687733663";


//TARIFAS DE ENVIO
const TARIFAS_ENVIO = {
  pozos: 1000,
  santa_ana: 1500,
  escazu: 1800,
  lindora: 1000
};

// ====== Estado / Storage ======
export function getCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}
function saveCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// ====== Mutaciones ======
export async function addProducto(id) {
  const lista = await cargarProductos();
  const producto = lista.find(p => p.id === id);
  if (!producto) return;

  if ((producto.extras && producto.extras.length) || (producto.removibles && producto.removibles.length)) {
    abrirModalExtras(producto);
  } else {
    //sin extras
    agregarDirecto(producto);
  }
}

//AGREGAR PRODUCTO DIRECTO
function agregarDirecto(producto) {
  const carrito = getCarrito();
  const existente = carrito.find(p => p.id === producto.id);

  if (existente) {
    existente.cantidad = (existente.cantidad || 1) + 1;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }
  saveCarrito(carrito);
  renderCarrito();
  mostrarNotificacion("Producto añadido al carrito ✅");
}

//GUARDAR LAS EXTRAS
function guardarConExtras(producto, seleccion) {
  const carrito = getCarrito();

  // Nota: al llevar extras, tratamos cada "configuración" como línea independiente
  carrito.push({
    ...producto,
    extrasSeleccionados: seleccion.extras || [],
    removidos: seleccion.removidos || [],
    cantidad: 1
  });

  saveCarrito(carrito);
  cerrarModal();
  mostrarNotificacion("Producto añadido al carrito ✅");
  renderCarrito();
}

// ====== MODAL DE EXTRAS ======
function abrirModalExtras(producto) {
  const modal = document.getElementById("extrasModal");
  const title = document.getElementById("modal-title");
  const container = document.getElementById("extras-container");
  if (!modal || !title || !container) {
    // Si estás en carrito.html (sin modal), agrega directo
    agregarDirecto(producto);
    return;
  }

  // Guardamos el producto activo para confirmación
  window.productoActual = producto;

  title.textContent = producto.nombre;
  container.innerHTML = "";

  //Variantes (radio) - si existen
  if (producto.variantes && producto.variantes.length) {
    container.innerHTML += `<h4>Elegí tu tipo</h4>`;

    producto.variantes.forEach((v, idx) => {
      container.innerHTML += `
      <label style="display:block;margin:.25rem 0;">
        <input type="radio" name="variante" data-variante="${v.nombre}" data-precio="${v.precio}" ${idx === 0 ? "checked" : ""}>
        ${v.nombre} (₡${v.precio})
      </label>`;
    });
  }
  if (producto.extras && producto.extras.length) {
    container.innerHTML += `<h4>Extras</h4>`;
    producto.extras.forEach(x => {
      container.innerHTML += `
        <label style="display:block;margin:.25rem 0;">
          <input type="checkbox" data-extra="${x.nombre}" data-precio="${x.precio}">
          ${x.nombre} (+₡${x.precio})
        </label>`;
    });
  }

  if (producto.removibles && producto.removibles.length) {
    container.innerHTML += `<h4>Quitar</h4>`;
    producto.removibles.forEach(x => {
      container.innerHTML += `
        <label style="display:block;margin:.25rem 0;">
          <input type="checkbox" data-remove="${x}">
          Sin ${x}
        </label>`;
    });
  }

  modal.classList.remove("hidden");
}

//CIERRA EL MODAL
function cerrarModal() {
  const modal = document.getElementById("extrasModal");
  if (modal) modal.classList.add("hidden");
}

// Listener del botón confirmar extras (solo si existe en esta página)
const btnConfirm = document.getElementById("confirm-extras");
if (btnConfirm) {
  btnConfirm.addEventListener("click", () => {
    const modal = document.getElementById("extrasModal");
    if (!modal) return;

    // 🔥 Capturar variante y actualizar productoActual directamente
    const varianteSeleccionada = modal.querySelector('input[name="variante"]:checked');
    if (varianteSeleccionada) {
      window.productoActual.variante = varianteSeleccionada.dataset.variante;
      window.productoActual.precio = Number(varianteSeleccionada.dataset.precio);
    }

    const extras = [...modal.querySelectorAll("[data-extra]:checked")].map(x => ({
      nombre: x.dataset.extra,
      precio: Number(x.dataset.precio)
    }));

    const removidos = [...modal.querySelectorAll("[data-remove]:checked")].map(x => x.dataset.remove);

    guardarConExtras(window.productoActual, { extras, removidos });
  });
}

/*const btnConfirm = document.getElementById("confirm-extras");
if (btnConfirm) {
  btnConfirm.addEventListener("click", () => {
    const modal = document.getElementById("extrasModal");
    if (!modal) return;

    //1) Capturar VARIANTE (si existe)
    const varianteSeleccionada = modal.querySelector('input[name="variante"]:checked');
    const variante = varianteSeleccionada ? varianteSeleccionada.dataset.variante : null;
    const precioVariante = varianteSeleccionada ? Number(varianteSeleccionada.dataset.precio) : null;

    //2) Capturar EXTRAS
    const extras = [...modal.querySelectorAll("[data-extra]:checked")].map(x => ({
      nombre: x.dataset.extra,
      precio: Number(x.dataset.precio)
    }));

    //3) Capturar REMOVIDOS
    const removidos = [...modal.querySelectorAll("[data-remove]:checked")].map(x => x.dataset.remove);

    //4) Guardar con extras + removidos + variante
    guardarConExtras(window.productoActual, {
      extras,
      removidos,
      variante,
      precioVariante
    });
  });
}*/

// ====== Render ======
export function renderCarrito() {
  const carrito = getCarrito();
  const cartCount = document.getElementById("cartCount");
  const contenedor = document.querySelector(".cart-items");

  //BOTÓN FLOTANTE
  const floatingBtn = document.getElementById("floating-cart-btn");
  const floatCount = document.getElementById("float-count");

  if (floatingBtn) {
    if (carrito.length > 0) {
      floatingBtn.classList.remove("hidden");
      if (floatCount) floatCount.textContent = carrito.length;
    } else {
      floatingBtn.classList.add("hidden");
    }
  }

  // contador
  if (cartCount) cartCount.textContent = carrito.length;

  // Si no hay contenedor (por ejemplo, en index sin la sección), termina
  if (!contenedor) return;

  // Carrito vacío
  if (carrito.length === 0) {
    contenedor.innerHTML = `<p class="carrito-vacio">Tu carrito está vacío</p>`;
    calcularTotal();
    return;
  }

  contenedor.innerHTML = "";

  carrito.forEach((p, index) => {
    const item = document.createElement("div");
    item.classList.add("cart-item");

    // Subtotal de línea = (precio base + extras) * cantidad
    const extrasTotal = p.extrasSeleccionados?.reduce((s, e) => s + e.precio, 0) || 0;
    const subtotal = (p.precio + extrasTotal) * p.cantidad;

    item.innerHTML = `
      <div class="cart-line">
        <img src="${p.imagen}" class="cart-img" alt="${p.nombre}"/>

        <div class="cart-info">
          <p class="cart-name">${p.nombre}</p>

          ${p.extrasSeleccionados && p.extrasSeleccionados.length ? `
            <small class="cart-extras">Extras: ${p.extrasSeleccionados.map(e => e.nombre).join(", ")}</small>
          ` : ""}

          ${p.removidos && p.removidos.length ? `
            <small class="cart-removidos">Sin: ${p.removidos.join(", ")}</small>
          ` : ""}

          <div class="qty-controls">
            <button class="qty-minus" data-index="${index}">−</button>
            <span class="qty">${p.cantidad}</span>
            <button class="qty-plus" data-index="${index}">+</button>
          </div>
        </div>

        <p class="cart-subtotal">₡${subtotal}</p>

        <button class="btn btn-remove" data-index="${index}">✕</button>
      </div>
    `;

    contenedor.appendChild(item);
  });

  calcularTotal();
}

//TOTAL DEL CARRITO
export function calcularTotal() {

  const carrito = getCarrito();
  const selectEntrega = document.getElementById("tipo-entrega");
  if (!selectEntrega) return;

  //POR ZONA
  const tipoEntrega = selectEntrega.value;
  const selectZona = document.getElementById("zonaEntrega");
  const zonaKey = selectZona ? selectZona.value : null;

  const costoEnvio =
    tipoEntrega === "envio" && zonaKey && TARIFAS_ENVIO[zonaKey]
      ? TARIFAS_ENVIO[zonaKey]
      : 0;

  const subtotal = carrito.reduce((acc, p) => {
    const extrasTotal = p.extrasSeleccionados?.reduce((s, e) => s + e.precio, 0) || 0;
    return acc + (p.precio + extrasTotal) * p.cantidad;
  }, 0);

  const total = subtotal + costoEnvio;

  const costoEnvioEl = document.getElementById("costo-envio");
  const totalPedidoEl = document.getElementById("total-pedido");

  if (costoEnvioEl) costoEnvioEl.textContent = `Costo de envío: ₡${costoEnvio}`;
  if (totalPedidoEl) totalPedidoEl.textContent = `Total: ₡${total}`;
}

// ======INIT DEL CARRITO======
export function initCarrito() {
  renderCarrito();

  const selectEntrega = document.getElementById("tipo-entrega");
  if (selectEntrega) {
    selectEntrega.addEventListener("change", calcularTotal);
  }

  //MANEJO ZONA ENTREGA
  const selectZona = document.getElementById("zonaEntrega");
  const zonaLabel = document.getElementById("zonaLabel");

  function toggleZona() {
    const tipoEntrega = selectEntrega?.value;
    const show = tipoEntrega === "envio";
    if (selectZona) selectZona.style.display = show ? "block" : "none";
    if (zonaLabel) zonaLabel.style.display = show ? "block" : "none";
  }

  if (selectEntrega) {
    selectEntrega.addEventListener("change", () => {
      toggleZona();
      calcularTotal();
    });
  }

  if (selectZona) {
    selectZona.addEventListener("change", calcularTotal);
  }

  // Ejecutar al cargar por si ya está en "envío"
  toggleZona();

  // Delegación de eventos (sumar/restar/eliminar)
  document.addEventListener("click", (e) => {
    // OPERACION PARA RESTAR
    if (e.target.matches(".qty-minus")) {
      const carrito = getCarrito();
      const index = Number(e.target.dataset.index);
      carrito[index].cantidad--;
      if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
      saveCarrito(carrito);
      renderCarrito();
    }

    //OPERACION PARA SUMAR
    if (e.target.matches(".qty-plus")) {
      const carrito = getCarrito();
      const index = Number(e.target.dataset.index);
      carrito[index].cantidad++;
      saveCarrito(carrito);
      renderCarrito();
    }

    //OPERACION PARA ELIMINAR
    if (e.target.matches(".btn.btn-remove")) {
      const index = Number(e.target.getAttribute("data-index"));
      removeProducto(index);
    }
  });

  const floatingBtn = document.getElementById("floating-cart-btn");
  if (floatingBtn) {
    floatingBtn.addEventListener("click", () => {
      window.location.href = "carrito.html";
    });
  }

  const btnConfirmar = document.getElementById("btnConfirmarPedido");
  if (btnConfirmar) {
    btnConfirmar.addEventListener("click", enviarPedidoWhatsApp);
  }
}

//FORM DE ENVIO POR WHATSAPP
//Armado mensaje & envío por WhatsApp
function enviarPedidoWhatsApp() {
  const carrito = getCarrito();
  if (carrito.length === 0) {
    alert("Tu carrito está vacío.");
    return;
  }

  const zonaKey = document.getElementById("zonaEntrega")?.value || "";
  const zonaTexto = zonaKey ? zonaKey.replace("_", " ").toUpperCase() : "";

  const nombre = document.getElementById("nombreCliente").value.trim();
  const direccion = document.getElementById("direccionCliente").value.trim();
  const metodoPago = document.getElementById("metodoPago").value;
  const notas = document.getElementById("notasCliente").value.trim();
  const tipoEntrega = document.getElementById("tipo-entrega").value;

  // Validaciones mínimas
  if (!nombre) {
    alert("Por favor ingresa tu nombre.");
    return;
  }

  if (tipoEntrega === "envio" && !direccion) {
    alert("Por favor ingresa la dirección.");
    return;
  }

  //CONSTRUYE RESUMEN DL PEDIDO
  let mensaje = `*BURF0R'S STEAK*\n`;
  mensaje += `----------------------------\n\n`;

  mensaje += `*Cliente:* ${nombre}\n`;
  mensaje += `*Entrega:* ${tipoEntrega === "envio" ? "Envío a domicilio" : "Retiro en tienda"}\n`;

  if (tipoEntrega === "envio") {
    mensaje += `*Dirección:* ${direccion}\n`;
    if (zonaTexto) mensaje += `*Zona:* ${zonaTexto}\n`;
  }

  mensaje += `*Pago:* ${metodoPago.toUpperCase()}\n\n`;

  mensaje += `*DETALLE DEL PEDIDO*\n`;
  mensaje += `----------------------------\n`;

  let subtotal = 0;

  carrito.forEach(p => {

    const extrasTotal = p.extrasSeleccionados?.reduce((s, e) => s + e.precio, 0) || 0;
    const precioFinal = (p.precio + extrasTotal) * p.cantidad;
    subtotal += precioFinal;

    const nombreLinea = p.variante ? `${p.nombre} (${p.variante})` : p.nombre;

    mensaje += `\n${p.cantidad} x ${nombreLinea}\n`;
    mensaje += `₡${precioFinal}\n`;

    if (p.extrasSeleccionados?.length) {
      mensaje += `Extras:\n`;
      p.extrasSeleccionados.forEach(e => {
        mensaje += `- ${e.nombre} (+₡${e.precio})\n`;
      });
    }

    if (p.removidos?.length) {
      mensaje += `Sin:\n`;
      p.removidos.forEach(r => {
        mensaje += `- ${r}\n`;
      });
    }
  });

  mensaje += `\n----------------------------\n`;
  mensaje += `TOTAL: ₡${subtotal}\n`;



const costoEnvio =
  tipoEntrega === "envio" && TARIFAS_ENVIO[zonaKey]
    ? TARIFAS_ENVIO[zonaKey]
    : 0;

const total = subtotal + costoEnvio;

mensaje += `\nEnvío: ₡${costoEnvio}`;
mensaje += `\nTOTAL: ₡${total}\n`;

if (notas) {
  mensaje += `\nNotas: ${notas}\n`;
}

if (tipoEntrega === "envio" && !zonaKey) {
  alert("Por favor selecciona la zona de entrega.");
  return;
}
//ENVIA A WHATSAPP
const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

window.open(url, "_blank");
}

// ====== Compatibilidad: onclick="removeProducto(i)" ======
window.removeProducto = function removeProducto(index) {
  const carrito = getCarrito();      // tu función existente
  carrito.splice(index, 1);
  saveCarrito(carrito);             // tu función existente
  renderCarrito();                  // tu función existente
};