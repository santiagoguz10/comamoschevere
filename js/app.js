(() => {
  "use strict";
  const C = window.CONFIG;
  const MENU = window.MENU;
  const $ = (s, r = document) => r.querySelector(s);
  const money = (n) => "$" + Math.round(n).toLocaleString("es-CO");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Estado del carrito (se guarda en el navegador) ----------
  const CART_KEY = "hpd_cart_v1";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
  const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  // ---------- Navegación por secciones (#/categoria) ----------
  const catPrices = (cat) => (cat.tipo === "pizza" ? cat.tamanos : cat.items).map((x) => x.precio);
  const catCount = (cat) => (cat.tipo === "pizza" ? cat.sabores.length : cat.items.length);

  function renderNav(activeId) {
    $("#cats").innerHTML =
      `<a href="#/" class="${activeId ? "" : "is-active"}">Inicio</a>` +
      MENU.map((c) => `<a href="#/${c.id}" class="${c.id === activeId ? "is-active" : ""}">${esc(c.nombre)}</a>`).join("");
    $("#cats .is-active")?.scrollIntoView({ block: "nearest", inline: "center" });
  }

  function renderHome() {
    $("#menu").innerHTML = `
      <p class="home__lead">¿Qué se te antoja hoy?</p>
      <div class="tiles">
        ${MENU.map((cat) => `
          <a class="tile" href="#/${cat.id}">
            <span class="tile__name">${esc(cat.nombre)}</span>
            <span class="tile__meta">${catCount(cat)} ${catCount(cat) === 1 ? "opción" : "opciones"} · desde ${money(Math.min(...catPrices(cat)))}</span>
          </a>`).join("")}
      </div>`;
  }

  function renderCategory(cat) {
    const i = MENU.indexOf(cat);
    const prev = MENU[i - 1], next = MENU[i + 1];
    $("#menu").innerHTML = `
      <a class="back" href="#/">← Ver todo el menú</a>
      ${renderSection(cat)}
      <nav class="pager" aria-label="Otras secciones">
        ${prev ? `<a href="#/${prev.id}">← ${esc(prev.nombre)}</a>` : "<span></span>"}
        ${next ? `<a href="#/${next.id}" class="pager__next">${esc(next.nombre)} →</a>` : ""}
      </nav>`;
  }

  function route() {
    const id = location.hash.replace(/^#\/?/, "");
    const cat = MENU.find((c) => c.id === id);
    document.body.dataset.view = cat ? "cat" : "home";
    renderNav(cat?.id);
    if (cat) {
      renderCategory(cat);
      document.title = `${cat.nombre} · ${C.nombre}`;
    } else {
      renderHome();
      document.title = `${C.nombre} · Menú y pedidos`;
    }
    window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", route);

  function renderSection(cat) {
      let body;
      if (cat.tipo === "pizza") {
        body = `
          <div class="sizes">${cat.tamanos.map((t) => `<div class="size"><small>${esc(t.nombre)}</small><b>${money(t.precio)}</b><span>hasta ${t.maxSabores} sabores</span></div>`).join("")}</div>
          <button class="btn btn--primary build" data-cat="${cat.id}" data-i="-1">Arma tu pizza</button>
          <p class="group-label sabores-title">Sabores</p>
          ${cat.sabores.map((s, i) => `
            <div class="item">
              <div class="item__head"><span class="item__name">${esc(s.nombre)}</span></div>
              <p class="item__desc">${esc(s.desc)}</p>
              <button class="add" data-cat="${cat.id}" data-i="${i}" aria-label="Armar pizza con ${esc(s.nombre)}">+</button>
            </div>`).join("")}`;
      } else {
        body = cat.items.map((it, i) => `
          <div class="item">
            <div class="item__head">
              <span class="item__name">${esc(it.nombre)}</span><span class="item__dots"></span><span class="item__price">${money(it.precio)}</span>
            </div>
            ${it.desc ? `<p class="item__desc">${esc(it.desc)}</p>` : ""}
            <button class="add" data-cat="${cat.id}" data-i="${i}" aria-label="Agregar ${esc(cat.nombre)} ${esc(it.nombre)}">+</button>
          </div>`).join("");
      }
      return `
        <section class="cat${cat.compacto ? " cat--compact" : ""}" id="${cat.id}">
          <div class="banner"><h2>${esc(cat.nombre)}</h2></div>
          ${cat.nota ? `<p class="cat__note">${esc(cat.nota)}</p>` : ""}
          ${body}
        </section>`;
  }

  // ---------- Modal de opciones ----------
  const optDialog = $("#opt-dialog");
  let pending = null; // { cat, item, qty }

  function openOptions(cat, idx) {
    const isPizza = cat.tipo === "pizza";
    const item = isPizza ? (cat.sabores[idx] || null) : cat.items[idx];
    if (isPizza) return openPizza(cat, item);
    // Todos los productos abren la confirmación con notas opcionales
    pending = { cat, item, qty: 1 };
    $("#opt-title").textContent = isPizza ? `Pizza ${item.nombre}` : `${singular(cat)} ${item.nombre}`;
    $("#opt-desc").textContent = item.desc || "";
    $("#opt-note").value = "";
    $("#opt-qty").textContent = "1";

    let html = "";
    if (item.variantes) {
      html += `<p class="group-label">Elige</p><div class="choices choices--2">` +
        item.variantes.map((v, i) => `<label class="choice"><input type="radio" name="var" value="${esc(v)}" ${i === 0 ? "checked" : ""}/><span>${esc(v)}</span></label>`).join("") +
        `</div>`;
    }
    if (cat.combo) {
      html += `<p class="group-label">¿Lo quieres en combo?</p><div class="choices choices--2">
        <label class="choice"><input type="radio" name="combo" value="0" checked/><span>Sola</span></label>
        <label class="choice"><input type="radio" name="combo" value="1"/><span>En combo <em>+${money(C.costoCombo)}</em></span></label>
      </div>`;
    }
    $("#opt-fields").innerHTML = html;
    renderChips(cat.compacto ? [] : noteSuggestions(item.desc));
    updateOptButton();
    optDialog.showModal();
  }

  // Sugerencias rápidas de notas ("Sin cebolla", "Sin queso"...) según los ingredientes del plato
  const INGREDIENTES = ["cebolla", "queso", "tomate", "lechuga", "papa ripio", "tocineta", "jamón", "huevo de codorniz", "pico de gallo", "maíz", "champiñón", "piña", "chorizo", "salsa BBQ", "salsa de aguacate", "nachos"];
  function noteSuggestions(desc = "") {
    const d = desc.toLowerCase();
    const found = INGREDIENTES.filter((x) => d.includes(x.toLowerCase().replace("champiñón", "champiñ")));
    return [...found.map((x) => "Sin " + x), "Sin salsas"].slice(0, 9);
  }

  function renderChips(list) {
    $("#opt-chips").innerHTML = list.map((t) => `<button type="button" class="chip" data-chip="${esc(t)}">${esc(t)}</button>`).join("");
    $("#opt-chips").hidden = list.length === 0;
  }

  function noteParts() {
    return $("#opt-note").value.split(",").map((x) => x.trim()).filter(Boolean);
  }
  function syncChips() {
    const parts = noteParts().map((x) => x.toLowerCase());
    document.querySelectorAll("#opt-chips .chip").forEach((c) =>
      c.classList.toggle("is-on", parts.includes(c.dataset.chip.toLowerCase()))
    );
  }
  $("#opt-chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const t = c.dataset.chip;
    let parts = noteParts();
    const i = parts.findIndex((x) => x.toLowerCase() === t.toLowerCase());
    if (i >= 0) parts.splice(i, 1); else parts.push(t);
    $("#opt-note").value = parts.join(", ").slice(0, 120);
    syncChips();
  });
  $("#opt-note").addEventListener("input", syncChips);
  // Enter en la nota confirma el producto (en vez de cerrar la ventana)
  $("#opt-note").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); if (!$("#opt-add").disabled) $("#opt-add").click(); }
  });

  // Pizza: se elige un tamaño y hasta N sabores según el tamaño
  function openPizza(cat, sabor) {
    pending = { cat, item: null, qty: 1, sabores: sabor ? [sabor.nombre] : [] };
    $("#opt-title").textContent = "Arma tu pizza";
    renderChips([]);
    $("#opt-desc").textContent = "Elige el tamaño y los sabores. " + cat.nota + ".";
    $("#opt-note").value = "";
    $("#opt-qty").textContent = "1";
    $("#opt-fields").innerHTML =
      `<p class="group-label">Tamaño</p><div class="choices choices--2">` +
      cat.tamanos.map((t, i) => `<label class="choice"><input type="radio" name="tam" value="${i}" ${i === 0 ? "checked" : ""}/><span>${esc(t.nombre)} <em>${money(t.precio)}</em><small>hasta ${t.maxSabores} sabores</small></span></label>`).join("") +
      `</div>
      <p class="group-label">Sabores <b id="sab-count"></b></p>
      <div class="choices choices--2 sabores">` +
      cat.sabores.map((s) => `<label class="choice"><input type="checkbox" name="sab" value="${esc(s.nombre)}" ${pending.sabores.includes(s.nombre) ? "checked" : ""}/><span>${esc(s.nombre)}<small>${esc(s.desc)}</small></span></label>`).join("") +
      `</div>`;
    syncPizza();
    optDialog.showModal();
  }

  function pizzaSize() {
    return pending.cat.tamanos[+$("#opt-form").tam.value];
  }

  function syncPizza(changed) {
    const max = pizzaSize().maxSabores;
    if (changed?.name === "sab") {
      const v = changed.value;
      pending.sabores = pending.sabores.filter((x) => x !== v);
      if (changed.checked) pending.sabores.push(v);
    }
    // Si el tamaño nuevo admite menos sabores, se quitan los últimos elegidos
    if (pending.sabores.length > max) pending.sabores = pending.sabores.slice(0, max);
    const n = pending.sabores.length;
    document.querySelectorAll('#opt-form input[name="sab"]').forEach((cb) => {
      cb.checked = pending.sabores.includes(cb.value);
      cb.disabled = !cb.checked && n >= max;
    });
    $("#sab-count").textContent = `${n}/${max}`;
    $("#sab-count").classList.toggle("is-full", n === max);
  }

  function currentOptions() {
    const { cat, item } = pending;
    const f = $("#opt-form");
    if (cat.tipo === "pizza") {
      const t = pizzaSize();
      // Sabores en el orden de la carta para que el mismo pedido se agrupe igual
      const sab = cat.sabores.map((s) => s.nombre).filter((x) => pending.sabores.includes(x));
      return { nombre: `Pizza ${t.nombre}`, precio: t.precio, opciones: sab.length ? [`${sab.length === 1 ? "Sabor" : "Sabores"}: ${sab.join(", ")}`] : [] };
    }
    let precio = item.precio || 0;
    const opciones = [];
    if (item.variantes) opciones.push(f.var.value);
    if (cat.combo && f.combo.value === "1") {
      precio += C.costoCombo;
      opciones.push("En combo");
    }
    return { nombre: `${singular(cat)} ${item.nombre}`, precio, opciones };
  }

  function updateOptButton() {
    const { precio } = currentOptions();
    const btn = $("#opt-add");
    const sinSabor = pending.cat.tipo === "pizza" && pending.sabores.length === 0;
    btn.disabled = sinSabor;
    btn.textContent = sinSabor ? "Elige al menos 1 sabor" : `Agregar al pedido · ${money(precio * pending.qty)}`;
  }

  $("#opt-form").addEventListener("change", (e) => {
    if (pending?.cat.tipo === "pizza") syncPizza(e.target);
    updateOptButton();
  });
  $("#opt-form").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    pending.qty = Math.max(1, Math.min(50, pending.qty + +b.dataset.q));
    $("#opt-qty").textContent = pending.qty;
    updateOptButton();
  });
  optDialog.addEventListener("close", () => {
    if (optDialog.returnValue === "add" && pending) {
      const { nombre, precio, opciones } = currentOptions();
      addToCart({ nombre, precio, opciones, nota: $("#opt-note").value.trim() }, pending.qty);
    }
    pending = null;
    optDialog.returnValue = "";
  });
  // Cerrar al tocar el fondo
  [optDialog, $("#cart-dialog")].forEach((d) =>
    d.addEventListener("click", (e) => { if (e.target === d) d.close("cancel"); })
  );

  function singular(cat) {
    const map = { hamburguesas: "Hamburguesa", salchipapas: "Salchipapa", dorilocos: "Doriloco", choripanes: "Choripán", perros: "Perro", mazorcada: "Mazorcada", burrito: "Burrito", tortilla: "Tortilla", lasagna: "Lasaña", costillas: "", adicionales: "Adicional:" };
    return (map[cat.id] ?? cat.nombre).trim();
  }

  // ---------- Precios al día ----------
  // El carrito queda guardado en el navegador: al abrir la página se compara con la carta
  // actual para no cobrar precios viejos ni pedir platos que ya no existen.
  function currentPrice(line) {
    for (const cat of MENU) {
      if (cat.tipo === "pizza") {
        const t = cat.tamanos.find((x) => `Pizza ${x.nombre}` === line.nombre);
        if (t) return t.precio;
        continue;
      }
      const it = cat.items.find((x) => `${singular(cat)} ${x.nombre}`.trim() === line.nombre);
      if (it) return it.precio + (cat.combo && line.opciones.includes("En combo") ? C.costoCombo : 0);
    }
    return null;
  }

  function refreshPrices() {
    const cambios = [];
    cart = cart.filter((l) => {
      const precio = currentPrice(l);
      if (precio === null) {
        cambios.push(`${l.nombre}: ya no está disponible y se quitó del pedido`);
        return false;
      }
      if (precio !== l.precio) {
        cambios.push(`${l.nombre}: antes ${money(l.precio)}, ahora ${money(precio)}`);
        l.precio = precio;
      }
      return true;
    });
    if (!cambios.length) return;
    saveCart();
    $("#cart-changes").innerHTML =
      `<strong>La carta cambió desde tu última visita</strong><ul>${cambios.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`;
    $("#cart-changes").hidden = false;
  }

  // ---------- Carrito ----------
  function addToCart(line, qty) {
    line.nombre = line.nombre.trim();
    const key = [line.nombre, ...line.opciones, line.nota].join("|");
    const found = cart.find((l) => l.key === key);
    if (found) found.qty += qty;
    else cart.push({ ...line, key, qty });
    saveCart();
    renderCart();
    toast(`✓ ${qty > 1 ? qty + " x " : ""}${line.nombre} agregado al pedido`);
    const bar = $("#cartbar");
    bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump");
  }

  const subtotal = () => cart.reduce((s, l) => s + l.precio * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);

  function renderCart() {
    const n = count();
    $("#cartbar").hidden = n === 0;
    $("#cartbar-count").textContent = n;
    $("#cartbar-total").textContent = money(subtotal());
    $("#cart-subtotal").textContent = money(subtotal());
    $("#cart-empty").hidden = n > 0;
    $("#checkout").hidden = n === 0;
    $("#cart-list").innerHTML = cart.map((l, i) => `
      <li>
        <span class="cart__name">${esc(l.nombre)}</span>
        <span class="cart__price">${money(l.precio * l.qty)}</span>
        <span class="cart__meta">${esc([...l.opciones, l.nota && `“${l.nota}”`].filter(Boolean).join(" · ") || money(l.precio) + " c/u")}</span>
        <div class="qty">
          <button type="button" data-line="${i}" data-d="-1" aria-label="Quitar uno">${l.qty === 1 ? "✕" : "−"}</button>
          <output>${l.qty}</output>
          <button type="button" data-line="${i}" data-d="1" aria-label="Agregar uno">+</button>
        </div>
      </li>`).join("");
  }

  $("#cart-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-line]");
    if (!b) return;
    const l = cart[+b.dataset.line];
    l.qty += +b.dataset.d;
    if (l.qty <= 0) cart.splice(+b.dataset.line, 1);
    saveCart();
    renderCart();
    if (!cart.length) $("#cart-dialog").close();
  });

  $("#menu").addEventListener("click", (e) => {
    const b = e.target.closest(".add, .build");
    if (!b) return;
    openOptions(MENU.find((c) => c.id === b.dataset.cat), +b.dataset.i);
  });

  $("#cartbar").addEventListener("click", () => $("#cart-dialog").showModal());
  $("#cart-close").addEventListener("click", () => $("#cart-dialog").close());

  // ---------- Checkout ----------
  const form = $("#checkout");
  $("#pago").innerHTML = C.metodosPago.map((m) => `<option>${esc(m)}</option>`).join("");
  $("#fine-print").textContent =
    `El domicilio tiene costo adicional según la ubicación y cada envase plástico para llevar cuesta ${money(C.costoEnvase)}. El valor final te lo confirmamos por WhatsApp.`;

  // Recordar datos del cliente para la próxima vez
  const CUSTOMER_KEY = "hpd_customer_v1";
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY)) || {};
    ["nombre", "telefono", "direccion", "barrio"].forEach((k) => saved[k] && (form[k].value = saved[k]));
  } catch {}

  function toggleAddress() {
    const delivery = form.entrega.value === "Domicilio";
    $("#addr-fields").hidden = !delivery;
    form.direccion.required = delivery;
  }
  form.addEventListener("change", (e) => { if (e.target.name === "entrega") toggleAddress(); });
  toggleAddress();

  // ---------- Pedido por confirmar ----------
  // La página no puede saber si el cliente envió el mensaje en WhatsApp. Por eso el carrito
  // se conserva hasta que él confirme que lo envió.
  const PENDING_KEY = "hpd_pending_v1";
  let sent = null; // { id, firma, subtotal, waUrl, datos, preguntar }
  try { sent = JSON.parse(localStorage.getItem(PENDING_KEY)); } catch {}
  const saveSent = () => sent ? localStorage.setItem(PENDING_KEY, JSON.stringify(sent)) : localStorage.removeItem(PENDING_KEY);
  const sentDialog = $("#sent-dialog");

  function askSent() {
    if (!sent?.preguntar || sentDialog.open) return;
    $("#sent-id").textContent = sent.id;
    // Si los precios cambiaron, el mensaje ya escrito no sirve: hay que revisar el pedido
    $("#sent-retry").hidden = subtotal() !== sent.subtotal;
    sentDialog.returnValue = "";
    sentDialog.showModal();
  }

  $("#sent-retry").addEventListener("click", () => { window.location.href = sent.waUrl; });
  sentDialog.addEventListener("close", () => {
    if (sentDialog.returnValue === "yes") {
      sent = null;
      saveSent();
      cart = [];
      saveCart();
      renderCart();
      form.notas.value = "";
      $("#cart-changes").hidden = true;
      toast("¡Gracias por tu pedido!");
      return;
    }
    // Volver al pedido: el carrito sigue intacto
    sent.preguntar = false;
    saveSent();
    if (cart.length) $("#cart-dialog").showModal();
  });

  function orderId() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `${C.prefijoPedido}-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${rand}`;
  }

  function buildMessage(o) {
    const lines = [];
    lines.push(`*Nuevo pedido ${o.id}*`);
    lines.push(`${C.nombre}`);
    lines.push("");
    o.items.forEach((l) => {
      lines.push(`• ${l.qty} x ${l.nombre} — ${money(l.precio * l.qty)}`);
      const extra = [...l.opciones, l.nota && `Nota: ${l.nota}`].filter(Boolean).join(" · ");
      if (extra) lines.push(`   _${extra}_`);
    });
    lines.push("");
    lines.push(`*Subtotal: ${money(o.subtotal)}*`);
    lines.push("");
    lines.push(`*Cliente:* ${o.nombre}`);
    lines.push(`*Celular:* ${o.telefono}`);
    lines.push(`*Entrega:* ${o.entrega}`);
    if (o.entrega === "Domicilio") {
      lines.push(`*Dirección:* ${o.direccion}${o.barrio ? ", " + o.barrio : ""}`);
    }
    lines.push(`*Pago:* ${o.pago}`);
    if (o.notas) lines.push(`*Notas:* ${o.notas}`);
    lines.push("");
    lines.push("_Domicilio y envases se suman al confirmar._");
    return lines.join("\n");
  }

  // Envía el pedido a Google Sheets (traza). No bloquea si falla.
  function logOrder(order) {
    if (!C.sheetsUrl) return Promise.resolve();
    const payload = {
      ...order,
      items: order.items.map((l) => ({ qty: l.qty, nombre: l.nombre, opciones: l.opciones, nota: l.nota, precio: l.precio })),
      pagina: location.href,
    };
    return fetch(C.sheetsUrl, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#form-error");
    err.textContent = "";
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach((k) => (data[k] = String(data[k]).trim()));

    if (!cart.length) return (err.textContent = "Tu pedido está vacío.");
    if (!data.nombre) return (err.textContent = "Escribe tu nombre."), form.nombre.focus();
    if (data.telefono.replace(/\D/g, "").length < 7) return (err.textContent = "Escribe un celular válido."), form.telefono.focus();
    if (data.entrega === "Domicilio" && !data.direccion) return (err.textContent = "Escribe la dirección de entrega."), form.direccion.focus();

    // Mismo pedido reenviado sin cambios: conserva el número y no se registra otra vez
    const firma = JSON.stringify([data, cart]);
    const repetido = sent?.firma === firma;

    const order = {
      id: repetido ? sent.id : orderId(),
      fecha: new Date().toISOString(),
      ...data,
      items: cart.map((l) => ({ ...l })),
      subtotal: subtotal(),
    };
    if (order.entrega !== "Domicilio") { order.direccion = ""; order.barrio = ""; }

    localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ nombre: data.nombre, telefono: data.telefono, direccion: data.direccion, barrio: data.barrio }));

    const waUrl = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(buildMessage(order))}`;
    const btn = $("#send");
    btn.disabled = true;

    // Registrar (máx. 1.5 s de espera) y luego abrir WhatsApp
    if (!repetido) await Promise.race([logOrder(order), new Promise((r) => setTimeout(r, 1500))]);

    sent = { id: order.id, firma, subtotal: order.subtotal, waUrl, datos: data, preguntar: true };
    saveSent();
    btn.disabled = false;
    $("#cart-dialog").close();
    askSent();
    window.location.href = waUrl;
  });

  // ---------- Utilidades ----------
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  route();
  refreshPrices();
  renderCart();
  if (sent && cart.length) {
    ["entrega", "pago", "notas"].forEach((k) => { if (sent.datos[k]) form[k].value = sent.datos[k]; });
    toggleAddress();
    askSent();
  } else if (sent) {
    sent = null;
    saveSent();
  }
  if (!$("#cart-changes").hidden && !sentDialog.open) toast("Actualizamos los precios de tu pedido");
})();
