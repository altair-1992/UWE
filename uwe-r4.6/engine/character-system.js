// UWE shared character and party architecture (Phase 04A-04C).
// Character records are setting-neutral; optional fields are populated only when relevant.
const UWE_CHARACTER_SCHEMA_VERSION = 1;
const UWE_PARTY_CONFIGURATIONS = {
  single:{id:'single',name:'Single Protagonist',playerCharacters:1,companions:false},
  multiple:{id:'multiple',name:'Multiple Protagonists',playerCharacters:2,companions:false},
  protagonist_companions:{id:'protagonist_companions',name:'Protagonist + Companions',playerCharacters:1,companions:true},
  multiple_with_companions:{id:'multiple_with_companions',name:'Multiple Protagonists + Companions',playerCharacters:2,companions:true}
};
const UWE_CHARACTER_ARCHETYPE_LIBRARY = {
  warrior:{id:'warrior',name:'Warrior',category:'combatant',description:'Faces danger through direct combat, martial skill or battlefield leadership.',compatibleWorlds:'*'},
  guardian:{id:'guardian',name:'Guardian',category:'combatant',description:'Protects people, places or ideals; excels at defence and endurance.',compatibleWorlds:'*'},
  duelist:{id:'duelist',name:'Duelist',category:'combatant',description:'Specializes in personal contests, precision and technical combat.',compatibleWorlds:'*'},
  assassin:{id:'assassin',name:'Assassin',category:'criminal',description:'Uses stealth, preparation and targeted action to eliminate or disable threats.',compatibleWorlds:'*'},
  mage:{id:'mage',name:'Mage',category:'supernatural',description:'Uses structured supernatural, arcane or metaphysical abilities.',compatibleWorlds:['cultivation','low_fantasy','high_fantasy','urban_fantasy','custom']},
  cultivator:{id:'cultivator',name:'Cultivator',category:'supernatural',description:'Pursues personal transcendence through a cultivation or refinement path.',compatibleWorlds:['cultivation','wuxia','custom']},
  psychic:{id:'psychic',name:'Psychic',category:'supernatural',description:'Uses mental, spiritual or extrasensory capabilities.',compatibleWorlds:'*'},
  healer:{id:'healer',name:'Healer',category:'support',description:'Restores health, stability or function through learned or unusual means.',compatibleWorlds:'*'},
  scholar:{id:'scholar',name:'Scholar',category:'specialist',description:'Builds and applies knowledge through study, research and analysis.',compatibleWorlds:'*'},
  inventor:{id:'inventor',name:'Inventor',category:'specialist',description:'Creates devices, systems or new methods to solve problems.',compatibleWorlds:'*'},
  detective:{id:'detective',name:'Detective',category:'specialist',description:'Finds truth through observation, evidence and inference.',compatibleWorlds:'*'},
  explorer:{id:'explorer',name:'Explorer',category:'survivalist',description:'Discovers unfamiliar places and navigates uncertain environments.',compatibleWorlds:'*'},
  survivor:{id:'survivor',name:'Survivor',category:'survivalist',description:'Endures dangerous conditions through adaptability and resourcefulness.',compatibleWorlds:'*'},
  leader:{id:'leader',name:'Leader',category:'leader',description:'Coordinates people, makes decisions and directs collective action.',compatibleWorlds:'*'},
  strategist:{id:'strategist',name:'Strategist',category:'leader',description:'Plans around constraints, opponents and long-term consequences.',compatibleWorlds:'*'},
  diplomat:{id:'diplomat',name:'Diplomat',category:'social',description:'Builds agreements and navigates relationships between people or groups.',compatibleWorlds:'*'},
  performer:{id:'performer',name:'Performer',category:'social',description:'Influences, entertains or inspires through public expression.',compatibleWorlds:'*'},
  merchant:{id:'merchant',name:'Merchant',category:'economic',description:'Creates value through trade, negotiation and commercial judgment.',compatibleWorlds:'*'},
  craftsman:{id:'craftsman',name:'Craftsman',category:'specialist',description:'Produces, repairs or improves material goods through practiced skill.',compatibleWorlds:'*'},
  beast_tamer:{id:'beast_tamer',name:'Beast Tamer',category:'specialist',description:'Forms bonds with, trains or directs animals and other creatures.',compatibleWorlds:'*'},
  noble:{id:'noble',name:'Noble / Aristocrat',category:'social',description:'Navigates inherited status, obligations and elite institutions.',compatibleWorlds:'*'},
  criminal:{id:'criminal',name:'Underworld Operative',category:'criminal',description:'Operates in illicit networks, grey markets or criminal institutions.',compatibleWorlds:'*'},
  wanderer:{id:'wanderer',name:'Wanderer',category:'survivalist',description:'Lives independently, moving between communities and opportunities.',compatibleWorlds:'*'},
  inquisitor:{id:'inquisitor',name:'Inquisitor',category:'specialist',description:'Investigates, exposes or suppresses forbidden practices, threats or doctrinal violations.',compatibleWorlds:'*'},
  mentor:{id:'mentor',name:'Mentor',category:'support',description:'Guides others through instruction, experience and personal example.',compatibleWorlds:'*'},
  trickster:{id:'trickster',name:'Trickster',category:'social',description:'Uses misdirection, improvisation and unconventional thinking to influence events.',compatibleWorlds:'*'},
  reluctant_hero:{id:'reluctant_hero',name:'Reluctant Hero',category:'narrative',description:'Becomes involved in consequential events despite hesitation or a desire for an ordinary life.',compatibleWorlds:'*'},
  custom:{id:'custom',name:'Custom Archetype',category:'custom',description:'Define a role or narrative identity specific to this campaign.',compatibleWorlds:'*'}
};
const UWE_PROFESSION_LIBRARY = {
  soldier:{id:'soldier',name:'Soldier',category:'military',description:'Professional military service, discipline and organized combat.',specializations:['Infantry','Cavalry','Ranged Specialist','Military Police','Veteran NCO']},
  guard:{id:'guard',name:'Guard / Security Officer',category:'military',description:'Protects people, property or facilities and enforces local security.',specializations:['City Guard','Household Guard','Corporate Security','Gate Security']},
  mercenary:{id:'mercenary',name:'Mercenary',category:'military',description:'Provides armed services under contract.',specializations:['Free Company Soldier','Bodyguard','Bounty Contractor','War Mercenary']},
  martial_artist:{id:'martial_artist',name:'Martial Artist',category:'combat',description:'Trains and teaches formal systems of unarmed or armed combat.'},
  blacksmith:{id:'blacksmith',name:'Blacksmith / Metalworker',category:'crafting',description:'Forges, shapes and repairs metal objects and equipment.'},
  artisan:{id:'artisan',name:'Artisan / Craftworker',category:'crafting',description:'Creates specialized goods through skilled manual work.'},
  engineer:{id:'engineer',name:'Engineer',category:'technical',description:'Designs, builds and maintains technical systems and infrastructure.',specializations:['Mechanical Engineer','Electrical Engineer','Civil Engineer','Magitek Engineer','Systems Engineer']},
  technician:{id:'technician',name:'Technician',category:'technical',description:'Installs, diagnoses and repairs equipment or systems.'},
  scientist:{id:'scientist',name:'Scientist / Researcher',category:'science',description:'Investigates phenomena through systematic research and experimentation.'},
  physician:{id:'physician',name:'Physician / Doctor',category:'medicine',description:'Diagnoses illness and provides medical treatment.',specializations:['Surgeon','Field Physician','Ship’s Surgeon','Research Physician']},
  healer:{id:'healer',name:'Healer / Medic',category:'medicine',description:'Provides practical care, treatment and recovery support.'},
  teacher:{id:'teacher',name:'Teacher / Instructor',category:'education',description:'Educates, trains or mentors others.'},
  scholar:{id:'scholar',name:'Scholar / Academic',category:'education',description:'Studies, preserves and interprets knowledge.'},
  merchant:{id:'merchant',name:'Merchant / Trader',category:'trade',description:'Buys, sells and negotiates the exchange of goods or services.',specializations:['Broker','Guild Merchant','Caravan Merchant','Merchant Prince','Occult Broker']},
  banker:{id:'banker',name:'Banker / Financier',category:'trade',description:'Manages credit, capital, accounts and financial risk.'},
  farmer:{id:'farmer',name:'Farmer / Cultivator',category:'agriculture',description:'Produces food or manages agricultural land and resources.'},
  miner:{id:'miner',name:'Miner / Extractor',category:'agriculture',description:'Extracts minerals, fuel or other raw materials.'},
  sailor:{id:'sailor',name:'Sailor / Mariner',category:'transport',description:'Works aboard or operates watercraft and maritime systems.',specializations:['Deckhand','Boatswain','Gunner’s Mate','Privateer Crew','Whaler']},
  pilot:{id:'pilot',name:'Pilot / Driver',category:'transport',description:'Operates vehicles or transport craft.',specializations:['Starship Pilot','Smuggler Pilot','Convoy Driver','Airship Pilot']},
  administrator:{id:'administrator',name:'Administrator / Civil Servant',category:'governance',description:'Manages public, institutional or organizational operations.'},
  politician:{id:'politician',name:'Politician / Public Official',category:'governance',description:'Exercises or seeks public authority and policy influence.'},
  artist:{id:'artist',name:'Artist / Creator',category:'arts',description:'Produces artistic, literary or cultural works.'},
  entertainer:{id:'entertainer',name:'Entertainer / Performer',category:'arts',description:'Performs for audiences or creates public entertainment.'},
  investigator:{id:'investigator',name:'Investigator / Detective',category:'investigation',description:'Conducts inquiries, gathers evidence and establishes facts.',specializations:['Private Investigator','Cold Case Detective','Court Investigator','Supernatural PI']},
  explorer:{id:'explorer',name:'Explorer / Surveyor',category:'exploration',description:'Surveys unfamiliar regions, routes or environments.',specializations:['Ruin Explorer','Relic Hunter','Dungeon Diver','Frontier Surveyor']},
  shipmaster:{id:'shipmaster',name:'Shipmaster / Captain',category:'transport',description:'Commands a vessel and coordinates its crew and operations.',specializations:['Merchant Captain','Naval Captain','Privateer Captain','Expedition Captain']},
  priest:{id:'priest',name:'Religious / Spiritual Practitioner',category:'spiritual',description:'Serves a religious, philosophical or spiritual institution or community.'},
  criminal:{id:'criminal',name:'Criminal / Smuggler',category:'criminal',description:'Makes a living through prohibited or illicit activity.',specializations:['Smuggler','Thief','Fence','Street Informant','Outlaw']},
  freelancer:{id:'freelancer',name:'Independent / Freelancer',category:'independent',description:'Works independently across contracts, projects or clients.'},
  unemployed:{id:'unemployed',name:'Unemployed / Between Occupations',category:'independent',description:'Currently has no regular occupation.'},
  beast_tamer:{id:'beast_tamer',name:'Beast Tamer',category:'spiritual',description:'Trains, cares for and works with animals, spirit beasts or other creatures.',specializations:['Spirit Beast Tamer','Monster Breeder','Beast Handler','Spirit Knight']},
  inquisitor:{id:'inquisitor',name:'Inquisitor',category:'investigation',description:'Investigates forbidden practices, pursues dangerous suspects or enforces institutional mandates.',specializations:['Relic Inquisitor','Royal Inquisitor','Iron Inquisitor']},
  alchemist:{id:'alchemist',name:'Alchemist',category:'spiritual',description:'Prepares compounds, medicines, elixirs or transformative substances.',specializations:['Pill Refiner','Elixir Brewer','Toxicologist','Material Transmuter','Rogue Pill Seeker']},
  herbalist:{id:'herbalist',name:'Herbalist',category:'medicine',description:'Identifies, cultivates and prepares medicinal or useful plants.',specializations:['Field Herbalist','Medicinal Gardener','Poison Herb Specialist']},
  scout:{id:'scout',name:'Scout / Reconnaissance Specialist',category:'exploration',description:'Performs reconnaissance, route-finding and forward observation.',specializations:['Wilderness Scout','Military Scout','Urban Scout','Gate Scout']},
  courier:{id:'courier',name:'Courier / Messenger',category:'transport',description:'Carries messages, documents or valuable goods between locations.',specializations:['Dispatch Courier','Long-Distance Courier','Covert Courier']},
  mechanic:{id:'mechanic',name:'Mechanic',category:'technical',description:'Maintains, diagnoses and repairs mechanical equipment and vehicles.',specializations:['Vehicle Mechanic','Starship Mechanic','Industrial Mechanic']},
  navigator:{id:'navigator',name:'Navigator',category:'transport',description:'Plans routes and determines position across known or unfamiliar environments.',specializations:['Maritime Navigator','Astronavigator','Wilderness Pathfinder']},
  gunner:{id:'gunner',name:'Gunner',category:'military',description:'Operates and maintains ranged weapons or mounted weapon systems.',specializations:['Ship Gunner','Artillery Gunner','Defensive Gunner']},
  knight:{id:'knight',name:'Knight',category:'military',description:'Serves through a martial, chivalric or sworn military tradition.',specializations:['Hedge Knight','Order Knight','Household Knight','Mounted Knight']},
  hacker:{id:'hacker',name:'Hacker / Netrunner',category:'technical',description:'Accesses, analyzes or manipulates digital systems and networks.',specializations:['Network Intrusion','Security Research','Digital Forensics']},
  operative:{id:'operative',name:'Field Operative',category:'military',description:'Performs specialized assignments for an organization or client.',specializations:['Intelligence Operative','Corporate Operative','Covert Operative']},
  quartermaster:{id:'quartermaster',name:'Quartermaster',category:'military',description:'Manages supplies, inventory, logistics and resource distribution.',specializations:['Military Quartermaster','Ship Quartermaster','Settlement Quartermaster']},
  scavenger:{id:'scavenger',name:'Scavenger / Salvager',category:'exploration',description:'Recovers useful materials, equipment and information from abandoned or dangerous places.',specializations:['Wasteland Scavenger','Ruin Salvager','Shipwreck Salvager']},
  apothecary:{id:'apothecary',name:'Apothecary',category:'medicine',description:'Prepares and dispenses medicines, remedies and medicinal compounds.',specializations:['Village Apothecary','Court Apothecary','Battlefield Apothecary']},
  diplomatic_envoy:{id:'diplomatic_envoy',name:'Diplomatic Envoy',category:'governance',description:'Represents a person, institution or state in formal negotiations.',specializations:['Court Envoy','Trade Envoy','Interstellar Diplomat']},
  adventurer:{id:'adventurer',name:'Adventurer',category:'independent',description:'Undertakes independent expeditions, contracts or hazardous journeys.',specializations:['Dungeon Delver','Relic Hunter','Frontier Adventurer']},
  porter:{id:'porter',name:'Porter / Load Carrier',category:'transport',description:'Transports cargo, equipment or supplies for individuals and organizations.',specializations:['Dungeon Porter','Expedition Porter','Gate Porter']},
  innkeeper:{id:'innkeeper',name:'Innkeeper / Hospitality Keeper',category:'trade',description:'Operates an inn, tavern or lodging establishment and manages its services.',specializations:['Tavern Keeper','Roadside Innkeeper','Waystation Keeper']},
  shipwright:{id:'shipwright',name:'Shipwright',category:'crafting',description:'Builds, repairs and maintains ships or other watercraft.',specializations:['Wooden Shipwright','Naval Shipwright','Aethercraft Shipwright']},
  custom:{id:'custom',name:'Custom Profession',category:'custom',description:'Define an occupation specific to this world.'}
};
const UWE_ARCHETYPE_CATEGORIES = {combatant:'Combat',leader:'Leadership',specialist:'Knowledge & Specialist',social:'Social',survivalist:'Survival & Exploration',supernatural:'Supernatural',criminal:'Criminal',support:'Support & Mentorship',economic:'Economic',narrative:'Narrative Role',custom:'Custom'};
const UWE_PROFESSION_CATEGORIES = {military:'Military & Security',combat:'Combat',crafting:'Crafting & Manufacturing',science:'Science & Research',medicine:'Medicine & Health',trade:'Trade & Finance',agriculture:'Agriculture & Resources',transport:'Transport & Logistics',governance:'Administration & Governance',education:'Education',arts:'Arts & Entertainment',investigation:'Investigation',exploration:'Exploration',technical:'Technical',spiritual:'Religious & Spiritual',criminal:'Criminal',independent:'Independent & Other',custom:'Custom'};
const UWE_ARCHETYPE_ID_ALIASES = {inquisitor:'inquisitor',merchant:'merchant',craftsman:'craftsman'};
const UWE_PROFESSION_ID_ALIASES = {merchant_sailor:'shipmaster',ship_captain:'shipmaster',doctor:'physician',medic:'healer',hacker_netrunner:'hacker',smuggler:'criminal'};
const UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP = {
  'Calculating Strategist':{archetype:'strategist'},'Relentless Vanguard':{archetype:'warrior'},'Wandering Rogue':{archetype:'wanderer'},'Stoic Sage':{archetype:'scholar'},'Charismatic Diplomat':{archetype:'diplomat'},'Ruthless Opportunist':{archetype:'criminal'},'Loyal Guardian':{archetype:'guardian'},'Eccentric Innovator':{archetype:'inventor'},'Exiled Heir':{archetype:'noble',background:'refugee'},'Shadow Investigator':{archetype:'detective'},'Wandering Artisan':{archetype:'craftsman',secondary:'wanderer'},'Reluctant Sovereign':{archetype:'leader',secondary:'noble'},'Idealistic Reformer':{archetype:'leader',personality:['idealistic']},'Cynical Realist':{personality:['cynical','pragmatic']},'Gentle Healer':{archetype:'healer'},'Fearless Explorer':{archetype:'explorer'},'Quiet Perfectionist':{personality:['perfectionist','reserved']},'Reckless Daredevil':{personality:['reckless','bold']},'Patient Mentor':{archetype:'mentor'},'Trickster':{archetype:'trickster'},'Haunted Veteran':{background:'veteran'},'Devoted Romantic':{personality:['devoted'],motivation:'love'},'Ambitious Climber':{motivation:'ambition'},'Detached Observer':{personality:['detached','observant']},'Protective Older Sibling':{background:'family'},'Principled Outlaw':{archetype:'criminal',secondary:'wanderer'},'Curious Scholar':{archetype:'scholar',personality:['curious']},'Reluctant Hero':{archetype:'reluctant_hero'},'Silver-Tongued Negotiator':{archetype:'diplomat'},'Survivor':{archetype:'survivor'},'Dreaming Inventor':{archetype:'inventor'},'Vengeful Avenger':{motivation:'revenge'}
};
const UWE_LEGACY_ARCHETYPE_NAME_MAP = Object.fromEntries(Object.entries(UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP).filter(([,value])=>value.archetype).map(([name,value])=>[name,value.archetype]));
const UWE_LEGACY_PROFESSION_NAME_MAP = {
  'Wayfarer':'freelancer','Broker':'merchant','Alchemy Apprentice':'alchemist','Talisman & Array Craftsman':'artisan','Spirit Beast Tamer':'beast_tamer','Rogue Pill Seeker':'alchemist','Wandering Swordsman':'martial_artist','Innkeeper & Blade':'innkeeper','Herbalist':'herbalist','Courier of Oaths':'courier','Scholar of Blades':'scholar','Academy Scholar':'scholar','Magitek & Relic Tinker':'engineer','Court Diplomat':'diplomatic_envoy','Adventurer':'adventurer','Squire / Man-at-Arms':'soldier','Hedge Knight':'knight','Guild Merchant':'merchant','Siege & Smith Artisan':'blacksmith','Bailiff / Scout':'scout','Wasteland Scavenger':'scavenger','Convoy Mechanic':'mechanic','Ruin Diver':'explorer','Field Medic':'healer','Outpost Quartermaster':'quartermaster','Relic Inquisitor':'inquisitor','Mercenary Cutthroat':'mercenary','Ash-Healer':'healer','Midnight Courier':'courier','Ward & Sigil Fixer':'technician','Occult Broker':'merchant','Night-Court Enforcer':'guard','Spirit Medium':'priest','Frontier Operative':'operative','Netrunner / Hacker':'hacker','Starship Mechanic':'mechanic','Smuggler / Pilot':'pilot','Corp Security Contractor':'guard','E-Rank Porter':'porter','Gate Scout':'scout','Healer / Medic':'healer','Guild Researcher':'scientist','Deckhand':'sailor',"Gunner's Mate":'gunner',"Navigator's Apprentice":'navigator',"Ship's Surgeon":'physician','Smuggler':'criminal','Scavenger':'scavenger','Guard':'guard','Mechanic':'mechanic','Merchant':'merchant','Mercenary':'mercenary','Scout':'scout','Scholar':'scholar','Alchemist':'alchemist','Blacksmith':'blacksmith','Technician':'technician','Quartermaster':'quartermaster','Farmer':'farmer','Pilot':'pilot','Courier':'courier','Shipmaster':'shipmaster'
};
const UWE_BACKGROUND_PROFILE_FIELDS = [
  {id:'familyHistory',label:'Family and ancestry',kind:'text',description:'Family structure, ancestry, guardians, siblings and inheritance.'},
  {id:'educationHistory',label:'Education and mentors',kind:'text',description:'Schools, academies, teachers, mentors and self-directed study.'},
  {id:'socialStanding',label:'Social standing',kind:'text',description:'Class, wealth, reputation, legal status and public standing.'},
  {id:'previousOccupations',label:'Previous occupations',kind:'list',description:'Earlier work, trades, duties and responsibilities.'},
  {id:'previousAffiliations',label:'Previous affiliations',kind:'list',description:'Former organizations, sects, guilds, armies and institutions.'},
  {id:'achievements',label:'Achievements',kind:'list',description:'Notable accomplishments, recognition and milestones.'},
  {id:'failures',label:'Failures and losses',kind:'list',description:'Defeats, mistakes, losses and unresolved consequences.'},
  {id:'secrets',label:'Secrets',kind:'list',description:'Hidden facts and undisclosed parts of the character’s history.'},
  {id:'enemies',label:'Enemies and rivalries',kind:'list',description:'Personal adversaries, feuds and unresolved conflicts.'},
  {id:'timeline',label:'Life history timeline',kind:'list',description:'Important events in chronological order.'}
];
// Phase E: the character registry is the single source of truth for archetypes.
// The world-composition resolver consumes this same set after both modules load.
if (typeof UWE_CHARACTER_ARCHETYPES !== 'undefined') {
  UWE_CHARACTER_ARCHETYPES = Object.fromEntries(Object.entries(UWE_CHARACTER_ARCHETYPE_LIBRARY).map(([id,item]) => [id,{...item,type:'archetype'}]));
}
const UWE_SPECIES_LIBRARY = {
  human:{id:'human',name:'Human',category:'Humanoid',description:'Baseline human or setting-equivalent people.'},
  elf:{id:'elf',name:'Elf',category:'Humanoid',description:'Elven peoples; define culture and lineage separately.'},
  dwarf:{id:'dwarf',name:'Dwarf',category:'Humanoid',description:'Dwarven peoples; define culture and lineage separately.'},
  beastfolk:{id:'beastfolk',name:'Beastfolk',category:'Humanoid',description:'People with animal traits or ancestry.'},
  giantkin:{id:'giantkin',name:'Giantkin',category:'Humanoid',description:'People descended from or related to giants.'},
  dragonkin:{id:'dragonkin',name:'Dragonkin',category:'Humanoid',description:'Draconic humanoids or descendants.'},
  spirit:{id:'spirit',name:'Spirit',category:'Non-corporeal & Supernatural',description:'A spiritual or incorporeal being.'},
  elemental:{id:'elemental',name:'Elemental',category:'Non-corporeal & Supernatural',description:'A being formed from or aligned with an element.'},
  undead:{id:'undead',name:'Undead',category:'Non-corporeal & Supernatural',description:'A being sustained beyond ordinary biological life.'},
  construct:{id:'construct',name:'Construct',category:'Artificial & Constructed',description:'An intentionally created non-organic being.'},
  android:{id:'android',name:'Android / Artificial Person',category:'Artificial & Constructed',description:'An artificial person with a constructed body or mind.'},
  alien:{id:'alien',name:'Extraterrestrial / Alien',category:'Other',description:'A species originating beyond the local world.'},
  hybrid:{id:'hybrid',name:'Hybrid',category:'Other',description:'A person with mixed species ancestry.'},
  custom:{id:'custom',name:'Custom Species',category:'Custom',description:'Define a species specific to this setting.'}
};
const UWE_BACKGROUND_LIBRARY = {
  family:{id:'family',name:'Family and ancestry',category:'Family & social',description:'Family structure, ancestry, inheritance or family obligations.'},
  orphan:{id:'orphan',name:'Orphaned or separated',category:'Family & social',description:'Raised without one or both birth parents or separated from family.'},
  noble_house:{id:'noble_house',name:'Noble household',category:'Family & social',description:'Raised within an aristocratic or influential household.'},
  commoner:{id:'commoner',name:'Common upbringing',category:'Family & social',description:'Raised in an ordinary household or community.'},
  academy:{id:'academy',name:'Formal education',category:'Education & work',description:'Educated through a school, academy or institution.'},
  apprenticeship:{id:'apprenticeship',name:'Apprenticeship',category:'Education & work',description:'Learned a trade or discipline under a mentor.'},
  self_taught:{id:'self_taught',name:'Self-taught',category:'Education & work',description:'Developed knowledge and skills independently.'},
  military_service:{id:'military_service',name:'Military service',category:'Service & conflict',description:'Served in an army, militia, security force or warband.'},
  veteran:{id:'veteran',name:'War veteran',category:'Service & conflict',description:'Experienced significant armed conflict.'},
  criminal_past:{id:'criminal_past',name:'Criminal past',category:'Service & conflict',description:'Previously involved in criminal networks or illicit activity.'},
  religious:{id:'religious',name:'Religious institution',category:'Belief & culture',description:'Raised or educated within a religious or spiritual institution.'},
  pilgrimage:{id:'pilgrimage',name:'Pilgrimage or spiritual journey',category:'Belief & culture',description:'Shaped by a spiritual journey or religious quest.'},
  rural:{id:'rural',name:'Rural community',category:'Place & circumstance',description:'Raised in a village, farmstead or remote settlement.'},
  urban:{id:'urban',name:'Urban upbringing',category:'Place & circumstance',description:'Raised in a town, city or dense settlement.'},
  wilderness:{id:'wilderness',name:'Wilderness-raised',category:'Place & circumstance',description:'Raised in wilderness or beyond settled society.'},
  refugee:{id:'refugee',name:'Displaced or refugee',category:'Place & circumstance',description:'Forced to leave home through disaster, persecution or conflict.'},
  wealthy:{id:'wealthy',name:'Wealth and privilege',category:'Economic',description:'Grew up with significant material resources or privilege.'},
  poverty:{id:'poverty',name:'Poverty or hardship',category:'Economic',description:'Grew up with scarcity, debt or material insecurity.'},
  experiment:{id:'experiment',name:'Experimental or institutional origin',category:'Unusual',description:'Raised or created in a laboratory, facility or controlled program.'},
  supernatural:{id:'supernatural',name:'Supernatural influence',category:'Unusual',description:'Early life was shaped by magic, spirits, anomalies or other unusual forces.'},
  custom:{id:'custom',name:'Custom background',category:'Custom',description:'Define a background circumstance unique to this character.'}
};
const UWE_UPBRINGING_LIBRARY = {
  birth_family:{id:'birth_family',name:'Birth family',category:'Family'}, adoptive_family:{id:'adoptive_family',name:'Adoptive family',category:'Family'}, extended_family:{id:'extended_family',name:'Extended family / clan',category:'Family'}, orphanage:{id:'orphanage',name:'Orphanage / communal home',category:'Institution'}, temple:{id:'temple',name:'Temple / monastery',category:'Institution'}, academy:{id:'academy',name:'Academy / school',category:'Institution'}, military:{id:'military',name:'Military household / barracks',category:'Institution'}, noble:{id:'noble',name:'Noble household',category:'Institution'}, street:{id:'street',name:'Street / self-raised',category:'Independent'}, wilderness:{id:'wilderness',name:'Wilderness / nomadic group',category:'Independent'}, laboratory:{id:'laboratory',name:'Laboratory / artificial program',category:'Unusual'}, custom:{id:'custom',name:'Custom upbringing',category:'Custom'}
};
const UWE_PERSONALITY_TRAIT_LIBRARY = {
  observant:{id:'observant',name:'Observant',category:'Cognitive',description:'Notices details and changes in their surroundings.'}, curious:{id:'curious',name:'Curious',category:'Cognitive',description:'Actively seeks explanations and new experiences.'}, analytical:{id:'analytical',name:'Analytical',category:'Cognitive',description:'Prefers reasoned examination before acting.'}, imaginative:{id:'imaginative',name:'Imaginative',category:'Cognitive',description:'Thinks creatively and considers unusual possibilities.'},
  courageous:{id:'courageous',name:'Courageous',category:'Temperament',description:'Acts despite fear or uncertainty.'}, cautious:{id:'cautious',name:'Cautious',category:'Temperament',description:'Avoids unnecessary risks and prepares carefully.'}, impulsive:{id:'impulsive',name:'Impulsive',category:'Temperament',description:'Often acts quickly on instinct or emotion.'}, patient:{id:'patient',name:'Patient',category:'Temperament',description:'Can wait, endure delays and plan over time.'},
  compassionate:{id:'compassionate',name:'Compassionate',category:'Social',description:'Responds strongly to the needs and suffering of others.'}, sociable:{id:'sociable',name:'Sociable',category:'Social',description:'Enjoys interaction and readily builds connections.'}, reserved:{id:'reserved',name:'Reserved',category:'Social',description:'Keeps thoughts and feelings private until trust is earned.'}, persuasive:{id:'persuasive',name:'Persuasive',category:'Social',description:'Communicates in ways that influence others.'},
  disciplined:{id:'disciplined',name:'Disciplined',category:'Conduct',description:'Maintains routines and follows chosen commitments.'}, ambitious:{id:'ambitious',name:'Ambitious',category:'Conduct',description:'Seeks achievement, influence or personal advancement.'}, independent:{id:'independent',name:'Independent',category:'Conduct',description:'Prefers autonomy and self-direction.'}, loyal:{id:'loyal',name:'Loyal',category:'Conduct',description:'Values lasting bonds and commitments.'}, pragmatic:{id:'pragmatic',name:'Pragmatic',category:'Conduct',description:'Prioritizes workable outcomes over ideals.'}, idealistic:{id:'idealistic',name:'Idealistic',category:'Conduct',description:'Is guided by principles and visions of how things should be.'},
  humorous:{id:'humorous',name:'Humorous',category:'Expression',description:'Uses wit, playfulness or humour in social situations.'}, stoic:{id:'stoic',name:'Stoic',category:'Expression',description:'Usually keeps emotional reactions restrained.'}, custom:{id:'custom',name:'Custom trait',category:'Custom',description:'Define a personality trait unique to this character.'}
};
const UWE_MOTIVATION_LIBRARY = {
  survival:{id:'survival',name:'Survival and security',category:'Personal'}, freedom:{id:'freedom',name:'Freedom and autonomy',category:'Personal'}, belonging:{id:'belonging',name:'Belonging and acceptance',category:'Personal'}, family:{id:'family',name:'Protect or reunite with family',category:'Relationships'}, protect:{id:'protect',name:'Protect others',category:'Relationships'}, revenge:{id:'revenge',name:'Revenge or justice',category:'Relationships'}, love:{id:'love',name:'Love and companionship',category:'Relationships'},
  knowledge:{id:'knowledge',name:'Knowledge and discovery',category:'Achievement'}, mastery:{id:'mastery',name:'Mastery and self-improvement',category:'Achievement'}, wealth:{id:'wealth',name:'Wealth and prosperity',category:'Achievement'}, recognition:{id:'recognition',name:'Recognition and reputation',category:'Achievement'}, power:{id:'power',name:'Power and influence',category:'Achievement'}, creation:{id:'creation',name:'Create or build something',category:'Achievement'},
  justice:{id:'justice',name:'Justice and reform',category:'Ideals'}, duty:{id:'duty',name:'Duty and responsibility',category:'Ideals'}, faith:{id:'faith',name:'Faith or spiritual purpose',category:'Ideals'}, peace:{id:'peace',name:'Peace and stability',category:'Ideals'}, truth:{id:'truth',name:'Uncover the truth',category:'Ideals'}, exploration:{id:'exploration',name:'Explore the unknown',category:'Adventure'}, custom:{id:'custom',name:'Custom motivation',category:'Custom'}
};
const UWE_PERSONALITY_DIMENSIONS = {
  sociability:['Very reserved','Reserved','Balanced','Outgoing','Highly sociable'],
  riskTolerance:['Very cautious','Cautious','Balanced','Risk-tolerant','Reckless'],
  empathy:['Detached','Low','Situational','High','Highly empathetic'],
  ambition:['Content','Moderate','Driven','Highly ambitious','Relentless'],
  trust:['Distrustful','Slow to trust','Situational','Trusting','Very trusting'],
  discipline:['Unstructured','Flexible','Balanced','Disciplined','Highly disciplined']
};


