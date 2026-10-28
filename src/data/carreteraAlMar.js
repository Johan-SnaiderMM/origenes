// src/data/carreteraAlMar.js

/**
 * Arquitectura de Datos para el Módulo "La Carretera al Mar"
 * Define los nodos de la experiencia inmersiva, rutas de acceso y comandos semánticos (prompts) para la IA.
 */
export const nodosCarretera = [
  {
    id: "n1_dabeiba",
    texturePath: "/assets/skyboxes/carretera_al_mar/1_dabeiba.jpg",
    promptContexto: "Estamos en Dabeiba a principios del siglo XX. El inicio de la heróica, y a veces dolorosa, construcción de la Carretera al Mar a través de imponentes montañas. Describe el ambiente de los trabajadores antioqueños con herramientas primitivas luchando contra la roca viva de la cordillera Occidental.",
    hotspots: [
      {
        posicion: [0, -20, -180], // Frente (Z negativo)
        titulo: "Avanzar a Mutatá",
        target: "n2_mutata"
      }
    ]
  },
  {
    id: "n2_mutata",
    texturePath: "/assets/skyboxes/carretera_al_mar/2_mutata.jpg",
    promptContexto: "Nuestra parada es en las densas selvas de Mutatá a mediados de 1940. El clima es agobiante, la lluvia es incesante y el lodo hace que avanzar cueste el triple. Háblame de la selva impidiendo el progreso y de las enfermedades y desafíos técnicos que enfrentaron en este oscuro trayecto selvático.",
    hotspots: [
      {
        posicion: [-180, -20, 0], // Lado Izquierdo (X negativo)
        titulo: "Volver a la Cordillera (Dabeiba)",
        target: "n1_dabeiba"
      },
      {
        posicion: [0, -20, -180], // Frente (Z negativo)
        titulo: "Hacia la Costa (Turbo)",
        target: "n3_turbo"
      }
    ]
  },
  {
    id: "n3_turbo",
    texturePath: "/assets/skyboxes/carretera_al_mar/3_turbo.jpg",
    promptContexto: "¡Por fin hemos llegado al final: Turbo, en 1955! El monumental proyecto que tardó décadas, ha dado a Antioquia su salida al mar Caribe. Expresa la profunda victoria humana, el renacimiento comercial y la transformación cultural definitiva de la región de Urabá con este hito.",
    hotspots: [
      {
        posicion: [-180, -20, 0], // Lado Izquierdo (X negativo)
        titulo: "Regresar a la Selva (Mutatá)",
        target: "n2_mutata"
      }
    ]
  }
];
