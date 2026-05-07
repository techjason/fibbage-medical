import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

const NORMAL_PROMPTS_PER_ROUND = 3;
const PROMPTS_PER_GAME = 7;
const SUBMISSION_DURATION_MS = 120000;
const VOTING_DURATION_MS = 60000;

const fallbackLies = [
  "the splenic wink",
  "pseudopseudohypoxia",
  "the ghost reflex",
  "foramen ridiculousum",
  "a reverse Babinski",
  "the midnight spleen",
  "Hoffa's hiccup",
  "the wandering uvula",
];

const extraMedicalPrompts = [
  {
    key: "blue-diaper-syndrome",
    question: "Blue diaper syndrome gets its name because babies can leave diapers stained ____.",
    truth: "blue",
    acceptedAliases: ["blue", "bluish", "blue urine", "blue diapers", "blue diaper syndrome"],
    explanation:
      "Blue diaper syndrome is a rare tryptophan absorption disorder that can produce blue-stained urine or diapers.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "maple-syrup-urine",
    question: "Maple syrup urine disease can make urine smell like ____.",
    truth: "maple syrup",
    acceptedAliases: ["maple syrup", "syrup", "maple", "burnt sugar", "maple syrup urine disease"],
    explanation:
      "Maple syrup urine disease is an inherited amino acid metabolism disorder named for the sweet smell of urine.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "harlequin-ichthyosis",
    question: "Harlequin ichthyosis is famous for causing thick, plate-like ____.",
    truth: "skin",
    acceptedAliases: ["skin", "thick skin", "scaly skin", "skin plates", "harlequin ichthyosis"],
    explanation:
      "Harlequin ichthyosis is a severe genetic skin disorder with thick armor-like plates of skin at birth.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "gelastic-seizures",
    question: "Gelastic seizures are seizures that can look like sudden, uncontrolled ____.",
    truth: "laughing",
    acceptedAliases: ["laughing", "laughter", "giggling", "uncontrolled laughing", "gelastic seizures"],
    explanation:
      "Gelastic seizures are rare seizures marked by inappropriate laughter, often linked to hypothalamic hamartomas.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "tree-man-syndrome",
    question: "Tree man syndrome can cause bark-like growths from massive ____.",
    truth: "warts",
    acceptedAliases: ["warts", "wart growths", "bark like warts", "skin warts", "tree man syndrome"],
    explanation:
      "Epidermodysplasia verruciformis can cause extensive wart-like lesions that resemble tree bark.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "auto-brewery-syndrome",
    question: "Auto-brewery syndrome can make a person's gut produce ____.",
    truth: "alcohol",
    acceptedAliases: ["alcohol", "ethanol", "booze", "alcohol in the gut", "auto brewery syndrome"],
    explanation:
      "Auto-brewery syndrome involves gut microbes fermenting carbohydrates into alcohol.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "foreign-accent-syndrome",
    question: "Foreign accent syndrome makes speech sound like the person suddenly has a new ____.",
    truth: "accent",
    acceptedAliases: ["accent", "foreign accent", "new accent", "speech accent", "foreign accent syndrome"],
    explanation:
      "Foreign accent syndrome can follow stroke, trauma, or neurologic disease and change speech rhythm.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "capgras-syndrome",
    question: "Capgras syndrome is the delusion that someone familiar has been replaced by an ____.",
    truth: "impostor",
    acceptedAliases: ["impostor", "imposter", "double", "fake person", "lookalike", "capgras syndrome"],
    explanation:
      "Capgras syndrome is a delusional misidentification where loved ones are believed to be impostors.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "prosopagnosia",
    question: "Prosopagnosia is better known as face ____.",
    truth: "blindness",
    acceptedAliases: ["blindness", "face blindness", "cannot recognize faces", "prosopagnosia"],
    explanation:
      "Prosopagnosia impairs face recognition even when vision and memory can otherwise be intact.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "synesthesia",
    question: "Synesthesia is when senses unusually ____.",
    truth: "blend",
    acceptedAliases: ["blend", "mix", "cross", "combine", "senses blend", "synesthesia"],
    explanation:
      "Synesthesia can make letters have colors, sounds have shapes, or other senses overlap.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "pica",
    question: "Pica is a condition involving cravings to eat ____.",
    truth: "non-food items",
    acceptedAliases: ["non food items", "nonfood items", "things that are not food", "dirt", "chalk", "pica"],
    explanation:
      "Pica involves persistent eating of non-food substances such as dirt, paper, chalk, or clay.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "bezoar",
    question: "A bezoar is a mass trapped in the digestive tract, sometimes basically a human ____.",
    truth: "hairball",
    acceptedAliases: ["hairball", "hair ball", "stomach hairball", "food ball", "bezoar"],
    explanation:
      "Bezoars are compacted masses of hair, fiber, medication, or food that can lodge in the stomach.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "borborygmi",
    question: "Borborygmi is the medical word for stomach ____.",
    truth: "rumbling",
    acceptedAliases: ["rumbling", "rumbles", "gurgling", "stomach noises", "gut noises", "borborygmi"],
    explanation:
      "Borborygmi are the rumbling or gurgling sounds made by moving gas and fluid in the intestines.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "crepitus",
    question: "Crepitus is a crackling or grating feeling under the skin or in a ____.",
    truth: "joint",
    acceptedAliases: ["joint", "joints", "crackling joint", "grating joint", "crepitus"],
    explanation:
      "Crepitus can describe crackling from air under the skin or grating sensations in joints.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "rhinophyma",
    question: "Rhinophyma is a condition that can make the nose look enlarged and ____.",
    truth: "bulbous",
    acceptedAliases: ["bulbous", "bumpy", "swollen", "enlarged", "big", "rhinophyma"],
    explanation:
      "Rhinophyma is a rosacea-related thickening of nasal skin that can create a bulbous nose.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "myiasis",
    question: "Myiasis is infestation of living tissue by ____.",
    truth: "maggots",
    acceptedAliases: ["maggots", "fly larvae", "larvae", "flies", "worms", "myiasis"],
    explanation:
      "Myiasis occurs when fly larvae infest living tissue, wounds, or body cavities.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "formication",
    question: "Formication is the sensation that ____ are crawling on or under the skin.",
    truth: "bugs",
    acceptedAliases: ["bugs", "insects", "ants", "mites", "things", "formication"],
    explanation:
      "Formication is a tactile hallucination or sensation of insects crawling on or under the skin.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "trichotillomania",
    question: "Trichotillomania is compulsive pulling out of one's own ____.",
    truth: "hair",
    acceptedAliases: ["hair", "body hair", "scalp hair", "eyebrows", "hair pulling", "trichotillomania"],
    explanation:
      "Trichotillomania is a body-focused repetitive behavior involving recurrent hair pulling.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "bruxism",
    question: "Bruxism is the medical term for grinding your ____.",
    truth: "teeth",
    acceptedAliases: ["teeth", "tooth", "teeth grinding", "jaw", "grinding teeth", "bruxism"],
    explanation:
      "Bruxism is involuntary clenching or grinding of the teeth, often during sleep.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "sialorrhea",
    question: "Sialorrhea is excessive ____.",
    truth: "drooling",
    acceptedAliases: ["drooling", "saliva", "salivation", "spit", "too much saliva", "sialorrhea"],
    explanation:
      "Sialorrhea means excessive saliva flow or drooling.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "hyperhidrosis",
    question: "Hyperhidrosis is excessive ____.",
    truth: "sweating",
    acceptedAliases: ["sweating", "sweat", "perspiration", "too much sweat", "hyperhidrosis"],
    explanation:
      "Hyperhidrosis causes sweating beyond what is needed for temperature control.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "bromhidrosis",
    question: "Bromhidrosis is the medical term for especially smelly ____.",
    truth: "sweat",
    acceptedAliases: ["sweat", "body odor", "smelly sweat", "bad odor", "bromhidrosis"],
    explanation:
      "Bromhidrosis is unpleasant body odor related to sweat and skin bacteria.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "onychophagia",
    question: "Onychophagia is compulsive biting of ____.",
    truth: "nails",
    acceptedAliases: ["nails", "fingernails", "finger nails", "nail biting", "onychophagia"],
    explanation:
      "Onychophagia is the clinical term for chronic nail biting.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "leukonychia",
    question: "Leukonychia describes white spots or whitening of the ____.",
    truth: "nails",
    acceptedAliases: ["nails", "fingernails", "toenails", "white nails", "leukonychia"],
    explanation:
      "Leukonychia is whitening of the nails, often appearing as white spots or lines.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "xanthopsia",
    question: "Xanthopsia is a visual disturbance where things look ____.",
    truth: "yellow",
    acceptedAliases: ["yellow", "yellowish", "gold", "yellow tinted", "xanthopsia"],
    explanation:
      "Xanthopsia is yellow-tinted vision and has been associated with conditions such as digoxin toxicity.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "hemolacria",
    question: "Hemolacria is the dramatic condition of crying ____.",
    truth: "blood",
    acceptedAliases: ["blood", "bloody tears", "tears of blood", "blood tears", "hemolacria"],
    explanation:
      "Hemolacria means blood in the tears and can come from eye, nasal, or bleeding disorders.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "polyorchidism",
    question: "Polyorchidism is the rare condition of having an extra ____.",
    truth: "testicle",
    acceptedAliases: ["testicle", "testis", "testicles", "extra testicle", "third testicle", "polyorchidism"],
    explanation:
      "Polyorchidism is a rare congenital condition involving more than two testes.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "situs-inversus",
    question: "Situs inversus means the internal organs are arranged like a mirror ____.",
    truth: "image",
    acceptedAliases: ["image", "mirror image", "mirrored", "reversed", "opposite", "situs inversus"],
    explanation:
      "Situs inversus is a congenital arrangement where major organs are reversed from their usual left-right positions.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "dextrocardia",
    question: "Dextrocardia means the heart is on the ____ side of the chest.",
    truth: "right",
    acceptedAliases: ["right", "right side", "opposite side", "dextrocardia"],
    explanation:
      "Dextrocardia is a congenital condition in which the heart points or sits toward the right side.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "hair-grooming-syncope",
    question: "Hair-grooming syncope is fainting triggered by brushing, braiding, or styling ____.",
    truth: "hair",
    acceptedAliases: ["hair", "the hair", "brushing hair", "hair grooming", "styling hair"],
    explanation:
      "Hair-grooming syncope is a reflex fainting episode triggered by hair care, reported especially in children.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "holiday-heart",
    question: "Holiday heart syndrome is an irregular heartbeat after too much ____.",
    truth: "alcohol",
    acceptedAliases: ["alcohol", "drinking", "booze", "beer", "binge drinking", "holiday heart"],
    explanation:
      "Holiday heart syndrome describes atrial arrhythmias after heavy alcohol intake, often during celebrations.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "dancing-mania",
    question: "Dancing mania was a historical phenomenon where crowds reportedly could not stop ____.",
    truth: "dancing",
    acceptedAliases: ["dancing", "dance", "moving", "dancing mania", "dancing plague"],
    explanation:
      "Dancing mania refers to outbreaks, especially in medieval Europe, where groups danced for long periods.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "stendhal-syndrome",
    question: "Stendhal syndrome is feeling dizzy, faint, or overwhelmed by beautiful ____.",
    truth: "art",
    acceptedAliases: ["art", "artwork", "beauty", "beautiful art", "paintings", "stendhal syndrome"],
    explanation:
      "Stendhal syndrome describes physical and emotional symptoms triggered by exposure to intense beauty or art.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "paris-syndrome",
    question: "Paris syndrome is distress caused by visiting Paris and finding it does not match the ____.",
    truth: "fantasy",
    acceptedAliases: ["fantasy", "expectation", "expectations", "dream", "ideal", "paris syndrome"],
    explanation:
      "Paris syndrome is a culture-shock reaction in some travelers whose expectations of Paris collide with reality.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "jerusalem-syndrome",
    question: "Jerusalem syndrome involves intense religious delusions or behavior after visiting ____.",
    truth: "Jerusalem",
    acceptedAliases: ["jerusalem", "israel", "the holy city", "holy sites", "jerusalem syndrome"],
    explanation:
      "Jerusalem syndrome is a rare travel-associated psychiatric phenomenon linked to the city's religious significance.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "koro-syndrome",
    question: "Koro is a panic syndrome involving fear that the genitals are ____.",
    truth: "shrinking",
    acceptedAliases: ["shrinking", "retracting", "disappearing", "vanishing", "koro"],
    explanation:
      "Koro is a culture-bound syndrome involving intense fear that the genitals are retracting or disappearing.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "geniospasm",
    question: "Geniospasm is a rare inherited trembling of the ____.",
    truth: "chin",
    acceptedAliases: ["chin", "jaw", "lower lip", "chin trembling", "geniospasm"],
    explanation:
      "Geniospasm causes involuntary trembling of the chin, often beginning in childhood.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "aquagenic-urticaria",
    question: "Aquagenic urticaria is sometimes described as an allergy to ____.",
    truth: "water",
    acceptedAliases: ["water", "water allergy", "hives from water", "aquagenic urticaria"],
    explanation:
      "Aquagenic urticaria causes hives after skin contact with water, regardless of temperature.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "cold-urticaria",
    question: "Cold urticaria causes hives after exposure to ____.",
    truth: "cold",
    acceptedAliases: ["cold", "cold air", "cold water", "ice", "low temperature", "cold urticaria"],
    explanation:
      "Cold urticaria is a physical urticaria where cold exposure triggers hives or swelling.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "dermatographia",
    question: "Dermatographia is nicknamed skin ____.",
    truth: "writing",
    acceptedAliases: ["writing", "skin writing", "drawing", "writing on skin", "dermatographia"],
    explanation:
      "Dermatographia causes raised welts where skin is stroked, making it possible to write on the skin.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "blue-sclera",
    question: "Blue sclera means the whites of the eyes look ____.",
    truth: "blue",
    acceptedAliases: ["blue", "bluish", "blue tinted", "blue sclera", "blue whites of eyes"],
    explanation:
      "Blue sclera can occur when the sclera is thin, classically in osteogenesis imperfecta.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "raccoon-eyes",
    question: "Raccoon eyes are dark bruises around the eyes that can suggest a skull ____.",
    truth: "fracture",
    acceptedAliases: ["fracture", "skull fracture", "basal skull fracture", "broken skull", "raccoon eyes"],
    explanation:
      "Raccoon eyes can be a sign of a basilar skull fracture after trauma.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "battle-sign",
    question: "Battle sign is bruising behind the ____.",
    truth: "ear",
    acceptedAliases: ["ear", "ears", "behind the ear", "mastoid", "battle sign"],
    explanation:
      "Battle sign is bruising over the mastoid area behind the ear and can suggest basilar skull fracture.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "peau-dorange",
    question: "Peau d'orange describes skin that looks like an orange ____.",
    truth: "peel",
    acceptedAliases: ["peel", "orange peel", "orange skin", "peau d orange", "peau dorange"],
    explanation:
      "Peau d'orange means orange-peel skin texture, classically from swelling around hair follicles.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "strawberry-tongue",
    question: "A bright red bumpy tongue in scarlet fever is called ____ tongue.",
    truth: "strawberry",
    acceptedAliases: ["strawberry", "strawberry tongue", "red tongue", "scarlet fever tongue"],
    explanation:
      "Strawberry tongue is a red, bumpy tongue seen in conditions such as scarlet fever and Kawasaki disease.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "currant-jelly-sputum",
    question: "Classic Klebsiella pneumonia sputum has the food nickname currant ____.",
    truth: "jelly",
    acceptedAliases: ["jelly", "currant jelly", "red jelly", "currant jelly sputum"],
    explanation:
      "Klebsiella pneumonia is classically associated with thick, blood-tinged currant jelly sputum.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "rice-water-stool",
    question: "Cholera is classically associated with ____ water stool.",
    truth: "rice",
    acceptedAliases: ["rice", "rice water", "rice water stool", "watery stool", "cholera stool"],
    explanation:
      "Severe cholera can cause pale watery diarrhea described as rice-water stool.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "anchovy-sauce-pus",
    question: "An amoebic liver abscess can produce pus nicknamed anchovy ____.",
    truth: "sauce",
    acceptedAliases: ["sauce", "anchovy sauce", "anchovy paste", "anchovy sauce pus"],
    explanation:
      "Amoebic liver abscess fluid is classically described as anchovy sauce because of its thick brown appearance.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "cafe-au-lait-spots",
    question: "Cafe-au-lait spots are flat skin patches the color of coffee with ____.",
    truth: "milk",
    acceptedAliases: ["milk", "coffee with milk", "latte", "cafe au lait", "cafe au lait spots"],
    explanation:
      "Cafe-au-lait spots are light brown patches; multiple spots can be associated with neurofibromatosis.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "ash-leaf-spots",
    question: "Ash leaf spots are pale leaf-shaped skin patches linked to tuberous ____.",
    truth: "sclerosis",
    acceptedAliases: ["sclerosis", "tuberous sclerosis", "ash leaf", "ash leaf spots"],
    explanation:
      "Ash leaf spots are hypopigmented patches that can be an early sign of tuberous sclerosis.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "port-wine-stain",
    question: "A port-wine stain is a birthmark named after the color of ____.",
    truth: "wine",
    acceptedAliases: ["wine", "port wine", "red wine", "purple wine", "port wine stain"],
    explanation:
      "Port-wine stains are capillary malformations with a red-purple color resembling port wine.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "angelman-syndrome",
    question: "Angelman syndrome was once nicknamed happy ____ syndrome.",
    truth: "puppet",
    acceptedAliases: ["puppet", "happy puppet", "happy puppet syndrome", "angelman syndrome"],
    explanation:
      "Angelman syndrome was historically called happy puppet syndrome because of movement patterns and frequent laughter.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "prader-willi",
    question: "Prader-Willi syndrome often causes intense, hard-to-control ____.",
    truth: "hunger",
    acceptedAliases: ["hunger", "appetite", "eating", "constant hunger", "hyperphagia", "prader willi"],
    explanation:
      "Prader-Willi syndrome commonly causes hyperphagia, a persistent drive to eat.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "charcot-triad",
    question: "Charcot's triad for cholangitis includes fever, jaundice, and right upper belly ____.",
    truth: "pain",
    acceptedAliases: ["pain", "abdominal pain", "belly pain", "right upper quadrant pain", "charcot triad"],
    explanation:
      "Charcot's triad points to acute cholangitis: fever, jaundice, and right upper quadrant pain.",
    difficulty: 3,
    isFinal: false,
  },
];