// Phase 04G — setting-neutral attribute and skill libraries. These are suggestions,
// not mandatory stats: each campaign may choose a different model or define its own.
const UWE_ATTRIBUTE_SUGGESTIONS = {
  physical_power:{id:'physical_power',name:'Physical Power',category:'Physical',description:'Raw bodily force, lifting power and muscular output.'},
  agility:{id:'agility',name:'Agility',category:'Physical',description:'Coordination, balance, speed and precise movement.'},
  endurance:{id:'endurance',name:'Endurance',category:'Physical',description:'Stamina, resilience and sustained effort.'},
  perception:{id:'perception',name:'Perception',category:'Cognitive',description:'Awareness, observation and sensory acuity.'},
  intellect:{id:'intellect',name:'Intellect',category:'Cognitive',description:'Reasoning, memory, analysis and problem-solving.'},
  willpower:{id:'willpower',name:'Willpower',category:'Mental',description:'Resolve, focus and resistance to pressure.'},
  presence:{id:'presence',name:'Presence',category:'Social',description:'Social impact, confidence and ability to command attention.'},
  adaptability:{id:'adaptability',name:'Adaptability',category:'Survival',description:'Ability to adjust to unfamiliar or changing conditions.'},
  technical_affinity:{id:'technical_affinity',name:'Technical Aptitude',category:'Technical',description:'Facility with machinery, systems and technical concepts.'},
  spiritual_sensitivity:{id:'spiritual_sensitivity',name:'Spiritual Sensitivity',category:'Supernatural',description:'Awareness or responsiveness to spiritual and metaphysical phenomena.'},
  magical_affinity:{id:'magical_affinity',name:'Magical Affinity',category:'Supernatural',description:'Capacity or compatibility for magical forces, where applicable.'},
  learning_rate:{id:'learning_rate',name:'Learning Rate',category:'Potential',description:'How readily the character acquires new knowledge or abilities.'}
};
const UWE_SKILL_LIBRARY = {
  melee:{id:'melee',name:'Melee Combat',category:'Combat',description:'Close-range armed or unarmed combat.'}, ranged:{id:'ranged',name:'Ranged Combat',category:'Combat',description:'Attacks or operates at a distance.'}, defense:{id:'defense',name:'Defense',category:'Combat',description:'Guarding, evasion, blocking and damage mitigation.'}, tactics:{id:'tactics',name:'Tactics',category:'Combat',description:'Small-unit tactics, battlefield judgment and combat coordination.'}, stealth:{id:'stealth',name:'Stealth',category:'Exploration & Survival',description:'Avoiding detection and moving discreetly.'}, survival:{id:'survival',name:'Wilderness Survival',category:'Exploration & Survival',description:'Finding shelter, food, water and safety in the wild.'}, navigation:{id:'navigation',name:'Navigation',category:'Exploration & Survival',description:'Route-finding, mapping and orientation.'}, investigation:{id:'investigation',name:'Investigation',category:'Knowledge & Analysis',description:'Gathering evidence and reconstructing events.'}, research:{id:'research',name:'Research',category:'Knowledge & Analysis',description:'Finding, evaluating and synthesizing information.'}, medicine:{id:'medicine',name:'Medicine',category:'Knowledge & Analysis',description:'Diagnosis, treatment and practical healthcare.'}, languages:{id:'languages',name:'Languages',category:'Knowledge & Analysis',description:'Speaking, reading, writing and interpreting languages.'}, engineering:{id:'engineering',name:'Engineering',category:'Technical',description:'Designing, building and maintaining systems.'}, mechanics:{id:'mechanics',name:'Mechanics',category:'Technical',description:'Repairing, modifying and operating mechanical devices.'}, computing:{id:'computing',name:'Computing',category:'Technical',description:'Software, data, networks and computational systems.'}, crafting:{id:'crafting',name:'Crafting',category:'Craft & Trade',description:'Making, repairing or improving physical goods.'}, alchemy:{id:'alchemy',name:'Alchemy / Chemistry',category:'Craft & Trade',description:'Preparing compounds, materials or transformative mixtures.'}, commerce:{id:'commerce',name:'Commerce',category:'Craft & Trade',description:'Trade, valuation, negotiation and financial judgment.'}, leadership:{id:'leadership',name:'Leadership',category:'Social & Influence',description:'Directing groups and taking responsibility for decisions.'}, persuasion:{id:'persuasion',name:'Persuasion',category:'Social & Influence',description:'Negotiating, convincing and influencing others.'}, deception:{id:'deception',name:'Deception',category:'Social & Influence',description:'Concealing intentions, disguising facts or misleading others.'}, performance:{id:'performance',name:'Performance',category:'Social & Influence',description:'Public speaking, acting, music or other performance.'}, magic:{id:'magic',name:'Magic',category:'Supernatural & Special',description:'Using a setting-specific magical discipline.'}, cultivation:{id:'cultivation',name:'Cultivation',category:'Supernatural & Special',description:'Practicing a cultivation, refinement or transcendence path.'}, spiritual_arts:{id:'spiritual_arts',name:'Spiritual Arts',category:'Supernatural & Special',description:'Working with spirits, qi, aura or other metaphysical forces.'}, piloting:{id:'piloting',name:'Piloting / Driving',category:'Technical',description:'Operating vehicles, ships or other transport systems.'}
};
const UWE_SKILL_CATEGORIES = {Combat:'Combat','Exploration & Survival':'Exploration & Survival','Knowledge & Analysis':'Knowledge & Analysis',Technical:'Technical','Craft & Trade':'Craft & Trade','Social & Influence':'Social & Influence','Supernatural & Special':'Supernatural & Special',Custom:'Custom'};
const UWE_POTENTIAL_LIBRARY = {
  physical:{id:'physical',name:'Physical Potential',category:'Physical',description:'Capacity for bodily growth, strength, speed or endurance.'},
  martial:{id:'martial',name:'Martial Aptitude',category:'Combat',description:'Potential to develop combat ability or martial techniques.'},
  intelligence:{id:'intelligence',name:'Intellectual Potential',category:'Mental',description:'Capacity for learning, reasoning and complex understanding.'},
  learning:{id:'learning',name:'Learning Speed',category:'Mental',description:'Rate at which new knowledge and skills may be acquired.'},
  magical:{id:'magical',name:'Magical Affinity',category:'Supernatural',description:'Compatibility or potential for magic.'},
  spiritual:{id:'spiritual',name:'Spiritual Sensitivity',category:'Supernatural',description:'Capacity to perceive or interact with spiritual forces.'},
  cultivation:{id:'cultivation',name:'Cultivation Aptitude',category:'Progression',description:'Potential within a cultivation or refinement system.'},
  bloodline:{id:'bloodline',name:'Lineage Potential',category:'Lineage',description:'Inherited or lineage-related capabilities, if relevant.'},
  technical:{id:'technical',name:'Technical Aptitude',category:'Technical',description:'Potential for engineering, invention or technological mastery.'},
  social:{id:'social',name:'Social Aptitude',category:'Social',description:'Potential for leadership, diplomacy or social influence.'}
};
const UWE_POTENTIAL_CATEGORIES = {Physical:'Physical',Combat:'Combat',Mental:'Mental',Supernatural:'Supernatural',Progression:'Progression',Lineage:'Lineage',Technical:'Technical',Social:'Social',Custom:'Custom'};
const UWE_SKILL_PROFICIENCY_LEVELS = ['Untrained','Novice','Competent','Skilled','Expert','Master'];
const UWE_RELATIONSHIP_TYPES = ['Family','Friend','Rival','Enemy','Mentor','Student','Romantic partner','Ally','Acquaintance','Dependent','Patron','Other'];
const UWE_AFFILIATION_TYPES = ['Government / Kingdom','Sect / School','Guild / Association','Corporation / Company','Military','Religious institution','Criminal organization','Clan / Family','Crew / Team','Independent network','Other'];


