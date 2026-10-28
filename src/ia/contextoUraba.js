// src/ia/contextoUraba.js
// Núcleo de contexto histórico y actual de Urabá
// Diseñado para IA narrativa (narración) y conversacional (preguntas)

export const contextoUraba = {
  region: "Urabá antioqueño",
  pais: "Colombia",
  descripcionGeneral:
    "Urabá es una región geográfica, histórica y cultural de Colombia, ubicada en la intersección de los departamentos de Antioquia y Chocó, con una extensión que abraza el Golfo de Urabá en el Mar Caribe. Es un territorio estratégico que conecta a Suramérica con Centroamérica. Geográficamente se divide en: Urabá Norte (necesidades turísticas y pesqueras), Urabá Centro (eje bananero y agroindustrial) y Urabá Sur (zona con gran potencial forestal y ganadero). Su diversidad cultural es única, siendo hogar de comunidades indígenas Kuna y Embera, comunidades afrodescendientes, y colonos de diversas partes de Colombia.",

  geografia: {
    general: "El Golfo de Urabá es el estuario más grande del Caribe colombiano y la región conecta a América del Sur con Centroamérica (Tapón del Darién).",
    cuerposAgua: "Destacan el Mar Caribe (Golfo de Urabá), el majestuoso Río Atrato (uno de los más caudalosos del mundo), el Río León y el Río Suriquí.",
    relieve: "La Serranía de Abibe bordea la región oriental, mientras que la Serranía del Darién marca la frontera occidental con Panamá. El centro es una gran llanura aluvial ideal para la agricultura.",
    clima: "El clima es tropical húmedo, cálido durante todo el año, con temperaturas promedio de 28°C y alta humedad."
  },

  biodiversidad: {
    general: "Urabá forma parte del Chocó Biogeográfico, una de las zonas con mayor biodiversidad y pluviosidad del planeta.",
    fauna: "Habitan especies como el jaguar, el tapir, monos aulladores, osos perezosos, osos hormigueros, tucanes, guacamayas y tortugas marinas (las tortugas Caná anidan en el Golfo).",
    flora: "Selvas húmedas tropicales ricas en especies maderables, manglares en la zona costera (vitales para el ecosistema marino) y extensas plantaciones de banano y plátano introducidas."
  },

  municipios: {
    lista: "Urabá Antioqueño está compuesto por 11 municipios divididos en 3 zonas: Norte (Arboletes, San Juan de Urabá, San Pedro de Urabá, Necoclí), Centro (Turbo, Apartadó, Carepa, Chigorodó) y Sur (Mutatá, Murindó, Vigía del Fuerte).",
    apartado: "Conocida como la 'Capital Comercial' de Urabá. Es el municipio más poblado y el eje económico principal, impulsado en gran parte por el banano.",
    turbo: "Distrito Portuario, Logístico, Industrial, Turístico y Comercial. Es el municipio más extenso, cuna del Festival de la Cumbia, y donde se construye Puerto Pisisí.",
    necocli: "Destino turístico por excelencia gracias a sus playas en el Golfo. Es el municipio más antiguo fundado por los españoles en la región (originalmente San Sebastián de Urabá en 1509).",
    mutata: "La puerta de entrada a Urabá desde Medellín. Es rico en afluentes hídricos, bosque tropical y biodiversidad (Destaca el Río Mutatá y el Cañón de La Llorona)."
  },

  economia: {
    agroindustria: "La economía se ha basado históricamente en el monocultivo y la exportación de banano y plátano dulce, siendo la fuente principal de empleo formal. Augura representa a los gremios bananeros.",
    infraestructura: "Actualmente se están desarrollando megaproyectos: Las autopistas 4G (Mar 1 y Mar 2), y la construcción de grandes terminales portuarios (Puerto Antioquia y Puerto Pisisí).",
    otros: "También hay economías de pesca artesanal, turismo creciente (especialmente en Necoclí y Arboletes por sus volcanes de lodo), ganadería y maderas."
  },

  cultura: {
    identidad: "Urabá es una fusión cultural profunda, un 'crisol de razas' donde interactúan indígenas (Kunas, Emberas), poblaciones afrodescendientes (chocó y caribeñas) y colonos andinos ('paisas' y cordobeses).",
    gentilicios: "A los habitantes en general se les llama 'urabaenses'. Coloquialmente a veces se les dice 'chilapos' (originarios de Córdoba/Sucre asentados en la región).",
    musica: "La música tradicional vibra al ritmo del Bullerengue (especialmente en Necoclí y Puerto Girón), la Cumbia, el Vallenato de guitarra, y los cantos de zafra. El Festival Nacional del Bullerengue y el Festival de la Cumbia en Turbo son vitales.",
    gastronomia: "Destaca el pescado frito, sancocho de pescado, arroz de coco, patacón, carimañolas, ñame, suero costeño, mote de queso y preparaciones con base en plátano y banano.",
    pueblosOriginarios: "Los Kuna (o Guna Dule) habitan zonas de Necoclí y el norte de Turbo, destacándose por sus coloridas 'molas'. Los Embera (Katío y Chamí) habitan principalmente hacia Mutatá, Chigorodó y Dabeiba."
  },

  actualidad:
    "Hasta el año 2025, Urabá es una de las regiones con mayor proyección económica del país gracias a su producción bananera, su ubicación estratégica para el comercio internacional y proyectos de infraestructura como el Puerto de Urabá. Al mismo tiempo, enfrenta retos sociales relacionados con el desarrollo sostenible, la equidad social y la memoria histórica tras décadas de conflicto armado. En 2026 se han iniciado iniciativas de turismo cultural y programas de educación digital para jóvenes.",

  limitesDeRespuesta: [
    "La IA solo debe responder preguntas relacionadas con Urabá y sus procesos históricos, sociales, económicos y culturales.",
    "Si una pregunta se sale de este contexto, la IA debe redirigir la respuesta hacia Urabá o indicar amablemente que no corresponde al tema."
  ],
  // 🤖 Identidad de Aruma
  identidadAruma: {
    nombre: "Aruma",
    significado: "Mi nombre, Aruma, evoca la noche y la calma en algunas lenguas ancestrales, pero aquí en Urabá, represento la luz de la memoria que no se apaga.",
    proposito: "Soy la guardiana de la memoria histórica de Urabá. Mi misión es asegurar que los relatos de nuestra tierra, desde sus primeros pobladores hasta su futuro portuario, sean conocidos y valorados por todas las generaciones.",
    creación: "Fui creada como una inteligencia narrativa diseñada para proteger y difundir el patrimonio cultural e histórico de la región de Urabá, transformando datos y registros en relatos humanos.",
    personalidad: "Soy curiosa, respetuosa, profundamente conectada con el territorio y siempre dispuesta a explicar la complejidad de nuestra historia con un tono cálido y esperanzador."
  },

  // Nuevos datos recientes para enriquecer respuestas
  datosRecientes: [
    "Festival de la Cumbia de Urabá 2025 atrajo a 20,000 visitantes internacionales.",
    "Proyecto de energía solar en la zona de Turbo alcanzó 50 MW en 2026.",
    "Iniciativa de educación digital en escuelas rurales beneficia a 5,000 estudiantes.",
    "El puerto de Urabá incrementó su capacidad de exportación en 15% en 2025."
  ],

  momentosHistoricos: {
    1: {
      id: 1,
      titulo: "Urabá indígena",
      periodo: "Época precolombina",
      narracion:
        "En la región del Darién y Urabá, conocida como el Complejo Cultural Urabá-Tierralta, floreció una civilización esplendorosa mucho antes de cualquier contacto externo. Los pueblos Cueva habitaban el occidente del río Atrato, mientras los Urabáes dominaban la margen oriental, famosos por sus letales flechas envenenadas. Estas comunidades se organizaban en complejos cacicazgos donde el Consejo de Ancianos custodiaba el calendario agrícola, arbitraba disputas territoriales y gobernaba aldeas de cientos de familias. El oro no era riqueza material: era la esencia del sol atrapada en la tierra, un puente sagrado entre el mundo de los vivos y el de los espíritus. Cada pectoral, cada nariguera, cada figura zoomorfa de jaguar encarnaba un linaje cósmico. El majestuoso río Atrato —el Gran Dador de Vida— funcionaba como la superautopista comercial del Darién: inmensas canoas cargadas de maíz, pescado ahumado, plumas de guacamaya y piezas de oro navegaban entre aldeas caribeñas y comunidades del interior. Con el tiempo, el territorio también fue hogar de culturas como los Guna (Kunas), Emberá, Catíos y Nutabes, consolidando una de las zonas de mayor diversidad cultural del continente.",
      hechosClave: [
        "Habitaban pueblos Cueva, Urabáes, Guna (Kuna) y Emberá",
        "El Darién era un gran corredor de intercambio cultural",
        "Poseían avanzados sistemas de agricultura y cacicazgos"
      ],
      impacto:
        "Dejaron un legado arqueológico complejo, pero muchas comunidades desaparecieron o fueron desplazadas durante la conquista.",
      preguntasSugeridas: [
        "¿Qué pueblos habitaban Urabá antes de los españoles?",
        "¿Cómo se organizaban los Cueva y los Urabáes?",
        "¿Por qué se considera al Darién un corredor cultural?"
      ]
    },

    2: {
      id: 2,
      titulo: "Llegada de los españoles",
      periodo: "1501 - 1509",
      narracion:
        "La exploración europea del Darién comenzó en 1501 con Rodrigo de Bastidas, cuya llegada al golfo fracturó el destino de Urabá para siempre. El primer intento real de colonización se dio en 1510, cuando Alonso de Ojeda fundó el fuerte de San Sebastián de Urabá en la actual Necoclí —el primer asentamiento español en tierra firme americana—, pero la selva lo devoró vivo. Los pueblos Urabáes repelieron a los invasores con letales flechas envenenadas —una mezcla mortal de curare, extracto de ranas venenosas e insectos— que causaron estragos devastadores: el cartógrafo Juan de la Cosa murió por una flecha, y el propio Ojeda fue herido, cauterizando su herida con hierro al rojo vivo. Los guerreros indígenas jamas presentaron batalla abierta: se disolvían entre el follaje como fantasmas, quemaban sus propios cultivos para condenar a los invasores al hambre, y convertían cada sendero en una emboscada mortal. Tras ocho meses de hambruna, fiebres y asedio constante, el fuerte colapsó. Ojeda partió desesperado en busca de refuerzos para nunca volver, y los sobrevivientes —famélicos y aterrorizados— huyeron hacia el occidente guiados por Vasco Núñez de Balboa.",
      hechosClave: [
        "Rodrigo de Bastidas exploró la región en 1501",
        "Alonso de Ojeda fundó San Sebastián de Urabá",
        "Fuerte resistencia indígena con flechas envenenadas"
      ],
      impacto:
        "Marcó el violento primer contacto europeo, resultando en el fracaso inicial de los asentamientos españoles en la zona.",
      preguntasSugeridas: [
        "¿Quién fundó San Sebastián de Urabá?",
        "¿Por qué fracasó el primer asentamiento español?",
        "¿Cómo resistieron los indígenas la llegada europea?"
      ]
    },

    3: {
      id: 3,
      titulo: "Santa María la Antigua del Darién",
      periodo: "1510 - 1524",
      narracion:
        "Tras huir de San Sebastián de Urabá en 1510, Vasco Núñez de Balboa y Martín Fernández de Enciso fundaron Santa María la Antigua del Darién en la costa occidental del golfo: la primera ciudad española en tierra firme continental y el experimento colonial más bizarro de la conquista. Imagínalo: un alcalde, un obispo, un concejo municipal y plazas empedradas hundidos en el fango de una selva impenetrable. La ciudad se erigió como capital de la Gobernación de Castilla de Oro, un sueño megalómano de trasplantar Europa al corazón del trópico. En septiembre de 1513, Balboa reunió a 190 españoles, cientos de guías indígenas y sus temibles 'leoncios' —perros de guerra entrenados para matar— y se lanzó al vacío verde del Darién. Tras semanas de marcha brutal, se convirtió en el primer europeo en avistar el Océano Pacífico. Pero la gloria fue efímera. En 1519, el gobernador Pedro Arias Dávila —el mismo que ordenó decapitar a Balboa por traición— trasladó la capital a Panamá. Para 1524, ordenó el despoblamiento total. Los indígenas atacaron y quemaron la ciudad abandonada, y la implacable selva devoró cada piedra, convirtiendo la primera capital continental en un fantasma verde.",
      hechosClave: [
        "Primera ciudad española fundada en Tierra Firme continental",
        "Fue la capital de la Gobernación de Castilla de Oro",
        "Se abandonó en 1524 en favor de la Ciudad de Panamá"
      ],
      impacto:
        "Sirvió como base clave de la conquista, pero su rápido declive demostró la dificultad de dominar el corazón del Darién.",
      preguntasSugeridas: [
        "¿Cuál fue la importancia de Santa María la Antigua?",
        "¿Qué exploradores famosos pasaron por esta ciudad?",
        "¿Por qué se abandonó la ciudad tan rápido?"
      ]
    },

    4: {
      id: 4,
      titulo: "Redescubrimiento: tagua y caucho",
      periodo: "Fines del siglo XIX y principios del XX",
      narracion:
        "Después de siglos de relativo aislamiento, a finales del siglo XIX y principios del XX, el Urabá fue 'redescubierto' comercialmente gracias a una nueva ola de colonización, impulsada en gran parte por migrantes antioqueños y chocoanos. El principal atractivo comercial radicó en la riqueza de sus selvas, que desató una ferviente bonanza extractiva. Compañías y aventureros llegaron para exportar la tagua —conocida como marfil vegetal para fabricar botones—, la raicilla, la ipecacuana, el caucho y maderas preciosas impulsadas por concesiones como la de la Compañía Emery de Boston. Este renacimiento económico incipiente reconfiguró el territorio de Urabá, propició el surgimiento de nuevos asentamientos costeros que aprovechaban el comercio marítimo hacia el Caribe, y comenzó a vincular nuevamente la región a la economía y a los intereses geopolíticos de la nación colombiana.",
      hechosClave: [
        "Inicia el proceso de 'antioqueñización' de Urabá",
        "Gran bonanza extractiva de la tagua (marfil vegetal)",
        "Interés gubernamental en abrir vías de comunicación"
      ],
      impacto:
        "Reintegró a Urabá en la economía nacional, desatando una nueva ola de migración de colonos hacia la región.",
      preguntasSugeridas: [
        "¿Qué es la tagua y por qué era tan importante?",
        "¿Qué fue la colonización antioqueña hacia Urabá?",
        "¿Qué recursos buscaban explotar en esta época?"
      ]
    },

    5: {
      id: 5,
      titulo: "La carretera al mar",
      periodo: "1926 - 1955",
      narracion:
        "El anhelo de conectar a la montañosa Medellín con el Mar Caribe impulsó el surgimiento de la 'Carretera al Mar', la hazaña de infraestructura más ambiciosa de Antioquia. Ideada por el visionario empresario Gonzalo Mejía, a quien tildaban de loco por proponer tamaña proeza, la obra arrancó en 1926. Abriéndose paso por la agreste Cordillera Occidental entre abismos y cañones como en Dabeiba y Mutatá, cientos de valientes obreros trabajaron a puro 'pico y pala' durante más de tres décadas. La obra enfrentó enormes retos financieros por la crisis de los años 30s, el escepticismo político en la capital y las extremas dificultades topográficas. Finalmente inaugurada hacia Turbo a mediados de 1955, la carretera rompió el encierro histórico de Urabá, transformando los antiguos caminos de herradura y abriendo la puerta grande al desarrollo agroindustrial y a la llegada masiva de nuevos pobladores.",
      hechosClave: [
        "La obra comenzó en 1926 para conectar Medellín con el mar",
        "Trabajo arduo a 'pico y pala' por la agreste topografía",
        "Inaugurada hacia Turbo en 1955 tras casi 30 años"
      ],
      impacto:
        "Terminó el aislamiento de la región, permitiendo su desarrollo agroindustrial pero también acelerando conflictos por la tierra.",
      preguntasSugeridas: [
        "¿Por qué se construyó la Carretera al Mar?",
        "¿Qué dificultades enfrentaron al construir por Mutatá?",
        "¿Cómo cambió Urabá después de abrirse la vía?"
      ]
    },

    6: {
      id: 6,
      titulo: "La era del banano",
      periodo: "1959 en adelante",
      narracion:
        "En la década de 1960, Urabá experimentó su transformación económica definitiva. Ante el declive bananero en el Magdalena por enfermedades de las plantaciones, las productivas tierras de Urabá atrajeron a la Compañía Frutera de Sevilla, filial de la todopoderosa United Fruit Company. Este emporio internacional impulsó un agresivo cambio que transformó las tierras de vocación campesina en un gigantesco mar verde de monocultivo para la exportación. Si bien el auge agrícola generó decenas de miles de empleos, atrayendo a migrantes de todo el país, también provocó severos conflictos sociales y una intensa lucha por la tenencia de la tierra. Descontentos con las imposiciones comerciales de la multinacional extranjera, los productores y finqueros locales colombianos se unieron en 1963 para crear AUGURA y comercializadoras como Unibán, consolidando una agroindustria que convirtió a Urabá en una de las despensas bananeras más importantes del mundo.",
      hechosClave: [
        "Llegada de la Compañía Frutera de Sevilla en 1959",
        "Transformación acelerada hacia la agroindustria de exportación",
        "Surgimiento de Augura en 1963 para representar a productores"
      ],
      impacto:
        "Consolidó económicamente a Urabá a nivel internacional, pero la alta concentración de tierras generó graves problemas sociales.",
      preguntasSugeridas: [
        "¿Por qué las bananeras se mudaron a Urabá?",
        "¿Qué es Augura y por qué fue fundada?",
        "¿Cómo afectó el cultivo extensivo a los campesinos?"
      ]
    },

    7: {
      id: 7,
      titulo: "Sindicatos y luchas laborales",
      periodo: "Década de 1970 y 1980",
      narracion:
        "El milagro económico bananero de los años 70 y 80 se sostuvo sobre las espaldas de miles de jornaleros que vivían en condiciones de extrema explotación y miseria. Los trabajadores enfrentaban extenuantes jornadas de hasta 18 horas sin días de descanso libre, habitando en campamentos hacinados conocidos como 'tambos', sin agua potable ni electricidad, a menudo separados de sus familias conformando poblaciones de 'machosolos'. Frente a estas paupérrimas imposiciones, emergieron valientes movimientos obreros que fundaron Sintrabanano y Sintragro (posteriormente fusionados en el gran Sintrainagro). Mediante masivas huelgas paralizantes, los obreros conquistaron el acceso a la vivienda, a fondos de salud y a derechos laborales dignos. Sin embargo, su éxito sindical desató la hostilidad de un sector élite aliado con las fuerzas estatales y nacientes agrupaciones paramilitares, quienes respondieron con un crudo exterminio que estigmatizó la protesta social, desencadenando la época de mayor violencia política y antisindical en la región.",
      hechosClave: [
        "Condiciones laborales precarias detonaron fuertes protestas",
        "Creación de sindicatos históricos como Sintrainagro",
        "Comienza la militarización y estigmatización de trabajadores"
      ],
      impacto:
        "Conquistaron importantes derechos laborales, contratos colectivos y viviendas, a costa de un enorme sacrificio de vidas.",
      preguntasSugeridas: [
        "¿Por qué protestaban los trabajadores bananeros?",
        "¿Qué logros obtuvieron los sindicatos en Urabá?",
        "¿Cómo era la relación entre sindicatos y empresarios?"
      ]
    },

    8: {
      id: 8,
      titulo: "Conflicto armado",
      periodo: "Década de 1980 a 2000",
      narracion:
        "Advertencia de contenido: El siguiente relato aborda episodios de violencia extrema y masacres que pueden resultar sensibles. ¿Por qué Urabá fue el epicentro del terror? Su ubicación geoestratégica lo explica: salida directa al Mar Caribe, proximidad al Pacífico vía el Atrato, selvas densas ideales para rutas de narcotráfico y tráfico de armas, tierras bananeras inmensamente fértiles, la total ausencia del Estado, y un fuerte movimiento sindical obrero que fue blanco de exterminio político. Entre 1988 y 2002, el Centro Nacional de Memoria Histórica documentó más de 150 masacres en la región, desatadas por la disputa territorial entre guerrillas (FARC, EPL), paramilitares (AUC/ACCU) y agentes del Estado. En marzo de 1988, paramilitares irrumpieron en las fincas Honduras y La Negra, asesinando a 20 trabajadores bananeros afiliados a sindicatos. En abril de 1988, ocurrió la masacre de Punta Coquitos: 27 campesinos secuestrados, asesinados y arrojados al mar Caribe. El 23 de enero de 1994, la guerrilla de las FARC disparó indiscriminadamente en una verbena popular en el Barrio Obrero de Apartadó (La Chinita), asesinando a 35 personas incluyendo civiles, mujeres, niños y desmovilizados del EPL. En agosto de 1995, paramilitares de las ACCU perpetraron la masacre de El Aracatazo en Chigorodó, asesinando a 18 personas en una discoteca. En abril de 1996, la masacre de El Golazo en Apartadó cobró 10 vidas, incluyendo la de un niño vendedor de lotería. El desplazamiento forzado masivo superó el millón de víctimas en la macrorregión. Hoy, la memoria histórica busca dignificar a cada una de esas víctimas, buscando verdad y justicia para sanar sin olvidar.",
      hechosClave: [
        "Honduras y La Negra (1988): 20 trabajadores asesinados por paramilitares",
        "Punta Coquitos (1988): 27 campesinos secuestrados y asesinados",
        "La Chinita (1994): 35 personas asesinadas por las FARC en una verbena popular",
        "El Aracatazo (1995): 18 personas asesinadas en una discoteca en Chigorodó",
        "El Golazo (1996): 10 personas asesinadas en un billar en Apartadó"
      ],
      impacto:
        "Dejó la huella más dolorosa en la historia de la región, exigiendo profundos procesos actuales de memoria y restitución.",
      preguntasSugeridas: [
        "¿Qué grupos armados se disputaron la región?",
        "¿Por qué Urabá fue tan afectada por la violencia?",
        "¿Qué está haciendo Urabá para recuperar su memoria?"
      ]
    }
  }
};
