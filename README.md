# Comamos Chevere — Menú web con pedidos por WhatsApp

Página web del menú del restaurante. El cliente arma su pedido, llena sus datos y lo envía por
WhatsApp al número del negocio. Cada pedido queda registrado en una hoja de Google Sheets.

## ¿Para qué se hizo?

- **Mostrar la carta** con la misma estética del menú impreso (negro, banners rosados, títulos amarillos).
- **Recibir pedidos sin intermediarios**: no hay comisiones de apps de domicilios; el pedido llega
  ordenado y con total al WhatsApp del negocio.
- **Llevar la traza**: cada pedido tiene un número (ej. `CC-251130-4821`) y queda guardado en
  Google Sheets con fecha, cliente, productos, total y un **Estado** editable
  (Nuevo → Confirmado → En preparación → Enviado → Entregado / Cancelado).

## ¿Con qué se hizo? (y por qué)

| Pieza | Tecnología | Por qué |
|---|---|---|
| Página | **HTML + CSS + JavaScript puro** | Sin instalar nada ni compilar. Se edita con cualquier editor y se publica tal cual. Carga rapidísimo en celulares. |
| Pedido | Enlace `wa.me` de WhatsApp | Abre WhatsApp con el mensaje ya escrito; funciona en celular y computador. |
| Traza | **Google Sheets + Apps Script** | Gratis, el dueño ya sabe usar una hoja de cálculo, se puede ver desde el celular y filtrar por fecha/estado. |
| Hosting | **GitHub Pages** | Gratis, con HTTPS, y cada cambio queda versionado. (Alternativas: Netlify o Cloudflare Pages arrastrando la carpeta.) |

> Si más adelante quieres panel de administración, pagos en línea o inventario, el siguiente paso natural
> es **Next.js + Supabase** (también con plan gratuito). Para un menú con pedidos, lo actual es lo más ágil.

## Estructura

```
index.html            Estructura de la página
css/styles.css        Estilos (colores de la carta en :root)
js/config.js          ⚙️  Número de WhatsApp, URL de Google Sheets, métodos de pago, costos
js/menu.js            🍔 Platos, descripciones y precios
js/app.js             Lógica: menú, carrito, formulario, WhatsApp y registro
apps-script/Code.gs   Script que guarda los pedidos en Google Sheets
```

## Tareas comunes

**Cambiar el número de WhatsApp** → `js/config.js`, campo `whatsapp`. Formato internacional sin `+`
ni espacios: `573001234567`.

**Cambiar un precio o un plato** → `js/menu.js`. Cada plato es una línea:
```js
{ nombre: "Sencilla", precio: 9500, desc: "Lechuga, tomate, ..." },
```

**Cambiar colores** → `css/styles.css`, al inicio (`--pink`, `--yellow`, etc.).

## Traza de pedidos (Google Sheets) — 5 minutos

1. Abre **sheets.new** (crea una hoja nueva) y ponle nombre, ej. "Pedidos Comamos Chevere".
2. Menú **Extensiones → Apps Script**. Borra el contenido y pega todo `apps-script/Code.gs`. Guarda (💾).
3. **Implementar → Nueva implementación** → ⚙️ tipo **Aplicación web**:
   - *Ejecutar como*: **Yo**
   - *Quién tiene acceso*: **Cualquier usuario**
4. Autoriza los permisos (Google avisará que la app no está verificada: *Configuración avanzada → Ir a…*;
   es tu propio script).
5. Copia la URL que termina en `/exec` y pégala en `js/config.js` → `sheetsUrl`.
6. Publica de nuevo la página. Haz un pedido de prueba: aparecerá una pestaña **Pedidos** con la fila.

Para seguir un pedido: busca su número (el mismo que llega en el WhatsApp) y cambia la columna **Estado**.

> Si cambias `Code.gs`, usa *Implementar → Administrar implementaciones → Editar → Nueva versión*
> para que la URL siga siendo la misma.

## Probar en tu computador

```bash
python3 -m http.server 5173
```
Abre http://localhost:5173

## Publicar gratis (GitHub Pages)

```bash
git init && git add . && git commit -m "Menú web"
gh repo create comamoschevere --public --source=. --push
gh api repos/{owner}/comamoschevere/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```
En 1–2 minutos queda en `https://<tu-usuario>.github.io/comamoschevere/`.
Para actualizar después de un cambio: `git add . && git commit -m "cambio" && git push`.

**Sin terminal:** entra a https://app.netlify.com/drop y arrastra la carpeta del proyecto.

## Cómo funciona el pedido

1. El cliente toca **+** en un plato (hamburguesas preguntan si va en combo; en pizzas se elige el tamaño y varios sabores: Personal hasta 2, Mediana hasta 3, Familiar y Jumbo hasta 4 — se cambia con `maxSabores` en `js/menu.js`).
2. El carrito se guarda en el navegador (no se pierde si recarga). Al volver a abrir la página,
   los precios se actualizan con la carta y se avisa al cliente si algo cambió.
3. Al enviar: se valida el formulario, se genera el número de pedido, se registra en Google Sheets
   y se abre WhatsApp con el mensaje listo; el cliente solo presiona *Enviar*.
4. Al volver a la página se le pregunta si envió el mensaje. El carrito solo se vacía cuando dice que sí;
   si no, puede abrir WhatsApp de nuevo (con el mismo número de pedido) o modificar el pedido.
5. El domicilio (según ubicación) y los envases ($600 c/u) se confirman por WhatsApp.

**Nota:** la hoja registra el pedido cuando el cliente presiona el botón; si luego no envía el
WhatsApp, la fila queda en estado *Nuevo* sin mensaje — puedes marcarla como *Cancelado*.