const seedPrompts = [
  {
    key: "luxatio-erecta",
    question:
      "Inferior shoulder dislocation can often be described as a Harry Potter spell ____.",
    truth: "luxatio erecta",
    acceptedAliases: ["luxatio erecta"],
    explanation:
      "Luxatio erecta is the classic name for inferior glenohumeral dislocation, often with the arm stuck overhead.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "alien-hand",
    question:
      "Alien hand syndrome describes people whose ____.",
    truth: "hand acts on its own",
    acceptedAliases: ["hand acts on its own", "limb acts on its own", "arm acts on its own", "hand moves by itself", "limb moves by itself", "arm moves by itself", "limb", "hand", "arm", "body part", "alien hand", "alien hand syndrome"],
    explanation:
      "Alien hand syndrome can follow corpus callosum or frontal lesions and makes a limb feel autonomous.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "werewolf-syndrome",
    question:
      "Werewolf syndrome is ____.",
    truth: "hair growth",
    acceptedAliases: ["hair growth", "body hair", "hair", "hairiness", "excessive hair", "excess hair", "hypertrichosis"],
    explanation:
      "Hypertrichosis is sometimes called werewolf syndrome because of generalized excessive hair growth.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "walking-corpse",
    question:
      "Cotard syndrome is ____.",
    truth: "believing you're dead",
    acceptedAliases: ["believing you're dead", "believing you are dead", "thinking you're dead", "thinking you are dead", "dead", "already dead", "a corpse", "missing organs", "do not exist", "nonexistent", "not real", "cotard", "cotard syndrome", "cotard's syndrome"],
    explanation:
      "Cotard syndrome is a nihilistic delusion involving death, nonexistence, or bodily absence.",
    difficulty: 2,
    isFinal: false,
  },

  {
    key: "panda-sign",
    question:
      "The 'face of the giant panda' sign is ____.",
    truth: "a brain MRI pattern",
    acceptedAliases: ["a brain mri pattern", "brain mri pattern", "mri pattern", "mri", "scan", "brain scan", "mri scan", "image", "imaging", "panda", "giant panda", "face of the giant panda"],
    explanation:
      "The face of the giant panda sign is a classic MRI description in Wilson disease.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "nutcracker",
    question:
      "Nutcracker syndrome is ____.",
    truth: "a pinched kidney vein",
    acceptedAliases: ["a pinched kidney vein", "pinched kidney vein", "compressed kidney vein", "compressed blood vessel", "squeezed blood vessel", "pinched blood vessel", "compressed", "squeezed", "pinched", "trapped", "nutcracker", "nutcracker syndrome"],
    explanation:
      "Nutcracker syndrome can cause hematuria and flank pain from left renal vein compression.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "exploding-head",
    question:
      "Exploding head syndrome describes people who ____.",
    truth: "hear loud bangs while falling asleep",
    acceptedAliases: ["hear loud bangs while falling asleep", "hear loud bangs", "hear bangs", "hear explosions", "hear booms", "hear loud noises", "loud bangs", "bangs", "explosions", "explosion", "booms", "loud noises", "exploding head", "exploding head syndrome"],
    explanation:
      "Exploding head syndrome is benign but dramatic, involving perceived explosive noises during sleep transitions.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "stone-man",
    question:
      "Stone man syndrome is ____.",
    truth: "soft tissue turning into bone",
    acceptedAliases: ["soft tissue turning into bone", "soft tissues turning into bone", "turning tissue into bone", "turning into bone", "extra bone", "new bone", "bone", "bones", "stone man", "stone man syndrome", "stoneman"],
    explanation:
      "Fibrodysplasia ossificans progressiva causes progressive heterotopic ossification after minor trauma.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "alice-wonderland",
    question:
      "Alice in Wonderland syndrome is a disorder of ____.",
    truth: "perception",
    acceptedAliases: ["perception", "senses", "sense", "reality", "body image", "size", "scale"],
    explanation:
      "Alice in Wonderland syndrome involves distorted perception of body size, distance, or time.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "bbb-syndrome",
    question:
      "BBB syndrome is ____.",
    truth: "a midline development disorder",
    acceptedAliases: ["a midline development disorder", "midline development disorder", "midline birth defect disorder", "midline defects", "a genetic disorder", "genetic disorder", "opitz g bbb", "opitz g/bbb", "opitz syndrome"],
    explanation:
      "Opitz G/BBB syndrome is a rare genetic disorder affecting midline body structures, often including widely spaced eyes and airway, swallowing, or genital differences.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fish-odor",
    question:
      "Fish odor syndrome is ____.",
    truth: "a fishy body smell",
    acceptedAliases: ["a fishy body smell", "fishy body smell", "fishy body odor", "fishy body odour", "fishy", "fish", "fish smell", "fish odor", "fish odour", "body odor", "body odour", "bad odor", "bad odour", "trimethylaminuria"],
    explanation:
      "Trimethylaminuria prevents normal trimethylamine breakdown, causing a fishy body odor.",
    difficulty: 1,
    isFinal: false,
  },
  {
    key: "ondines-curse",
    question:
      "Ondine's curse is ____.",
    truth: "forgetting to breathe during sleep",
    acceptedAliases: ["forgetting to breathe during sleep", "forgetting to breathe", "not breathing during sleep", "failure to breathe during sleep", "breathe", "breath", "keep breathing", "breathe automatically", "automatic breathing", "ondine", "ondine's curse", "ondines curse"],
    explanation:
      "Ondine's curse describes failure of automatic breathing, especially during sleep.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "abderhalden-reaction",
    question:
      "The Abderhalden reaction was ____.",
    truth: "an old pregnancy test",
    acceptedAliases: ["an old pregnancy test", "old pregnancy test", "obsolete pregnancy test", "pregnancy blood test", "blood test", "discredited pregnancy test", "abderhalden reaction"],
    explanation:
      "The Abderhalden reaction was an early, now-discredited blood test once proposed for pregnancy and other conditions.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "anton-syndrome",
    question:
      "Anton syndrome describes people who ____.",
    truth: "are blind but deny it",
    acceptedAliases: ["are blind but deny it", "blind but deny it", "deny being blind", "think they can see", "cannot see but think they can", "blindness denial", "anton syndrome"],
    explanation:
      "Anton syndrome is cortical blindness with denial or unawareness of the blindness.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "bier-spots",
    question:
      "Bier spots are ____.",
    truth: "pale spots on the skin",
    acceptedAliases: ["pale spots on the skin", "pale skin spots", "white skin spots", "small pale spots", "skin spots", "bier spots"],
    explanation:
      "Bier spots are small pale macules, usually on the arms or legs, related to blood vessel tone.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "bielschowsky-test",
    question:
      "The Bielschowsky test is ____.",
    truth: "a head tilt eye test",
    acceptedAliases: ["a head tilt eye test", "head tilt eye test", "head tilt test", "eye muscle test", "double vision test", "trochlear nerve test", "bielschowsky test"],
    explanation:
      "The Bielschowsky head tilt test helps evaluate vertical double vision, especially superior oblique or trochlear nerve problems.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "dance-sign",
    question:
      "Dance's sign is ____.",
    truth: "an empty right lower belly",
    acceptedAliases: ["an empty right lower belly", "empty right lower belly", "empty right lower abdomen", "empty right lower quadrant", "missing bowel feeling", "intussusception sign", "dance sign", "dance's sign"],
    explanation:
      "Dance's sign is emptiness in the right lower abdomen, classically described with intussusception.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fahr-disease",
    question:
      "Fahr disease is ____.",
    truth: "calcium buildup in the brain",
    acceptedAliases: ["calcium buildup in the brain", "brain calcium buildup", "brain calcification", "calcified brain areas", "basal ganglia calcification", "fahr disease"],
    explanation:
      "Fahr disease involves abnormal calcification in deep brain structures such as the basal ganglia.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "faget-sign",
    question:
      "Faget sign is ____.",
    truth: "fever with a slow pulse",
    acceptedAliases: ["fever with a slow pulse", "slow pulse with fever", "relative bradycardia", "low heart rate with fever", "faget sign"],
    explanation:
      "Faget sign means relative bradycardia: the pulse is slower than expected for the degree of fever.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "fitz-hugh-curtis",
    question:
      "Fitz-Hugh-Curtis syndrome is ____.",
    truth: "a pelvic infection irritating the liver",
    acceptedAliases: ["a pelvic infection irritating the liver", "pelvic infection irritating the liver", "infection around the liver", "liver capsule inflammation", "violin string adhesions", "fitz hugh curtis", "fitz-hugh-curtis"],
    explanation:
      "Fitz-Hugh-Curtis syndrome is inflammation around the liver capsule from pelvic inflammatory disease.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "forchheimer-spots",
    question:
      "Forchheimer spots are ____.",
    truth: "red spots in the mouth",
    acceptedAliases: ["red spots in the mouth", "mouth spots", "red mouth spots", "spots on the soft palate", "palate spots", "forchheimer spots"],
    explanation:
      "Forchheimer spots are small red spots on the soft palate, classically associated with rubella.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "hutchinson-triad",
    question:
      "Hutchinson's triad is ____.",
    truth: "three signs of congenital syphilis",
    acceptedAliases: ["three signs of congenital syphilis", "signs of congenital syphilis", "congenital syphilis signs", "syphilis signs in babies", "teeth deafness and eye inflammation", "hutchinson triad", "hutchinson's triad"],
    explanation:
      "Hutchinson's triad classically includes notched teeth, interstitial keratitis, and deafness from congenital syphilis.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "koebner-phenomenon",
    question:
      "The Koebner phenomenon is ____.",
    truth: "rashes appearing where skin is scratched",
    acceptedAliases: ["rashes appearing where skin is scratched", "rash where skin is scratched", "skin lesions after scratches", "psoriasis after trauma", "new lesions after skin injury", "koebner phenomenon"],
    explanation:
      "The Koebner phenomenon is new skin disease appearing at sites of skin trauma, such as scratches.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "madelung-deformity",
    question:
      "Madelung deformity is ____.",
    truth: "a crooked wrist",
    acceptedAliases: ["a crooked wrist", "crooked wrist", "wrist deformity", "curved wrist", "distal radius deformity", "madelung deformity"],
    explanation:
      "Madelung deformity is a wrist deformity caused by abnormal growth of the distal radius.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "uhl-anomaly",
    question:
      "Uhl anomaly is ____.",
    truth: "a paper-thin right heart wall",
    acceptedAliases: ["a paper thin right heart wall", "paper thin right heart wall", "thin right heart wall", "right ventricle without muscle", "parchment heart", "uhl anomaly"],
    explanation:
      "Uhl anomaly is a rare condition where the right ventricle has little or no muscular wall.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zellweger-syndrome",
    question:
      "Zellweger syndrome is ____.",
    truth: "a severe peroxisome disorder",
    acceptedAliases: ["a severe peroxisome disorder", "severe peroxisome disorder", "peroxisome disorder", "peroxisomal disorder", "baby brain and liver disorder", "zellweger syndrome"],
    explanation:
      "Zellweger syndrome is a severe inherited peroxisome biogenesis disorder affecting the brain, liver, and other organs.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zinner-syndrome",
    question:
      "Zinner syndrome is ____.",
    truth: "a missing kidney with a seminal vesicle cyst",
    acceptedAliases: ["a missing kidney with a seminal vesicle cyst", "missing kidney with a seminal vesicle cyst", "one missing kidney and seminal vesicle cyst", "seminal vesicle cyst", "male reproductive tract cyst", "zinner syndrome"],
    explanation:
      "Zinner syndrome classically combines a seminal vesicle cyst, ejaculatory duct obstruction, and absence of the kidney on the same side.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "zona-pellucida-dysfunction",
    question:
      "Zona pellucida dysfunction is ____.",
    truth: "an egg shell problem",
    acceptedAliases: ["an egg shell problem", "egg shell problem", "egg coating problem", "egg outer layer problem", "fertility problem", "infertility problem", "zona pellucida dysfunction"],
    explanation:
      "The zona pellucida is the outer coating of an egg cell; dysfunction can interfere with fertilization or embryo development.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "hirayama-disease",
    question:
      "Hirayama disease is ____.",
    truth: "teenage hand wasting",
    acceptedAliases: ["teenage hand wasting", "hand wasting", "hand and forearm wasting", "weak hands in young men", "juvenile muscular atrophy", "hirayama disease"],
    explanation:
      "Hirayama disease is a cervical cord disorder that typically causes hand and forearm weakness or wasting in adolescents and young adults.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fukuyama-dystrophy",
    question:
      "Fukuyama dystrophy is ____.",
    truth: "a childhood muscle disease",
    acceptedAliases: ["a childhood muscle disease", "childhood muscle disease", "congenital muscular dystrophy", "muscular dystrophy", "muscle disease", "fukuyama dystrophy"],
    explanation:
      "Fukuyama congenital muscular dystrophy is an inherited muscle disease often involving the brain and eyes.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "kearns-sayre",
    question:
      "Kearns-Sayre syndrome is ____.",
    truth: "a mitochondrial eye and heart disorder",
    acceptedAliases: ["a mitochondrial eye and heart disorder", "mitochondrial eye and heart disorder", "mitochondrial disorder", "eye and heart disorder", "eye muscle and heart block disorder", "kearns sayre", "kearns-sayre"],
    explanation:
      "Kearns-Sayre syndrome is a mitochondrial disorder with eye movement problems, retinal changes, and possible heart conduction disease.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "parry-romberg",
    question:
      "Parry-Romberg syndrome is ____.",
    truth: "one side of the face shrinking",
    acceptedAliases: ["one side of the face shrinking", "half the face shrinking", "one sided facial wasting", "facial wasting", "progressive hemifacial atrophy", "parry romberg", "parry-romberg"],
    explanation:
      "Parry-Romberg syndrome causes progressive wasting or shrinkage of one side of the face.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "susac-syndrome",
    question:
      "Susac syndrome is ____.",
    truth: "attacks on the brain eyes and ears",
    acceptedAliases: ["attacks on the brain eyes and ears", "brain eyes and ears", "brain eye and ear disease", "brain eye and ear attacks", "autoimmune blood vessel disease", "susac syndrome"],
    explanation:
      "Susac syndrome is a rare autoimmune disease affecting small blood vessels in the brain, retina, and inner ear.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "devic-disease",
    question:
      "Devic disease is ____.",
    truth: "optic nerve and spinal cord inflammation",
    acceptedAliases: ["optic nerve and spinal cord inflammation", "eye nerve and spinal cord inflammation", "optic nerve inflammation", "spinal cord inflammation", "neuromyelitis optica", "nmo", "devic disease"],
    explanation:
      "Devic disease, or neuromyelitis optica, causes inflammatory attacks of the optic nerves and spinal cord.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "meigs-syndrome",
    question:
      "Meigs syndrome is ____.",
    truth: "an ovarian tumor with fluid buildup",
    acceptedAliases: ["an ovarian tumor with fluid buildup", "ovarian tumor with fluid buildup", "ovarian tumor with ascites", "ovarian fibroma with fluid", "fluid around the belly and lungs", "meigs syndrome"],
    explanation:
      "Meigs syndrome is an ovarian fibroma with ascites and pleural effusion that resolves after tumor removal.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "fothergill-disease",
    question:
      "Fothergill disease is ____.",
    truth: "severe face pain",
    acceptedAliases: ["severe face pain", "face pain", "facial pain", "trigeminal neuralgia", "electric face pain", "fothergill disease"],
    explanation:
      "Fothergill disease is an older name for trigeminal neuralgia, which causes sudden severe facial pain.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "mondor-disease",
    question:
      "Mondor disease is ____.",
    truth: "a cord-like clotted vein",
    acceptedAliases: ["a cord like clotted vein", "cord like clotted vein", "clotted vein", "clotted breast vein", "superficial vein clot", "mondor disease"],
    explanation:
      "Mondor disease is superficial thrombophlebitis, often felt as a tender cord-like vein on the chest wall or breast.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "kienbock-disease",
    question:
      "Kienbock disease is ____.",
    truth: "a wrist bone losing blood supply",
    acceptedAliases: ["a wrist bone losing blood supply", "wrist bone losing blood supply", "dead wrist bone", "lunate bone dying", "lunate avascular necrosis", "kienbock disease"],
    explanation:
      "Kienbock disease is avascular necrosis of the lunate, a small wrist bone.",
    difficulty: 2,
    isFinal: false,
  },
  {
    key: "foveille-syndrome",
    question:
      "Foveille syndrome is ____.",
    truth: "a brainstem stroke pattern",
    acceptedAliases: ["a brainstem stroke pattern", "brainstem stroke pattern", "pontine stroke pattern", "brainstem syndrome", "eye face and body weakness", "foveille syndrome"],
    explanation:
      "Foveille syndrome is a pontine brainstem syndrome affecting eye movement, the face, and the opposite side of the body.",
    difficulty: 3,
    isFinal: false,
  },
  {
    key: "millard-gubler",
    question:
      "Millard-Gubler syndrome is ____.",
    truth: "crossed face and body weakness",
    acceptedAliases: ["crossed face and body weakness", "face and opposite body weakness", "facial palsy and opposite weakness", "brainstem stroke pattern", "pontine stroke pattern", "millard gubler", "millard-gubler"],
    explanation:
      "Millard-Gubler syndrome is a ventral pontine syndrome with facial weakness on one side and limb weakness on the opposite side.",
    difficulty: 3,
    isFinal: false,
  },
  ...extraMedicalPrompts,
  {
    key: "final-tarrare",
    question:
      "Tarrare was an 18th-century French showman famous for an almost unbelievable ____.",
    truth: "appetite",
    acceptedAliases: ["appetite", "hunger", "eating", "overeating", "constant hunger", "pathological hunger", "polyphagia", "tarrare"],
    explanation:
      "Tarrare is a legendary historical case of extreme polyphagia and profoundly unsettling eating behavior.",
    difficulty: 3,
    isFinal: true,
  },
  {
    key: "final-bathory",
    question:
      "In a surprisingly poetic medical nickname, 'butterfly children' are kids whose ____.",
    truth: "fragile skin",
    acceptedAliases: ["children with fragile skin", "kids with fragile skin", "people with fragile skin", "fragile skin", "fragile skin disease", "blistering disease", "epidermolysis bullosa", "eb"],
    explanation:
      "Children with epidermolysis bullosa are sometimes called butterfly children because their skin is fragile like wings.",
    difficulty: 2,
    isFinal: true,
  },
];