// Phase 04J — optional, setting-neutral starting resource suggestions.
// Entries are suggestions; the campaign may use only the categories relevant to its world.
const UWE_RESOURCE_CATEGORIES = {
  Currency:'Currency & Exchange', Equipment:'Equipment', Weapon:'Weapons', Clothing:'Clothing',
  Tool:'Tools & Supplies', Consumable:'Consumables', Document:'Documents & Identity',
  Vehicle:'Vehicles & Transport', Property:'Property & Holdings', Business:'Businesses & Ventures',
  Information:'Information & Knowledge', Influence:'Social Influence', Privilege:'Rights & Privileges',
  Special:'Special Possessions', Obligation:'Debts & Obligations', Custom:'Custom'
};
const UWE_STARTING_RESOURCE_LIBRARY = {
  coin:{id:'coin',name:'Local currency',category:'Currency',kind:'currency',description:'Coins, notes or the setting’s ordinary medium of exchange.'},
  credit:{id:'credit',name:'Account balance / credits',category:'Currency',kind:'currency',description:'Bank balance, digital credits or stored monetary value.'},
  travel_clothes:{id:'travel_clothes',name:'Travel clothing',category:'Clothing',kind:'possession',description:'Practical clothing appropriate to the starting environment.'},
  formal_clothes:{id:'formal_clothes',name:'Formal clothing',category:'Clothing',kind:'possession',description:'Clothing for official, ceremonial or social occasions.'},
  basic_weapon:{id:'basic_weapon',name:'Personal weapon',category:'Weapon',kind:'possession',description:'A weapon appropriate to the world and character background.'},
  protective_gear:{id:'protective_gear',name:'Protective gear',category:'Equipment',kind:'possession',description:'Armour, protective clothing or equivalent safety equipment.'},
  tool_kit:{id:'tool_kit',name:'Personal tool kit',category:'Tool',kind:'possession',description:'Tools related to the character’s work or practical needs.'},
  field_supplies:{id:'field_supplies',name:'Field supplies',category:'Consumable',kind:'possession',description:'Food, water, medicine or other short-term supplies.'},
  medical_kit:{id:'medical_kit',name:'Medical kit',category:'Consumable',kind:'possession',description:'Basic medical and recovery supplies.'},
  identity_documents:{id:'identity_documents',name:'Identity documents',category:'Document',kind:'possession',description:'Papers, permits, credentials or recognized identity records.'},
  map_chart:{id:'map_chart',name:'Map or navigation chart',category:'Information',kind:'information',description:'A map, chart, route record or navigational reference.'},
  personal_device:{id:'personal_device',name:'Personal device',category:'Equipment',kind:'possession',description:'A setting-appropriate communication, computing or utility device.'},
  transport:{id:'transport',name:'Personal transport',category:'Vehicle',kind:'possession',description:'A mount, vehicle, vessel or other means of transport.'},
  residence:{id:'residence',name:'Residence or property',category:'Property',kind:'asset',description:'A home, room, landholding or other property.'},
  workshop:{id:'workshop',name:'Workshop or laboratory',category:'Property',kind:'asset',description:'A place equipped for craft, research, production or repair.'},
  business:{id:'business',name:'Business or venture',category:'Business',kind:'asset',description:'A shop, enterprise, trading operation or other venture.'},
  contact_network:{id:'contact_network',name:'Contact network',category:'Influence',kind:'influence',description:'People who can provide access, information or assistance.'},
  official_status:{id:'official_status',name:'Official title or privilege',category:'Privilege',kind:'privilege',description:'Recognized rights, access, status or institutional privileges.'},
  secret_information:{id:'secret_information',name:'Secret or valuable information',category:'Information',kind:'information',description:'Knowledge, secrets, research or intelligence of value.'},
  keepsake:{id:'keepsake',name:'Personal keepsake',category:'Special',kind:'possession',description:'An item with personal, cultural or historical significance.'},
  debt:{id:'debt',name:'Outstanding debt',category:'Obligation',kind:'obligation',description:'A financial or personal debt owed by the character.'},
  oath:{id:'oath',name:'Oath or obligation',category:'Obligation',kind:'obligation',description:'A promise, duty, contract or obligation with consequences.'}
};

