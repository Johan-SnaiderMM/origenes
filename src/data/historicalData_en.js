// src/data/historicalData_en.js
//
// Translated version of historicalData.js for English narratives.
// Rutas auditadas contra public/assets/skyboxes/ el 2026-04-19.

export const HISTORICAL_DATA = [
  {
    id: 'uraba-indigena',
    tituloModulo: 'Indigenous Urabá',
    escenas: [
      {
        id: "cacicazgo",
        tituloEscena: "The Great Chiefdom",
        imagePath: "/assets/skyboxes/Uraba%20indigena/1_El_Gran_Cacicazgo.jpg",
        narracion: "Welcome to the heart of the Darién, where the Cueva, Urabáes, Guna, and Emberá peoples built a civilization that pulsed to the rhythm of the jungle. You stand before the Great Chiefdom: a complex political system where the Council of Elders governed villages of hundreds of families, arbitrated territorial disputes, and guarded the agricultural calendar that ruled the corn plantings. There was no currency here; the bartering of vessels, medicinal resins, and goldwork pieces wove a network of alliances that stretched from the gulf coasts to the depths of the Atrato River. What aspect of this complex political organization would you like to explore?",
        hotspots: [
          { targetSceneId: "taller", label: "Go to the Goldsmith's Workshop", position: [0, -20, -180] }
        ]
      },
      {
        id: "taller",
        tituloEscena: "The Goldsmith's Workshop",
        imagePath: "/assets/skyboxes/Uraba%20indigena/2_El_Taller_del_Orfebre.jpg",
        narracion: "Watch the master goldsmith's hands transforming metal into solidified light. For the peoples of the Darién, gold was neither wealth nor greed: it was the essence of the sun trapped within the earth, a sacred bridge between the world of the living and the spirit realm. Each breastplate, each nose ring, each zoomorphic figure of jaguar or eagle embodied a lineage, a cosmic power. The furnace fire and the artisan's breath were an act of creation as revered as the planting itself.",
        hotspots: [
          { targetSceneId: "cacicazgo", label: "Return to the Chiefdom", position: [-180, -20, 0] },
          { targetSceneId: "defensa", label: "Go to the Defense of the Gulf", position: [0, -20, -180] }
        ]
      },
      {
        id: "defensa",
        tituloEscena: "The Defense of the Gulf",
        imagePath: "/assets/skyboxes/Uraba%20indigena/3_La%20Defensa_del_Golfo.jpg",
        narracion: "This is the domain where jungle and sea merge under the guardianship of the original peoples. The majestic Atrato River —the Great Giver of Life— was the Darién's commercial superhighway: immense canoes laden with corn, smoked fish, macaw feathers, and gold pieces navigated between Caribbean villages and inland communities. The Urabáes warriors patrolled the mangroves with lethal knowledge of every current, every hidden passage, every poisonous plant. No one crossed these waters without their permission.",
        hotspots: [
          { targetSceneId: "taller", label: "Return to the Workshop", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'llegada-espanoles',
    tituloModulo: 'Arrival of the Spanish',
    escenas: [
      {
        id: "asedio",
        tituloEscena: "The Siege and the Pain",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/1_El_Asedio_y_el_Dolor.jpg",
        narracion: "1501. Rodrigo de Bastidas' ships appear on the gulf's horizon and Urabá's destiny fractures forever. What you see is not a simple landing: it is the brutal collision of two worlds. Toledo steel against arrows poisoned with curare and toxic frog extract. In 1510, Alonso de Ojeda founds the fort of San Sebastián de Urabá —the first European settlement on the mainland— but the jungle devours him alive. The suffocating heat, fevers, and hunger decimate his men. Cartographer Juan de la Cosa dies from a poisoned arrow. Ojeda himself is wounded and cauterizes his wound with red-hot iron to survive. Do you want to learn about the guerrilla tactics that made the indigenous invincible in this jungle?",
        hotspots: [
          { targetSceneId: "resistencia", label: "Indigenous Resistance", position: [0, -20, -180] }
        ]
      },
      {
        id: "resistencia",
        tituloEscena: "Indigenous Resistance Tactics",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/2_T%C3%A1cticas_de_Resistencia_Ind%C3%ADgena.jpg",
        narracion: "The jungle was the ultimate weapon. The Urabáes warriors never presented open battle: they dissolved into the foliage like ghosts, launching showers of poisoned darts from invisible positions. The Spaniards, suffocating inside their metal armor under the tropical sun, couldn't pursue them. Every trail was a trap. Every river, an ambush. The Urabáes burned their own crops rather than let them fall into enemy hands, condemning the invaders to starvation.",
        hotspots: [
          { targetSceneId: "asedio", label: "Return to the Siege", position: [-180, -20, 0] },
          { targetSceneId: "partida", label: "Abandonment and Departure", position: [0, -20, -180] }
        ]
      },
      {
        id: "partida",
        tituloEscena: "Abandonment and Departure",
        imagePath: "/assets/skyboxes/Llegada%20de%20los%20espa%C3%B1oles/3_Abandono_y_Partida.jpg",
        narracion: "Eight months of hell. Ojeda departs desperately seeking reinforcements and never returns. The survivors —starving, sick, terrified— burn what remains of Fort San Sebastián and flee westward guided by Vasco Núñez de Balboa. The jungle reclaims its territory within weeks. The first attempt to conquer the Darién ends in absolute defeat, swallowed by the very land it sought to dominate.",
        hotspots: [
          { targetSceneId: "resistencia", label: "Return to the Resistance", position: [-180, -20, 0] }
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
        tituloEscena: "The First City",
        imagePath: "/assets/skyboxes/santa-maria-antigua/1_el_laboratorio_colonial.jpg",
        narracion: "Welcome to the most bizarre experiment of the conquest. In 1510, Balboa and Enciso founded Santa María la Antigua del Darién: the first Spanish city on the continental mainland. Picture it: a mayor, a bishop, a municipal council, and cobblestone plazas... sunk in the mud of an impenetrable jungle. This was the capital of the Governorship of Castilla de Oro, a megalomaniac dream of transplanting Europe into the heart of the tropics. Colonists died of fevers, hunger, and snakebites. But they kept building, obsessed with the gold they had been promised. Can you imagine everyday life in a European city surrounded by a jungle that wanted to devour it?",
        hotspots: [
          { targetSceneId: "expedicion-pacifico", label: "Go to the Expedition to the Pacific", position: [0, -20, -180] }
        ]
      },
      {
        id: "expedicion-pacifico",
        tituloEscena: "The Expedition to the Pacific",
        imagePath: "/assets/skyboxes/santa-maria-antigua/2_la_gran_expedicion.jpg",
        narracion: "September 1513. From these very muddy streets, Vasco Núñez de Balboa gathered 190 Spaniards, hundreds of indigenous guides, and his fearsome 'leoncios' —war dogs trained to kill— and launched himself into the green void of the Darién. After weeks of brutal marching through swamps, insects, and fevers, Balboa climbed the Sierra's crest and became the first European to sight the vast Pacific Ocean. A moment that changed world geography, born from the mud of this impossible city.",
        hotspots: [
          { targetSceneId: "primera-ciudad", label: "Return to The First City", position: [-180, -20, 0] },
          { targetSceneId: "fuego-abandono", label: "Go to Fire and Abandonment", position: [0, -20, -180] }
        ]
      },
      {
        id: "fuego-abandono",
        tituloEscena: "Fire and Abandonment",
        imagePath: "/assets/skyboxes/santa-maria-antigua/3_la_selva_reclama_lo_suyo.jpg",
        narracion: "The colonial dream crumbled as fast as it was built. In 1519, Governor Pedro Arias Dávila —the same man who ordered Balboa's beheading for treason— moved the capital to the new City of Panama. By 1524, he ordered the total depopulation of Santa María. The indigenous peoples attacked and burned the abandoned city, reclaiming their land. Within months, the relentless Darién jungle devoured every stone, every wall, every church. The first continental capital became a green ghost, swallowed by the very nature it sought to dominate.",
        hotspots: [
          { targetSceneId: "expedicion-pacifico", label: "Return to the Expedition", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'tagua-caucho',
    tituloModulo: 'Rediscovery: Tagua and Rubber',
    escenas: [
      {
        id: "extraccion",
        tituloEscena: "Extraction",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/1_Las_Venas_de_la_Selva.jpg",
        narracion: "In the late 19th century, Urabá awoke once more through its jungle veins. Tagua, the vegetable ivory, and rubber became the new gold. In the logging camps, the work was exhausting and lawless. A New Port was founded to connect Urabá with the world, exporting our jungles' natural wealth. This era brought progress, but also a voracious exploitation that began to transform the ecosystem forever. Would you like to know what life was like for workers extracting rubber under the suffocating Darién heat?",
        hotspots: [
          { targetSceneId: "campamento", label: "Go to the Logging Camp", position: [0, -20, -180] }
        ]
      },
      {
        id: "campamento",
        tituloEscena: "Logging Camp",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/2_El_Campamento_Maderero.jpg",
        narracion: "Here, amidst the humidity and mosquitoes, rudimentary logging camps were erected. Settlers from Antioquia and Chocó lived on the edge, extracting precious timber that would fuel the progress of other continents.",
        hotspots: [
          { targetSceneId: "extraccion", label: "Return to Extraction", position: [-180, -20, 0] },
          { targetSceneId: "nuevo-puerto", label: "Go to The New Port", position: [0, -20, -180] }
        ]
      },
      {
        id: "nuevo-puerto",
        tituloEscena: "The New Port",
        imagePath: "/assets/skyboxes/Redescubrimiento%20tagua%20y%20caucho/3_El_Nuevo_Puerto.jpg",
        narracion: "And so the port was born, connecting our jungle corner to the world. Ships thirsty for our riches set sail from these waters, reintegrating Urabá into international trade routes.",
        hotspots: [
          { targetSceneId: "campamento", label: "Return to the Camp", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'carretera-al-mar',
    tituloModulo: 'Road to the Sea',
    escenas: [
      {
        id: "dabeiba",
        tituloEscena: "Dabeiba",
        imagePath: "/assets/skyboxes/carretera_al_mar/1_dabeiba.jpg",
        narracion: "This is the dream of connectivity. Between 1926 and 1955, Antioquia was determined to carve its way to the Caribbean. From Dabeiba, workers drilled through the mountains with dynamite and sweat. Mutatá was the base camp for this engineering feat that finally took us to Turbo, giving Medellín its long-awaited outlet to the sea. It was a project that changed the department's economy, but it also opened the door to massive and chaotic colonization. What engineering challenge from this route would you like to learn about?",
        hotspots: [
          { targetSceneId: "mutata", label: "Advance to Mutatá", position: [0, -20, -180] }
        ]
      },
      {
        id: "mutata",
        tituloEscena: "Mutatá",
        imagePath: "/assets/skyboxes/carretera_al_mar/2_mutata.jpg",
        narracion: "In these jungles of Mutatá, mud and plagues demanded retreat. But the Antioquian dreamed of caressing the sea, pushing the road forward with a will that defied the tropical plague itself.",
        hotspots: [
          { targetSceneId: "dabeiba", label: "Return to Dabeiba", position: [-180, -20, 0] },
          { targetSceneId: "turbo", label: "Toward Turbo", position: [0, -20, -180] }
        ]
      },
      {
        id: "turbo",
        tituloEscena: "Turbo",
        imagePath: "/assets/skyboxes/carretera_al_mar/3_turbo.jpg",
        narracion: "Turbo finally delivered the vast blue to us! After decades of blood and sweat, Antioquia kissed the waves of the Caribbean sea, forever transforming our destiny and culture.",
        hotspots: [
          { targetSceneId: "mutata", label: "Return to Mutatá", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'era-del-banano',
    tituloModulo: 'The Banana Era',
    escenas: [
      {
        id: "finca",
        tituloEscena: "The Heart of the Farm",
        imagePath: "/assets/skyboxes/la_era_del_banano/1_el_corazon_de_la_finca.jpg",
        narracion: "You are entering the region's economic core. Since 1959, the banana transformed Urabá into an agroindustrial powerhouse. What you see in the packing plant is the result of a massive export system that placed our fruit in supermarkets worldwide. The Waffe of Turbo became the departure point for millions of boxes. But this green wealth came with a high social cost and an unprecedented transformation of the rural landscape. Are you interested in knowing how the banana changed the face of municipalities like Apartadó and Chigorodó?",
        hotspots: [
          { targetSceneId: "empacadora", label: "Go to the Packing Plant", position: [0, -20, -180] }
        ]
      },
      {
        id: "empacadora",
        tituloEscena: "The Packing Plant",
        imagePath: "/assets/skyboxes/la_era_del_banano/2_la_empacadora.jpg",
        narracion: "The overflowing boxes travel to distant lands, carrying the sweetness of our core. The packing plants are the rhythmic heart where the fruit that gives us life prepares for its march across the world.",
        hotspots: [
          { targetSceneId: "finca", label: "Return to the Farm", position: [-180, -20, 0] },
          { targetSceneId: "waffe", label: "Go to the Waffe", position: [0, -20, -180] }
        ]
      },
      {
        id: "waffe",
        tituloEscena: "The Waffe of Turbo",
        imagePath: "/assets/skyboxes/la_era_del_banano/3_el_waffe_de_turbo.jpg",
        narracion: "The old pier whispers tales of giant freighters and salty farewells. Here, our region's effort floats toward the open sea, etching our eternal legacy into the water.",
        hotspots: [
          { targetSceneId: "empacadora", label: "Return to the Packing Plant", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'sindicatos-luchas',
    tituloModulo: 'Unions and Labor Struggles',
    escenas: [
      {
        id: "tambos",
        tituloEscena: "The 'Tambos'",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/1_Los_'Tambos'.jpg",
        narracion: "This is a story of dignity and labor struggle. In the 'tambos' and on the farms, banana workers raised the labor cry to demand basic conditions: health, housing, and fair wages. Urabá was the cradle of one of Colombia's strongest union movements, but tragically, that struggle was stigmatized. Massacres and persecution attempted to silence the leaders, but Urabá's social fabric remained resilient. It is a painful but essential chapter to understand our current identity. Would you like to delve deeper into how strikes were organized amidst the plantations?",
        hotspots: [
          { targetSceneId: "grito-obrero", label: "Go to The Labor Cry", position: [0, -20, -180] }
        ]
      },
      {
        id: "grito-obrero",
        tituloEscena: "The Labor Cry",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/2_El_Grito_Obrero.jpg",
        narracion: "The banana plantations stopped. Massive strikes led by brave union movements challenged labor exploitation. Together, shoulder to shoulder, the workers secured dignified housing and rights that had been denied to them for years.",
        hotspots: [
          { targetSceneId: "tambos", label: "Return to The Tambos", position: [-180, -20, 0] },
          { targetSceneId: "masacre", label: "Go to The Massacre", position: [0, -20, -180] }
        ]
      },
      {
        id: "masacre",
        tituloEscena: "The Massacre",
        imagePath: "/assets/skyboxes/Sindicatos%20y%20luchas%20laborales/3_La_masacre.jpg",
        narracion: "But success came at a terrifying price. The union struggle enraged an elite that, allied with incipient paramilitary forces, responded with political extermination and armed violence against these just demands. It was the beginning of our darkest night.",
        hotspots: [
          { targetSceneId: "grito-obrero", label: "Return to The Labor Cry", position: [-180, -20, 0] }
        ]
      }
    ]
  },
  {
    id: 'conflicto-armado',
    tituloModulo: 'Armed Conflict',
    escenas: [
      {
        id: "ausencia-fincas",
        tituloEscena: "The Absence (Farms)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/1_La_Ausencia.jpg",
        narracion: "Warning: this chapter addresses extreme violence with respect and documentary rigor. Why was Urabá the epicenter of terror? Its geostrategic location explains everything: direct access to the Caribbean Sea, proximity to the Pacific via the Atrato, dense jungles ideal for drug trafficking and arms routes, immensely fertile banana lands, and the total absence of the State. Between 1988 and 2002, the National Center for Historical Memory documented over 150 massacres in this region. Guerrillas —FARC and EPL—, AUC paramilitaries, and State agents fought over this territory with a brutality that left thousands dead and forced over one million people to flee their homes in the macro-region. What you see here are abandoned farms: the silence where life once thrived. Is there any aspect of this tragedy you’d like to understand more deeply?",
        hotspots: [
          { targetSceneId: "ruinas-coquitos", label: "Go to The Ruins and the Sea", position: [0, -20, -180] }
        ]
      },
      {
        id: "ruinas-coquitos",
        tituloEscena: "The Ruins and the Sea (Coquitos)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/2_Las_Ruinas_y_el_Mar.jpg",
        narracion: "March 1988: paramilitaries storm the Honduras and La Negra banana farms at dawn, murdering 20 workers affiliated with unions. Barely a month later, in April 1988, the Punta Coquitos massacre occurs: 27 peasants are kidnapped from their homes, murdered, and thrown into the Caribbean sea. Their houses were burned to the ground. The candles you see today on this silent coast represent the eternal mourning of a fishing community that lost everything in a single night of horror.",
        hotspots: [
          { targetSceneId: "ausencia-fincas", label: "Return to The Absence", position: [-180, -20, 0] },
          { targetSceneId: "silencio-chinita", label: "Go to The Silence of the Obrero Neighborhood", position: [0, -20, -180] }
        ]
      },
      {
        id: "silencio-chinita",
        tituloEscena: "The Silence (La Chinita)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/3_El_Silencio_del_Barrio_Obrero.jpg",
        narracion: "January 23, 1994. The Obrero neighborhood in Apartadó, known as La Chinita. A community festival to raise school funds gathers entire families at the neighborhood court. At 10 PM, a FARC guerrilla commando bursts in and fires indiscriminately into the crowd. 35 people are murdered: civilians, women, children, elderly, and demobilized EPL members trying to rebuild their lives. The loss of innocence was absolute. This place, which once vibrated with music and laughter, became a monument to silence.",
        hotspots: [
          { targetSceneId: "ruinas-coquitos", label: "Return to The Ruins and the Sea", position: [-180, -20, 0] },
          { targetSceneId: "espacio-cerrado", label: "Go to The Closed Space", position: [0, -20, -180] }
        ]
      },
      {
        id: "espacio-cerrado",
        tituloEscena: "The Closed Space",
        imagePath: "/assets/skyboxes/Conflicto%20armado/4_El_Espacio_Cerrado.jpg",
        narracion: "Violence invaded social gathering spaces. In August 1995, ACCU paramilitaries perpetrated the El Aracatazo massacre in Chigorodó: they stormed a nightclub and murdered 18 innocent people who were dancing. In April 1996, the El Golazo massacre in Apartadó claimed 10 more lives —including that of a child lottery vendor— when paramilitaries opened fire in a billiard hall. These memorials you see at the doors represent places of life transformed into monuments to collective grief.",
        hotspots: [
          { targetSceneId: "silencio-chinita", label: "Return to The Silence", position: [-180, -20, 0] },
          { targetSceneId: "exodo-desplazamiento", label: "Go to The Exodus", position: [0, -20, -180] }
        ]
      },
      {
        id: "exodo-desplazamiento",
        tituloEscena: "The Exodus (Displacement)",
        imagePath: "/assets/skyboxes/Conflicto%20armado/5_El_%C3%89xodo.jpg",
        narracion: "The armed conflict did not just leave bodies; it left Urabá's soul shattered. Observe this symbolic exodus: hundreds of thousands of families were forcibly displaced from their lands, surpassing one million displacement victims in the macro-region over the years. They lost their farms, their animals, their memories. Many never returned. Today, historical memory seeks to dignify each one of those victims, seeking truth and justice to heal without forgetting. This viewer exists so that pain is never repeated.",
        hotspots: [
          { targetSceneId: "espacio-cerrado", label: "Return to The Closed Space", position: [-180, -20, 0] }
        ]
      }
    ]
  }
];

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