function normalizeAnswer(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function rotate<T>(items: T[], seed: number) {
  if (items.length === 0) {
    return items;
  }
  const start = seed % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

function roundNumberForIndex(promptIndex: number, promptCount: number) {
  if (promptIndex >= promptCount - 1) {
    return 3;
  }
  if (promptIndex >= NORMAL_PROMPTS_PER_ROUND) {
    return 2;
  }
  return 1;
}

function pointsForRound(roundNumber: number) {
  if (roundNumber === 3) {
    return { truth: 3000, lie: 1500 };
  }
  if (roundNumber === 2) {
    return { truth: 2000, lie: 1000 };
  }
  return { truth: 1000, lie: 500 };
}

async function getGame(ctx: QueryCtx | MutationCtx, gameId: Id<"games">) {
  const game = await ctx.db.get(gameId);
  if (!game) {
    throw new Error("Game not found.");
  }
  return game;
}

async function getCurrentPrompt(ctx: QueryCtx | MutationCtx, game: Doc<"games">) {
  if (!game.currentPromptId) {
    return null;
  }
  return await ctx.db.get(game.currentPromptId);
}

async function getPlayerByClientId(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  clientPlayerId: string,
) {
  return await ctx.db
    .query("players")
    .withIndex("by_gameId_and_clientPlayerId", (q) =>
      q.eq("gameId", gameId).eq("clientPlayerId", clientPlayerId),
    )
    .unique();
}

async function getPlayers(ctx: QueryCtx | MutationCtx, gameId: Id<"games">) {
  return await ctx.db
    .query("players")
    .withIndex("by_gameId", (q) => q.eq("gameId", gameId))
    .take(32);
}

async function getSubmissions(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  return await ctx.db
    .query("submissions")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);
}

async function getChoices(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  const choices = await ctx.db
    .query("choices")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);

  return choices.sort((a, b) => a.sortKey - b.sortKey);
}