function normalizeUweResourceEntries(raw) {
  const rows=Array.isArray(raw)?raw:[];
  return rows.slice(0,200).map((item,index)=>({
    id:String(item?.id||`resource_${index+1}`).slice(0,120),
    name:String(item?.name||UWE_STARTING_RESOURCE_LIBRARY[item?.id]?.name||'').trim().slice(0,160),
    category:String(item?.category||UWE_STARTING_RESOURCE_LIBRARY[item?.id]?.category||'Custom').slice(0,80),
    kind:['currency','possession','asset','influence','privilege','information','obligation'].includes(item?.kind)?item.kind:(UWE_STARTING_RESOURCE_LIBRARY[item?.id]?.kind||'possession'),
    amount:String(item?.amount??'').slice(0,120),unit:String(item?.unit||'').slice(0,80),
    quantity:Math.max(0,Math.min(100000000,Number(item?.quantity??1)||0)),
    condition:String(item?.condition||'').slice(0,80),ownership:String(item?.ownership||'Owned').slice(0,80),
    value:String(item?.value??'').slice(0,120),income:String(item?.income??'').slice(0,120),upkeep:String(item?.upkeep??'').slice(0,120),
    scope:String(item?.scope||'').slice(0,120),level:String(item?.level||'').slice(0,120),
    description:String(item?.description||'').slice(0,1000),notes:String(item?.notes||'').slice(0,1200)
  })).filter(item=>item.name);
}

