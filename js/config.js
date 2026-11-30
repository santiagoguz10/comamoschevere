// =============================================================
//  CONFIGURACIÓN DEL NEGOCIO  — edita solo este archivo
// =============================================================
window.CONFIG = {
  nombre: "Comamos Chevere",
  eslogan: "¡¡¡Sabores que enamoran!!!",

  // Número de WhatsApp que recibe los pedidos.
  // Formato internacional SIN "+", espacios ni guiones. Ej: Colombia 57 + 3001234567
  whatsapp: "573112079450",

  // URL del Web App de Google Apps Script (ver README → "Traza de pedidos").
  // Déjalo vacío ("") para desactivar el registro en Google Sheets.
  sheetsUrl: "https://script.google.com/macros/s/AKfycbwMdM675uNZpotzC91-nrXcqD7YGNaHEyp03LWKCTPYOsv--LT964Bl1oyqoMUDb6e_WQ/exec",

  // Prefijo del número de pedido (ej: CC-251130-4821)
  prefijoPedido: "CC",

  costoCombo: 5500,      // "Lleva cualquier hamburguesa en combo por $5.500 adicionales"
  costoEnvase: 600,      // "Todo envase plástico para llevar tiene un costo adicional de $600"

  metodosPago: ["Efectivo", "Nequi", "Daviplata", "Transferencia"],
};