async function getVotes(
  ctx: QueryCtx | MutationCtx,
  gameId: Id<"games">,
  promptId: Id<"prompts">,
) {
  return await ctx.db
    .query("votes")
    .withIndex("by_gameId_and_promptId", (q) =>
      q.eq("gameId", gameId).eq("promptId", promptId),
    )
    .take(64);
}

async function ensurePromptDocs(ctx: MutationCtx) {
  const promptIds: Id<"prompts">[] = [];

  for (const prompt of seedPrompts) {
    const existing = await ctx.db
      .query("prompts")
      .withIndex("by_key", (q) => q.eq("key", prompt.key))
      .unique();

    if (existing) {
      await ctx.db.replace("prompts", existing._id, prompt);
      promptIds.push(existing._id);
    } else {
      promptIds.push(await ctx.db.insert("prompts", prompt));
    }
  }

  return promptIds;
}

async function buildPromptOrder(ctx: MutationCtx) {
  const promptIds = await ensurePromptDocs(ctx);
  const promptDocs = [];
  for (const promptId of promptIds) {
    const prompt = await ctx.db.get(promptId);
    if (prompt) {
      promptDocs.push(prompt);
    }
  }

  const seed = Date.now();
  const normalPromptIds = rotate(
    promptDocs.filter((prompt) => !prompt.isFinal).map((prompt) => prompt._id),
    seed,
  ).slice(0, PROMPTS_PER_GAME - 1);
  const finalPromptIds = rotate(
    promptDocs.filter((prompt) => prompt.isFinal).map((prompt) => prompt._id),
    seed,
  );
  const finalPromptId = finalPromptIds[0];
  if (!finalPromptId) {
    throw new Error("At least one final prompt is required.");
  }

  return [...normalPromptIds, finalPromptId];
}