// Non-destructive adapter for pre-profile campaign saves. The legacy `char` record
// remains in the save; this adapter creates the canonical profile alongside it.
function migrateLegacyUweCharacterRecord(legacy={}, options={}) {
  const source=legacy&&typeof legacy==='object'&&!Array.isArray(legacy)?legacy:{};
  if(source.characterProfile&&typeof source.characterProfile==='object'){
    const profile=normalizeUweCharacter(source.characterProfile,options);
    profile.legacyMigration=profile.legacyMigration||{source:'legacy-state.char.characterProfile',sourceSchema:profile.schemaVersion,reviewRequired:false,unmappedFields:[]};
    return profile;
  }
  const persona=source.persona&&typeof source.persona==='object'?source.persona:{};
  const background=source.background&&typeof source.background==='object'?{...source.background}:{notes:typeof source.background==='string'?source.background:''};
  const attrs=source.attrs&&typeof source.attrs==='object'?source.attrs:{};
  const res=source.res&&typeof source.res==='object'?source.res:{};
  const extras=source.extras&&typeof source.extras==='object'?source.extras:{};
  const mappedKeys=new Set(['characterProfile','name','age','age0','gender','appearance','archetype','archetypes','profession','professions','background','upbringing','upbringingDetails','persona','ambition','relationships','affiliations','attrs','res','skills','abilities','attributes','resources','milestones','stage','xp','origin','loc','extras','socialStatus','species','lineage','nationality','civilization','birthplace','residence','legalIdentity','educationRecords','serviceRecords','characterStatuses','narrativeRoles','partyRoles','temporalIdentity','gameplayRoles','customFields','potential','status','id','control','entityId']);
  const unmappedFields=Object.keys(source).filter(key=>!mappedKeys.has(key));
  const profile=normalizeUweCharacter({
    id:source.id||options.id||'character:protagonist',entityId:source.entityId||options.entityId||'',control:source.control||options.control||'player',status:source.status||'active',
    identity:{name:source.name||'',age:source.age0??source.age??18,gender:source.gender||'Unspecified',species:source.species||'',lineage:source.lineage||'',nationality:source.nationality||'',civilization:source.civilization||'',birthplace:source.birthplace||'',residence:source.residence||source.loc||'',socialStatus:source.socialStatus||background.socialStanding||'',legalIdentity:source.legalIdentity||''},
    appearance:typeof source.appearance==='object'&&source.appearance?source.appearance:{description:source.appearance||''},
    archetypes:source.archetypes||[source.archetype].filter(Boolean),professions:source.professions||[source.profession].filter(Boolean),
    background:{...background,notes:background.notes||'',socialStanding:background.socialStanding||source.socialStatus||''},
    upbringing:source.upbringing||'',upbringingDetails:source.upbringingDetails||'',
    personality:{temperament:persona.temperament||'',values:persona.coreValues||'',flawOrCode:persona.flawOrCode||'',traits:Array.isArray(persona.traits)?persona.traits:[]},
    motivations:Array.isArray(source.ambition)?source.ambition:(source.ambition?[source.ambition]:[]),
    attributes:{model:'freeform',entries:Object.entries(attrs).map(([name,value])=>({id:name,name,value}))},
    skills:Array.isArray(source.skills)?source.skills:(Array.isArray(source.abilities)?source.abilities:[]),
    relationships:Array.isArray(source.relationships)?source.relationships:[],affiliations:Array.isArray(source.affiliations)?source.affiliations:[],
    resources:{entries:Object.entries(res).map(([id,value])=>({id,name:id,quantity:Number(value)||0,amount:String(value??'')})),notes:''},
    customFields:Object.entries(extras).map(([name,value])=>({id:name,name,value:typeof value==='object'?(value.value??JSON.stringify(value)):value})),
    progression:{stage:source.stage??0,xp:source.xp??0,origin:source.origin||''},history:Array.isArray(source.milestones)?source.milestones:[]
  },options);
  profile.legacyMigration={source:'legacy-state.char',sourceSchema:'pre-character-profile',reviewRequired:unmappedFields.length>0||!!source.origin||!!source.profession,unmappedFields,notes:'Original legacy char fields remain in the campaign save. Review ambiguous legacy role/origin mappings before deleting compatibility data.'};
  return profile;
}

