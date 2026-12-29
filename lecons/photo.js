// Une photo de Wikimedia Commons, avec son auteur et sa licence.
const LICENCES = {
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
  "Domaine public": "https://creativecommons.org/publicdomain/mark/1.0/deed.fr",
  "BY 4.0": "https://creativecommons.org/licenses/by/4.0/deed.fr",
  "BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/deed.fr",
  "BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/deed.fr",
  "BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
};
export const photoDe = (dossier) => (fichier, auteur, licence, page) => ({
  src: `photos/${dossier}/${fichier}.jpg`, auteur, licence,
  page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(page)}`, lienLicence: LICENCES[licence],
});
