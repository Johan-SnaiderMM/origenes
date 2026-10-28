// src/data/historicalData.js
//
// Rutas auditadas contra public/assets/skyboxes/ el 2026-04-19.
// Vite sirve archivos de public/ directamente con un "/" como raíz.
// Carpetas con espacios deben usar %20 en la ruta URL.
//
// Cada escena contiene un array de hotspots para la navegación 3D interna.
// position: [x, y, z] en coordenadas del mundo 3D dentro de la esfera (radio ~200).
// label: texto descriptivo que aparece al hacer hover.
// targetSceneId: id de la escena destino dentro del mismo módulo.

export const HISTORICAL_DATA = [
  {
    id: 'uraba-indigena',
    tituloModulo: 'Urabá Indígena',
    escenas: [
      {
        id: "cacicazgo",
        tituloEscena: "El Gran Cacicazgo",
        imagePath: "/assets/skyboxes/Uraba%20indigena/1_El_Gran_Cacicazgo.jpg",
        narracion: "Bienvenido al corazón del Darién, donde los pueblos Cueva, Urabáes, Guna y Emberá erigieron una civilización que palpitaba al ritmo de la selva. Estás ante el Gran Cacicazgo: un complejo sistema político donde el Consejo de Ancianos gobernaba sobre aldeas de cientos de familias, arbitraba disputas territoriales y custodiaba el calendario agrícola que regía las siembras de maíz. Aquí no existía moneda; el trueque de vasijas, resinas medicinales y piezas de orfebrería tejía una red de alianzas que se extendía desde las costas del golfo hasta las profundidades del río Atrato. ¿Qué aspecto de esta compleja organización política te gustaría explorar?",
        hotspots: [
          { targetSceneId: "taller", label: "Ir al Taller del Orfebre", position: [0, -20, -180] }
        ]
      },
      {
        id: "taller",
        tituloEscena: "El Taller del Orfebre",
        imagePath: "/assets/skyboxes/Uraba%20indigena/2_El_Taller_del_Orfebre.jpg",
        narracion: "Observa las manos del maestro orfebre transformando el metal en luz solidificada. Para los pueblos del Darién, el oro no era riqueza ni codicia: era la esencia del sol atrapada en la tierra, un puente sagrado entre el mundo de los vivos y el de los espíritus. Cada pectoral, cada nariguera, cada figura zoomorfa de jaguar o águila encarnaba un linaje, un poder cósmico. El fuego del horno y el soplo del artesano eran un acto de creación tan reverenciado como la siembra misma.",
        hotspots: [
          { targetSceneId: "cacicazgo", label: "Volver al Cacicazgo", position: [-180, -20, 0] },
          { targetSceneId: "defensa", label: "Ir a la Defensa del Golfo", position: [0, -20, -180] }
        ]
      },
      {
        id: "defensa",
        tituloEscena: "La Defensa del Golfo",
        imagePath: "/assets/skyboxes/Uraba%20indigena/3_La%20Defensa_del_Golfo.jpg",
        narracion: "Este es el dominio donde la selva y el mar se funden bajo la custodia de los pueblos originarios. El majestuoso río Atrato —el Gran Dador de Vida— era la superautopista comercial del Darién: inmensas canoas cargadas de maíz, pescado ahumado, plumas de guacamaya y piezas de oro navegaban entre aldeas caribeñas y comunidades del interior. Los guerreros Urabáes patrullaban los manglares con un conocimiento letal de cada corriente, cada paso oculto, cada planta venenosa. Nadie cruzaba estas aguas sin su permiso.",
        hotspots: [
          { targetSceneId: "taller", label: "Volver al Taller", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'llegada-espanoles',
    tituloModulo: 'Llegada de los Españoles',
    escenas: [
      {
        id: "asedio",
        tituloEscena: "El Asedio y el Dolor",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/1_El_Asedio_y_el_Dolor.jpg",
        narracion: "1501. Los barcos de Rodrigo de Bastidas aparecen en el horizonte del golfo y el destino de Urabá se fractura para siempre. Lo que ves no es un simple desembarco: es la colisión brutal de dos mundos. El acero toledano contra las flechas envenenadas con curare y extracto de ranas venenosas. En 1510, Alonso de Ojeda funda el fuerte de San Sebastián de Urabá —el primer asentamiento europeo en tierra firme— pero la selva lo devora vivo. El calor asfixiante, las fiebres y el hambre diezman a sus hombres. El cartógrafo Juan de la Cosa muere por una flecha envenenada. El propio Ojeda es herido y cauteriza su herida con hierro al rojo vivo para sobrevivir. ¿Quieres conocer las tácticas de guerrilla que volvieron invencibles a los indígenas en esta selva?",
        hotspots: [
          { targetSceneId: "resistencia", label: "Resistencia Indígena", position: [0, -20, -180] }
        ]
      },
      {
        id: "resistencia",
        tituloEscena: "Tácticas de Resistencia Indígena",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/2_T%C3%A1cticas_de_Resistencia_Ind%C3%ADgena.jpg",
        narracion: "La selva era el arma definitiva. Los guerreros Urabáes jamaás presentaron batalla abierta: se disolvían entre el follaje como fantasmas, lanzando lluvias de dardos envenenados desde posiciones invisibles. Los españoles, asfixiados dentro de sus armaduras de metal bajo el sol tropical, no podían perseguirlos. Cada sendero era una trampa. Cada río, una emboscada. Los Urabáes quemaban sus propios cultivos antes de dejarlos caer en manos enemigas, condenando a los invasores al hambre.",
        hotspots: [
          { targetSceneId: "asedio", label: "Volver al Asedio", position: [-180, -20, 0] },
          { targetSceneId: "partida", label: "Abandono y Partida", position: [0, -20, -180] }
        ]
      },
      {
        id: "partida",
        tituloEscena: "Abandono y Partida",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/3_Abandono_y_Partida.jpg",
        narracion: "Ocho meses de infierno. Ojeda parte desesperado en busca de refuerzos y jamás regresa. Los sobrevivientes —famélicos, enfermos, aterrorizados— queman lo que queda del fuerte de San Sebastián y huyen hacia el occidente guiados por Vasco Núñez de Balboa. La selva recupera su territorio en cuestión de semanas. El primer intento de conquista del Darién termina en derrota absoluta, tragado por la misma tierra que pretendía dominar.",
        hotspots: [
          { targetSceneId: "resistencia", label: "Volver a la Resistencia", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'santa-maria-antigua',
    tituloModulo: 'Santa María la Antigua del Darién',
    escenas: [
      {
        id: "primera-ciudad",
        tituloEscena: "La Primera Ciudad",
        imagePath: "/assets/skyboxes/santa-maria-antigua/1_el_laboratorio_colonial.jpg",
        narracion: "Bienvenido al experimento más bizarro de la conquista. En 1510, Balboa y Enciso fundaron Santa María la Antigua del Darién: la primera ciudad española en tierra firme continental. Imagínalo: un alcalde, un obispo, un concejo municipal y plazas empedradas... hundidos en el fango de una selva impenetrable. Esta fue la capital de la Gobernación de Castilla de Oro, un sueño megalómano de trasplantar Europa al corazón del trópico. Los colonos morían de fiebres, de hambre, de picaduras de serpientes. Pero seguían construyendo, obsesionados con el oro que les habían prometido. ¿Te imaginas la vida cotidiana en una ciudad europea rodeada por una selva que la quería devorar?",
        hotspots: [
          { targetSceneId: "expedicion-pacifico", label: "Ir a la Expedición al Pacífico", position: [0, -20, -180] }
        ]
      },
      {
        id: "expedicion-pacifico",
        tituloEscena: "La Expedición al Pacífico",
        imagePath: "/assets/skyboxes/santa-maria-antigua/2_la_gran_expedicion.jpg",
        narracion: "Septiembre de 1513. Desde estas mismas calles lodosas, Vasco Núñez de Balboa reunió a 190 españoles, cientos de guías indígenas y sus temibles 'leoncios' —perros de guerra entrenados para matar— y se lanzó al vacío verde del Darién. Tras semanas de marcha brutal entre pantanos, insectos y fiebres, Balboa trepó a la cresta de la Sierra y se convirtió en el primer europeo en avistar el inmenso Océano Pacífico. Un momento que cambió la geografía del mundo, nacido desde el barro de esta ciudad imposible.",
        hotspots: [
          { targetSceneId: "primera-ciudad", label: "Volver a La Primera Ciudad", position: [-180, -20, 0] },
          { targetSceneId: "fuego-abandono", label: "Ir al Fuego y el Abandono", position: [0, -20, -180] }
        ]
      },
      {
        id: "fuego-abandono",
        tituloEscena: "El Fuego y el Abandono",
        imagePath: "/assets/skyboxes/santa-maria-antigua/3_la_selva_reclama_lo_suyo.jpg",
        narracion: "El sueño colonial se desmoronó tan rápido como se construyó. En 1519, el gobernador Pedro Arias Dávila —el mismo que ordenó decapitar a Balboa por traición— trasladó la capital a la nueva Ciudad de Panamá. Para 1524, ordenó el despoblamiento total de Santa María. Los indígenas atacaron y quemaron la ciudad abandonada, recuperando su tierra. En cuestión de meses, la implacable selva del Darién devoró cada piedra, cada muro, cada iglesia. La primera capital continental se convirtió en un fantasma verde, tragada por la misma naturaleza que pretendió dominar.",
        hotspots: [
          { targetSceneId: "expedicion-pacifico", label: "Volver a la Expedición", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'tagua-caucho',
    tituloModulo: 'Redescubrimiento: Tagua y Caucho',
    escenas: [
      {
        id: "extraccion",
        tituloEscena: "Extracción",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/1_Las_Venas_de_la_Selva.jpg",
        narracion: "A finales del siglo XIX, Urabá volvió a despertar por sus venas de selva. La tagua, el marfil vegetal, y el caucho se convirtieron en el nuevo oro. En los campamentos madereros, el trabajo era extenuante y la ley no existía. Se fundó un Nuevo Puerto que conectaría a Urabá con el mundo, exportando la riqueza natural de nuestras selvas. Esta época trajo progreso, pero también una explotación voraz que comenzó a transformar el ecosistema para siempre. ¿Quieres conocer cómo era la vida de los trabajadores que extraían el caucho bajo el calor sofocante del Darién?",
        hotspots: [
          { targetSceneId: "campamento", label: "Ir al Campamento Maderero", position: [0, -20, -180] }
        ]
      },
      {
        id: "campamento",
        tituloEscena: "Campamento Maderero",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/2_El_Campamento_Maderero.jpg",
        narracion: "Aquí, entre la humedad y los mosquitos, se erigían los rudimentarios campamentos madereros. Colonos antioqueños y chocoanos convivían al límite, extrayendo las maderas preciosas que impulsarían el progreso de otros continentes.",
        hotspots: [
          { targetSceneId: "extraccion", label: "Volver a la Extracción", position: [-180, -20, 0] },
          { targetSceneId: "nuevo-puerto", label: "Ir a El Nuevo Puerto", position: [0, -20, -180] }
        ]
      },
      {
        id: "nuevo-puerto",
        tituloEscena: "El Nuevo Puerto",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/3_El_Nuevo_Puerto.jpg",
        narracion: "Y así nació el puerto que conectaría nuestro rincón selvático con el mundo. Barcos sedientos de nuestras riquezas zarparon de estas aguas, integrando nuevamente a Urabá en las rutas comerciales internacionales.",
        hotspots: [
          { targetSceneId: "campamento", label: "Volver al Campamento", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'carretera-al-mar',
    tituloModulo: 'Carretera al Mar',
    escenas: [
      {
        id: "dabeiba",
        tituloEscena: "Dabeiba",
        imagePath: "/assets/skyboxes/carretera_al_mar/1_dabeiba.jpg",
        narracion: "Este es el sueño de la conectividad. Entre 1926 y 1955, Antioquia se empeñó en abrirse paso hacia el Caribe. Desde Dabeiba, los obreros perforaron la montaña a punta de dinamita y sudor. Mutatá fue el campamento base de esta hazaña de ingeniería que finalmente nos llevó a Turbo, dándole a Medellín su tan anhelada salida al mar. Fue una obra que cambió la economía del departamento, pero que también abrió la puerta a una colonización masiva y desordenada. ¿Qué desafío de ingeniería de esta ruta te gustaría conocer?",
        hotspots: [
          { targetSceneId: "mutata", label: "Avanzar a Mutatá", position: [0, -20, -180] }
        ]
      },
      {
        id: "mutata",
        tituloEscena: "Mutatá",
        imagePath: "/assets/skyboxes/carretera_al_mar/2_mutata.jpg",
        narracion: "En estas selvas de Mutatá el barro y las pestes clamaban la retirada. Pero el antioqueño soñó con acariciar el mar, empujando la carretera con voluntad que desafió a la misma plaga tropical.",
        hotspots: [
          { targetSceneId: "dabeiba", label: "Volver a Dabeiba", position: [-180, -20, 0] },
          { targetSceneId: "turbo", label: "Hacia Turbo", position: [0, -20, -180] }
        ]
      },
      {
        id: "turbo",
        tituloEscena: "Turbo",
        imagePath: "/assets/skyboxes/carretera_al_mar/3_turbo.jpg",
        narracion: "¡Turbo al fin nos entregó el azul inmenso! Tras décadas de sangre y sudor, Antioquia besó las olas del mar Caribe, transformando para siempre nuestro destino y cultura.",
        hotspots: [
          { targetSceneId: "mutata", label: "Regresar a Mutatá", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'era-del-banano',
    tituloModulo: 'La Era del Banano',
    escenas: [
      {
        id: "finca",
        tituloEscena: "El Corazón de la Finca",
        imagePath: "/assets/skyboxes/la_era_del_banano/1_el_corazon_de_la_finca.jpg",
        narracion: "Entras al corazón económico de la región. Desde 1959, el banano transformó a Urabá en una potencia agroindustrial. Lo que ves en la empacadora es el resultado de un sistema de exportación masivo que puso a nuestra fruta en los supermercados de todo el mundo. El Waffe de Turbo se convirtió en el punto de salida de millones de cajas. Pero esta riqueza verde tuvo un costo social alto y una transformación del paisaje rural sin precedentes. ¿Te interesa saber cómo el banano cambió la cara de municipios como Apartadó y Chigorodó?",
        hotspots: [
          { targetSceneId: "empacadora", label: "Ir a la Empacadora", position: [0, -20, -180] }
        ]
      },
      {
        id: "empacadora",
        tituloEscena: "La Empacadora",
        imagePath: "/assets/skyboxes/la_era_del_banano/2_la_empacadora.jpg",
        narracion: "Las cajas repletas viajan a tierras lejanas, llevando el dulce de nuestra entraña. Las empacadoras son el corazón rítmico donde el fruto que nos da vida prepara su marcha por el mundo.",
        hotspots: [
          { targetSceneId: "finca", label: "Volver a la Finca", position: [-180, -20, 0] },
          { targetSceneId: "waffe", label: "Ir al Waffe", position: [0, -20, -180] }
        ]
      },
      {
        id: "waffe",
        tituloEscena: "El Waffe de Turbo",
        imagePath: "/assets/skyboxes/la_era_del_banano/3_el_waffe_de_turbo.jpg",
        narracion: "El viejo embarcadero murmura relatos de cargueros gigantes y despedidas saladas. Aquí el esfuerzo de nuestra región flota hacia alta mar, marcando en el agua nuestro legado eterno.",
        hotspots: [
          { targetSceneId: "empacadora", label: "Regresar a la Empacadora", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'sindicatos-luchas',
    tituloModulo: 'Sindicatos y Luchas Laborales',
    escenas: [
      {
        id: "tambos",
        tituloEscena: "Los Tambos",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/1_Los_'Tambos'.jpg",
        narracion: "Esta es una historia de dignidad y lucha obrera. En los 'tambos' y las fincas, los trabajadores bananeros levantaron el grito obrero para exigir condiciones básicas: salud, vivienda y salarios justos. Urabá fue cuna de uno de los movimientos sindicales más fuertes de Colombia, pero lamentablemente esa lucha fue estigmatizada. La masacre y la persecución intentaron silenciar a los líderes, pero el tejido social de Urabá se mantuvo en pie. Es un capítulo doloroso pero esencial para entender nuestra identidad actual. ¿Quieres profundizar en cómo se organizaban las huelgas en medio de la plantación?",
        hotspots: [
          { targetSceneId: "grito-obrero", label: "Ir a El Grito Obrero", position: [0, -20, -180] }
        ]
      },
      {
        id: "grito-obrero",
        tituloEscena: "El Grito Obrero",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/2_El_Grito_Obrero.jpg",
        narracion: "Las bananeras pararon. Las huelgas masivas lideradas por valientes movimientos sindicales desafiaron la explotación laboral. Juntos, hombro a hombro, los trabajadores conquistaron viviendas dignas y derechos que les habían negado por años.",
        hotspots: [
          { targetSceneId: "tambos", label: "Volver a Los Tambos", position: [-180, -20, 0] },
          { targetSceneId: "masacre", label: "Ir a La Masacre", position: [0, -20, -180] }
        ]
      },
      {
        id: "masacre",
        tituloEscena: "La Masacre",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/3_La_masacre.jpg",
        narracion: "Pero el éxito tuvo un precio aterrador. La lucha sindical enfureció a una élite que, aliada con fuerzas paramilitares incipientes, respondió con exterminio político y violencia armada en contra de estas justas reclamaciones. Fue el inicio de nuestra noche más oscura.",
        hotspots: [
          { targetSceneId: "grito-obrero", label: "Volver a El Grito Obrero", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'conflicto-armado',
    tituloModulo: 'Conflicto Armado',
    escenas: [
      {
        id: "ausencia-fincas",
        tituloEscena: "La Ausencia (Fincas)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/1_La_Ausencia.jpg",
        narracion: "Advertencia: este capítulo aborda violencia extrema con respeto y rigor documental. ¿Por qué Urabá fue el epicentro del terror? Su ubicación geoestratégica lo explica todo: salida directa al Mar Caribe, proximidad al Pacífico vía el Atrato, selvas densas ideales para rutas de narcotráfico y tráfico de armas, tierras bananeras inmensamente fértiles, y la total ausencia del Estado. Entre 1988 y 2002, el Centro Nacional de Memoria Histórica documentó más de 150 masacres en esta región. Guerrillas —FARC y EPL—, paramilitares de las AUC y agentes del Estado se disputaron este territorio con una brutalidad que dejó miles de muertos y obligó a más de un millón de personas a huir de sus hogares en la macrorregión. Lo que ves aquí son las fincas abandonadas: el silencio donde antes hubo vida. ¿Hay algún aspecto de esta tragedia que quieras comprender más a fondo?",
        hotspots: [
          { targetSceneId: "ruinas-coquitos", label: "Ir a las Ruinas y el Mar", position: [0, -20, -180] }
        ]
      },
      {
        id: "ruinas-coquitos",
        tituloEscena: "Las Ruinas y el Mar (Coquitos)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/2_Las_Ruinas_y_el_Mar.jpg",
        narracion: "Marzo de 1988: paramilitares irrumpen en las fincas bananeras Honduras y La Negra en la madrugada, asesinando a 20 trabajadores afiliados a sindicatos. Apenas un mes después, en abril de 1988, ocurre la masacre de Punta Coquitos: 27 campesinos son secuestrados de sus hogares, asesinados y arrojados al mar Caribe. Sus casas fueron quemadas hasta los cimientos. Las velas que ven hoy sobre esta costa silenciosa representan el duelo eterno de una comunidad pesquera que lo perdió todo en una sola noche de horror.",
        hotspots: [
          { targetSceneId: "ausencia-fincas", label: "Volver a La Ausencia", position: [-180, -20, 0] },
          { targetSceneId: "silencio-chinita", label: "Ir al Silencio del Barrio Obrero", position: [0, -20, -180] }
        ]
      },
      {
        id: "silencio-chinita",
        tituloEscena: "El Silencio (La Chinita)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/3_El_Silencio_del_Barrio_Obrero.jpg",
        narracion: "23 de enero de 1994. Barrio Obrero de Apartadó, conocido como La Chinita. Una verbena popular para recaudar fondos escolares reúne a familias enteras en la cancha del barrio. A las 10 de la noche, un comando de la guerrilla de las FARC irrumpe y dispara indiscriminadamente contra la multitud. 35 personas son asesinadas: civiles, mujeres, niños, ancianos y desmovilizados del EPL que intentaban rehacer su vida. La pérdida de inocencia fue absoluta. Este lugar, que antes vibraba con música y risas, se convirtió en un monumento al silencio.",
        hotspots: [
          { targetSceneId: "ruinas-coquitos", label: "Volver a las Ruinas y el Mar", position: [-180, -20, 0] },
          { targetSceneId: "espacio-cerrado", label: "Ir al Espacio Cerrado", position: [0, -20, -180] }
        ]
      },
      {
        id: "espacio-cerrado",
        tituloEscena: "El Espacio Cerrado",
        imagePath: "/assets/skyboxes/Conflicto%20armado/4_El_Espacio_Cerrado.jpg",
        narracion: "La violencia invadió los espacios de encuentro social. En agosto de 1995, paramilitares de las ACCU perpetraron la masacre de El Aracatazo en Chigorodó: irrumpieron en una discoteca y asesinaron a 18 personas inocentes que bailaban. En abril de 1996, la masacre de El Golazo en Apartadó cobró 10 vidas más —entre ellas la de un niño vendedor de lotería— cuando paramilitares abrieron fuego en un billar. Estos memoriales que ven a las puertas representan los lugares de vida convertidos en monumentos al dolor colectivo.",
        hotspots: [
          { targetSceneId: "silencio-chinita", label: "Volver al Silencio", position: [-180, -20, 0] },
          { targetSceneId: "exodo-desplazamiento", label: "Ir al Éxodo", position: [0, -20, -180] }
        ]
      },
      {
        id: "exodo-desplazamiento",
        tituloEscena: "El Éxodo (Desplazamiento)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/5_El_%C3%89xodo.jpg",
        narracion: "El conflicto armado no solo dejó cuerpos; dejó el alma rota de Urabá. Observen este éxodo simbólico: cientos de miles de familias fueron desplazadas forzosamente de sus tierras, superando el millón de víctimas de desplazamiento en la macrorregión a lo largo de los años. Perdieron sus fincas, sus animales, sus recuerdos. Muchos nunca regresaron. Hoy, la memoria histórica busca dignificar a cada una de esas víctimas, buscando verdad y justicia para sanar sin olvidar. Este visor existe para que ese dolor no se repita jamás.",
        hotspots: [
          { targetSceneId: "espacio-cerrado", label: "Volver al Espacio Cerrado", position: [-180, -20, 0] }
        ]
      }
    ]
  }
];

// Mapeo entre el ID numérico de la ruta (/event/:id) y el ID string del módulo 360.
// Solo los momentos históricos que tienen módulo 360 están mapeados aquí.
export const ROUTE_TO_MODULE_MAP = {
  1: 'uraba-indigena',
  2: 'llegada-espanoles',
  3: 'santa-maria-antigua',
  4: 'tagua-caucho',
  5: 'carretera-al-mar',
  6: 'era-del-banano',
  7: 'sindicatos-luchas',
  8: 'conflicto-armado',
};