function normalizeUweCharacter(raw={}, options={}) {
  const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const identity=source.identity&&typeof source.identity==='object'?source.identity:{};
  const list=value=>Array.isArray(value)?[...new Set(value.map(v=>String(v||'').trim()).filter(Boolean))].slice(0,60):[];
  const boundedText=(v,max=500)=>String(v??'').slice(0,max);
  const attributes=source.attributes&&typeof source.attributes==='object'?source.attributes:{};
  const attributeEntries=Array.isArray(attributes.entries)?attributes.entries:[];
  const skills=Array.isArray(source.skills)?source.skills:[];
  const relationships=Array.isArray(source.relationships)?source.relationships:[];
  const affiliations=Array.isArray(source.affiliations)?source.affiliations:[];
  const potential=source.potential&&typeof source.potential==='object'?source.potential:{};
  const rawArchetypes=Array.isArray(source.archetypes||source.archetypeIds)?(source.archetypes||source.archetypeIds).slice(0,60):[source.archetype||source.primaryArchetype].filter(Boolean);
  const migratedArchetypes=[];
  const migratedTraits=[];
  const migratedMotivations=[];
  const migratedBackgroundEntries=[];
  for(const rawValue of rawArchetypes){
    const rawId=String(rawValue||'').trim();
    const mapping=UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP[rawId];
    if(mapping){
      if(mapping.archetype)migratedArchetypes.push(mapping.archetype);
      if(mapping.secondary)migratedArchetypes.push(mapping.secondary);
      if(Array.isArray(mapping.personality))migratedTraits.push(...mapping.personality);
      if(mapping.motivation)migratedMotivations.push(mapping.motivation);
      if(mapping.background)migratedBackgroundEntries.push(mapping.background);
    }else migratedArchetypes.push(UWE_ARCHETYPE_ID_ALIASES[rawId]||rawId);
  }
  const rawProfessions=Array.isArray(source.professions)?source.professions.slice(0,20):[];
  const legacyRoleHistory=Array.isArray(source.legacyRoleHistory)?source.legacyRoleHistory.slice(0,100):[];
  const migratedLegacyRoles=[];
  const activeProfessionRows=[];
  for (const p of rawProfessions) {
    const label=typeof p==='string'?p:String(p?.name||p?.id||'');
    const migration=typeof UWE_LEGACY_PROFESSION_MIGRATION!=='undefined'?UWE_LEGACY_PROFESSION_MIGRATION[label]:null;
    if (migration?.disposition==='reclassify') migratedLegacyRoles.push({label,destination:migration.destination,sources:migration.sources||[],status:p?.status||'current'});
    else activeProfessionRows.push(p);
  }
  const mergedLegacyRoles=[...legacyRoleHistory,...migratedLegacyRoles].filter((item,index,array)=>array.findIndex(x=>x.label===item.label&&x.destination===item.destination)===index).slice(0,100);
  const roleBuckets={educationStatuses:list(source.roleBuckets?.educationStatuses),affiliationStatuses:list(source.roleBuckets?.affiliationStatuses),socialPositions:list(source.roleBuckets?.socialPositions),rankStatuses:list(source.roleBuckets?.rankStatuses),characterStatuses:list(source.roleBuckets?.characterStatuses),narrativeRoles:list(source.roleBuckets?.narrativeRoles),partyRoles:list(source.roleBuckets?.partyRoles),temporalIdentities:list(source.roleBuckets?.temporalIdentities),gameplayRoles:list(source.roleBuckets?.gameplayRoles)};
  for (const item of mergedLegacyRoles) {
    const bucket=({education_status:'educationStatuses',affiliation_status:'affiliationStatuses',social_position:'socialPositions',rank_status:'rankStatuses',character_status:'characterStatuses',narrative_role:'narrativeRoles',party_role:'partyRoles',temporal_identity:'temporalIdentities',gameplay_role:'gameplayRoles'})[item.destination]||'socialPositions';
    if (!roleBuckets[bucket].includes(item.label)) roleBuckets[bucket].push(item.label);
  }
  const normalizeRecords=(rows,kind)=> (Array.isArray(rows)?rows:[]).slice(0,100).map((row,index)=>{
    const name=boundedText(row?.name||row?.institution||row?.organization||'',160);
    const common={id:boundedText(row?.id||`${kind}_${index+1}`,120),name,type:boundedText(row?.type||'Other',100),level:boundedText(row?.level||'',100),status:boundedText(row?.status||'Unspecified',80),role:boundedText(row?.role||row?.rank||'',120),mentor:boundedText(row?.mentor||'',120),start:boundedText(row?.start||'',80),end:boundedText(row?.end||'',80),notes:boundedText(row?.notes||'',1200)};
    if(kind==='education') return {...common,institution:boundedText(row?.institution||name,180),field:boundedText(row?.field||'',160)};
    return {...common,organization:boundedText(row?.organization||name,180),rank:boundedText(row?.rank||row?.role||'',120)};
  }).filter(row=>row.name||row.level||row.role||row.institution||row.organization);
  const educationRecords=normalizeRecords(source.educationRecords,'education');
  if(!educationRecords.length&&String(source.background?.educationHistory||'').trim())educationRecords.push({id:'legacy_education_history',name:String(source.background.educationHistory).slice(0,160),type:'Other',level:'',status:'Historical record',role:'',mentor:'',start:'',end:'',notes:'Migrated from structured background history.'});
  for(const label of roleBuckets.educationStatuses)if(!educationRecords.some(row=>row.level===label||row.name===label))educationRecords.push({id:`legacy_education_${educationRecords.length+1}`,name:'',type:'Other',level:label,status:'Legacy / unspecified',role:'',mentor:'',start:'',end:'',notes:'Migrated from a legacy education status.'});
  const serviceRecords=normalizeRecords(source.serviceRecords,'service');
  for(const label of roleBuckets.rankStatuses)if(!serviceRecords.some(row=>row.role===label||row.level===label))serviceRecords.push({id:`legacy_service_${serviceRecords.length+1}`,name:'',type:'Other',level:'',status:'Legacy / unspecified',role:label,mentor:'',start:'',end:'',notes:'Migrated from a legacy rank or service status.'});
  const normalizedAffiliations=affiliations.slice(0,100).map((a,i)=>({id:boundedText(a?.id||`affiliation_${i+1}`,120),name:boundedText(a?.name,160),type:boundedText(a?.type||'Other',100),role:boundedText(a?.role,120),status:boundedText(a?.status||'Member',80),loyalty:boundedText(a?.loyalty,80),notes:boundedText(a?.notes,1200)})).filter(a=>a.name);
  for(const label of roleBuckets.affiliationStatuses)if(!normalizedAffiliations.some(a=>a.name.toLowerCase()===label.toLowerCase()))normalizedAffiliations.push({id:`legacy_affiliation_${normalizedAffiliations.length+1}`,name:label,type:'Other',role:'',status:'Legacy / unspecified',loyalty:'',notes:'Migrated from a legacy affiliation status.'});
  const socialProfileRaw=source.socialProfile&&typeof source.socialProfile==='object'?source.socialProfile:{};
  const socialProfile={standing:boundedText(socialProfileRaw.standing||source.background?.socialStanding,500),class:boundedText(socialProfileRaw.class||'',120),title:boundedText(socialProfileRaw.title||'',120),inheritance:boundedText(socialProfileRaw.inheritance||'',300),legalStatus:boundedText(socialProfileRaw.legalStatus||'',120),positions:list([...list(socialProfileRaw.positions),...roleBuckets.socialPositions]),notes:boundedText(socialProfileRaw.notes||'',1200)};
  const characterStatuses=list([...list(source.characterStatuses),...roleBuckets.characterStatuses]);
  const narrativeRoles=list([...list(source.narrativeRoles),...roleBuckets.narrativeRoles]);
  const partyRoles=list([...list(source.partyRoles),...roleBuckets.partyRoles]);
  const temporalIdentityRaw=source.temporalIdentity&&typeof source.temporalIdentity==='object'?source.temporalIdentity:{};
  const temporalIdentity={kind:boundedText(temporalIdentityRaw.kind||'',120),origin:boundedText(temporalIdentityRaw.origin||'',300),entries:list([...list(temporalIdentityRaw.entries),...roleBuckets.temporalIdentities]),notes:boundedText(temporalIdentityRaw.notes||'',1200)};
  const gameplayRoles=list([...list(source.gameplayRoles),...roleBuckets.gameplayRoles]);
  return {
    schemaVersion:UWE_CHARACTER_SCHEMA_VERSION,
    creationMode:['quick','guided','detailed','custom'].includes(source.creationMode)?source.creationMode:'guided',
    id:boundedText(source.id||options.id||'character:protagonist',120),
    entityId:boundedText(source.entityId||options.entityId||'',140),
    control:String(source.control||options.control||'player')==='ai'?'ai':'player',
    status:String(source.status||'active').slice(0,40),
    identity:{name:boundedText(identity.name??source.name,120),age:Number.isFinite(Number(identity.age??source.age0))?Math.max(0,Math.min(100000,Math.floor(Number(identity.age??source.age0)))):18,gender:boundedText(identity.gender??source.gender??'Unspecified',80),species:boundedText(identity.species,100),lineage:boundedText(identity.lineage,120),nationality:boundedText(identity.nationality,120),birthplace:boundedText(identity.birthplace,160),residence:boundedText(identity.residence,160),civilization:boundedText(identity.civilization,120),socialStatus:boundedText(identity.socialStatus??source.socialStatus??source.background?.socialStanding,100),legalIdentity:boundedText(identity.legalIdentity,120)},
    appearance:source.appearance&&typeof source.appearance==='object'?{description:boundedText(source.appearance.description,2000),height:boundedText(source.appearance.height,80),build:boundedText(source.appearance.build,120),hair:boundedText(source.appearance.hair,120),eyes:boundedText(source.appearance.eyes,120),features:boundedText(source.appearance.features,1000),marks:boundedText(source.appearance.marks,1000),clothing:boundedText(source.appearance.clothing,1000),style:boundedText(source.appearance.style,500),speciesDetails:boundedText(source.appearance.speciesDetails,1000)}:{description:boundedText(source.appearance,2000)},
    archetypes:[...new Set(migratedArchetypes)],primaryArchetype:boundedText(migratedArchetypes[0]||UWE_ARCHETYPE_ID_ALIASES[source.primaryArchetype]||source.primaryArchetype||'',120),
    professions:activeProfessionRows.map(p=>{const rawId=typeof p==='string'?p:p?.id;const rawName=typeof p==='string'?p:(p.name||rawId);const id=UWE_PROFESSION_ID_ALIASES[rawId]||UWE_LEGACY_PROFESSION_NAME_MAP[rawName]||rawId;return {id:boundedText(id,120),name:boundedText((typeof p==='string'?UWE_PROFESSION_LIBRARY[id]?.name||p:p.name||UWE_PROFESSION_LIBRARY[id]?.name||id),120),status:['current','former','aspirational'].includes(p?.status)?p.status:'current',specialization:boundedText(p?.specialization,160)};}),
    background:(()=>{const b=source.background&&typeof source.background==='object'?source.background:{};const rows=v=>Array.isArray(v)?v.slice(0,100).map((item,i)=>typeof item==='string'?boundedText(item,500):({...item,id:boundedText(item?.id||`background_${i+1}`,120),name:boundedText(item?.name,160),description:boundedText(item?.description,800)})):[];return {...b,entries:[...new Set([...list(b.entries),...migratedBackgroundEntries])],notes:boundedText(b.notes,3000),familyHistory:boundedText(b.familyHistory,2000),educationHistory:boundedText(b.educationHistory,2000),socialStanding:boundedText(b.socialStanding,1000),previousOccupations:rows(b.previousOccupations),previousAffiliations:rows(b.previousAffiliations),achievements:rows(b.achievements),failures:rows(b.failures),secrets:rows(b.secrets),enemies:rows(b.enemies),timeline:rows(b.timeline)};})(),upbringing:boundedText(source.upbringing,120),upbringingDetails:boundedText(source.upbringingDetails,2000),
    personality:source.personality&&typeof source.personality==='object'?{...source.personality,dimensions:source.personality.dimensions&&typeof source.personality.dimensions==='object'?{...source.personality.dimensions}:{},traits:[...new Set([...list(source.personality.traits),...migratedTraits])],strengths:list(source.personality.strengths),weaknesses:list(source.personality.weaknesses),fears:list(source.personality.fears),habits:list(source.personality.habits),beliefs:list(source.personality.beliefs)}:{dimensions:{},traits:[...new Set(migratedTraits)],strengths:[],weaknesses:[],fears:[],habits:[],beliefs:[]},motivations:[...new Set([...list(source.motivations),...migratedMotivations])],
    customCatalogues:source.customCatalogues&&typeof source.customCatalogues==='object'?{...source.customCatalogues}:{},
    attributes:{model:['numeric','descriptor','rank','freeform'].includes(attributes.model)?attributes.model:'freeform',scaleMin:Number.isFinite(Number(attributes.scaleMin))?Number(attributes.scaleMin):0,scaleMax:Number.isFinite(Number(attributes.scaleMax))?Number(attributes.scaleMax):10,scaleLabel:boundedText(attributes.scaleLabel,80),notes:boundedText(attributes.notes,2000),entries:attributeEntries.slice(0,100).map((a,i)=>({id:boundedText(a?.id||`attribute_${i+1}`,100),name:boundedText(a?.name,120),category:boundedText(a?.category||'Custom',80),value:a?.value===undefined?'':boundedText(a.value,120),unit:boundedText(a?.unit,40),description:boundedText(a?.description,500)})).filter(a=>a.name)},
    skills:skills.slice(0,200).map((skill,i)=>typeof skill==='string'?{id:skill,name:UWE_SKILL_LIBRARY[skill]?.name||skill,category:UWE_SKILL_LIBRARY[skill]?.category||'Custom',proficiency:'Untrained',experience:'',specialization:'',linkedAttributes:[],notes:''}:{id:boundedText(skill?.id||`skill_${i+1}`,120),name:boundedText(skill?.name||UWE_SKILL_LIBRARY[skill?.id]?.name||skill?.id,120),category:boundedText(skill?.category||'Custom',80),proficiency:UWE_SKILL_PROFICIENCY_LEVELS.includes(skill?.proficiency)?skill.proficiency:'Untrained',experience:boundedText(skill?.experience,120),specialization:boundedText(skill?.specialization,200),acquisitionState:['starting','future','locked'].includes(skill?.acquisitionState)?skill.acquisitionState:'starting',unlockRequirement:boundedText(skill?.unlockRequirement,500),progressionTrack:boundedText(skill?.progressionTrack,120),linkedAttributes:list(skill?.linkedAttributes),notes:boundedText(skill?.notes,1000)}).filter(skill=>skill.name),
    abilities:(Array.isArray(source.abilities)?source.abilities:[]).slice(0,200).map((item,i)=>({id:boundedText(item?.id||'ability_'+(i+1),120),name:boundedText(item?.name,120),category:boundedText(item?.category||'General',80),acquisitionState:['starting','future','locked'].includes(item?.acquisitionState)?item.acquisitionState:'starting',unlockRequirement:boundedText(item?.unlockRequirement,500),progressionTrack:boundedText(item?.progressionTrack,120),description:boundedText(item?.description,1000),notes:boundedText(item?.notes,1000)})).filter(item=>item.name),
    progression:source.progression&&typeof source.progression==='object'?{...source.progression}:{},
    relationships:relationships.slice(0,200).map((r,i)=>({id:boundedText(r?.id||`relationship_${i+1}`,120),targetCharacterId:boundedText(r?.targetCharacterId,120),name:boundedText(r?.name,120),type:boundedText(r?.type||'Other',80),role:boundedText(r?.role,120),strength:Math.max(0,Math.min(100,Number(r?.strength)||0)),trust:boundedText(r?.trust,80),trustLevel:Math.max(0,Math.min(100,Number(r?.trustLevel??50)||0)),disposition:boundedText(r?.disposition,80),description:boundedText(r?.description,1500),history:boundedText(r?.history,1500),obligations:boundedText(r?.obligations,1000),notes:boundedText(r?.notes,1000)})).filter(r=>r.name||r.targetCharacterId),
    affiliations:normalizedAffiliations,
    educationRecords,serviceRecords,socialProfile,characterStatuses,narrativeRoles,partyRoles,temporalIdentity,gameplayRoles,
    resources:source.resources&&typeof source.resources==='object'?{...source.resources,entries:normalizeUweResourceEntries(source.resources.entries),notes:boundedText(source.resources.notes,3000)}:{entries:[],notes:''},
    overviewNotes:boundedText(source.overviewNotes,3000),
    roleBuckets,legacyRoleHistory:mergedLegacyRoles,partyRole:boundedText(source.partyRole||partyRoles[0]||'',80),recruitmentCircumstances:boundedText(source.recruitmentCircumstances,2000),
    customFields:Array.isArray(source.customFields)?source.customFields.slice(0,100).map((field,i)=>({id:boundedText(field?.id||`custom_field_${i+1}`,120),name:boundedText(field?.name,120),value:boundedText(field?.value,2000),type:['text','number','boolean','date','longtext'].includes(field?.type)?field.type:'text',group:boundedText(field?.group||'Custom',80)})).filter(field=>field.name):[],
    adaptiveCreation:source.adaptiveCreation&&typeof source.adaptiveCreation==='object'?{version:1,worldId:boundedText(source.adaptiveCreation.worldId||'custom',80),fields:Array.isArray(source.adaptiveCreation.fields)?source.adaptiveCreation.fields.slice(0,100).map(field=>({id:boundedText(field?.id,100),label:boundedText(field?.label,120),type:boundedText(field?.type,30),group:boundedText(field?.group||'general',80),visibility:boundedText(field?.visibility||'optional',30),options:Array.isArray(field?.options)?field.options.slice(0,100).map(option=>boundedText(option,160)):[]})):[],answers:source.adaptiveCreation.answers&&typeof source.adaptiveCreation.answers==='object'?Object.fromEntries(Object.entries(source.adaptiveCreation.answers).slice(0,100).map(([key,value])=>[boundedText(key,100),Array.isArray(value)?value.slice(0,100).map(item=>boundedText(item,500)):typeof value==='boolean'||typeof value==='number'?value:boundedText(value,10000)])): {},sources:Array.isArray(source.adaptiveCreation.sources)?source.adaptiveCreation.sources.slice(0,100):[],issues:Array.isArray(source.adaptiveCreation.issues)?source.adaptiveCreation.issues.slice(0,100):[]}: {version:1,worldId:'custom',fields:[],answers:{},sources:[],issues:[]},
    specialAdvantages:(Array.isArray(source.specialAdvantages)?source.specialAdvantages:[]).slice(0,30).map((item,index)=>({
      id:boundedText(item?.id||`special_advantage_${index+1}`,120),
      definitionId:boundedText(item?.definitionId||'',120),
      name:boundedText(item?.name,120),
      category:boundedText(item?.category||'unique',40),
      startingStage:boundedText(item?.startingStage||'',80),
      notes:boundedText(item?.notes||'',5000),
      overrides:item?.overrides&&typeof item.overrides==='object'&&!Array.isArray(item.overrides)?{...item.overrides}:{},
      customDefinition:item?.customDefinition&&typeof item.customDefinition==='object'&&!Array.isArray(item.customDefinition)?{...item.customDefinition}:null,
      definition:item?.definition&&typeof item.definition==='object'&&!Array.isArray(item.definition)?{...item.definition}:null,
      requires:Array.isArray(item?.requires)?item.requires.slice(0,40).map(id=>boundedText(id,120)):[],
      conflictsWith:Array.isArray(item?.conflictsWith)?item.conflictsWith.slice(0,40).map(id=>boundedText(id,120)):[],
      compatibleWorlds:Array.isArray(item?.compatibleWorlds)?item.compatibleWorlds.slice(0,40).map(id=>boundedText(id,100)):boundedText(item?.compatibleWorlds||'*',100),
      growthStages:Array.isArray(item?.growthStages)?item.growthStages.slice(0,20).map(stage=>boundedText(stage,80)):[],
      maxInstances:Number.isInteger(Number(item?.maxInstances))?Math.max(1,Math.min(100,Number(item.maxInstances))):null,
      effects:Array.isArray(item?.effects)?item.effects.slice(0,40).filter(effect=>effect&&typeof effect==='object'&&!Array.isArray(effect)).map(effect=>({...effect})):[],
      costs:Array.isArray(item?.costs)?item.costs.slice(0,20).map(cost=>({...cost})):[],
      source:boundedText(item?.source||'',80)
    })).filter(item=>item.definitionId||item.name),
    potential:{entries:(Array.isArray(potential.entries)?potential.entries:[]).slice(0,100).map((item,i)=>({id:boundedText(item?.id||`potential_${i+1}`,120),name:boundedText(item?.name||UWE_POTENTIAL_LIBRARY[item?.id]?.name||item?.id,120),category:boundedText(item?.category||'Custom',80),rating:boundedText(item?.rating,120),notes:boundedText(item?.notes,1000)})).filter(item=>item.name),notes:boundedText(potential.notes,2000)},
    history:Array.isArray(source.history)?source.history.slice(0,200):[],
    legacyMigration:source.legacyMigration&&typeof source.legacyMigration==='object'?{source:boundedText(source.legacyMigration.source,120),sourceSchema:boundedText(source.legacyMigration.sourceSchema,80),reviewRequired:source.legacyMigration.reviewRequired===true,unmappedFields:list(source.legacyMigration.unmappedFields),notes:boundedText(source.legacyMigration.notes,1000)}:null
  };
}


