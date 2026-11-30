// =============================================================
//  CARTA — para cambiar precios o platos, edita este archivo.
//  Cada categoría tiene: id, nombre, nota (opcional), opciones (opcional) e items.
//  opciones.combo = true  → permite agregar el combo (+$5.500)
// =============================================================
window.MENU = [
  {
    id: "hamburguesas",
    nombre: "Hamburguesas",
    nota: "Lleva cualquier hamburguesa en combo por $5.500 adicionales",
    combo: true,
    items: [
      { nombre: "Sencilla", precio: 9500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio." },
      { nombre: "Especial", precio: 12000, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta y huevo de codorniz." },
      { nombre: "Super especial chorizo", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta, huevo de codorniz y chorizo a la plancha." },
      { nombre: "Super especial criolla", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta, tajadas de plátano y huevo frito." },
      { nombre: "Super carne desmechada", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, jamón, tocineta, huevo de codorniz y carne desmechada con champiñones." },
      { nombre: "Super pollo desmechado", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta, huevo de codorniz y pollo desmechado con maíz." },
      { nombre: "Super hawaiana", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta, huevo de codorniz y rodaja de piña." },
      { nombre: "Super mexicana", precio: 14500, desc: "Lechuga, tomate, cebolla, carne, queso, papa ripio, jamón, tocineta, huevo de codorniz, carne molida, maíz y pico de gallo." },
    ],
  },
  {
    id: "pizzas",
    nombre: "Pizzas",
    nota: "Personal hasta 2 sabores · Mediana hasta 3 · Familiar y Jumbo hasta 4",
    tipo: "pizza",
    tamanos: [
      { nombre: "Personal", precio: 13000, maxSabores: 2 },
      { nombre: "Mediana", precio: 21000, maxSabores: 3 },
      { nombre: "Familiar", precio: 27000, maxSabores: 4 },
      { nombre: "Jumbo", precio: 55000, maxSabores: 4 },
    ],
    sabores: [
      { nombre: "Hawaiana", desc: "Trozos de piña y jamón" },
      { nombre: "Carnes", desc: "Trozos de chorizo, jamón y salami" },
      { nombre: "Pollo con champiñón", desc: "Pollo y champiñón" },
      { nombre: "Carnes champiñón", desc: "Carne y champiñón" },
      { nombre: "Colombiana", desc: "Carne, chorizo y maíz" },
      { nombre: "Ranchera", desc: "Carne, maíz y salami" },
      { nombre: "Mexicana", desc: "Carne molida, maíz, pico de gallo y pimienta" },
      { nombre: "Napolitana", desc: "Tomate en rodajas, orégano y salami" },
      { nombre: "Vegetales", desc: "Rodajas de tomate, orégano y champiñones" },
      { nombre: "Primavera", desc: "Maíz, jamón y tocineta" },
      { nombre: "Pollo miel mostaza", desc: "Pollo y tocineta" },
      { nombre: "Bolognesa", desc: "Carne molida, chorizo y salami" },
      { nombre: "Chorizo", desc: "Chorizo en rodajas y maíz" },
      { nombre: "Costillas BBQ", desc: "Trozos de costilla ahumada y maíz" },
    ],
    items: [],
  },
  {
    id: "salchipapas",
    nombre: "Salchipapas",
    items: [
      { nombre: "Sencilla", precio: 9000, desc: "Papa francesa, salchicha americana, queso y huevo de codorniz." },
      { nombre: "Americana", precio: 10500, desc: "Papa francesa, salchicha americana, queso, huevo de codorniz y tocineta." },
      { nombre: "Especial", precio: 17000, desc: "Papa francesa, salchicha americana, carne, champiñón, papa ripio, queso, tocineta y huevo de codorniz." },
    ],
  },
  {
    id: "dorilocos",
    nombre: "Dorilocos",
    items: [
      { nombre: "Tradicional", precio: 17000, desc: "Paquete de Doritos con carne, pollo, queso, chorizo, maíz y tocineta, pico de gallo y salsa de aguacate." },
      { nombre: "Ranchero", precio: 17000, desc: "Paquete de Doritos con carne, pollo, queso, chorizo, maíz y chicharrón, pico de gallo y salsa de aguacate." },
    ],
  },
  {
    id: "choripanes",
    nombre: "Choripanes",
    items: [
      { nombre: "Sencillo", precio: 6000, desc: "Pan, cebolla y chorizo santarrosano." },
      { nombre: "Especial", precio: 11000, desc: "Pan, cebolla, papa ripio, chorizo santarrosano y queso." },
      { nombre: "Super especial con carne", precio: 13000, desc: "Pan, cebolla, papa ripio, chorizo santarrosano, queso y carne desmechada con champiñón." },
      { nombre: "Super especial con pollo", precio: 13000, desc: "Pan, cebolla, papa ripio, chorizo santarrosano, queso y pollo desmechado con maíz." },
      { nombre: "Super especial mexicano", precio: 13000, desc: "Pan, cebolla, papa ripio, chorizo santarrosano, queso, carne molida y pico de gallo." },
    ],
  },
  {
    id: "perros",
    nombre: "Perros calientes",
    items: [
      { nombre: "Sencillo", precio: 9500, desc: "Cebolla, salchicha, papa ripio, queso y huevo de codorniz." },
      { nombre: "Especial", precio: 10500, desc: "Cebolla, salchicha americana, papa ripio, jamón, tocineta, queso y huevo de codorniz." },
      { nombre: "Super especial", precio: 13000, desc: "Cebolla, salchicha americana, papa ripio, doble porción de jamón, tocineta, huevo de codorniz y queso." },
    ],
  },
  {
    id: "mazorcada",
    nombre: "Mazorcada",
    items: [
      { nombre: "Sencilla", precio: 12500, desc: "Maíz, carne de res, cerdo, jamón, tocineta picada, papa ripio, queso y huevo de codorniz." },
      { nombre: "Especial", precio: 17000, desc: "Papa francesa, maíz, carne de res, jamón, tocineta, chorizo picado, papa ripio, queso y huevo de codorniz." },
    ],
  },
  {
    id: "burrito",
    nombre: "Burrito",
    items: [
      { nombre: "Tradicional", precio: 14000, desc: "Tortilla, cama de lechuga, maíz tierno, carne, pollo, jamón, chorizo picado, tocineta, pico de gallo, nachos y queso." },
      { nombre: "Ranchero", precio: 14000, desc: "Tortilla, cama de lechuga, maíz tierno, carne, pollo, jamón, chorizo picado, chicharrón, pico de gallo, nachos y queso." },
    ],
  },
  {
    id: "tortilla",
    nombre: "Tortilla",
    items: [
      { nombre: "Carne o pollo", precio: 10000, desc: "Lechuga o papa ripio, preparación de carne o pollo, jamón y queso.", variantes: ["Carne", "Pollo"] },
    ],
  },
  {
    id: "lasagna",
    nombre: "Lasaña",
    items: [
      { nombre: "Mixta de pollo y carne", precio: 17000, desc: "Pollo con champiñón en salsa bechamel, carne molida con chorizo y tocineta en salsa bolognesa." },
    ],
  },
  {
    id: "costillas",
    nombre: "Costillas BBQ",
    items: [
      { nombre: "Costillitas ahumadas", precio: 17000, desc: "Acompañadas con papa francesa y salsa BBQ." },
    ],
  },
  {
    id: "adicionales",
    nombre: "Adicionales",
    compacto: true,
    items: [
      { nombre: "Porción de huevos x6", precio: 6000 },
      { nombre: "Porción de papa", precio: 4000 },
      { nombre: "Carne de hamburguesa", precio: 4000 },
      { nombre: "Salchicha o chorizo", precio: 4000, variantes: ["Salchicha", "Chorizo"] },
      { nombre: "Carnes desmechadas", precio: 3500 },
      { nombre: "Queso", precio: 3000 },
      { nombre: "Tajadas de plátano", precio: 2000 },
      { nombre: "Huevo frito", precio: 2000 },
      { nombre: "Champiñones", precio: 2000 },
      { nombre: "Chicharrón x25 g", precio: 3500 },
    ],
  },
];
