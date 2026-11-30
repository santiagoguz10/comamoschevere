// =============================================================
//  CONFIGURACIÓN DEL NEGOCIO  — edita solo este archivo
// =============================================================
window.CONFIG = {
  nombre: "Home Pizza D'Isa",
  eslogan: "¡¡¡Sabores que enamoran!!!",

  // Número de WhatsApp que recibe los pedidos.
  // Formato internacional SIN "+", espacios ni guiones. Ej: Colombia 57 + 3001234567
  whatsapp: "573144412507",

  // URL del Web App de Google Apps Script (ver README → "Traza de pedidos").
  // Déjalo vacío ("") para desactivar el registro en Google Sheets.
  sheetsUrl: "",

  // Prefijo del número de pedido (ej: HP-251130-4821)
  prefijoPedido: "HP",

  costoCombo: 5500,      // "Lleva cualquier hamburguesa en combo por $5.500 adicionales"
  costoEnvase: 600,      // "Todo envase plástico para llevar tiene un costo adicional de $600"

  metodosPago: ["Efectivo", "Nequi", "Daviplata", "Transferencia"],
};
