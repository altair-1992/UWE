// UWE v2.0 Beta 2 — composable world/creation systems.
// This registry is deliberately separate from legacy preset and variant IDs.
// Legacy presets remain available as compatibility sources until the new UI is migrated.

const UWE_WORLD_FOUNDATIONS = {
  cultivation: { id:'cultivation', name:'Cultivation', description:'Qi, Dao, sects, realms and immortal advancement.', legacyPresetId:'cultivation', tags:['fantasy','cultivation','eastern','progression'], progression:['cultivation_realm'], status:'active' },
  wuxia: { id:'wuxia', name:'Wuxia', description:'Jianghu, martial lineages, rivalries and human-scale mastery.', legacyPresetId:'wuxia', tags:['martial','jianghu','eastern'], progression:['martial_mastery'], status:'active' },
  low_fantasy: { id:'low_fantasy', name:'Low Fantasy', description:'Grounded kingdoms, feudal politics and restrained supernatural elements.', legacyPresetId:'medieval', tags:['fantasy','medieval','grounded'], progression:['martial_mastery','social_reputation'], status:'active' },
  high_fantasy: { id:'high_fantasy', name:'High Fantasy', description:'Ancient magic, elder peoples and supernatural world-scale forces.', legacyPresetId:'medieval', legacyVariantId:'high_fantasy', tags:['fantasy','high_magic','elder_races'], progression:['arcane_mastery','social_reputation'], status:'active' },
  post_apocalyptic: { id:'post_apocalyptic', name:'Post-Apocalyptic', description:'Civilization collapse, scarcity, hazards and rebuilding.', legacyPresetId:'post_apocalyptic', tags:['survival','collapse','scarcity'], progression:['survival_skills','social_reputation'], status:'active' },
  grimdark: { id:'grimdark', name:'Grimdark', description:'War, corruption, brutal institutions and costly choices.', legacyPresetId:'grimdark', tags:['war','corruption','grim'], progression:['martial_mastery','social_reputation'], status:'active' },
  urban_fantasy: { id:'urban_fantasy', name:'Urban Fantasy', description:'Modern society with hidden supernatural forces and institutions.', legacyPresetId:'urban_fantasy', tags:['modern','supernatural','hidden_world'], progression:['arcane_mastery','social_reputation'], status:'active' },
  scifi: { id:'scifi', name:'Sci-Fi', description:'Technology, advanced societies, space and frontier systems.', legacyPresetId:'scifi', tags:['technology','space','future'], progression:['technical_mastery','social_reputation'], status:'active' },
  system_gates: { id:'system_gates', name:'System Gates', description:'Hunters, ranked threats, Gates, raids and systemic advancement.', legacyPresetId:'system_gates', tags:['system','hunters','dungeons'], progression:['system_rank'], status:'active' },
  tower_trials: { id:'tower_trials', name:'Tower Trials', description:'Floor-based ascension, trials, sponsors and escalating tests.', legacyPresetId:'tower_trials', tags:['tower','trials','system'], progression:['tower_floor'], status:'active' },
  seafaring: { id:'seafaring', name:'Seafaring', description:'Ships, crews, maritime powers, exploration and oceanic danger.', legacyPresetId:'seafaring', tags:['ocean','ships','exploration'], progression:['maritime_reputation','skill_mastery'], status:'active' },
  custom: { id:'custom', name:'Custom World', description:'A user-defined universe with configurable rules and systems.', legacyPresetId:'blank', tags:['custom'], progression:[], status:'active' }
};