function publicPrompt(prompt: Doc<"prompts"> | null, showTruth: boolean) {
  if (!prompt) {
    return null;
  }

  return {
    _id: prompt._id,
    question: prompt.question,
    truth: showTruth ? prompt.truth : null,
    explanation: showTruth ? prompt.explanation : null,
    isFinal: prompt.isFinal,
  };
}

async function buildChoicesForPrompt(
  ctx: MutationCtx,
  game: Doc<"games">,
  prompt: Doc<"prompts">,
) {
  const existingChoices = await getChoices(ctx, game._id, prompt._id);
  if (existingChoices.length > 0) {
    return;
  }

  const now = Date.now();
  const players = (await getPlayers(ctx, game._id)).filter((player) => !player.isSpectator);
  const submissions = await getSubmissions(ctx, game._id, prompt._id);
  const submittedPlayerIds = new Set(submissions.map((submission) => submission.playerId));
  const usedAnswers = new Set(submissions.map((submission) => normalizeAnswer(submission.text)));

  for (const player of players) {
    if (submittedPlayerIds.has(player._id)) {
      continue;
    }

    const fallback = fallbackLies.find((lie) => !usedAnswers.has(normalizeAnswer(lie)));
    if (!fallback) {
      continue;
    }

    usedAnswers.add(normalizeAnswer(fallback));
    await ctx.db.insert("submissions", {
      gameId: game._id,
      promptId: prompt._id,
      playerId: player._id,
      text: fallback,
      isAutoLie: true,
      createdAt: now,
    });
  }

  const allSubmissions = await getSubmissions(ctx, game._id, prompt._id);
  const entries = [
    {
      text: prompt.truth,
      isTruth: true,
      playerId: null,
      submissionId: null,
    },
    ...allSubmissions.map((submission) => ({
      text: submission.text,
      isTruth: false,
      playerId: submission.playerId,
      submissionId: submission._id,
    })),
  ];

  for (const entry of entries) {
    await ctx.db.insert("choices", {
      gameId: game._id,
      promptId: prompt._id,
      submissionId: entry.submissionId,
      playerId: entry.playerId,
      text: entry.text,
      isTruth: entry.isTruth,
      sortKey: hashString(`${game._id}:${prompt._id}:${entry.text}`),
      createdAt: now,
    });
  }
}