// Quick Start is a separate launch pathway. It fills sensible, editable defaults
// without exposing the full creation catalogue or changing the shared character schema.
function prepareUweQuickStartDraft(rawDraft={}, preset={}, options={}) {
  const draft=JSON.parse(JSON.stringify(rawDraft&&typeof rawDraft==='object'?rawDraft:{}));
  // Quick Start supplies defaults; it must not erase identity/background work
  // already entered in another Creation Studio mode. Keep this snapshot local
  // to the conversion and merge it back after the generated defaults are set.
  const identityBackgroundKeys=[
    'species','lineage','nationality','civilization','birthplace','residence','socialStatus','legalIdentity',
    'appearance','characterAppearance','characterBackgroundDetails','characterSocialProfile',
    'characterEducationRecords','characterServiceRecords','backgroundEntries','backgroundNotes',
    'upbringing','upbringingDetails','characterRelationships','characterAffiliations',
    'characterCustomFields','customCharacterCatalogues'
  ];
  const preservedIdentityBackground=Object.fromEntries(identityBackgroundKeys
    .filter(key=>Object.prototype.hasOwnProperty.call(draft,key))
    .map(key=>[key,JSON.parse(JSON.stringify(draft[key]))]));
  const preservedPersonalityTraits=Array.isArray(draft.characterPersonality?.traits)
    ? JSON.parse(JSON.stringify(draft.characterPersonality.traits)) : null;
  const foundationId=String(options.foundationId||draft.worldFoundationId||'custom');
  const profileMap={
    cultivation:{archetypes:['cultivator','scholar'],professions:['martial_artist'],skills:['cultivation','spiritual_arts','research'],attributes:['spiritual_sensitivity','learning_rate','willpower'],background:'commoner',upbringing:'birth_family',potential:['cultivation','spiritual'],motivation:['mastery','knowledge']},
    wuxia:{archetypes:['warrior','wanderer'],professions:['martial_artist'],skills:['melee','defense','survival'],attributes:['physical_power','agility','endurance'],background:'commoner',upbringing:'birth_family',potential:['martial','physical'],motivation:['mastery','freedom']},
    low_fantasy:{archetypes:['survivor','wanderer'],professions:['freelancer'],skills:['survival','investigation','melee'],attributes:['adaptability','perception','endurance'],background:'commoner',upbringing:'birth_family',potential:['physical','learning'],motivation:['survival','freedom']},
    high_fantasy:{archetypes:['explorer','warrior'],professions:['explorer'],skills:['melee','survival','research'],attributes:['physical_power','perception','willpower'],background:'commoner',upbringing:'birth_family',potential:['physical','magical'],motivation:['exploration','mastery']},
    post_apocalyptic:{archetypes:['survivor','inventor'],professions:['technician'],skills:['survival','mechanics','medicine'],attributes:['adaptability','endurance','technical_affinity'],background:'poverty',upbringing:'street',potential:['physical','technical'],motivation:['survival','freedom']},
    grimdark:{archetypes:['survivor','strategist'],professions:['soldier'],skills:['melee','tactics','survival'],attributes:['endurance','willpower','perception'],background:'military_service',upbringing:'military',potential:['physical','martial'],motivation:['survival','duty']},
    urban_fantasy:{archetypes:['detective','mage'],professions:['investigator'],skills:['investigation','magic','persuasion'],attributes:['perception','intellect','magical_affinity'],background:'urban',upbringing:'birth_family',potential:['magical','intelligence'],motivation:['truth','knowledge']},
    scifi:{archetypes:['inventor','explorer'],professions:['engineer'],skills:['engineering','computing','piloting'],attributes:['technical_affinity','intellect','adaptability'],background:'academy',upbringing:'academy',potential:['technical','intelligence'],motivation:['knowledge','exploration']},
    system_gates:{archetypes:['explorer','warrior'],professions:['freelancer'],skills:['melee','survival','investigation'],attributes:['adaptability','physical_power','perception'],background:'commoner',upbringing:'birth_family',potential:['physical','learning'],motivation:['mastery','survival']},
    tower_trials:{archetypes:['warrior','strategist'],professions:['martial_artist'],skills:['melee','tactics','survival'],attributes:['physical_power','willpower','adaptability'],background:'commoner',upbringing:'birth_family',potential:['martial','learning'],motivation:['mastery','recognition']},
    seafaring:{archetypes:['explorer','leader'],professions:['sailor'],skills:['navigation','survival','piloting'],attributes:['endurance','perception','presence'],background:'rural',upbringing:'birth_family',potential:['physical','social'],motivation:['exploration','freedom']},
    custom:{archetypes:['wanderer'],professions:['freelancer'],skills:['survival','perception','languages'],attributes:['adaptability','perception','learning_rate'],background:'commoner',upbringing:'birth_family',potential:['learning'],motivation:['exploration','survival']}
  };
  const defaults=profileMap[foundationId]||profileMap.custom;
  const has=(registry,id)=>!!registry?.[id];
  draft.name=String(options.name??draft.name??'').trim().slice(0,120);
  draft.age=Math.max(1,Math.min(100000,Math.floor(Number(options.age??draft.age??18)||18)));
  draft.gender=String(options.gender??draft.gender??'Unspecified').slice(0,80);
  draft.characterCreationMode='quick';
  draft.quickStartGenerated=true;
  draft.worldFoundationId=foundationId;
  const creationPool=typeof getPresetCreationPool==='function'?getPresetCreationPool(preset):{};
  const creationSchema=typeof getCreationSchema==='function'?getCreationSchema(preset):{};
  draft.namingConvention=creationPool.namingConvention||'English';
  draft.body=creationPool.bodies?.[0]||'Human';
  draft.aptitude=creationPool.aptitudes?.[0]||'Balanced';
  draft.startingTechnique=creationPool.techniques?.[0]||'';
  draft.traitA=preset?.traits?.optionsA?.[0]?.name||creationPool.traitsA?.[0]||'';
  draft.traitB=preset?.traits?.optionsB?.[0]?.name||creationPool.traitsB?.[0]||'';
  draft.temperament=creationSchema.temperaments?.[0]||'Measured & Observant';
  draft.ambition=creationSchema.ambitions?.[0]||'Build a meaningful life';
  draft.coreValues='Adaptability, self-preservation and personal agency';
  draft.flawOrCode='Still discovering personal limits and commitments';
  draft.appearance='';
  draft.startingSpouse='';draft.startingBondName='';draft.startingBondRole='ally';draft.houseName='';draft.assetName='';
  draft.factionName='';draft.factionRank=preset?.factionRanks?.[0]||'Outsider';draft.factionStance='Unaffiliated';
  draft.region=creationPool.regions?.[0]||'Starting Frontier';draft.place=creationPool.places?.[0]||draft.region;
  draft.startYear=Number(preset?.calendar?.startYear)||1000;
  draft.realmDanger='Moderate';draft.pacing='Balanced';draft.difficulty='Standard';draft.resourceMult=1;draft.xpMult=1;
  draft.cheat={enabled:false};
  draft.secretInheritance={enabled:false,name:'',type:'',source:'',history:'',nature:'',inheritedAssets:'',capabilities:'',restrictions:'',awakeningConditions:'',hiddenTruths:'',knownBy:'',exposureRisk:'',full:''};
  draft.extras=Object.fromEntries((creationSchema.extras||[]).map(field=>[field.id,field.def??'']));
  draft.importedLore=[];draft.customCharacterCatalogues={};
  draft.characterRelationships=[];draft.characterAffiliations=[];draft.characterAppearance={};draft.characterCustomFields=[];
  draft.partyConfiguration='single';
  draft.characterEditorTab='protagonist';draft.characterSectionTab='overview';
  draft.startingTension=10;
  draft.companions=[];
  draft.additionalPlayerCharacters=[];
  draft.characterArchetypes=defaults.archetypes.filter(id=>has(UWE_CHARACTER_ARCHETYPE_LIBRARY,id));
  draft.characterProfessions=defaults.professions.filter(id=>has(UWE_PROFESSION_LIBRARY,id)).map(id=>({id,name:UWE_PROFESSION_LIBRARY[id].name,status:'current'}));
  draft.archetype=UWE_CHARACTER_ARCHETYPE_LIBRARY[draft.characterArchetypes[0]]?.name||'Wanderer';
  draft.profession=draft.characterProfessions[0]?.name||'Independent';
  draft.characterPersonality={...(draft.characterPersonality||{}),dimensions:{sociability:'Balanced',riskTolerance:'Balanced',empathy:'Situational',ambition:'Driven',trust:'Situational',discipline:'Balanced'},traits:['observant','pragmatic']};
  draft.characterMotivations=defaults.motivation.filter(id=>has(UWE_MOTIVATION_LIBRARY,id));
  draft.backgroundEntries=[defaults.background].filter(id=>has(UWE_BACKGROUND_LIBRARY,id));
  draft.backgroundNotes='A modest beginning with room for the character to establish their own history.';
  draft.upbringing=defaults.upbringing;
  draft.upbringingDetails='Raised in an ordinary community; specific family and formative details can be developed during play.';
  draft.attributeSystem={model:'descriptor',scaleMin:0,scaleMax:5,scaleLabel:'Capability',notes:'Balanced Quick Start baseline. Values are descriptive and do not impose mechanics absent from the world.'};
  draft.characterAttributes=defaults.attributes.filter(id=>has(UWE_ATTRIBUTE_SUGGESTIONS,id)).map(id=>({id,name:UWE_ATTRIBUTE_SUGGESTIONS[id].name,category:UWE_ATTRIBUTE_SUGGESTIONS[id].category,value:'Capable',unit:'',description:UWE_ATTRIBUTE_SUGGESTIONS[id].description}));
  draft.characterSkills=defaults.skills.filter(id=>has(UWE_SKILL_LIBRARY,id)).map((id,index)=>({id,name:UWE_SKILL_LIBRARY[id].name,category:UWE_SKILL_LIBRARY[id].category,proficiency:index===0?'Competent':'Novice',experience:'',specialization:'',linkedAttributes:[],notes:'Generated Quick Start baseline; editable after launch.'}));
  draft.characterPotential={entries:defaults.potential.filter(id=>has(UWE_POTENTIAL_LIBRARY,id)).map(id=>({id,name:UWE_POTENTIAL_LIBRARY[id].name,category:UWE_POTENTIAL_LIBRARY[id].category,rating:'Promising',notes:'Initial estimate; not a guarantee or fixed destiny.'})),notes:'Generated as a starting estimate. The campaign may revise it.'};
  const resource=(id,quantity=1,amount='')=>({id,name:UWE_STARTING_RESOURCE_LIBRARY[id]?.name||id,category:UWE_STARTING_RESOURCE_LIBRARY[id]?.category||'Custom',kind:UWE_STARTING_RESOURCE_LIBRARY[id]?.kind||'possession',quantity,amount,unit:id==='coin'?'local currency':'',ownership:'Owned',condition:'Serviceable',description:UWE_STARTING_RESOURCE_LIBRARY[id]?.description||'',notes:'Generated Quick Start baseline; editable after launch.'});
  const resources=[resource('travel_clothes'),resource('field_supplies',3),resource('coin',1,'25')];
  if(['engineer','technician'].includes(draft.characterProfessions[0]?.id)) resources.push(resource('tool_kit'));
  if(foundationId==='scifi') resources.push(resource('personal_device'));
  if(['wuxia','high_fantasy','system_gates','tower_trials','grimdark'].includes(foundationId)) resources.push(resource('basic_weapon'));
  draft.characterResources={entries:resources,notes:'Balanced starting equipment and modest local funds. Adjust to the world economy and campaign circumstances.'};
  draft.characterOverviewNotes='Quick Start generated this initial profile. All generated details can be edited after the campaign begins.';
  const firstOrigin=preset?.origins?.[0];
  draft.originName=String(firstOrigin?.name||draft.originName||'Wanderer');
  draft.originIdx=0;
  draft.startingStageIdx=0;
  draft.worldName=String(preset?.name||'Custom World');
  draft.presetLabel=String(preset?.presetLabel||preset?.genre||'Custom');
  draft.worldRules=String(preset?.defaultRules||'');
  draft.worldPremise=String(preset?.lore?.premise||preset?.description||'');
  draft.worldComposition={worldId:foundationId,modifiers:[],modifierParameters:{},premises:[],objectives:[],startingScenario:'humble_beginning',openingEvent:'new_opportunity',customPremiseText:'',customObjectiveText:'',customStartingScenarioText:'',customOpeningEventText:''};
  draft.openingNotes='A modest opportunity appears in the protagonist’s ordinary circumstances. Its importance is not yet clear; the protagonist’s choices will determine what follows.';
  // Restore explicit identity/background selections after generating defaults.
  // Empty/missing values are left as Quick Start defaults; supplied values,
  // including structured records and draft-owned custom catalogues, are retained.
  for(const [key,value] of Object.entries(preservedIdentityBackground)) draft[key]=value;
  if(preservedPersonalityTraits?.length) draft.characterPersonality={...(draft.characterPersonality||{}),traits:preservedPersonalityTraits};
  return typeof normalizeCreationDraft==='function'?normalizeCreationDraft(draft,preset):draft;
}