// Options here are reusable building blocks, not additional world presets.
const UWE_WORLD_MODIFIERS = {
  modern_cultivation: { id:'modern_cultivation', name:'Modern Cultivation', description:'Cultivation exists alongside contemporary institutions and technology.', type:'world_modifier', compatibleWorlds:['cultivation','urban_fantasy','custom'], conflictsWith:['feudal_society'], addsMechanics:['modern_institutions','modern_technology_context'], ruleDirectives:['Cultivation institutions coexist with modern civic systems and technology; neither automatically replaces the other.'], tags:['modern','cultivation'] },
  academy: { id:'academy', name:'Academy', description:'Adds an organized institution for teaching, examinations and student relationships.', type:'world_modifier', compatibleWorlds:['cultivation','wuxia','low_fantasy','high_fantasy','urban_fantasy','scifi','system_gates','tower_trials','custom'], addsMechanics:['academy_calendar','courses','examinations','student_relations'], ruleDirectives:['The academy has courses, examinations, schedules and student relationships that can generate ongoing events.'], tags:['institution','education'] },
  high_magic: { id:'high_magic', name:'High Magic', description:'Supernatural practice is common, accessible or institutionally established.', type:'world_modifier', compatibleWorlds:['cultivation','low_fantasy','high_fantasy','urban_fantasy','custom'], conflictsWith:['magic_absent'], addsMechanics:['common_supernatural_practice'], ruleDirectives:['Magic is an established part of public or institutional life; access, training and consequences should be reflected consistently.'], tags:['magic'] },
  low_magic: { id:'low_magic', name:'Low Magic', description:'Supernatural events and powers are rare or difficult to access.', type:'world_modifier', compatibleWorlds:['low_fantasy','high_fantasy','urban_fantasy','custom'], conflictsWith:['high_magic','magic_absent'], addsMechanics:['rare_supernatural_events'], ruleDirectives:['Magic is uncommon; supernatural events should remain rare, costly or difficult to verify.'], tags:['magic'] },
  ancient_races: { id:'ancient_races', name:'Ancient Races', description:'Adds non-human lineages with distinct ancestral cultures.', type:'world_modifier', compatibleWorlds:['high_fantasy','cultivation','custom'], addsMechanics:['nonhuman_lineages','ancestral_cultures'], ruleDirectives:['Non-human lineages have distinct histories and cultures; do not treat them as a single uniform faction.'], tags:['lineage','fantasy'] },
  hidden_academy: { id:'hidden_academy', name:'Hidden Academy', description:'A concealed school operates within an otherwise ordinary society.', type:'world_modifier', compatibleWorlds:['urban_fantasy','custom'], requires:['hidden_supernatural'], addsMechanics:['concealed_school','secret_admissions'], ruleDirectives:['The academy conceals its location, membership or activities from ordinary public institutions.'], tags:['institution','hidden_world'] },
  hidden_supernatural: { id:'hidden_supernatural', name:'Hidden Supernatural Society', description:'Supernatural communities conceal their existence from the public.', type:'world_modifier', compatibleWorlds:['urban_fantasy','custom'], addsMechanics:['masquerade','supernatural_societies'], ruleDirectives:['Supernatural groups maintain secrecy and manage exposure to the ordinary public.'], tags:['supernatural','hidden_world'] },
  cybernetics: { id:'cybernetics', name:'Cybernetic Society', description:'Cybernetic augmentation and implant upkeep are part of society.', type:'world_modifier', compatibleWorlds:['scifi','post_apocalyptic','custom'], addsMechanics:['augmentation','implant_maintenance'], ruleDirectives:['Cybernetic augmentation requires maintenance and may create costs, dependencies or social consequences.'], tags:['technology','augmentation'] },
  post_collapse: { id:'post_collapse', name:'Civilization in Ruins', description:'Infrastructure is damaged and communities face scarcity while rebuilding.', type:'world_modifier', compatibleWorlds:['scifi','grimdark','urban_fantasy','custom'], addsMechanics:['scarcity','damaged_infrastructure','reconstruction'], ruleDirectives:['Infrastructure is damaged, resources are constrained and reconstruction competes with immediate survival needs.'], tags:['collapse','scarcity'] },
  virtual_world: { id:'virtual_world', name:'Virtual World', description:'Identity, avatars and simulation rules shape the setting.', type:'world_modifier', compatibleWorlds:['scifi','system_gates','tower_trials','custom'], addsMechanics:['avatar_identity','simulation_rules'], ruleDirectives:['Avatar identity and simulation rules may differ from physical-world identity and causality; enforce the established boundary rules.'], tags:['virtual','system'] },
  feudal_society: { id:'feudal_society', name:'Feudal Society', description:'Landholding, vassalage and inherited obligations structure political power.', type:'world_modifier', compatibleWorlds:['low_fantasy','high_fantasy','grimdark','custom'], conflictsWith:['modern_cultivation'], addsMechanics:['landed_titles','vassal_obligations'], ruleDirectives:['Land, titles and vassal obligations structure political authority and create reciprocal duties.'], tags:['politics','feudal'] },
  magic_absent: { id:'magic_absent', name:'No Supernatural Magic', description:'The world follows mundane causality without supernatural magic.', type:'world_modifier', compatibleWorlds:['low_fantasy','scifi','post_apocalyptic','custom'], conflictsWith:['high_magic','low_magic','ancient_races'], addsMechanics:['mundane_causality'], ruleDirectives:['Do not introduce supernatural magic as an ordinary causal force; explain extraordinary events through mundane or technological causes.'], tags:['mundane'] },
  spiritual_energy_rich:{id:'spiritual_energy_rich',name:'Abundant Spiritual Energy',description:'Ambient spiritual energy is plentiful, though its quality and distribution may vary.',category:'metaphysical',compatibleWorlds:['cultivation','high_fantasy','custom'],addsMechanics:['spiritual_energy_abundance','regional_energy_variance'],ruleDirectives:['Spiritual energy is abundant but unevenly distributed; locations, resources and competition reflect local concentration.'],tags:['cultivation','energy']},
  spiritual_energy_scarce:{id:'spiritual_energy_scarce',name:'Scarce Spiritual Energy',description:'Spiritual energy is limited, degraded or difficult to access.',category:'metaphysical',compatibleWorlds:['cultivation','wuxia','low_fantasy','custom'],conflictsWith:['spiritual_energy_rich'],addsMechanics:['spiritual_energy_scarcity','resource_competition'],ruleDirectives:['Spiritual energy is scarce; advancement depends on access, efficiency, stored resources or unusual opportunities.'],tags:['cultivation','scarcity']},
  leyline_network:{id:'leyline_network',name:'Leyline Network',description:'Invisible or visible currents connect important places and sources of power.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['leyline_routes','power_nodes'],ruleDirectives:['Powerful currents connect locations; settlements, sacred sites and conflicts may form around nodes and routes.'],tags:['energy','geography']},
  elemental_world:{id:'elemental_world',name:'Elemental World',description:'Elemental forces strongly shape environments, abilities and natural phenomena.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['elemental_affinities','elemental_hazards'],ruleDirectives:['Elemental forces influence environments and abilities, with local strengths, interactions and hazards.'],tags:['elemental','environment']},
  divine_intervention:{id:'divine_intervention',name:'Divine Intervention',description:'Gods or higher beings can directly influence mortal affairs under defined limits.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['divine_influence','divine_bargains'],ruleDirectives:['Divine beings may intervene, but their reach, costs, motives and limitations must remain consistent.'],tags:['divine','cosmic']},
  multiple_dimensions:{id:'multiple_dimensions',name:'Multiple Dimensions',description:'Distinct planes or dimensions coexist and can sometimes be reached.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['dimensional_travel','plane_boundaries'],ruleDirectives:['Multiple dimensions exist with distinct conditions and access constraints; travel requires an established method.'],tags:['dimensions','cosmic']},
  realm_hierarchy:{id:'realm_hierarchy',name:'Hierarchical Realms',description:'The setting contains higher and lower realms with different conditions and thresholds.',category:'metaphysical',compatibleWorlds:['cultivation','high_fantasy','system_gates','tower_trials','custom'],addsMechanics:['realm_access','realm_pressure'],ruleDirectives:['Higher and lower realms differ in conditions, access and power; crossing boundaries has meaningful requirements and consequences.'],tags:['realms','progression']},
  fate_destiny:{id:'fate_destiny',name:'Fate and Destiny',description:'Fate, prophecy or cosmic patterns influence events without removing agency.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['fate_threads','prophecy_events'],ruleDirectives:['Prophecies and fate may shape probabilities and pressures but should not erase character agency or guarantee outcomes.'],tags:['fate','cosmic']},
  clan_society:{id:'clan_society',name:'Clan-Based Society',description:'Kinship groups and extended lineages are major social and political institutions.',category:'society',compatibleWorlds:'*',addsMechanics:['clan_lineages','kinship_obligations'],ruleDirectives:['Clans organize identity, mutual obligations, inheritance and political influence; internal divisions remain possible.'],tags:['clan','society']},
  sect_society:{id:'sect_society',name:'Sect-Based Society',description:'Sects and schools organize knowledge, training, protection and political influence.',category:'society',compatibleWorlds:['cultivation','wuxia','high_fantasy','custom'],addsMechanics:['sect_hierarchy','sect_relations'],ruleDirectives:['Sects have ranks, resources, obligations, rivalries and relationships with surrounding communities.'],tags:['sect','institution']},
  guild_society:{id:'guild_society',name:'Guild Civilization',description:'Professional guilds regulate trades, training, standards and mutual support.',category:'society',compatibleWorlds:'*',addsMechanics:['guild_membership','trade_standards'],ruleDirectives:['Guilds influence professional access, reputation, training and commercial standards.'],tags:['guild','economy']},
  empire_dominance:{id:'empire_dominance',name:'Imperial Dominance',description:'One or more large empires shape regional politics and administration.',category:'politics',compatibleWorlds:'*',addsMechanics:['imperial_administration','imperial_diplomacy'],ruleDirectives:['Imperial power operates through institutions, provincial authorities, diplomacy and contested borders.'],tags:['empire','politics']},
  city_state_network:{id:'city_state_network',name:'City-State Network',description:'Independent cities maintain shifting alliances, rivalries and trade relations.',category:'politics',compatibleWorlds:'*',addsMechanics:['city_state_diplomacy','urban_trade'],ruleDirectives:['Independent cities negotiate alliances, trade, defense and disputes without assuming a universal central ruler.'],tags:['cities','politics']},
  nomadic_civilizations:{id:'nomadic_civilizations',name:'Nomadic Civilizations',description:'Mobile peoples and seasonal routes are central to the world’s societies.',category:'society',compatibleWorlds:'*',addsMechanics:['migration_routes','mobile_settlements'],ruleDirectives:['Mobile societies maintain routes, seasonal patterns, portable institutions and relationships with settled populations.'],tags:['nomadic','culture']},
  corporate_power:{id:'corporate_power',name:'Corporate Power',description:'Large commercial organizations wield political and social influence.',category:'politics',compatibleWorlds:['scifi','urban_fantasy','post_apocalyptic','custom'],addsMechanics:['corporate_influence','private_security'],ruleDirectives:['Corporations may control infrastructure, employment, services or security, but their authority has limits and competitors.'],tags:['corporate','economy']},
  magitech:{id:'magitech',name:'Magitech Integration',description:'Magic and engineered technology are deliberately combined.',category:'technology',compatibleWorlds:['cultivation','high_fantasy','urban_fantasy','scifi','custom'],addsMechanics:['magitech_devices','arcane_infrastructure'],ruleDirectives:['Magic and technology can be combined through defined engineering principles, costs, expertise and failure modes.'],tags:['magic','technology']},
  spacefaring:{id:'spacefaring',name:'Spacefaring Civilization',description:'Reliable travel and settlement beyond a homeworld are possible.',category:'technology',compatibleWorlds:['scifi','custom'],addsMechanics:['space_travel','offworld_settlements'],ruleDirectives:['Space travel has defined travel times, logistics, hazards and political consequences.'],tags:['space','technology']},
  advanced_ai:{id:'advanced_ai',name:'Advanced Artificial Intelligence',description:'Autonomous artificial intelligences operate as consequential actors.',category:'technology',compatibleWorlds:['scifi','post_apocalyptic','custom'],addsMechanics:['ai_agents','machine_governance'],ruleDirectives:['Artificial intelligences have defined capabilities, goals, constraints and legal or social status.'],tags:['ai','technology']},
  lost_technology:{id:'lost_technology',name:'Ancient Lost Technology',description:'Remnants of a more advanced civilization survive and can be rediscovered.',category:'technology',compatibleWorlds:'*',addsMechanics:['tech_relics','recovery_expeditions'],ruleDirectives:['Lost technology is rare, incomplete or difficult to maintain; rediscovery does not automatically restore its original civilization.'],tags:['relics','technology']},
  floating_continents:{id:'floating_continents',name:'Floating Continents',description:'Large landmasses or regions remain suspended above the surface.',category:'geography',compatibleWorlds:['high_fantasy','cultivation','custom'],addsMechanics:['vertical_geography','sky_routes'],ruleDirectives:['Floating landmasses create vertical geography, access routes, weather differences and distinct settlement patterns.'],tags:['geography','sky']},
  underground_world:{id:'underground_world',name:'Vast Subterranean World',description:'Extensive underground regions support settlements, ecosystems or civilizations.',category:'geography',compatibleWorlds:'*',addsMechanics:['subterranean_routes','underground_ecology'],ruleDirectives:['Subterranean regions have their own resources, hazards, travel networks and settlement conditions.'],tags:['geography','underground']},
  oceanic_world:{id:'oceanic_world',name:'Ocean-Dominant World',description:'Oceans dominate geography, transport, resources and political power.',category:'geography',compatibleWorlds:['seafaring','scifi','high_fantasy','custom'],addsMechanics:['ocean_routes','maritime_resources'],ruleDirectives:['Ocean access, navigation, weather, ports and maritime resources shape civilization and strategic power.'],tags:['ocean','geography']},
  beast_ecology:{id:'beast_ecology',name:'Powerful Beast Ecology',description:'Powerful creatures occupy ecological niches and influence territorial balance.',category:'species',compatibleWorlds:['cultivation','high_fantasy','post_apocalyptic','seafaring','custom'],addsMechanics:['beast_territories','creature_ecology'],ruleDirectives:['Powerful beasts have habitats, food sources, migration, territorial behavior and ecological effects; they are not all hostile.'],tags:['beasts','ecology']},
  ancient_bloodlines:{id:'ancient_bloodlines',name:'Ancient Bloodlines',description:'Inherited lineages carry distinctive traits, obligations or dormant potential.',category:'species',compatibleWorlds:'*',addsMechanics:['bloodline_traits','lineage_politics'],ruleDirectives:['Bloodlines may grant traits and obligations, but individuals vary and lineage does not dictate personality.'],tags:['bloodline','lineage']},
  monster_ecology:{id:'monster_ecology',name:'Structured Monster Ecology',description:'Monsters reproduce, compete, migrate and occupy ecological roles.',category:'species',compatibleWorlds:['cultivation','high_fantasy','system_gates','post_apocalyptic','custom'],addsMechanics:['monster_habitats','monster_migration'],ruleDirectives:['Monsters form ecological systems with habitats, population pressures and interactions rather than appearing only as random encounters.'],tags:['monsters','ecology']},
  constant_warfare:{id:'constant_warfare',name:'Persistent Warfare',description:'Armed conflicts are widespread and shape ordinary institutions and resources.',category:'conflict',compatibleWorlds:'*',addsMechanics:['war_fronts','military_logistics'],ruleDirectives:['Ongoing wars affect recruitment, supply, displacement, diplomacy and civilian life; conflict fronts evolve over time.'],tags:['war','conflict']},
  sealed_ancient_threat:{id:'sealed_ancient_threat',name:'Sealed Ancient Threat',description:'A dangerous entity or force remains contained under fragile conditions.',category:'conflict',compatibleWorlds:'*',addsMechanics:['seal_integrity','threat_omens'],ruleDirectives:['The sealed threat has a defined containment mechanism, warning signs and factions with competing interests in its fate.'],tags:['threat','ancient']},
  dimensional_invasion:{id:'dimensional_invasion',name:'Dimensional Incursions',description:'Entities or forces from elsewhere periodically breach into the world.',category:'conflict',compatibleWorlds:'*',addsMechanics:['dimensional_breaches','incursion_response'],ruleDirectives:['Incursions have origins, patterns, warning signs and consequences; their frequency and scale must remain consistent.'],tags:['dimensions','invasion']},
  resource_wars:{id:'resource_wars',name:'Resource Wars',description:'Competition over strategically important resources drives conflict.',category:'conflict',compatibleWorlds:'*',addsMechanics:['resource_conflict','supply_routes'],ruleDirectives:['Resource conflicts emerge from identifiable scarcity, control, logistics and competing claims.'],tags:['resources','war']},
  system_interface:{id:'system_interface',name:'System Interface',description:'People can access a structured interface that exposes status, tasks or progression.',category:'special',compatibleWorlds:['system_gates','tower_trials','scifi','cultivation','custom'],addsMechanics:['status_interface','system_notifications'],ruleDirectives:['The system interface follows explicit rules for visibility, access, information accuracy and limitations.'],tags:['system','progression']},
  dungeon_network:{id:'dungeon_network',name:'Dungeon Network',description:'Dungeons form a connected or recurring feature of the world.',category:'special',compatibleWorlds:['system_gates','tower_trials','cultivation','high_fantasy','scifi','custom'],addsMechanics:['dungeon_sites','dungeon_rewards'],ruleDirectives:['Dungeons have origins, internal ecology, access conditions and risk-reward structures; their contents are not arbitrary.'],tags:['dungeons','exploration']},
  time_dilation_zones:{id:'time_dilation_zones',name:'Time Dilation Zones',description:'Time passes at different rates in specific regions or spaces.',category:'special',compatibleWorlds:'*',addsMechanics:['local_time_rates','time_boundary_rules'],ruleDirectives:['Time differences are localized and governed by clear entry, exit, synchronization and consequence rules.'],tags:['time','space']},
  pocket_dimensions:{id:'pocket_dimensions',name:'Pocket Dimensions',description:'Contained spaces exist with their own internal boundaries and conditions.',category:'special',compatibleWorlds:'*',addsMechanics:['pocket_space_access','contained_environments'],ruleDirectives:['Pocket dimensions have defined access points, capacity, internal conditions and limits on interaction with the outside world.'],tags:['dimensions','space']},
  soul_cycle:{id:'soul_cycle',name:'Soul Reincarnation Cycle',description:'Souls may pass through a structured cycle of death, transition and rebirth.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['soul_transition','rebirth_records'],ruleDirectives:['Souls follow a defined transition cycle; memory, identity and exceptions require consistent rules.'],tags:['soul','reincarnation']},
  karmic_balance:{id:'karmic_balance',name:'Karmic Consequences',description:'Actions accumulate metaphysical consequences that can influence later events.',category:'metaphysical',compatibleWorlds:['cultivation','high_fantasy','wuxia','custom'],addsMechanics:['karma_records','karmic_consequences'],ruleDirectives:['Consequential actions may create karmic debts or affinities, but outcomes must follow established causes rather than arbitrary punishment.'],tags:['karma','fate']},
  dao_insight:{id:'dao_insight',name:'Path of Insight',description:'Deep understanding of principles or truths is a distinct source of advancement.',category:'metaphysical',compatibleWorlds:['cultivation','wuxia','high_fantasy','custom'],addsMechanics:['principle_insight','comprehension_breakthroughs'],ruleDirectives:['Insight comes through practice, observation and experience; it cannot be substituted automatically by raw resources.'],tags:['dao','insight']},
  heavenly_tribulations:{id:'heavenly_tribulations',name:'Heavenly Tribulations',description:'Major breakthroughs or transgressions may trigger dangerous cosmic trials.',category:'metaphysical',compatibleWorlds:['cultivation','high_fantasy','custom'],addsMechanics:['tribulation_events','breakthrough_risk'],ruleDirectives:['Tribulations have recognizable triggers, warning signs, severity and consequences; they are not random punishment.'],tags:['cultivation','tribulation']},
  elemental_convergence:{id:'elemental_convergence',name:'Elemental Convergences',description:'Periodic alignments amplify particular elemental forces in selected regions.',category:'metaphysical',compatibleWorlds:'*',addsMechanics:['elemental_cycles','regional_affinity_shifts'],ruleDirectives:['Elemental alignments follow a pattern and affect regions, resources and abilities for a limited duration.'],tags:['elemental','cycles']},
  mana_wells:{id:'mana_wells',name:'Mana Wells and Sources',description:'Stable locations concentrate magical energy and attract settlements or conflict.',category:'metaphysical',compatibleWorlds:['high_fantasy','low_fantasy','urban_fantasy','custom'],addsMechanics:['mana_source_sites','source_depletion'],ruleDirectives:['Magical sources have locations, capacities, renewal rates and consequences when overused.'],tags:['magic','resources']},
  anti_magic_zones:{id:'anti_magic_zones',name:'Anti-Magic Zones',description:'Some regions suppress, distort or prevent supernatural abilities.',category:'metaphysical',compatibleWorlds:['high_fantasy','low_fantasy','urban_fantasy','cultivation','custom'],addsMechanics:['power_suppression_regions','nullification_hazards'],ruleDirectives:['Suppression zones have boundaries, strengths and consistent effects on different supernatural systems.'],tags:['magic','hazards']},
  immortal_pressure:{id:'immortal_pressure',name:'Transcendent Pressure',description:'Powerful higher beings create environmental or social pressure on lesser entities.',category:'metaphysical',compatibleWorlds:['cultivation','high_fantasy','custom'],addsMechanics:['aura_pressure','transcendent_presence'],ruleDirectives:['Power gaps can create pressure and restrictions, but effects depend on distance, intent and established resistance.'],tags:['transcendence','power']},
  academy_network:{id:'academy_network',name:'Academy Network',description:'Multiple schools exchange students, knowledge, credentials and rivalries.',category:'society',compatibleWorlds:'*',addsMechanics:['inter_academy_relations','academic_exchange'],ruleDirectives:['Schools maintain distinct curricula and reputations while competing and cooperating through exchanges and events.'],tags:['education','institutions']},
  martial_clans:{id:'martial_clans',name:'Martial Clan Networks',description:'Martial lineages preserve techniques, rivalries and inherited obligations.',category:'society',compatibleWorlds:['wuxia','cultivation','low_fantasy','custom'],addsMechanics:['martial_lineages','clan_duels'],ruleDirectives:['Martial clans have distinct techniques, succession customs, alliances and rivalries; lineage does not guarantee mastery.'],tags:['martial','clans']},
  caste_hierarchy:{id:'caste_hierarchy',name:'Hereditary Caste Hierarchy',description:'Birth-defined social classes shape legal status and opportunity.',category:'society',compatibleWorlds:'*',addsMechanics:['hereditary_status','class_restrictions'],ruleDirectives:['Hereditary status affects rights and access, while enforcement, resistance and regional variation remain visible.'],tags:['class','society']},
  meritocracy:{id:'meritocracy',name:'Meritocratic Institutions',description:'Formal institutions reward demonstrated skill, achievement or service.',category:'society',compatibleWorlds:'*',addsMechanics:['merit_records','qualification_trials'],ruleDirectives:['Advancement in designated institutions depends on visible criteria and recognized achievements, though bias and politics may persist.'],tags:['merit','institutions']},
  religious_institutions:{id:'religious_institutions',name:'Organized Religious Institutions',description:'Faith organizations maintain clergy, doctrine, property and social services.',category:'society',compatibleWorlds:'*',addsMechanics:['religious_hierarchy','faith_networks'],ruleDirectives:['Religious institutions contain internal diversity, material interests and local influence; believers are not a single faction.'],tags:['religion','institutions']},
  frontier_settlements:{id:'frontier_settlements',name:'Frontier Settlement Expansion',description:'Settlements push into sparsely governed or dangerous regions.',category:'society',compatibleWorlds:'*',addsMechanics:['settlement_expansion','frontier_claims'],ruleDirectives:['Frontier growth depends on supply, security, migration, diplomacy and environmental pressures.'],tags:['frontier','settlement']},
  hidden_underground_societies:{id:'hidden_underground_societies',name:'Underground Societies',description:'Secret or marginalized communities maintain networks outside official institutions.',category:'society',compatibleWorlds:'*',addsMechanics:['clandestine_networks','underground_markets'],ruleDirectives:['Underground groups have reasons for secrecy, internal rules, resources and relationships with public authorities.'],tags:['hidden','society']},
  guild_charters:{id:'guild_charters',name:'Chartered Guild Regulation',description:'Guilds hold legal charters that regulate professions and market access.',category:'society',compatibleWorlds:'*',addsMechanics:['guild_licensing','professional_monopolies'],ruleDirectives:['Guild charters define membership, licensing, standards and disputes; unlicensed work remains possible with consequences.'],tags:['guild','law']},
  steampunk_industry:{id:'steampunk_industry',name:'Steam-Powered Industry',description:'Steam engines and mechanical systems drive transport and production.',category:'technology',compatibleWorlds:['low_fantasy','high_fantasy','urban_fantasy','scifi','custom'],addsMechanics:['steam_infrastructure','industrial_machinery'],ruleDirectives:['Steam technology requires fuel, maintenance, skilled labor and transport infrastructure.'],tags:['steampunk','industry']},
  dieselpunk_industry:{id:'dieselpunk_industry',name:'Diesel-Era Industrialization',description:'Combustion engines, heavy industry and mechanized logistics shape society.',category:'technology',compatibleWorlds:['low_fantasy','grimdark','post_apocalyptic','scifi','custom'],addsMechanics:['combustion_infrastructure','mechanized_logistics'],ruleDirectives:['Industrial machinery depends on fuel, manufacturing capacity, supply chains and maintenance.'],tags:['dieselpunk','industry']},
  cyberpunk_megacorps:{id:'cyberpunk_megacorps',name:'Cyberpunk Megacorporations',description:'Powerful corporations dominate urban infrastructure and advanced technology.',category:'technology',compatibleWorlds:['scifi','urban_fantasy','post_apocalyptic','custom'],addsMechanics:['megacorp_control','surveillance_economy'],ruleDirectives:['Megacorporations compete for infrastructure, data and labor; their power is extensive but contested.'],tags:['cyberpunk','corporate']},
  biotechnology:{id:'biotechnology',name:'Advanced Biotechnology',description:'Engineered organisms and medical systems can alter bodies and ecosystems.',category:'technology',compatibleWorlds:['scifi','post_apocalyptic','urban_fantasy','custom'],addsMechanics:['bioengineering','biomedical_access'],ruleDirectives:['Biotechnology has costs, access controls, side effects and ecological or ethical consequences.'],tags:['biotech','biology']},
  nanotechnology:{id:'nanotechnology',name:'Nanotechnology',description:'Molecular-scale machines support fabrication, repair or environmental manipulation.',category:'technology',compatibleWorlds:['scifi','post_apocalyptic','custom'],addsMechanics:['nanite_systems','molecular_fabrication'],ruleDirectives:['Nanotechnology has defined energy, material, control and containment limits; it is not unlimited matter creation.'],tags:['nano','technology']},
  robotic_workforce:{id:'robotic_workforce',name:'Autonomous Robotic Workforce',description:'Robots perform a significant share of industrial, service or hazardous labor.',category:'technology',compatibleWorlds:['scifi','post_apocalyptic','custom'],addsMechanics:['robot_labor','automation_dependencies'],ruleDirectives:['Robotic labor depends on production, energy, maintenance, control systems and legal status.'],tags:['robots','automation']},
  genetic_engineering:{id:'genetic_engineering',name:'Genetic Engineering',description:'Heritable traits can be deliberately altered through advanced biological methods.',category:'technology',compatibleWorlds:['scifi','post_apocalyptic','urban_fantasy','custom'],addsMechanics:['genetic_design','hereditary_modification'],ruleDirectives:['Genetic engineering has technical limits, access inequalities, unintended effects and long-term consequences.'],tags:['genetics','biology']},
  living_world:{id:'living_world',name:'Living World',description:'The environment behaves as a vast living system with responsive regions.',category:'geography',compatibleWorlds:['high_fantasy','cultivation','post_apocalyptic','custom'],addsMechanics:['world_ecology_response','living_terrain'],ruleDirectives:['The living environment responds through established biological or supernatural processes, not arbitrary omniscience.'],tags:['living','ecology']},
  corrupted_regions:{id:'corrupted_regions',name:'Corrupted Regions',description:'Persistent contamination changes landscapes, creatures and settlement viability.',category:'geography',compatibleWorlds:'*',addsMechanics:['corruption_zones','environmental_decay'],ruleDirectives:['Corrupted regions have sources, spread conditions, resistance methods and measurable effects on inhabitants.'],tags:['corruption','environment']},
  extreme_climates:{id:'extreme_climates',name:'Extreme Climate Belts',description:'Large areas experience severe heat, cold, storms or other environmental extremes.',category:'geography',compatibleWorlds:'*',addsMechanics:['climate_hazards','seasonal_survival'],ruleDirectives:['Extreme climates shape travel, architecture, food production, migration and seasonal activity.'],tags:['climate','survival']},
  expanding_wilderness:{id:'expanding_wilderness',name:'Expanding Wilderness',description:'Untamed ecosystems progressively reclaim settled or cultivated land.',category:'geography',compatibleWorlds:['post_apocalyptic','grimdark','high_fantasy','custom'],addsMechanics:['wilderness_frontier','habitat_expansion'],ruleDirectives:['Wilderness expansion follows ecological or supernatural causes and creates changing borders and settlement pressures.'],tags:['wilderness','ecology']},
  shattered_geography:{id:'shattered_geography',name:'Shattered Geography',description:'The land is divided into disconnected fragments, plates or isolated regions.',category:'geography',compatibleWorlds:['high_fantasy','scifi','post_apocalyptic','custom'],addsMechanics:['fragmented_routes','geographic_barriers'],ruleDirectives:['Geographic fragments require defined travel links, resource exchange and political relationships.'],tags:['geography','fragmented']},
  archipelago_network:{id:'archipelago_network',name:'Archipelago Network',description:'Island chains form the primary structure of settlement and travel.',category:'geography',compatibleWorlds:['seafaring','high_fantasy','scifi','custom'],addsMechanics:['island_routes','maritime_chokepoints'],ruleDirectives:['Island settlements depend on navigation, maritime supply, ports and control of sea lanes.'],tags:['islands','ocean']},
  hazardous_atmosphere:{id:'hazardous_atmosphere',name:'Hazardous Atmosphere',description:'Air quality, pressure or atmospheric chemistry creates persistent survival constraints.',category:'geography',compatibleWorlds:['scifi','post_apocalyptic','custom'],addsMechanics:['atmosphere_hazards','life_support_needs'],ruleDirectives:['Atmospheric hazards have geographic distribution, exposure thresholds and appropriate protective requirements.'],tags:['atmosphere','hazards']},
  noble_houses:{id:'noble_houses',name:'Competing Noble Houses',description:'Hereditary houses compete through alliances, inheritance, marriage and influence.',category:'politics',compatibleWorlds:['low_fantasy','high_fantasy','grimdark','cultivation','custom'],addsMechanics:['house_politics','inheritance_disputes'],ruleDirectives:['Noble houses pursue distinct interests through law, alliances, wealth, marriage and rivalries.'],tags:['nobility','politics']},
  merchant_hegemony:{id:'merchant_hegemony',name:'Merchant Hegemony',description:'Merchant networks exert dominant influence over policy and strategic resources.',category:'politics',compatibleWorlds:'*',addsMechanics:['merchant_leagues','commercial_diplomacy'],ruleDirectives:['Merchant powers influence trade and policy through credit, logistics and alliances, but depend on security and demand.'],tags:['trade','economy']},
  resource_monopoly:{id:'resource_monopoly',name:'Strategic Resource Monopoly',description:'A small number of powers control access to essential materials or energy.',category:'politics',compatibleWorlds:'*',addsMechanics:['resource_control','monopoly_rents'],ruleDirectives:['Monopolies create dependencies, black markets, substitutes and political pressure around controlled resources.'],tags:['resources','economy']},
  international_council:{id:'international_council',name:'International Council',description:'Major powers coordinate through a standing diplomatic institution.',category:'politics',compatibleWorlds:'*',addsMechanics:['international_diplomacy','council_resolutions'],ruleDirectives:['The council has a defined membership, authority and enforcement limits; its decisions do not automatically bind every power.'],tags:['diplomacy','institutions']},
  fragmented_authority:{id:'fragmented_authority',name:'Fragmented Political Authority',description:'No single institution can consistently enforce rules across the whole setting.',category:'politics',compatibleWorlds:'*',addsMechanics:['jurisdictional_overlap','local_power_brokers'],ruleDirectives:['Authority varies by territory and institution; overlapping jurisdictions create negotiation and conflict.'],tags:['politics','fragmentation']},
  mercenary_economy:{id:'mercenary_economy',name:'Mercenary Economy',description:'Contracted armed groups provide security, warfare and specialized force.',category:'politics',compatibleWorlds:'*',addsMechanics:['mercenary_contracts','private_armies'],ruleDirectives:['Mercenary groups respond to contracts, reputation, payment, loyalties and risks; they are not automatically loyal to employers.'],tags:['mercenary','economy']},
  theocracy:{id:'theocracy',name:'Theocratic Governance',description:'Religious authority is formally integrated into political rule.',category:'politics',compatibleWorlds:'*',addsMechanics:['clerical_governance','religious_law'],ruleDirectives:['Religious governance includes institutions, interpretation disputes, temporal administration and competing sources of legitimacy.'],tags:['theocracy','politics']},
  spirit_entities:{id:'spirit_entities',name:'Spirit Entities',description:'Spirits inhabit natural features, objects or communities and have varied motives.',category:'species',compatibleWorlds:['cultivation','high_fantasy','low_fantasy','urban_fantasy','custom'],addsMechanics:['spirit_populations','spirit_bargains'],ruleDirectives:['Spirits have origins, habitats, capabilities and motives; they are not all benevolent or hostile.'],tags:['spirits','supernatural']},
  undead_societies:{id:'undead_societies',name:'Undead Societies',description:'Undead individuals or communities possess social structures and interests.',category:'species',compatibleWorlds:['high_fantasy','grimdark','cultivation','custom'],addsMechanics:['undead_factions','deathless_law'],ruleDirectives:['Undead groups have distinct origins, needs, laws and relations with living populations.'],tags:['undead','society']},
  dragon_dominance:{id:'dragon_dominance',name:'Dragon Powers',description:'Dragon lineages or polities are major ecological and political actors.',category:'species',compatibleWorlds:['high_fantasy','cultivation','custom'],addsMechanics:['dragon_territories','draconic_diplomacy'],ruleDirectives:['Dragons have territories, hierarchies, resources and individual motives; their influence is not uniform.'],tags:['dragons','species']},
  demon_domains:{id:'demon_domains',name:'Demon Domains',description:'Demonic entities maintain distinct territories, hierarchies or neighboring realms.',category:'species',compatibleWorlds:['high_fantasy','cultivation','system_gates','custom'],addsMechanics:['demon_polities','domain_boundaries'],ruleDirectives:['Demonic groups have varied cultures and interests; domain boundaries and interactions follow consistent rules.'],tags:['demons','domains']},
  artificial_life:{id:'artificial_life',name:'Artificial Intelligent Life',description:'Constructed beings can develop independent identity, agency and social status.',category:'species',compatibleWorlds:['scifi','high_fantasy','cultivation','custom'],addsMechanics:['artificial_personhood','created_lineages'],ruleDirectives:['Artificial beings have origins, constraints and individual agency; their legal and social status may be contested.'],tags:['artificial','life']},
  evolving_species:{id:'evolving_species',name:'Adaptive Species Evolution',description:'Species can change over generations in response to environments or extraordinary pressures.',category:'species',compatibleWorlds:'*',addsMechanics:['species_adaptation','generational_change'],ruleDirectives:['Evolution occurs over plausible generational or explicitly supernatural timescales and has trade-offs.'],tags:['evolution','biology']},
  multiple_intelligent_species:{id:'multiple_intelligent_species',name:'Multiple Intelligent Species',description:'Several intelligent species coexist with distinct histories and social structures.',category:'species',compatibleWorlds:'*',addsMechanics:['species_diplomacy','cross_species_societies'],ruleDirectives:['Intelligent species are internally diverse and interact through diplomacy, trade, conflict and shared institutions.'],tags:['species','civilization']},
  divine_beings:{id:'divine_beings',name:'Divine Beings',description:'Godlike beings exist as distinct actors with limited domains and interests.',category:'species',compatibleWorlds:['high_fantasy','cultivation','urban_fantasy','custom'],addsMechanics:['divine_factions','divine_domains'],ruleDirectives:['Divine beings have defined domains, limitations and competing interests; divinity does not imply omnipotence.'],tags:['divine','entities']},
  monster_waves:{id:'monster_waves',name:'Periodic Monster Waves',description:'Large groups of hostile creatures periodically threaten settlements or routes.',category:'conflict',compatibleWorlds:['system_gates','high_fantasy','cultivation','post_apocalyptic','custom'],addsMechanics:['wave_forecasts','defense_preparation'],ruleDirectives:['Monster waves have causes, intervals, warning signs and variable composition; defenders can prepare and adapt.'],tags:['monsters','threats']},
  apocalypse_cycle:{id:'apocalypse_cycle',name:'Recurring Apocalypse Cycle',description:'Civilization periodically faces large-scale collapse events or resets.',category:'conflict',compatibleWorlds:['post_apocalyptic','scifi','high_fantasy','custom'],addsMechanics:['apocalypse_phases','recovery_cycles'],ruleDirectives:['Apocalyptic cycles have causes and phases; societies retain or lose knowledge according to established continuity rules.'],tags:['apocalypse','cycles']},
  faction_cold_war:{id:'faction_cold_war',name:'Faction Cold War',description:'Major factions compete through espionage, proxy conflicts and influence campaigns.',category:'conflict',compatibleWorlds:'*',addsMechanics:['covert_operations','proxy_conflicts'],ruleDirectives:['Factions avoid direct total war while using diplomacy, intelligence, proxies and economic pressure.'],tags:['factions','espionage']},
  civilization_collapse:{id:'civilization_collapse',name:'Civilization in Collapse',description:'Established institutions are failing and political fragmentation is accelerating.',category:'conflict',compatibleWorlds:['post_apocalyptic','grimdark','scifi','low_fantasy','custom'],addsMechanics:['institutional_failure','mass_displacement'],ruleDirectives:['Collapse unfolds through identifiable failures, competing successor powers and uneven regional outcomes.'],tags:['collapse','politics']},
  unstable_borders:{id:'unstable_borders',name:'Unstable Borders',description:'Territorial boundaries frequently shift through conflict, migration or political change.',category:'conflict',compatibleWorlds:'*',addsMechanics:['border_disputes','territorial_change'],ruleDirectives:['Borders change through causes such as war, treaties, settlement or collapse, and changes affect local populations.'],tags:['borders','conflict']},
  world_corruption:{id:'world_corruption',name:'Spreading World Corruption',description:'A persistent force degrades regions, institutions or living systems over time.',category:'conflict',compatibleWorlds:'*',addsMechanics:['corruption_spread','containment_efforts'],ruleDirectives:['Corruption has a source, transmission rules, resistance and consequences; it does not spread without a causal pathway.'],tags:['corruption','threat']},
  survival_pressure:{id:'survival_pressure',name:'Constant Survival Pressure',description:'Environmental, social or resource threats keep survival an ongoing concern.',category:'conflict',compatibleWorlds:'*',addsMechanics:['survival_needs','threat_escalation'],ruleDirectives:['Survival pressure emerges from specific needs and threats; safe periods and effective preparation remain possible.'],tags:['survival','pressure']},
  global_ranking:{id:'global_ranking',name:'Global Ranking System',description:'Individuals, teams or organizations are publicly ranked by defined criteria.',category:'special',compatibleWorlds:['system_gates','tower_trials','scifi','cultivation','custom'],addsMechanics:['rank_tables','rank_challenges'],ruleDirectives:['Rankings use declared criteria, update rules and verification; rank does not automatically equal practical power.'],tags:['ranking','system']},
  world_quests:{id:'world_quests',name:'World-Scale Quests',description:'Large objectives can affect regions, factions or the entire world.',category:'special',compatibleWorlds:['system_gates','tower_trials','high_fantasy','scifi','custom'],addsMechanics:['world_objectives','quest_consequences'],ruleDirectives:['World-scale objectives have clear conditions, stakeholders and consequences; completion is not guaranteed.'],tags:['quests','system']},
  tower_trial_network:{id:'tower_trial_network',name:'Distributed Trial Structures',description:'Multiple trial sites or towers offer structured challenges and rewards.',category:'special',compatibleWorlds:['tower_trials','system_gates','cultivation','high_fantasy','custom'],addsMechanics:['trial_sites','trial_reward_rules'],ruleDirectives:['Trial sites have consistent entry, challenge, failure and reward rules, with variation between locations.'],tags:['trials','progression']},
  avatar_identity:{id:'avatar_identity',name:'Avatar-Based Identity',description:'People may operate through remote or virtual avatars distinct from their physical selves.',category:'special',compatibleWorlds:['scifi','system_gates','tower_trials','custom'],addsMechanics:['avatar_profiles','remote_identity_links'],ruleDirectives:['Avatar capabilities, identity verification, persistence and consequences are distinct from physical bodies.'],tags:['avatar','virtual']},
  temporal_anomalies:{id:'temporal_anomalies',name:'Temporal Anomalies',description:'Localized events disrupt normal time order or create limited temporal effects.',category:'special',compatibleWorlds:'*',addsMechanics:['temporal_event_sites','timeline_consistency'],ruleDirectives:['Temporal anomalies have strict boundaries and causality rules; avoid creating unlimited paradox solutions.'],tags:['time','anomaly']}
};

const UWE_STORY_PREMISES = {
  isekai_summoning: { id:'isekai_summoning', name:'Summoned to Another World', description:'The protagonist is deliberately or accidentally brought into a different world.', type:'story_premise', compatibleWorlds:['low_fantasy','high_fantasy','cultivation','system_gates','tower_trials','custom'], addsMechanics:['arrival_displacement'], tags:['isekai','arrival'] },
  reincarnation: { id:'reincarnation', name:'Reincarnation', description:'A new life begins with memories, identity or consequences carried from a previous existence.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['past_life_memory'], tags:['isekai','life_change'] },
  regression: { id:'regression', name:'Regression', description:'The protagonist returns to an earlier point in the same life with retained future knowledge.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['timeline_reset_memory'], tags:['temporal'] },
  time_loop: { id:'time_loop', name:'Time Loop', description:'Events repeat under defined reset conditions, creating a cycle to understand or escape.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['loop_state','loop_memory'], tags:['temporal'] },
  revenge: { id:'revenge', name:'Revenge', description:'A personal grievance or injustice drives the protagonist’s central objectives.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['revenge_objective'], tags:['motivation'] },
  survival: { id:'survival', name:'Survival', description:'Scarcity, danger and difficult trade-offs drive immediate decisions.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['survival_pressure'], tags:['survival'] },
  political_intrigue: { id:'political_intrigue', name:'Political Intrigue', description:'Competing factions, hidden agendas and power negotiations shape the campaign.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['political_agendas'], tags:['politics'] },
  academy_life: { id:'academy_life', name:'Academy Life', description:'The campaign revolves around study, examinations, rivalries and institutional life.', type:'story_premise', compatibleWorlds:['cultivation','wuxia','low_fantasy','high_fantasy','urban_fantasy','scifi','system_gates','tower_trials','custom'], requires:['academy'], addsMechanics:['academic_calendar','student_progress'], tags:['academy'] },
  exploration: { id:'exploration', name:'Exploration', description:'Discovery, travel and encounters with unknown places or systems drive progression.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['discovery_loop'], tags:['adventure'] },
  war: { id:'war', name:'War', description:'An active conflict shapes resources, loyalties, logistics and personal stakes.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['war_fronts','military_logistics'], tags:['war'] },
  settlement: { id:'settlement', name:'Settlement Building', description:'The protagonist develops a community, manages needs and builds durable institutions.', type:'story_premise', compatibleWorlds:['post_apocalyptic','low_fantasy','high_fantasy','scifi','seafaring','custom'], addsMechanics:['settlement_projects','population_needs'], tags:['building'] },
  mystery: { id:'mystery', name:'Mystery', description:'Unanswered questions, clues and investigation threads drive the story forward.', type:'story_premise', compatibleWorlds:'*', addsMechanics:['clue_tracking','investigation_threads'], tags:['investigation'] }
};


// Phase 03 expands the story layer without turning it into another preset list.
// Existing IDs are retained; additions use stable, descriptive IDs.
const UWE_EXISTING_PREMISE_CATEGORIES = {isekai_summoning:'arrival',reincarnation:'arrival',regression:'temporal',time_loop:'temporal',revenge:'ambition',survival:'survival',political_intrigue:'political',academy_life:'relationships',exploration:'exploration',war:'conflict',settlement:'conflict',mystery:'exploration'};
for (const [id,category] of Object.entries(UWE_EXISTING_PREMISE_CATEGORIES)) UWE_STORY_PREMISES[id].category=category;

const UWE_PREMISE_ADDITIONS = [
 ['otherworld_transport','Otherworld Transportation','The protagonist is displaced into a different world through an unexplained or accidental transition.','arrival'],
 ['transmigration','Transmigration','The protagonist awakens in another person’s body, retaining some or all prior memories.','arrival'],
 ['body_possession','Body Possession','An outside consciousness inhabits an existing person, with identity and consent questions central to the story.','arrival'],
 ['body_swap','Body Swap','Two or more people exchange bodies and must navigate the consequences.','arrival'],
 ['identity_replacement','Identity Replacement','The protagonist assumes or inherits an identity with an existing history, obligations and relationships.','arrival'],
 ['nonhuman_rebirth','Rebirth as a Non-Human','The protagonist begins a new existence as a different species or form of life.','arrival'],
 ['time_travel','Time Travel','The protagonist deliberately or accidentally travels to another point in time.','temporal'],
 ['alternate_timeline','Alternate Timeline','The campaign explores a divergent history with different events and consequences.','temporal'],
 ['future_knowledge','Future Knowledge','Foreknowledge of likely events shapes choices without guaranteeing the future.','temporal'],
 ['timeline_correction','Timeline Correction','The protagonist attempts to prevent, restore or redirect major historical outcomes.','temporal'],
 ['wilderness_survival','Wilderness Survival','The protagonist must endure an unfamiliar or hostile natural environment.','survival'],
 ['apocalypse_survival','Apocalypse Survival','Immediate survival unfolds amid societal collapse and systemic danger.','survival'],
 ['dungeon_survival','Dungeon Survival','The protagonist is trapped in a dangerous enclosed trial, ruin or hostile environment.','survival'],
 ['escape_pursuit','Escape and Pursuit','The protagonist must evade capture while navigating limited resources and changing threats.','survival'],
 ['resource_scarcity','Resource Scarcity','Competition over essential resources shapes personal and social decisions.','survival'],
 ['disaster_response','Disaster Response','The campaign centers on responding to a major natural, supernatural or technological disaster.','survival'],
 ['redemption','Redemption','The protagonist seeks to repair harm, regain trust or become someone different.','ambition'],
 ['rise_to_power','Rise to Power','The protagonist seeks increasing capability, authority or influence.','ambition'],
 ['wealth_fortune','Wealth and Fortune','Economic opportunity, trade, investment or treasure drives the campaign.','ambition'],
 ['legacy_building','Legacy Building','The protagonist seeks to establish something that will endure beyond their lifetime.','ambition'],
 ['freedom_independence','Freedom and Independence','The protagonist seeks autonomy from coercive powers, obligations or systems.','ambition'],
 ['quest_for_immortality','Quest for Immortality','The protagonist seeks to overcome mortality or reach an enduring state of existence.','ambition'],
 ['personal_discovery','Personal Discovery','The protagonist investigates their identity, nature, origins or place in the world.','ambition'],
 ['lost_civilization','Lost Civilization','The campaign uncovers the remains, history and consequences of a vanished civilization.','exploration'],
 ['ancient_mystery','Ancient Mystery','An unresolved event or phenomenon from the distant past drives investigation.','exploration'],
 ['treasure_hunting','Treasure Hunting','The protagonist pursues valuable, rare or historically significant discoveries.','exploration'],
 ['uncharted_territory','Uncharted Territory','The campaign explores places beyond established maps, routes or political control.','exploration'],
 ['forbidden_knowledge','Forbidden Knowledge','The pursuit of restricted knowledge creates risks, rivals and difficult choices.','exploration'],
 ['cosmic_discovery','Cosmic Discovery','The protagonist uncovers truths about the wider universe, its structure or inhabitants.','exploration'],
 ['succession_crisis','Succession Crisis','A contested transfer of authority destabilizes a family, institution or state.','political'],
 ['faction_conflict','Faction Conflict','Organizations compete over influence, resources, territory or incompatible goals.','political'],
 ['revolution','Revolution','The protagonist becomes involved in the overthrow or transformation of an established order.','political'],
 ['kingdom_building','Kingdom Building','The campaign follows the creation and administration of a new political entity.','political'],
 ['diplomacy','Diplomacy','Negotiation, treaties and relationships between powers drive the campaign.','political'],
 ['social_climbing','Social Climbing','The protagonist navigates status, reputation and access within a structured society.','political'],
 ['found_family','Found Family','A group of unrelated people develops lasting bonds and mutual obligations.','relationships'],
 ['romance','Romance','A developing romantic relationship is a central narrative thread.','relationships'],
 ['companionship','Companionship','Alliances, friendships and shared journeys form the central story.','relationships'],
 ['rivalry','Rivalry','A recurring competitor pushes the protagonist through conflict and comparison.','relationships'],
 ['mentorship','Mentorship','Teaching, learning and the transfer of knowledge shape the campaign.','relationships'],
 ['family_restoration','Family Restoration','The protagonist seeks to reunite, protect or rebuild a fractured family.','relationships'],
 ['invasion','Invasion','An external force threatens established territories or societies.','conflict'],
 ['resistance','Resistance','The protagonist participates in organized opposition to an occupying or oppressive power.','conflict'],
 ['rebellion','Rebellion','A revolt challenges existing authority, with uncertain political and social consequences.','conflict'],
 ['civilization_restoration','Civilization Restoration','The campaign focuses on rebuilding institutions and capabilities after systemic collapse.','conflict'],
 ['world_defense','Defending the World','The protagonist becomes involved in preventing a threat to the wider world.','conflict']
];
for (const [id,name,description,category] of UWE_PREMISE_ADDITIONS) {
  UWE_STORY_PREMISES[id] = { id,name,description,type:'story_premise',category,compatibleWorlds:'*',addsMechanics:[`premise_${id}`],tags:[category] };
}

const UWE_CAMPAIGN_OBJECTIVES = {};
const UWE_OBJECTIVE_DEFINITIONS = [
 ['personal_growth','Personal Growth','Develop character, confidence, judgment or personal capability.','personal'],
 ['master_power','Master a Power','Achieve mastery of a chosen supernatural, martial or technical discipline.','advancement'],
 ['reach_apex','Reach the Highest Realm','Pursue the highest attainable level within the world’s progression system.','advancement'],
 ['build_wealth','Build Wealth','Accumulate financial resources, assets or economic independence.','economic'],
 ['establish_business','Establish a Business','Create and operate a sustainable commercial venture.','economic'],
 ['control_trade_route','Control a Trade Network','Develop influence over routes, supply chains or markets.','economic'],
 ['claim_throne','Claim Political Authority','Acquire legitimate or practical rule over a territory or institution.','political'],
 ['reform_government','Reform a Government','Change institutions, laws or political structures.','political'],
 ['unify_territory','Unify a Territory','Bring divided regions or factions under a negotiated or imposed order.','political'],
 ['explore_unknown','Explore the Unknown','Discover and map places, systems or phenomena.','exploration'],
 ['solve_ancient_mystery','Solve an Ancient Mystery','Determine the truth behind an unresolved historical question.','exploration'],
 ['find_origin','Discover One’s Origin','Uncover the protagonist’s origins, identity or hidden history.','knowledge'],
 ['survive_threat','Survive a Threat','Remain alive through a defined danger or hostile period.','survival'],
 ['protect_people','Protect Loved Ones','Keep selected people or a community safe from specific threats.','survival'],
 ['escape_control','Escape Control','End an unwanted condition of captivity, coercion or dependency.','freedom'],
 ['gain_independence','Become Independent','Build the resources and authority needed to act autonomously.','freedom'],
 ['found_settlement','Found a Settlement','Establish a stable community with essential services and governance.','community'],
 ['build_sect','Establish a Sect or Order','Create a lasting organization for training, service or shared purpose.','community'],
 ['restore_community','Restore a Community','Rebuild a damaged or displaced community.','community'],
 ['unite_family','Reunite the Family','Restore contact and relationships among separated family members.','family'],
 ['protect_legacy','Preserve a Legacy','Safeguard knowledge, traditions, people or institutions across generations.','family'],
 ['avenge_injustice','Avenge an Injustice','Confront those responsible for a specific wrong.','justice'],
 ['deliver_justice','Deliver Justice','Expose wrongdoing and pursue accountability through chosen means.','justice'],
 ['redeem_past','Atone for the Past','Make meaningful amends for prior actions or failures.','justice'],
 ['discover_truth','Discover the Truth','Establish what actually happened behind a contested event or belief.','knowledge'],
 ['acquire_knowledge','Acquire Forbidden Knowledge','Obtain and understand knowledge that is difficult or dangerous to access.','knowledge'],
 ['understand_world','Understand the World','Investigate the fundamental laws, history or nature of the setting.','knowledge'],
 ['end_war','End a War','Bring an active conflict to a durable conclusion.','world'],
 ['defeat_threat','Defeat a Major Threat','Stop a defined enemy, force or phenomenon from causing further harm.','world'],
 ['prevent_catastrophe','Prevent a Catastrophe','Stop a predicted disaster before its critical consequences occur.','world'],
 ['restore_civilization','Restore Civilization','Re-establish durable institutions and infrastructure after collapse.','world'],
 ['change_system','Change the System','Transform a fundamental social, political or metaphysical structure.','world'],
 ['achieve_immortality','Achieve Immortality','Overcome ordinary mortality according to the world’s established rules.','advancement'],
 ['live_peacefully','Live a Peaceful Life','Secure a stable life with manageable obligations and limited conflict.','personal'],
 ['complete_quest','Complete a Personal Quest','Fulfil a defined journey or undertaking chosen by the protagonist.','personal'],
 ['custom_objective','Custom Objective','Define a user-authored objective with custom success conditions.','custom']
];
for (const [id,name,description,category] of UWE_OBJECTIVE_DEFINITIONS) UWE_CAMPAIGN_OBJECTIVES[id]={id,name,description,type:'campaign_objective',category,compatibleWorlds:'*',addsMechanics:[`objective_${id}`],tags:[category]};

let UWE_CHARACTER_ARCHETYPES = {
  warrior:{id:'warrior',name:'Warrior',type:'archetype',compatibleWorlds:'*'}, mage:{id:'mage',name:'Mage',type:'archetype',compatibleWorlds:['cultivation','low_fantasy','high_fantasy','urban_fantasy','custom']},
  merchant:{id:'merchant',name:'Merchant',type:'archetype',compatibleWorlds:'*'}, assassin:{id:'assassin',name:'Assassin',type:'archetype',compatibleWorlds:'*'}, healer:{id:'healer',name:'Healer',type:'archetype',compatibleWorlds:'*'},
  beast_tamer:{id:'beast_tamer',name:'Beast Tamer',type:'archetype',compatibleWorlds:['cultivation','wuxia','low_fantasy','high_fantasy','post_apocalyptic','scifi','custom']}, craftsman:{id:'craftsman',name:'Craftsman',type:'archetype',compatibleWorlds:'*'},
  scholar:{id:'scholar',name:'Scholar',type:'archetype',compatibleWorlds:'*'}, detective:{id:'detective',name:'Detective',type:'archetype',compatibleWorlds:['urban_fantasy','scifi','low_fantasy','custom']}, inquisitor:{id:'inquisitor',name:'Inquisitor',type:'archetype',compatibleWorlds:['low_fantasy','high_fantasy','grimdark','urban_fantasy','custom']},
  noble:{id:'noble',name:'Noble',type:'archetype',compatibleWorlds:['wuxia','low_fantasy','high_fantasy','grimdark','cultivation','custom']}, explorer:{id:'explorer',name:'Explorer',type:'archetype',compatibleWorlds:'*'}
};

const UWE_NARRATIVE_STYLES = {
  shounen:{id:'shounen',name:'Shounen',type:'narrative_style',compatibleWorlds:'*',tags:['rivalry','growth','teamwork']},
  grimdark:{id:'grimdark',name:'Grimdark',type:'narrative_style',compatibleWorlds:'*',tags:['bleak','consequence','moral_ambiguity']},
  slow_life:{id:'slow_life',name:'Slow Life',type:'narrative_style',compatibleWorlds:'*',tags:['slice_of_life','low_urgency']},
  epic_adventure:{id:'epic_adventure',name:'Epic Adventure',type:'narrative_style',compatibleWorlds:'*',tags:['scope','discovery']},
  mystery:{id:'mystery',name:'Mystery',type:'narrative_style',compatibleWorlds:'*',tags:['clues','revelation']},
  romance:{id:'romance',name:'Romance',type:'narrative_style',compatibleWorlds:'*',tags:['relationships','emotional_arc']},
  political_drama:{id:'political_drama',name:'Political Drama',type:'narrative_style',compatibleWorlds:'*',tags:['factions','intrigue']},
  horror:{id:'horror',name:'Horror',type:'narrative_style',compatibleWorlds:'*',tags:['dread','vulnerability']},
  progression_fantasy:{id:'progression_fantasy',name:'Progression Fantasy',type:'narrative_style',compatibleWorlds:'*',tags:['advancement','milestones']}
};

const UWE_PROGRESSION_FRAMEWORKS = {
  cultivation_realm:{id:'cultivation_realm',name:'Cultivation Realm',category:'primary',compatibleWorlds:['cultivation','custom']},
  martial_mastery:{id:'martial_mastery',name:'Martial Mastery',category:'primary_or_secondary',compatibleWorlds:['wuxia','cultivation','low_fantasy','high_fantasy','grimdark','custom']},
  system_rank:{id:'system_rank',name:'System / Hunter Rank',category:'primary',compatibleWorlds:['system_gates','tower_trials','scifi','custom']},
  tower_floor:{id:'tower_floor',name:'Tower Floor Advancement',category:'primary',compatibleWorlds:['tower_trials','system_gates','custom']},
  arcane_mastery:{id:'arcane_mastery',name:'Arcane Mastery',category:'primary_or_secondary',compatibleWorlds:['low_fantasy','high_fantasy','urban_fantasy','cultivation','custom']},
  technical_mastery:{id:'technical_mastery',name:'Technical Mastery',category:'primary_or_secondary',compatibleWorlds:['scifi','post_apocalyptic','custom']},
  survival_skills:{id:'survival_skills',name:'Survival Skills',category:'primary_or_secondary',compatibleWorlds:['post_apocalyptic','grimdark','seafaring','custom']},
  skill_mastery:{id:'skill_mastery',name:'Skill Mastery',category:'secondary',compatibleWorlds:'*'},
  social_reputation:{id:'social_reputation',name:'Reputation & Social Standing',category:'social',compatibleWorlds:'*'},
  maritime_reputation:{id:'maritime_reputation',name:'Maritime Reputation',category:'social',compatibleWorlds:['seafaring','custom']}
};

// Normalize the metadata contract so every selectable building block can be
// inspected uniformly by the UI, validator, importer and future tooling.
for (const registry of [UWE_WORLD_MODIFIERS,UWE_STORY_PREMISES,UWE_CHARACTER_ARCHETYPES,UWE_NARRATIVE_STYLES,UWE_PROGRESSION_FRAMEWORKS]) {
  for (const option of Object.values(registry)) {
    option.type ||= 'creation_option';
    option.compatibleWorlds ??= '*';
    option.conflictsWith ??= [];
    option.requires ??= [];
    option.overrides ??= [];
    option.addsMechanics ??= [];
    option.ruleDirectives ??= [];
    option.creationFields ??= [];
    option.category ||= (option.tags || []).find(tag => ['magic','technology','politics','institution','collapse','supernatural','virtual','lineage','mundane'].includes(tag)) || 'general';
    const categoryGroups = {metaphysical:'metaphysical',magic:'metaphysical',mundane:'metaphysical',society:'civilization_society',guild:'civilization_society',institution:'civilization_society',technology:'technology',geography:'geography_environment',politics:'political_economic',economy:'political_economic',species:'supernatural_species',supernatural:'supernatural_species',lineage:'supernatural_species',collapse:'conflict_threats',conflict:'conflict_threats',special:'special_conditions',virtual:'special_conditions',general:'special_conditions'};
    option.categoryGroup ||= categoryGroups[option.category] || 'special_conditions';
    option.compatibilityMode ||= 'warning';
    option.parameters ||= { intensity:'moderate', scope:'global' };
  }
}

function uweOptionCompatible(option, worldId) {
  const allowed = option?.compatibleWorlds;
  return allowed === '*' || (Array.isArray(allowed) && allowed.includes(worldId));
}

const UWE_NARRATIVE_PREFERENCE_DEFAULTS = {
  perspective:'second_person',tense:'present',viewpoint:'protagonist_limited',dialogueStyle:'natural',playerAgency:'strict',
  content:{violence:'moderate',romance:'fade_to_black',horror:'atmospheric',language:'natural'},
  avoidThemes:[],notes:''
};
function normalizeUweNarrativePreferences(raw={}, issues=[]) {
  const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const content=source.content&&typeof source.content==='object'&&!Array.isArray(source.content)?source.content:{};
  if(source.content!==undefined&&(!source.content||typeof source.content!=='object'||Array.isArray(source.content)))issues.push({severity:'error',code:'invalid_narrative_content_object',field:'content',message:'Narrative content preferences must be a key/value object.'});
  const pick=(key,allowed,fallback)=>{
    const value=String(source[key]??fallback);
    if(!allowed.includes(value)){issues.push({severity:'error',code:'invalid_narrative_preference',field:key,message:`Unsupported narrative preference for ${key}: ${value}`});return fallback;}
    return value;
  };
  const pickContent=(key,allowed,fallback)=>{
    const value=String(content[key]??fallback);
    if(!allowed.includes(value)){issues.push({severity:'error',code:'invalid_narrative_content_preference',field:key,message:`Unsupported content preference for ${key}: ${value}`});return fallback;}
    return value;
  };
  if(source.avoidThemes!==undefined&&!Array.isArray(source.avoidThemes))issues.push({severity:'error',code:'invalid_narrative_avoid_themes',field:'avoidThemes',message:'Narrative themes to avoid must be a list of short text entries.'});
  if(Array.isArray(source.avoidThemes)&&source.avoidThemes.some(item=>typeof item!=='string'))issues.push({severity:'error',code:'invalid_narrative_avoid_theme_entry',field:'avoidThemes',message:'Each narrative theme to avoid must be text.'});
  const avoidThemes=(Array.isArray(source.avoidThemes)?source.avoidThemes:[]).slice(0,20).map(item=>String(item||'').trim().slice(0,120)).filter(Boolean);
  if(Array.isArray(source.avoidThemes)&&source.avoidThemes.length>20)issues.push({severity:'warning',code:'narrative_avoid_themes_limit',field:'avoidThemes',message:'Only the first 20 narrative themes to avoid are retained.'});
  return {
    perspective:pick('perspective',['first_person','second_person','third_person'],'second_person'),
    tense:pick('tense',['present','past'],'present'),
    viewpoint:pick('viewpoint',['protagonist_limited','rotating_limited','omniscient'],'protagonist_limited'),
    dialogueStyle:pick('dialogueStyle',['natural','formal','stylized','minimal'],'natural'),
    playerAgency:pick('playerAgency',['strict','guided','cinematic'],'strict'),
    content:{
      violence:pickContent('violence',['offscreen','moderate','intense'],'moderate'),
      romance:pickContent('romance',['none','fade_to_black','on_page'],'fade_to_black'),
      horror:pickContent('horror',['none','atmospheric','intense'],'atmospheric'),
      language:pickContent('language',['clean','natural','strong'],'natural')
    },
    avoidThemes,
    notes:String(source.notes||'').slice(0,2000)
  };
}

function resolveUweWorldComposition(selection = {}) {
  const worldId = String(selection.worldId || 'custom');
  const foundation = UWE_WORLD_FOUNDATIONS[worldId];
  const issues = [];
  const narrativePreferences=normalizeUweNarrativePreferences(selection.narrativePreferences,issues);
  const selected = {
    modifiers:[...new Set(Array.isArray(selection.modifiers) ? selection.modifiers.map(String) : [])],
    modifierParameters: selection.modifierParameters && typeof selection.modifierParameters === 'object' ? JSON.parse(JSON.stringify(selection.modifierParameters)) : {},
    premises:[...new Set(Array.isArray(selection.premises) ? selection.premises.map(String) : [])],
    customPremiseText:String(selection.customPremiseText || '').slice(0,2000),
    customStartingScenarioText:String(selection.customStartingScenarioText || '').slice(0,2000),
    customOpeningEventText:String(selection.customOpeningEventText || '').slice(0,2000),
    objectives:[...new Set(Array.isArray(selection.objectives) ? selection.objectives.map(String) : [])],
    customObjectiveText:String(selection.customObjectiveText || '').slice(0,2000),
    openingEvent: selection.openingEvent ? String(selection.openingEvent) : '',
    archetype: selection.archetype ? String(selection.archetype) : '',
    startingScenario: selection.startingScenario ? String(selection.startingScenario) : '',
    narrativeStyles:[...new Set(Array.isArray(selection.narrativeStyles) ? selection.narrativeStyles.map(String) : [])],
    narrativePreferences,
    narrativeControls: selection.narrativeControls && typeof selection.narrativeControls === 'object' ? Object.fromEntries(Object.entries(selection.narrativeControls).filter(([key,value]) => /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) && Number.isFinite(Number(value))).slice(0,40).map(([key,value]) => [key,Math.max(0,Math.min(100,Number(value)))])) : {},
    progression: {
      primary: selection.progression?.primary ? String(selection.progression.primary) : '',
      secondary: selection.progression?.secondary ? String(selection.progression.secondary) : '',
      social: selection.progression?.social ? String(selection.progression.social) : ''
    }
  };
  if (!foundation) issues.push({severity:'error',code:'unknown_world',optionId:worldId,message:`Unknown world foundation: ${worldId}`});
  const modifierRegistry = { ...UWE_WORLD_MODIFIERS, ...(typeof UWE_USER_WORLD_MODIFIERS === 'object' ? UWE_USER_WORLD_MODIFIERS : {}) };
  const registries = [
    ['modifier',selected.modifiers,modifierRegistry],['premise',selected.premises,UWE_STORY_PREMISES],
    ['objective',selected.objectives,UWE_CAMPAIGN_OBJECTIVES],['narrative_style',selected.narrativeStyles,(typeof UWE_NARRATIVE_PROFILES!=='undefined'?UWE_NARRATIVE_PROFILES:UWE_NARRATIVE_STYLES)]
  ];
  const resolved = [];
  for (const [kind, ids, registry] of registries) for (const id of ids) {
    const option = registry[id];
    if (!option) { issues.push({severity:'error',code:`unknown_${kind}`,optionId:id,message:`Unknown ${kind.replace('_',' ')}: ${id}`}); continue; }
    if (foundation && !uweOptionCompatible(option,worldId)) {
      const blocked = option.compatibilityMode === 'blocked';
      issues.push({severity:blocked?'error':'warning',code:blocked?'blocked_compatibility':'guided_compatibility',optionId:id,message:blocked?`${option.name} is blocked for ${foundation.name}.`:`${option.name} is outside its usual foundations, but guided compatibility allows it. Review the resulting world rules.`});
    }
    resolved.push(option);
  }
  if (selected.archetype) {
    const option = UWE_CHARACTER_ARCHETYPES[selected.archetype];
    if (!option) issues.push({severity:'error',code:'unknown_archetype',optionId:selected.archetype,message:`Unknown archetype: ${selected.archetype}`});
    else { if (foundation && !uweOptionCompatible(option,worldId)) issues.push({severity:'error',code:'incompatible_world',optionId:option.id,message:`${option.name} is not compatible with ${foundation.name}.`}); resolved.push(option); }
  }
  if (selected.startingScenario) {
    const scenario = UWE_STARTING_SCENARIOS[selected.startingScenario];
    if (!scenario) issues.push({severity:'error',code:'unknown_starting_scenario',optionId:selected.startingScenario,message:`Unknown starting scenario: ${selected.startingScenario}`});
    else {
      if (foundation && !uweOptionCompatible(scenario,worldId)) {
        const blocked = scenario.compatibilityMode === 'blocked';
        issues.push({severity:blocked?'error':'warning',code:blocked?'blocked_starting_scenario':'guided_starting_scenario',optionId:scenario.id,message:blocked?`${scenario.name} is blocked for ${foundation.name}.`:`${scenario.name} is unusual for ${foundation.name}, but is allowed. Review the opening assumptions.`});
      }
      resolved.push(scenario);
    }
  }
  if (selected.openingEvent) {
    const event = UWE_OPENING_EVENTS[selected.openingEvent];
    if (!event) issues.push({severity:'error',code:'unknown_opening_event',optionId:selected.openingEvent,message:`Unknown opening event: ${selected.openingEvent}`});
    else {
      if (foundation && !uweOptionCompatible(event,worldId)) issues.push({severity:'warning',code:'guided_opening_event',optionId:event.id,message:`${event.name} is unusual for ${foundation.name}, but remains available.`});
      resolved.push(event);
    }
  }
  const allIds = new Set([...selected.modifiers,...selected.premises,...selected.objectives]);
  const overriddenIds = new Set(resolved.flatMap(option => option.overrides || []));
  for (const option of resolved) {
    for (const required of option.requires || []) if (!allIds.has(required) || overriddenIds.has(required)) issues.push({severity:'error',code:'missing_requirement',optionId:option.id,requiredId:required,message:`${option.name} requires ${required}.`});
    for (const conflict of option.conflictsWith || []) if (allIds.has(conflict) && !overriddenIds.has(option.id) && !overriddenIds.has(conflict)) issues.push({severity:'error',code:'option_conflict',optionId:option.id,conflictId:conflict,message:`${option.name} conflicts with ${conflict}.`});
  }
  const progressionEntries = Object.entries(selected.progression).filter(([,id])=>id);
  const usedProgression = new Set();
  for (const [slot,id] of progressionEntries) {
    const option = UWE_PROGRESSION_FRAMEWORKS[id];
    if (!option) { issues.push({severity:'error',code:'unknown_progression',optionId:id,message:`Unknown progression framework: ${id}`}); continue; }
    if (usedProgression.has(id)) issues.push({severity:'error',code:'duplicate_progression',optionId:id,message:`${option.name} is selected in more than one progression slot.`});
    usedProgression.add(id);
    if (foundation && !uweOptionCompatible(option,worldId)) issues.push({severity:'error',code:'incompatible_progression',optionId:id,message:`${option.name} is not compatible with ${foundation.name}.`});
    if (slot === 'primary' && (option.trackType === 'social' || option.category === 'social')) issues.push({severity:'error',code:'invalid_primary_progression',optionId:id,message:'A social progression track cannot occupy the primary progression slot.'});
    if (slot === 'primary' && option.trackType === 'secondary') issues.push({severity:'error',code:'invalid_primary_progression',optionId:id,message:'A secondary skill framework cannot occupy the primary progression slot.'});
    if (slot === 'primary' && option.advancement?.method && option.advancement.method !== 'experience') issues.push({severity:'error',code:'unsupported_primary_advancement',optionId:id,message:'This Beta 2 gameplay runtime currently supports experience-based primary advancement; other methods are retained for later engine integration.'});
    if (slot === 'secondary' && option.trackType && option.trackType !== 'secondary') issues.push({severity:'error',code:'invalid_secondary_progression',optionId:id,message:'The secondary slot requires a skill or ability mastery framework.'});
    if (slot === 'social' && option.trackType && option.trackType !== 'social') issues.push({severity:'error',code:'invalid_social_progression',optionId:id,message:'The social slot requires a social progression framework.'});
    if (slot === 'social' && !option.trackType && option.category !== 'social') issues.push({severity:'error',code:'invalid_social_progression',optionId:id,message:'The social slot requires a social progression framework.'});
  }
  // Temporal/arrival premises can coexist, but their ordering must be explicit.
  // These are guided clarification notes, not hard conflicts.
  const premiseInteractions = (typeof UWE_PREMISE_INTERACTIONS !== 'undefined' ? UWE_PREMISE_INTERACTIONS : [])
    .filter(rule => selected.premises.includes(rule.a) && selected.premises.includes(rule.b));
  for (const rule of premiseInteractions) issues.push({severity:'warning',code:'premise_interaction',optionId:rule.a,relatedId:rule.b,message:rule.message});
  // Overridden options remain in the selection for transparency, but must not
  // contribute active mechanics or rule directives to the resolved world.
  const effectiveResolved = resolved.filter(option => !overriddenIds.has(option.id));
  const mechanics = [...new Set(effectiveResolved.flatMap(x=>x.addsMechanics || []))];
  const rules = [...new Set(effectiveResolved.flatMap(x=>x.ruleDirectives || []).concat(selected.modifiers.filter(id=>!overriddenIds.has(id) && (modifierRegistry[id]?.source==='user'||selected.modifierParameters[id])).map(id=>{const option=modifierRegistry[id];if(!option)return '';const params=selected.modifierParameters[id]||option.parameters||{};return `Modifier “${option.name}” applies at ${params.intensity||'moderate'} intensity and ${params.scope||'global'} scope.`;})).filter(Boolean))];
  const compatibilityNotes = issues.filter(x=>x.severity==='warning').map(x=>x.message);
  return {valid:!issues.some(x=>x.severity==='error'),worldId,foundation,selection:selected,options:resolved,overriddenIds:[...overriddenIds],mechanics,rules,issues,warnings:issues.filter(x=>x.severity==='warning'),compatibilityNotes};
}


// Starting situations are independent opening templates, not world presets.
const UWE_STARTING_SCENARIOS = {
      humble_beginning:{id:'humble_beginning',name:'Humble Beginning',description:'Begin with limited means, modest status and room to grow.',compatibleWorlds:'*',addsMechanics:['low_resource_start']},
      academy_arrival:{id:'academy_arrival',name:'First Day at the Academy',description:'Open at admission, orientation or the start of a new term.',compatibleWorlds:['cultivation','wuxia','low_fantasy','high_fantasy','urban_fantasy','scifi','system_gates','tower_trials','custom'],requires:['academy'],addsMechanics:['academy_opening']},
      summoned_court:{id:'summoned_court',name:'Summoned Before a Court',description:'Begin immediately after being called into a ruler’s presence.',compatibleWorlds:['low_fantasy','high_fantasy','cultivation','system_gates','tower_trials','custom'],addsMechanics:['court_arrival']},
      reincarnated_child:{id:'reincarnated_child',name:'Reborn into a New Life',description:'Begin early in a new life with memories or awareness from before.',compatibleWorlds:'*',requires:['reincarnation'],addsMechanics:['early_life_start']},
      regression_return:{id:'regression_return',name:'Return to the Turning Point',description:'Begin at a decisive moment with knowledge of a previous timeline.',compatibleWorlds:'*',requires:['regression'],addsMechanics:['known_future_advantage']},
      stranded_frontier:{id:'stranded_frontier',name:'Stranded on the Frontier',description:'Begin isolated from reliable support in a dangerous region.',compatibleWorlds:'*',addsMechanics:['frontier_isolation','supply_pressure']},
      war_front:{id:'war_front',name:'At the War Front',description:'Begin amid an active conflict with immediate tactical pressures.',compatibleWorlds:'*',requires:['war'],addsMechanics:['active_conflict_opening']},
      ruined_settlement:{id:'ruined_settlement',name:'A Settlement in Ruins',description:'Begin among survivors trying to restore a damaged community.',compatibleWorlds:['post_apocalyptic','low_fantasy','high_fantasy','scifi','seafaring','custom'],requires:['settlement'],addsMechanics:['reconstruction_opening']},
      shipwreck:{id:'shipwreck',name:'Shipwrecked',description:'Begin after disaster at sea with crew, cargo and survival at stake.',compatibleWorlds:['seafaring','custom'],addsMechanics:['shipwreck_survival']},
      dungeon_entry:{id:'dungeon_entry',name:'Entering a Dungeon',description:'Begin at the threshold of a dangerous expedition or raid.',compatibleWorlds:['cultivation','high_fantasy','system_gates','tower_trials','scifi','custom'],addsMechanics:['expedition_entry']},
      fugitive:{id:'fugitive',name:'On the Run',description:'Begin while escaping pursuit, accusation or a hostile power.',compatibleWorlds:'*',addsMechanics:['pursuit_pressure']},
      investigation:{id:'investigation',name:'The First Clue',description:'Begin when an anomaly or mystery demands investigation.',compatibleWorlds:'*',requires:['mystery'],addsMechanics:['investigation_opening']}
    };

const UWE_EXISTING_SCENARIO_CATEGORIES = {humble_beginning:'ordinary',academy_arrival:'ordinary',summoned_court:'arrival',reincarnated_child:'arrival',regression_return:'temporal',stranded_frontier:'survival',war_front:'conflict',ruined_settlement:'settlement',shipwreck:'survival',dungeon_entry:'exploration',fugitive:'underworld',investigation:'mystery'};
for (const [id,category] of Object.entries(UWE_EXISTING_SCENARIO_CATEGORIES)) UWE_STARTING_SCENARIOS[id].category=category;

const UWE_SCENARIO_ADDITIONS = [
 ['village_resident','Village Resident','Begin as an ordinary resident of a small settlement.','ordinary'],
 ['city_resident','City Resident','Begin as an ordinary resident navigating a larger urban community.','ordinary'],
 ['academy_student','Academy Student','Begin as an established student at an educational institution.','ordinary'],
 ['newly_summoned','Newly Summoned','Begin immediately after arriving through a summoning.','arrival'],
 ['newly_transmigrated','Newly Transmigrated','Begin after awakening in an unfamiliar body.','arrival'],
 ['just_regressed','Just Regressed','Begin shortly after returning to an earlier point in the protagonist’s life.','temporal'],
 ['loop_restarted','Loop Restarted','Begin at the latest reset of a repeating sequence.','temporal'],
 ['returned_to_past','Returned to the Past','Begin after travelling back to an earlier historical period.','temporal'],
 ['wilderness_stranded','Stranded in the Wilderness','Begin alone or separated from support in a remote environment.','survival'],
 ['disaster_survivor','Disaster Survivor','Begin in the aftermath of a major disaster.','survival'],
 ['battlefield_recruit','Battlefield Recruit','Begin as a new participant entering an active conflict.','conflict'],
 ['captured_prisoner','Captured Prisoner','Begin in captivity with limited agency and uncertain prospects.','conflict'],
 ['resistance_member','Resistance Member','Begin as a participant in an organized resistance network.','conflict'],
 ['noble_heir','Noble Heir','Begin as an inheritor with family, political and financial obligations.','political'],
 ['displaced_ruler','Displaced Ruler','Begin after losing a throne, office or recognized authority.','political'],
 ['political_hostage','Political Hostage','Begin held as a bargaining instrument between powers.','political'],
 ['expedition_member','Expedition Member','Begin as part of an organized expedition into uncertain territory.','exploration'],
 ['ruin_explorer','Ruin Explorer','Begin at an ancient or abandoned site of potential significance.','exploration'],
 ['frontier_pioneer','Frontier Pioneer','Begin establishing a presence in a remote frontier region.','exploration'],
 ['indebted_merchant','Indebted Merchant','Begin with a business burdened by debts and obligations.','economic'],
 ['shop_owner','Shop Owner','Begin operating a modest shop or local enterprise.','economic'],
 ['independent_adventurer','Independent Adventurer','Begin as an unaffiliated professional taking contracts or opportunities.','economic'],
 ['settlement_founder','Settlement Founder','Begin organizing a new settlement and its first residents.','settlement'],
 ['refugee_leader','Refugee Leader','Begin responsible for a displaced group seeking safety.','settlement'],
 ['frontier_governor','Frontier Governor','Begin appointed or elected to administer a remote territory.','settlement'],
 ['newly_awakened','Newly Awakened','Begin shortly after discovering an unusual ability or new capability.','supernatural'],
 ['newly_contracted','Newly Contracted','Begin after forming a consequential pact, bond or contract.','supernatural'],
 ['inherited_power','Inherited Mysterious Power','Begin after receiving an unexplained ability or legacy.','supernatural'],
 ['strange_witness','Witness to a Strange Event','Begin after personally witnessing an unexplained occurrence.','mystery'],
 ['ancient_artifact_found','Found an Ancient Artifact','Begin after discovering an object with unknown properties or history.','mystery'],
 ['unknown_message','Received an Unknown Message','Begin after receiving a message from an uncertain source.','mystery'],
 ['smuggler','Smuggler','Begin as a participant in illicit trade and risky networks.','underworld'],
 ['underground_informant','Underground Informant','Begin with access to hidden information and dangerous contacts.','underworld'],
 ['military_cadet','Military Cadet','Begin as a trainee within an organized military institution.','organization'],
 ['guild_recruit','Guild Recruit','Begin as a new member of a professional guild.','organization'],
 ['sect_disciple','Sect Disciple','Begin as a member of a structured sect or cultivation order.','organization']
];
for (const [id,name,description,category] of UWE_SCENARIO_ADDITIONS) UWE_STARTING_SCENARIOS[id]={id,name,description,category,type:'starting_scenario',compatibleWorlds:'*',compatibilityMode:'warning',requires:[],conflictsWith:[],addsMechanics:[`scenario_${id}`],ruleDirectives:[]};

// Explicit guidance for combinations whose chronology or causal order needs author input.
// These combinations remain valid; the engine must not invent a single interpretation.
for (const scenario of Object.values(UWE_STARTING_SCENARIOS)) {
  scenario.type ||= 'starting_scenario';
  scenario.compatibilityMode ||= 'warning';
  scenario.requires ||= [];
  scenario.conflictsWith ||= [];
  scenario.addsMechanics ||= [];
  scenario.ruleDirectives ||= [];
}


const UWE_OPENING_EVENTS = {};
const UWE_OPENING_EVENT_DEFINITIONS = [
 ['unexpected_summons','An Unexpected Summons','A person or institution summons the protagonist without warning.','arrival'],
 ['family_dispute','A Family Dispute Erupts','A dispute over inheritance, loyalty or responsibility becomes unavoidable.','personal'],
 ['family_falls','The Family Loses Its Standing','A legal, political or financial event damages the family’s position.','personal'],
 ['mentor_disappears','The Mentor Disappears','A mentor vanishes, leaving unanswered questions and unfinished obligations.','mystery'],
 ['mentor_challenge','A Mentor Sets a Trial','A mentor imposes a consequential test or condition.','advancement'],
 ['rival_challenge','A Rival Issues a Challenge','A rival forces an immediate choice or public contest.','relationships'],
 ['public_accusation','Publicly Accused','The protagonist is accused of an act that threatens reputation or freedom.','conflict'],
 ['betrayal_revealed','A Betrayal Is Revealed','Evidence exposes a betrayal within a trusted relationship or organization.','relationships'],
 ['faction_invitation','An Invitation from a Powerful Faction','A faction offers an opportunity with hidden expectations.','political'],
 ['faction_ultimatum','A Faction Issues an Ultimatum','A powerful group demands a decision under pressure.','political'],
 ['territory_attacked','The Home Territory Is Attacked','An attack threatens a place or community important to the protagonist.','conflict'],
 ['war_declared','War Is Declared','A political crisis escalates into open hostilities.','conflict'],
 ['ceasefire_broken','A Ceasefire Is Broken','A fragile peace collapses and responsibility is disputed.','conflict'],
 ['disaster_strikes','A Disaster Strikes','A sudden catastrophe disrupts ordinary life and local systems.','survival'],
 ['supply_route_cut','The Supply Route Is Cut','A vital route closes, threatening access to essential resources.','survival'],
 ['settlement_crisis','The Settlement Faces a Crisis','A shortage, disease, dispute or threat tests a community’s resilience.','settlement'],
 ['new_opportunity','An Unexpected Opportunity','A rare opening appears, but acting on it carries costs.','ambition'],
 ['valuable_discovery','A Valuable Discovery','The protagonist finds something whose value and consequences are unclear.','exploration'],
 ['sealed_ruin_opened','A Sealed Ruin Opens','A previously inaccessible site becomes reachable.','exploration'],
 ['ancient_signal','An Ancient Signal Activates','A dormant system or phenomenon begins transmitting or responding.','mystery'],
 ['mysterious_death','A Mysterious Death','An unexplained death creates questions and competing accounts.','mystery'],
 ['missing_person','Someone Goes Missing','A person disappears and the circumstances are uncertain.','mystery'],
 ['strange_phenomenon','A Strange Phenomenon Appears','An unusual event challenges established explanations.','mystery'],
 ['contract_offered','A Consequential Contract Is Offered','A contract promises resources or status while imposing obligations.','economic'],
 ['debt_due','A Debt Comes Due','A creditor demands repayment or enforcement.','economic'],
 ['inheritance_arrives','An Unexpected Inheritance','The protagonist inherits property, authority or an unresolved obligation.','personal'],
 ['power_awakens','A Hidden Power Awakens','A new capability manifests with uncertain limits and consequences.','advancement'],
 ['system_notification','A System Notification Appears','A previously unknown system communicates a new condition or task.','special'],
 ['loop_begins','The Loop Begins Again','A repeating sequence resets, revealing a changed detail.','temporal'],
 ['future_event_diverges','The Expected Future Changes','An event known from prior experience unfolds differently.','temporal'],
 ['custom_opening_event','Custom Opening Event','Define a user-authored inciting event and its immediate consequences.','custom']
];
for (const [id,name,description,category] of UWE_OPENING_EVENT_DEFINITIONS) UWE_OPENING_EVENTS[id]={id,name,description,type:'opening_event',category,compatibleWorlds:'*',addsMechanics:[`event_${id}`],tags:[category]};

const UWE_PREMISE_INTERACTIONS = [
  {a:'isekai_summoning',b:'reincarnation',message:'Summoning + Reincarnation: define whether the protagonist is summoned as a soul, reborn first and summoned later, or transferred into an existing body.'},
  {a:'reincarnation',b:'regression',message:'Reincarnation + Regression: clarify whether regression occurs within the new life or returns the protagonist to a point before reincarnation.'},
  {a:'regression',b:'time_loop',message:'Regression + Time Loop: define whether regression is a one-time reset outside the loop or one of the loop’s repeat conditions.'},
  {a:'isekai_summoning',b:'time_loop',message:'Summoning + Time Loop: specify whether the loop begins before summoning, after arrival, or includes the summoning event.'}
];

