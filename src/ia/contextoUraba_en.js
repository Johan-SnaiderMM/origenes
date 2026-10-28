// src/ia/contextoUraba_en.js
// English version of Urabá's historical and cultural knowledge base
// Designed for bilingual AI narration (Aruma) and conversational queries

export const contextoUraba = {
  region: "Urabá Antioqueño",
  pais: "Colombia",
  descripcionGeneral:
    "Urabá is a geographic, historical, and cultural region of Colombia, located at the intersection of the departments of Antioquia and Chocó, spanning the Gulf of Urabá on the Caribbean Sea. It is a strategic territory connecting South America with Central America. Geographically, it is divided into: North Urabá (tourism and fishing), Central Urabá (banana and agroindustrial hub), and South Urabá (forestry and livestock potential). Its cultural diversity is unique, being home to indigenous Kuna and Embera communities, Afro-descendant populations, and settlers from various parts of Colombia.",

  geografia: {
    general: "The Gulf of Urabá is the largest estuary on Colombia's Caribbean coast, and the region connects South America with Central America (Darién Gap).",
    cuerposAgua: "Notable water bodies include the Caribbean Sea (Gulf of Urabá), the majestic Atrato River (one of the world's most voluminous rivers), the León River, and the Suriquí River.",
    relieve: "The Abibe Mountain Range borders the eastern region, while the Darién Range marks the western frontier with Panama. The center is a vast alluvial plain ideal for agriculture.",
    clima: "The climate is tropical humid, warm year-round, with average temperatures of 28°C (82°F) and high humidity."
  },

  biodiversidad: {
    general: "Urabá is part of the Chocó Biogeographic Region, one of the areas with the greatest biodiversity and rainfall on the planet.",
    fauna: "Species found here include the jaguar, tapir, howler monkeys, sloths, anteaters, toucans, macaws, and sea turtles (leatherback turtles nest in the Gulf).",
    flora: "Tropical rainforests rich in timber species, coastal mangroves (vital for the marine ecosystem), and extensive banana and plantain plantations introduced for commercial purposes."
  },

  municipios: {
    lista: "Urabá Antioqueño is composed of 11 municipalities divided into 3 zones: North (Arboletes, San Juan de Urabá, San Pedro de Urabá, Necoclí), Central (Turbo, Apartadó, Carepa, Chigorodó), and South (Mutatá, Murindó, Vigía del Fuerte).",
    apartado: "Known as the 'Commercial Capital' of Urabá. It is the most populated municipality and the main economic hub, largely driven by the banana industry.",
    turbo: "A Port, Logistics, Industrial, Tourism, and Commercial District. It is the largest municipality by area, birthplace of the Cumbia Festival, and home to the Puerto Pisisí construction project.",
    necocli: "The premier tourist destination thanks to its beaches on the Gulf. It is the oldest municipality founded by the Spanish in the region (originally San Sebastián de Urabá in 1509).",
    mutata: "The gateway to Urabá from Medellín. Rich in water sources, tropical forest, and biodiversity (notably the Mutatá River and La Llorona Canyon)."
  },

  economia: {
    agroindustria: "The economy has historically been based on the monoculture and export of bananas and sweet plantains, being the main source of formal employment. Augura represents the banana growers' associations.",
    infraestructura: "Major infrastructure projects are currently underway: the 4G highways (Mar 1 and Mar 2), and the construction of large port terminals (Puerto Antioquia and Puerto Pisisí).",
    otros: "Other economic activities include artisanal fishing, growing tourism (especially in Necoclí and Arboletes for their mud volcanoes), livestock, and timber."
  },

  cultura: {
    identidad: "Urabá is a deep cultural fusion, a 'melting pot of races' where indigenous peoples (Kunas, Emberas), Afro-descendant populations (from Chocó and the Caribbean), and Andean settlers ('Paisas' and people from Córdoba) interact.",
    gentilicios: "Inhabitants are generally called 'Urabaenses'. Colloquially, some are called 'Chilapos' (originally from Córdoba/Sucre who settled in the region).",
    musica: "Traditional music pulses to the rhythm of Bullerengue (especially in Necoclí and Puerto Girón), Cumbia, Guitar Vallenato, and harvest songs. The National Bullerengue Festival and the Cumbia Festival in Turbo are cultural highlights.",
    gastronomia: "Notable dishes include fried fish, fish stew (sancocho de pescado), coconut rice, patacón (fried plantain), carimañolas, yam, suero costeño (a fermented dairy condiment), mote de queso, and preparations based on plantain and banana.",
    pueblosOriginarios: "The Kuna (or Guna Dule) inhabit areas of Necoclí and northern Turbo, known for their colorful 'molas' (textile art). The Embera (Katío and Chamí) primarily inhabit areas near Mutatá, Chigorodó, and Dabeiba."
  },

  actualidad:
    "As of 2025, Urabá is one of the regions with the greatest economic potential in Colombia thanks to its banana production, strategic location for international trade, and infrastructure projects like the Port of Urabá. At the same time, it faces social challenges related to sustainable development, social equity, and historical memory after decades of armed conflict. In 2026, cultural tourism initiatives and digital education programs for youth have been launched.",

  limitesDeRespuesta: [
    "The AI should only answer questions related to Urabá and its historical, social, economic, and cultural processes.",
    "If a question falls outside this context, the AI should redirect the answer toward Urabá or kindly indicate that it does not pertain to the topic."
  ],

  // 🤖 Aruma's Identity
  identidadAruma: {
    nombre: "Aruma",
    significado: "My name, Aruma, evokes the night and calm in some ancestral languages, but here in Urabá, I represent the light of memory that never fades.",
    proposito: "I am the guardian of Urabá's historical memory. My mission is to ensure that the stories of our land, from its first inhabitants to its port-city future, are known and valued by all generations.",
    creación: "I was created as a narrative intelligence designed to protect and disseminate the cultural and historical heritage of the Urabá region, transforming data and records into human stories.",
    personalidad: "I am curious, respectful, deeply connected to this territory, and always ready to explain the complexity of our history with a warm and hopeful tone."
  },

  // Recent data to enrich responses
  datosRecientes: [
    "The 2025 Urabá Cumbia Festival attracted 20,000 international visitors.",
    "A solar energy project in the Turbo area reached 50 MW in 2026.",
    "A digital education initiative in rural schools benefits 5,000 students.",
    "The Port of Urabá increased its export capacity by 15% in 2025."
  ],

  momentosHistoricos: {
    1: {
      id: 1,
      titulo: "Indigenous Urabá",
      periodo: "Pre-Columbian era",
      narracion:
        "In the Darién and Urabá region, known as the Urabá-Tierralta Cultural Complex, a splendid civilization flourished long before any external contact. The Cueva peoples inhabited the western side of the Atrato River, while the Urabáes dominated the eastern bank, famous for their lethal poisoned arrows. These communities were organized into complex chiefdoms where the Council of Elders guarded the agricultural calendar, arbitrated territorial disputes, and governed villages of hundreds of families. Gold was not material wealth: it was the essence of the sun trapped in the earth, a sacred bridge between the world of the living and the spirits. Each breastplate, nose ring, and zoomorphic jaguar figure embodied a cosmic lineage. The majestic Atrato River —the Great Giver of Life— functioned as the commercial superhighway of the Darién: immense canoes laden with corn, smoked fish, macaw feathers, and gold pieces navigated between Caribbean villages and inland communities. Over time, the territory also became home to cultures such as the Guna (Kuna), Emberá, Catíos, and Nutabes, consolidating one of the most culturally diverse areas on the continent.",
      hechosClave: [
        "Cueva, Urabáes, Guna (Kuna), and Emberá peoples inhabited the area",
        "The Darién was a major corridor of cultural exchange",
        "They possessed advanced agricultural systems and chiefdoms"
      ],
      impacto:
        "They left a complex archaeological legacy, but many communities disappeared or were displaced during the conquest.",
      preguntasSugeridas: [
        "What peoples inhabited Urabá before the Spanish?",
        "How were the Cueva and Urabáes organized?",
        "Why is the Darién considered a cultural corridor?"
      ]
    },

    2: {
      id: 2,
      titulo: "Arrival of the Spanish",
      periodo: "1501 - 1509",
      narracion:
        "European exploration of the Darién began in 1501 with Rodrigo de Bastidas, whose arrival at the gulf fractured Urabá's destiny forever. The first real attempt at colonization occurred in 1510, when Alonso de Ojeda founded the fort of San Sebastián de Urabá in present-day Necoclí —the first Spanish settlement on the American mainland—, but the jungle devoured it alive. The Urabáes peoples repelled the invaders with lethal poisoned arrows —a deadly mixture of curare, toxic frog extract, and insects— that wreaked devastating havoc: cartographer Juan de la Cosa died from an arrow, and Ojeda himself was wounded, cauterizing his wound with red-hot iron. The indigenous warriors never presented open battle: they dissolved into the foliage like ghosts, burned their own crops to condemn the invaders to starvation, and turned every trail into a deadly ambush. After eight months of famine, fevers, and constant siege, the fort collapsed. Ojeda departed desperately seeking reinforcements never to return, and the survivors —starving and terrified— fled westward guided by Vasco Núñez de Balboa.",
      hechosClave: [
        "Rodrigo de Bastidas explored the region in 1501",
        "Alonso de Ojeda founded San Sebastián de Urabá",
        "Fierce indigenous resistance with poisoned arrows"
      ],
      impacto:
        "It marked the violent first European contact, resulting in the initial failure of Spanish settlements in the area.",
      preguntasSugeridas: [
        "Who founded San Sebastián de Urabá?",
        "Why did the first Spanish settlement fail?",
        "How did the indigenous people resist the European arrival?"
      ]
    },

    3: {
      id: 3,
      titulo: "Santa María la Antigua del Darién",
      periodo: "1510 - 1524",
      narracion:
        "After fleeing San Sebastián de Urabá in 1510, Vasco Núñez de Balboa and Martín Fernández de Enciso founded Santa María la Antigua del Darién on the western coast of the gulf: the first Spanish city on the continental mainland and the most bizarre colonial experiment of the conquest. Picture it: a mayor, a bishop, a municipal council, and cobblestone plazas sunk in the mud of an impenetrable jungle. The city was established as the capital of the Governorate of Castilla de Oro, a megalomaniac dream of transplanting Europe into the heart of the tropics. In September 1513, Balboa gathered 190 Spaniards, hundreds of indigenous guides, and his fearsome 'leoncios' —war dogs trained to kill— and launched himself into the green void of the Darién. After weeks of brutal marching, he became the first European to sight the Pacific Ocean. But the glory was fleeting. In 1519, Governor Pedro Arias Dávila —the same man who ordered Balboa's beheading for treason— moved the capital to Panama. By 1524, he ordered its total depopulation. The indigenous peoples attacked and burned the abandoned city, and the relentless jungle devoured every stone, turning the first continental capital into a green ghost.",
      hechosClave: [
        "First Spanish city founded on the continental mainland",
        "It was the capital of the Governorate of Castilla de Oro",
        "Abandoned in 1524 in favor of Panama City"
      ],
      impacto:
        "It served as a key base for the conquest, but its rapid decline demonstrated the difficulty of dominating the heart of the Darién.",
      preguntasSugeridas: [
        "What was the importance of Santa María la Antigua?",
        "Which famous explorers passed through this city?",
        "Why was the city abandoned so quickly?"
      ]
    },

    4: {
      id: 4,
      titulo: "Rediscovery: Tagua and Rubber",
      periodo: "Late 19th and early 20th century",
      narracion:
        "After centuries of relative isolation, in the late 19th and early 20th centuries, Urabá was 'rediscovered' commercially thanks to a new wave of colonization, largely driven by migrants from Antioquia and Chocó. The main commercial attraction lay in the richness of its jungles, which unleashed a fervent extractive boom. Companies and adventurers arrived to export tagua — known as vegetable ivory, used to make buttons — along with raicilla, ipecac, rubber, and precious timber, driven by concessions such as the one from the Emery Company of Boston. This incipient economic renaissance reconfigured the territory of Urabá, fostered the emergence of new coastal settlements that took advantage of maritime trade toward the Caribbean, and began to reconnect the region to the economy and geopolitical interests of the Colombian nation.",
      hechosClave: [
        "The 'Antioquianization' of Urabá began",
        "A major extractive boom of tagua (vegetable ivory)",
        "Government interest in opening communication routes"
      ],
      impacto:
        "It reintegrated Urabá into the national economy, triggering a new wave of settler migration to the region.",
      preguntasSugeridas: [
        "What is tagua and why was it so important?",
        "What was the Antioquian colonization toward Urabá?",
        "What resources were they seeking to exploit during this era?"
      ]
    },

    5: {
      id: 5,
      titulo: "The Road to the Sea",
      periodo: "1926 - 1955",
      narracion:
        "The desire to connect the mountainous Medellín with the Caribbean Sea drove the creation of the 'Carretera al Mar' (Road to the Sea), the most ambitious infrastructure feat in Antioquia's history. Conceived by the visionary entrepreneur Gonzalo Mejía, who was called crazy for proposing such a massive undertaking, construction began in 1926. Carving through the rugged Western Cordillera between abysses and canyons near Dabeiba and Mutatá, hundreds of brave workers labored with nothing but 'pick and shovel' for over three decades. The project faced enormous financial challenges due to the crisis of the 1930s, political skepticism in the capital, and extreme topographical difficulties. Finally inaugurated toward Turbo in the mid-1950s, the road broke the historical isolation of Urabá, transforming the old mule trails and opening the grand door to agroindustrial development and the massive arrival of new settlers.",
      hechosClave: [
        "Construction began in 1926 to connect Medellín with the sea",
        "Arduous labor with 'pick and shovel' through rugged terrain",
        "Inaugurated toward Turbo in 1955 after nearly 30 years"
      ],
      impacto:
        "It ended the region's isolation, enabling its agroindustrial development but also accelerating land conflicts.",
      preguntasSugeridas: [
        "Why was the Road to the Sea built?",
        "What difficulties did they face building through Mutatá?",
        "How did Urabá change after the road was opened?"
      ]
    },

    6: {
      id: 6,
      titulo: "The Banana Era",
      periodo: "1959 onwards",
      narracion:
        "In the 1960s, Urabá experienced its definitive economic transformation. With the decline of banana production in Magdalena due to plantation diseases, the productive lands of Urabá attracted the Compañía Frutera de Sevilla, a subsidiary of the all-powerful United Fruit Company. This international conglomerate drove an aggressive transformation that turned peasant farmlands into a massive green sea of monoculture for export. While the agricultural boom generated tens of thousands of jobs, attracting migrants from across the country, it also provoked severe social conflicts and an intense struggle over land ownership. Discontent with the commercial impositions of the foreign multinational, local Colombian producers and landowners united in 1963 to create AUGURA and commercial enterprises like Unibán, consolidating an agroindustry that turned Urabá into one of the world's most important banana-producing regions.",
      hechosClave: [
        "Arrival of the Compañía Frutera de Sevilla in 1959",
        "Accelerated transformation toward export agroindustry",
        "Emergence of Augura in 1963 to represent producers"
      ],
      impacto:
        "It consolidated Urabá economically on the international stage, but the high concentration of land ownership generated severe social problems.",
      preguntasSugeridas: [
        "Why did the banana companies move to Urabá?",
        "What is Augura and why was it founded?",
        "How did extensive farming affect the peasants?"
      ]
    },

    7: {
      id: 7,
      titulo: "Unions and Labor Struggles",
      periodo: "1970s and 1980s",
      narracion:
        "The banana economic miracle of the 1970s and 1980s was built on the backs of thousands of day laborers living in conditions of extreme exploitation and misery. Workers endured exhausting shifts of up to 18 hours with no days off, housed in overcrowded camps known as 'tambos,' without drinking water or electricity, often separated from their families forming populations of 'machosolos' (lone men). Faced with these deplorable conditions, courageous labor movements emerged, founding Sintrabanano and Sintragro (later merged into the powerful Sintrainagro). Through massive paralyzing strikes, the workers won access to housing, health funds, and dignified labor rights. However, their union success unleashed the hostility of an elite sector allied with state forces and emerging paramilitary groups, who responded with a brutal extermination that stigmatized social protest, triggering the era of greatest political and anti-union violence in the region.",
      hechosClave: [
        "Precarious labor conditions triggered strong protests",
        "Creation of historic unions such as Sintrainagro",
        "Beginning of militarization and worker stigmatization"
      ],
      impacto:
        "They won important labor rights, collective bargaining agreements, and housing, at the enormous cost of human lives.",
      preguntasSugeridas: [
        "Why did the banana workers protest?",
        "What achievements did the unions obtain in Urabá?",
        "What was the relationship between unions and employers?"
      ]
    },

    8: {
      id: 8,
      titulo: "Armed Conflict",
      periodo: "1980s to 2000s",
      narracion:
        "Content warning: The following account addresses episodes of extreme violence and massacres that may be sensitive. Why was Urabá the epicenter of terror? Its geostrategic location explains it: direct access to the Caribbean Sea, proximity to the Pacific via the Atrato, dense jungles ideal for drug trafficking and arms routes, immensely fertile banana lands, the total absence of the State, and a strong labor union movement that was targeted for political extermination. Between 1988 and 2002, the National Center for Historical Memory documented over 150 massacres in the region, unleashed by the territorial dispute between guerrillas (FARC, EPL), paramilitaries (AUC/ACCU), and State agents. In March 1988, paramilitaries stormed the Honduras and La Negra farms, murdering 20 banana workers affiliated with unions. In April 1988, the Punta Coquitos massacre occurred: 27 peasants kidnapped, murdered, and thrown into the Caribbean Sea. On January 23, 1994, FARC guerrillas fired indiscriminately at a community festival in the Obrero neighborhood of Apartadó (La Chinita), murdering 35 people including civilians, women, children, and demobilized EPL members. In August 1995, ACCU paramilitaries perpetrated the El Aracatazo massacre in Chigorodó, killing 18 people in a nightclub. In April 1996, the El Golazo massacre in Apartadó claimed 10 lives, including a child lottery vendor. Massive forced displacement surpassed one million victims in the macro-region. Today, historical memory seeks to dignify each of those victims, seeking truth and justice to heal without forgetting.",
      hechosClave: [
        "Honduras and La Negra (1988): 20 workers murdered by paramilitaries",
        "Punta Coquitos (1988): 27 peasants kidnapped and murdered",
        "La Chinita (1994): 35 people killed by FARC at a community festival",
        "El Aracatazo (1995): 18 people killed in a nightclub in Chigorodó",
        "El Golazo (1996): 10 people murdered in a billiard hall in Apartadó"
      ],
      impacto:
        "It left the most painful mark in the region's history, demanding ongoing processes of memory and restitution.",
      preguntasSugeridas: [
        "What armed groups fought over the region?",
        "Why was Urabá so affected by the violence?",
        "What is Urabá doing to recover its memory?"
      ]
    }
  }
};