function normalizeUwePartyDraft(raw={}) {
  const config=UWE_PARTY_CONFIGURATIONS[raw.configuration]||UWE_PARTY_CONFIGURATIONS.single;
  const count=config.playerCharacters;
  const members=Array.isArray(raw.members)?raw.members.slice(0,12).map((c,i)=>normalizeUweCharacter(c,{id:`character:${i+1}`,control:'player'})):[];
  return {configuration:config.id,playerCharacterCount:count,companionsEnabled:config.companions,members:members.slice(0,count)};
}
function normalizeUwePartyState(raw={}, protagonistProfile=null) {
  const config=UWE_PARTY_CONFIGURATIONS[raw?.configuration]||UWE_PARTY_CONFIGURATIONS.single;
  const rawPlayers=Array.isArray(raw?.playerControlled)?raw.playerControlled:[];
  const primary=protagonistProfile||rawPlayers[0]||{};
  const players=[normalizeUweCharacter({...primary,id:'character:protagonist',control:'player'},{id:'character:protagonist',control:'player'})];
  for(let index=1;index<config.playerCharacters;index++){
    const existing=rawPlayers[index];
    players.push(existing
      ? normalizeUweCharacter({...existing,control:'player'},{id:`character:player-${index+1}`,control:'player'})
      : {id:`character:player-${index+1}`,entityId:'',control:'player',status:'needs_creation',identity:{name:'',age:18,gender:'Unspecified',species:'',lineage:''},archetypes:[],professions:[],background:{},personality:{},attributes:{model:'freeform',entries:[]},skills:[],resources:{entries:[],notes:''},relationships:[],affiliations:[],customFields:[],potential:{entries:[],notes:''},history:[]}
    );
  }
  const companions=config.companions&&Array.isArray(raw?.companions)
    ? raw.companions.slice(0,20).map((item,index)=>normalizeUweCharacter({...item,control:'ai'},{id:`character:companion-${index+1}`,control:'ai'}))
    : [];
  return {schemaVersion:UWE_CHARACTER_SCHEMA_VERSION,configuration:config.id,playerControlled:players,companions,companionsEnabled:config.companions};
}

function validateUwePartyDraft(raw) {
  const party=normalizeUwePartyDraft(raw);const issues=[];
  if(!UWE_PARTY_CONFIGURATIONS[party.configuration])issues.push({level:'error',code:'party.configuration',message:'Choose a valid party configuration.'});
  const ids=new Set();for(const member of party.members){if(ids.has(member.id))issues.push({level:'error',code:'party.duplicate_id',message:`Duplicate character ID: ${member.id}`});ids.add(member.id);}
  return issues;
}
