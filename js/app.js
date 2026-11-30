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

  // ---------- Pintar el menú ----------
  function renderMenu() {
    $("#cats").innerHTML = MENU.map((c) => `<a href="#${c.id}">${esc(c.nombre)}</a>`).join("");

    $("#menu").innerHTML = MENU.map((cat) => {
      let body;
      if (cat.tipo === "pizza") {
        body = `
          <div class="sizes">${cat.tamanos.map((t) => `<div class="size"><small>${esc(t.nombre)}</small><b>${money(t.precio)}</b></div>`).join("")}</div>
          ${cat.sabores.map((s, i) => `
            <div class="item">
              <div class="item__head"><span class="item__name">${esc(s.nombre)}</span></div>
              <p class="item__desc">${esc(s.desc)}</p>
              <button class="add" data-cat="${cat.id}" data-i="${i}" aria-label="Agregar pizza ${esc(s.nombre)}">+</button>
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
    }).join("");
  }

  // Resalta la categoría visible en la barra superior
  function watchCategories() {
    const links = [...document.querySelectorAll(".cats a")];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("is-active", on);
          if (on) a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".cat").forEach((s) => io.observe(s));
  }

  // ---------- Modal de opciones ----------
  const optDialog = $("#opt-dialog");
  let pending = null; // { cat, item, qty }

  function openOptions(cat, idx) {
    const isPizza = cat.tipo === "pizza";
    const item = isPizza ? cat.sabores[idx] : cat.items[idx];
    const needsModal = isPizza || cat.combo || item.variantes;
    if (!needsModal) {
      addToCart({ nombre: `${singular(cat)} ${item.nombre}`, precio: item.precio, opciones: [], nota: "" }, 1);
      return;
    }
    pending = { cat, item, qty: 1 };
    $("#opt-title").textContent = isPizza ? `Pizza ${item.nombre}` : `${singular(cat)} ${item.nombre}`;
    $("#opt-desc").textContent = item.desc || "";
    $("#opt-note").value = "";
    $("#opt-qty").textContent = "1";

    let html = "";
    if (isPizza) {
      html += `<p class="group-label">Tamaño</p><div class="choices choices--2">` +
        cat.tamanos.map((t, i) => `<label class="choice"><input type="radio" name="tam" value="${i}" ${i === 0 ? "checked" : ""}/><span>${esc(t.nombre)} <em>${money(t.precio)}</em></span></label>`).join("") +
        `</div>`;
    }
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
    updateOptButton();
    optDialog.showModal();
  }

  function currentOptions() {
    const { cat, item } = pending;
    const f = $("#opt-form");
    let precio = item.precio || 0;
    const opciones = [];
    if (cat.tipo === "pizza") {
      const t = cat.tamanos[+f.tam.value];
      precio = t.precio;
      opciones.push(t.nombre);
    }
    if (item.variantes) opciones.push(f.var.value);
    if (cat.combo && f.combo.value === "1") {
      precio += C.costoCombo;
      opciones.push("En combo");
    }
    return { precio, opciones };
  }

  function updateOptButton() {
    const { precio } = currentOptions();
    $("#opt-add").textContent = `Agregar · ${money(precio * pending.qty)}`;
  }

  $("#opt-form").addEventListener("change", updateOptButton);
  $("#opt-form").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    pending.qty = Math.max(1, Math.min(50, pending.qty + +b.dataset.q));
    $("#opt-qty").textContent = pending.qty;
    updateOptButton();
  });
  optDialog.addEventListener("close", () => {
    if (optDialog.returnValue === "add" && pending) {
      const { precio, opciones } = currentOptions();
      const nombre = pending.cat.tipo === "pizza" ? `Pizza ${pending.item.nombre}` : `${singular(pending.cat)} ${pending.item.nombre}`;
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

  // ---------- Carrito ----------
  function addToCart(line, qty) {
    line.nombre = line.nombre.trim();
    const key = [line.nombre, ...line.opciones, line.nota].join("|");
    const found = cart.find((l) => l.key === key);
    if (found) found.qty += qty;
    else cart.push({ ...line, key, qty });
    saveCart();
    renderCart();
    toast(`Agregado: ${line.nombre}`);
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
    const b = e.target.closest(".add");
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

    const order = {
      id: orderId(),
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
    await Promise.race([logOrder(order), new Promise((r) => setTimeout(r, 1500))]);

    cart = [];
    saveCart();
    renderCart();
    form.notas.value = "";
    btn.disabled = false;
    $("#cart-dialog").close();
    toast(`Pedido ${order.id} listo. Abriendo WhatsApp…`);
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

  renderMenu();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  watchCategories();
  renderCart();
})();
