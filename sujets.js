// Leçons déjà choisies : elles seront préparées dans le prochain lot.
// « image » est le nom de leur dessin dans lecons/vignettes.js.
const a = (titre, sous, image) => ({ titre, sous, image });
export const CHOISIS = {
  histoire: [
    a("Refus global", "Le manifeste qui a secoué le Québec", "refus"),
    a("Africville", "Le quartier rasé de Halifax", "africville"),
    a("Les luddites", "Les briseurs de machines", "luddites"),
  ],
  art: [a("Le vol de la Joconde", "Comment elle a disparu en 1911", "joconde")],
  cinema: [a("L’effet Koulechov", "Comment le montage nous manipule", "koulechov")],
  litterature: [
    a("La naissance de Frankenstein", "Un roman né d’une année sans été", "frankenstein"),
    a("La Disparition", "Un roman sans la lettre « e »", "disparition"),
  ],
  architecture: [
    a("Le brutalisme", "Du béton détesté au béton adoré", "brutalisme"),
    a("L’Expo 67 et Habitat 67", "Montréal, la suite", "expo"),
    a("Les gratte-ciel du centre-ville", "Montréal, la suite", "gratteciel"),
    a("Les stations de métro", "Montréal, la suite", "metro"),
    a("Les bâtiments disparus", "Montréal, la suite", "disparus"),
  ],
  politique: [
    a("Le détroit d’Ormuz", "Et le prix de l’essence", "ormuz"),
    a("Taïwan et ses puces", "Une île au cœur de l’IA", "taiwan"),
  ],
  culture: [a("La naissance du hip-hop", "Le Bronx, années 70", "hiphop")],
  general: [a("Les câbles sous la mer", "Ils portent presque tout internet", "cables")],
};

// Idées à proposer. Une leçon n'est préparée que si elle a été choisie.
export const SUJETS = {
  histoire: ["La guerre froide, vue des coulisses", "Comment le Moyen-Orient a été découpé", "La route de la soie, première mondialisation"],
  art: ["Pourquoi l’art contemporain vaut si cher", "Basquiat, de la rue aux millions", "Les tableaux volés par les nazis"],
  cinema: ["Hitchcock et l’art du suspense", "Le Parrain, un tournage sous tension", "Parasite, Oldboy : la vague coréenne"],
  litterature: ["Que veut dire « kafkaïen » ?", "1984 d’Orwell, ce qu’on lui fait dire", "Le réalisme magique"],
  architecture: ["Dix architectes à connaître dans le monde", "Zaha Hadid, la reine des courbes", "Le Corbusier, admiré et contesté"],
  politique: ["Ukraine : comprendre la guerre", "Israël et Palestine : les origines du conflit", "L’Iran depuis la révolution de 1979"],
  culture: ["La musique des années 60 : la révolution pop", "Disco et punk : New York, années 70", "Grunge et techno : les années 90"],
  geographie: ["Pourquoi toutes les cartes mentent", "Les frontières tracées à la règle", "Les pays qui n’existent pas officiellement"],
  general: ["Où en est vraiment l’IA ?", "Vit-on une nouvelle révolution industrielle ?", "Comment fonctionne l’inflation"],
};
