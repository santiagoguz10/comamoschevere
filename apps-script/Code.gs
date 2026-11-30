/**
 * Traza de pedidos — Home Pizza D'Isa
 * Recibe cada pedido de la página web y lo guarda como una fila en esta hoja de cálculo.
 *
 * Instalación (5 min):
 *  1. Crea una Hoja de cálculo de Google nueva (sheets.new).
 *  2. Menú Extensiones → Apps Script. Borra lo que haya y pega este archivo. Guarda.
 *  3. Implementar → Nueva implementación → Tipo: "Aplicación web".
 *       - Ejecutar como: Yo
 *       - Quién tiene acceso: Cualquier usuario
 *  4. Autoriza los permisos y copia la URL que termina en /exec.
 *  5. Pégala en js/config.js → sheetsUrl.
 */

const SHEET_NAME = "Pedidos";
const HEADERS = [
  "Fecha", "Pedido", "Estado", "Cliente", "Celular", "Entrega",
  "Dirección", "Barrio", "Pago", "Productos", "Unidades", "Subtotal", "Notas",
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#ff2b63").setFontColor("#ffffff");
    // Lista desplegable para el estado del pedido
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["Nuevo", "Confirmado", "En preparación", "Enviado", "Entregado", "Cancelado"], true)
      .build();
    sh.getRange("C2:C").setDataValidation(rule);
  }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const o = JSON.parse(e.postData.contents);
    const productos = (o.items || [])
      .map((l) => {
        const extra = [].concat(l.opciones || [], l.nota ? ["Nota: " + l.nota] : []).join(", ");
        return `${l.qty} x ${l.nombre}${extra ? " (" + extra + ")" : ""}`;
      })
      .join("\n");
    const unidades = (o.items || []).reduce((s, l) => s + Number(l.qty || 0), 0);

    getSheet_().appendRow([
      new Date(),
      clean_(o.id),
      "Nuevo",
      clean_(o.nombre),
      clean_(o.telefono),
      clean_(o.entrega),
      clean_(o.direccion),
      clean_(o.barrio),
      clean_(o.pago),
      clean_(productos),
      unidades,
      Number(o.subtotal) || 0,
      clean_(o.notas),
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Traza de pedidos activa ✅");
}

// Evita que un texto que empiece con = + - @ se interprete como fórmula
function clean_(v) {
  const s = String(v == null ? "" : v).slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