async function scoreCurrentPrompt(
  ctx: MutationCtx,
  game: Doc<"games">,
  prompt: Doc<"prompts">,
) {
  const choices = await getChoices(ctx, game._id, prompt._id);
  const votes = await getVotes(ctx, game._id, prompt._id);
  const points = pointsForRound(game.roundNumber);
  const playerDelta = new Map<Id<"players">, number>();

  for (const vote of votes) {
    const choice = choices.find((candidate) => candidate._id === vote.choiceId);
    if (!choice) {
      continue;
    }

    if (choice.isTruth) {
      playerDelta.set(
        vote.voterPlayerId,
        (playerDelta.get(vote.voterPlayerId) ?? 0) + points.truth,
      );
    } else if (choice.playerId) {
      playerDelta.set(choice.playerId, (playerDelta.get(choice.playerId) ?? 0) + points.lie);
    }
  }

  for (const [playerId, delta] of playerDelta) {
    const player = await ctx.db.get(playerId);
    if (player) {
      await ctx.db.patch(playerId, { score: player.score + delta });
    }
  }
}

export const createOrResetGame = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const promptOrder = await buildPromptOrder(ctx);

    return await ctx.db.insert("games", {
      phase: "lobby",
      roundNumber: 1,
      promptIndex: 0,
      promptOrder,
      currentPromptId: null,
      phaseStartedAt: now,
      phaseEndsAt: null,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const joinGame = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const now = Date.now();
    const name = args.name.trim().slice(0, 24);

    if (name.length < 1) {
      throw new Error("Enter a name first.");
    }

    const existing = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (existing) {
      await ctx.db.patch(existing._id, {
        name,
        lastSeenAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("players", {
      gameId: args.gameId,
      clientPlayerId: args.clientPlayerId,
      name,
      score: 0,
      likes: 0,
      joinedAt: now,
      lastSeenAt: now,
      isSpectator: game.phase !== "lobby",
    });
  },
});

export const startGame = mutation({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.promptOrder.length === 0) {
      throw new Error("No prompts are available.");
    }

    const now = Date.now();
    await ctx.db.patch(args.gameId, {
      phase: "submitting",
      promptIndex: 0,
      roundNumber: roundNumberForIndex(0, game.promptOrder.length),
      currentPromptId: game.promptOrder[0],
      phaseStartedAt: now,
      phaseEndsAt: now + SUBMISSION_DURATION_MS,
      updatedAt: now,
    });
  },
});

export const advancePhase = mutation({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const now = Date.now();

    if (game.phase === "lobby") {
      if (game.promptOrder.length === 0) {
        throw new Error("No prompts are available.");
      }
      await ctx.db.patch(args.gameId, {
        phase: "submitting",
        promptIndex: 0,
        roundNumber: roundNumberForIndex(0, game.promptOrder.length),
        currentPromptId: game.promptOrder[0],
        phaseStartedAt: now,
        phaseEndsAt: now + SUBMISSION_DURATION_MS,
        updatedAt: now,
      });
      return;
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    if (game.phase === "submitting") {
      await buildChoicesForPrompt(ctx, game, prompt);
      await ctx.db.patch(args.gameId, {
        phase: "voting",
        phaseStartedAt: now,
        phaseEndsAt: now + VOTING_DURATION_MS,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "voting") {
      await scoreCurrentPrompt(ctx, game, prompt);
      await ctx.db.patch(args.gameId, {
        phase: "reveal",
        phaseStartedAt: now,
        phaseEndsAt: null,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "reveal") {
      await ctx.db.patch(args.gameId, {
        phase: "leaderboard",
        phaseStartedAt: now,
        phaseEndsAt: null,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "leaderboard") {
      const nextPromptIndex = game.promptIndex + 1;
      if (nextPromptIndex >= game.promptOrder.length) {
        await ctx.db.patch(args.gameId, {
          phase: "gameOver",
          phaseStartedAt: now,
          phaseEndsAt: null,
          updatedAt: now,
        });
        return;
      }

      await ctx.db.patch(args.gameId, {
        phase: "submitting",
        promptIndex: nextPromptIndex,
        roundNumber: roundNumberForIndex(nextPromptIndex, game.promptOrder.length),
        currentPromptId: game.promptOrder[nextPromptIndex],
        phaseStartedAt: now,
        phaseEndsAt: now + SUBMISSION_DURATION_MS,
        updatedAt: now,
      });
      return;
    }

    if (game.phase === "gameOver") {
      return;
    }
  },
});

export const submitLie = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.phase !== "submitting") {
      throw new Error("Lie submissions are closed.");
    }

    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (!player || player.isSpectator) {
      throw new Error("Join the game before submitting.");
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    const text = args.text.trim().slice(0, 80);
    const normalizedText = normalizeAnswer(text);
    if (normalizedText.length < 1) {
      throw new Error("Write a lie first.");
    }

    const truthAliases = [prompt.truth, ...prompt.acceptedAliases].map(normalizeAnswer);
    if (truthAliases.some((alias) => alias === normalizedText || alias.includes(normalizedText))) {
      throw new Error("Too close to the truth. Make it sneakier.");
    }

    const existing = await ctx.db
      .query("submissions")
      .withIndex("by_promptId_and_playerId", (q) =>
        q.eq("promptId", prompt._id).eq("playerId", player._id),
      )
      .unique();

    const promptSubmissions = await getSubmissions(ctx, args.gameId, prompt._id);
    if (
      promptSubmissions.some(
        (submission) =>
          submission.playerId !== player._id && normalizeAnswer(submission.text) === normalizedText,
      )
    ) {
      throw new Error("Someone already used that lie. Try another.");
    }

    if (existing) {
      await ctx.db.patch(existing._id, {
        text,
        isAutoLie: false,
        createdAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("submissions", {
      gameId: args.gameId,
      promptId: prompt._id,
      playerId: player._id,
      text,
      isAutoLie: false,
      createdAt: Date.now(),
    });
  },
});

export const castVote = mutation({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
    choiceId: v.id("choices"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    if (game.phase !== "voting") {
      throw new Error("Voting is closed.");
    }

    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    if (!player || player.isSpectator) {
      throw new Error("Join the game before voting.");
    }

    const prompt = await getCurrentPrompt(ctx, game);
    if (!prompt) {
      throw new Error("No active prompt.");
    }

    const choice = await ctx.db.get(args.choiceId);
    if (!choice || choice.gameId !== args.gameId || choice.promptId !== prompt._id) {
      throw new Error("That choice is not available.");
    }
    if (choice.playerId === player._id) {
      throw new Error("You cannot vote for your own lie.");
    }

    const existing = await ctx.db
      .query("votes")
      .withIndex("by_promptId_and_voterPlayerId", (q) =>
        q.eq("promptId", prompt._id).eq("voterPlayerId", player._id),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        choiceId: args.choiceId,
        createdAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("votes", {
      gameId: args.gameId,
      promptId: prompt._id,
      choiceId: args.choiceId,
      voterPlayerId: player._id,
      createdAt: Date.now(),
    });
  },
});

export const getHostState = query({
  args: {
    gameId: v.id("games"),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const prompt = await getCurrentPrompt(ctx, game);
    const players = (await getPlayers(ctx, args.gameId)).sort((a, b) => b.score - a.score);
    const activePlayers = players.filter((player) => !player.isSpectator);
    const submissions = prompt ? await getSubmissions(ctx, args.gameId, prompt._id) : [];
    const choices = prompt ? await getChoices(ctx, args.gameId, prompt._id) : [];
    const votes = prompt ? await getVotes(ctx, args.gameId, prompt._id) : [];
    const votesByChoice = new Map<Id<"choices">, Doc<"votes">[]>();

    for (const vote of votes) {
      const choiceVotes = votesByChoice.get(vote.choiceId) ?? [];
      choiceVotes.push(vote);
      votesByChoice.set(vote.choiceId, choiceVotes);
    }

    return {
      game: {
        _id: game._id,
        phase: game.phase,
        roundNumber: game.roundNumber,
        promptIndex: game.promptIndex,
        totalPrompts: game.promptOrder.length,
        phaseStartedAt: game.phaseStartedAt,
        phaseEndsAt: game.phaseEndsAt ?? null,
      },
      prompt: publicPrompt(
        prompt,
        game.phase === "reveal" || game.phase === "leaderboard" || game.phase === "gameOver",
      ),
      players: players.map((player) => ({
        _id: player._id,
        name: player.name,
        score: player.score,
        likes: player.likes,
        isSpectator: player.isSpectator,
      })),
      progress: {
        submitted: new Set(submissions.map((submission) => submission.playerId)).size,
        voted: new Set(votes.map((vote) => vote.voterPlayerId)).size,
        total: activePlayers.length,
      },
      choices: choices.map((choice) => {
        const owner = choice.playerId
          ? players.find((player) => player._id === choice.playerId)
          : null;
        const choiceVotes = votesByChoice.get(choice._id) ?? [];
        return {
          _id: choice._id,
          text: choice.text,
          isTruth: choice.isTruth,
          ownerName: owner?.name ?? null,
          voterNames: choiceVotes
            .map((vote) => players.find((player) => player._id === vote.voterPlayerId)?.name)
            .filter((name): name is string => Boolean(name)),
        };
      }),
    };
  },
});

export const getPlayerState = query({
  args: {
    gameId: v.id("games"),
    clientPlayerId: v.string(),
  },
  handler: async (ctx, args) => {
    const game = await getGame(ctx, args.gameId);
    const prompt = await getCurrentPrompt(ctx, game);
    const player = await getPlayerByClientId(ctx, args.gameId, args.clientPlayerId);
    const players = await getPlayers(ctx, args.gameId);
    const submissions = prompt ? await getSubmissions(ctx, args.gameId, prompt._id) : [];
    const choices = prompt ? await getChoices(ctx, args.gameId, prompt._id) : [];
    const votes = prompt ? await getVotes(ctx, args.gameId, prompt._id) : [];
    const ownSubmission = player
      ? submissions.find((submission) => submission.playerId === player._id)
      : null;
    const ownVote = player ? votes.find((vote) => vote.voterPlayerId === player._id) : null;

    return {
      game: {
        _id: game._id,
        phase: game.phase,
        roundNumber: game.roundNumber,
        promptIndex: game.promptIndex,
        totalPrompts: game.promptOrder.length,
        phaseEndsAt: game.phaseEndsAt ?? null,
      },
      prompt: publicPrompt(
        prompt,
        game.phase === "reveal" || game.phase === "leaderboard" || game.phase === "gameOver",
      ),
      player: player
        ? {
            _id: player._id,
            name: player.name,
            score: player.score,
            isSpectator: player.isSpectator,
          }
        : null,
      players: players.map((candidate) => ({
        _id: candidate._id,
        name: candidate.name,
        score: candidate.score,
        isSpectator: candidate.isSpectator,
      })),
      hasSubmitted: Boolean(ownSubmission),
      submittedText: ownSubmission?.text ?? null,
      votedChoiceId: ownVote?.choiceId ?? null,
      choices:
        game.phase === "voting" || game.phase === "reveal" || game.phase === "leaderboard"
          ? choices.map((choice) => ({
              _id: choice._id,
              text: choice.text,
              isOwnLie: choice.playerId === player?._id,
              isTruth:
                game.phase === "reveal" || game.phase === "leaderboard"
                  ? choice.isTruth
                  : false,
            }))
          : [],
    };
  },
});
