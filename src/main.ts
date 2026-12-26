import "./style.css";
import type { Produit, LignePanier, Tri } from "./types.ts";
import { catalogue } from "./catalogue.ts";
import { formatPrix, trierProduits, estTri, panierVersTexte, texteVersPanier } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, quantiteDans, changerQuantite, codeValide, resumeCommande, CODE_PROMO } from "./panier.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) throw new Error("Élément introuvable : " + selecteur);
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const formulaireCode = trouver<HTMLFormElement>("#form-code");
const champCode = trouver<HTMLInputElement>("#code");
const messageCode = trouver<HTMLParagraphElement>("#message-code");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");

const CLE_PANIER = "boutique-panier";

let panier: LignePanier[] = texteVersPanier(localStorage.getItem(CLE_PANIER), catalogue);
let tri: Tri = "aucun";
let codePromo = "";

function texteStock(stock: number, reste: number): string {
  if (stock === 0) return "Rupture de stock";
  if (reste === 0) return "Tout le stock est dans votre panier";
  if (reste <= 3) return "Plus que " + reste + " disponible(s)";
  return "En stock : " + reste;
}

function texteBouton(stock: number, reste: number): string {
  if (stock === 0) return "Épuisé";
  if (reste === 0) return "Stock atteint";
  return "Ajouter au panier";
}

function creerBouton(texte: string, action: () => void): HTMLButtonElement {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";
  const reste = produit.stock - quantiteDans(panier, produit.id);

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  stock.textContent = texteStock(produit.stock, reste);

  const bouton = creerBouton(texteBouton(produit.stock, reste), () => {
    panier = ajouterAuPanier(panier, produit);
    actualiser();
  });
  bouton.disabled = reste === 0;

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");
  const id = ligne.produit.id;

  const moins = creerBouton("-", () => {
    panier = changerQuantite(panier, id, -1);
    actualiser();
  });
  const plus = creerBouton("+", () => {
    panier = changerQuantite(panier, id, 1);
    actualiser();
  });
  plus.disabled = ligne.quantite >= ligne.produit.stock;
  const retirer = creerBouton("Retirer", () => {
    panier = retirerDuPanier(panier, id);
    actualiser();
  });

  const texte = " " + ligne.produit.nom + " : " + formatPrix(ligne.produit.prix * ligne.quantite) + " ";
  element.append(moins, " " + ligne.quantite + " ", plus, texte, retirer);
  return element;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const filtres = catalogue.filter(
    (produit) =>
      (categorie === "toutes" || produit.categorie === categorie) &&
      produit.nom.toLowerCase().includes(texte)
  );
  return trierProduits(filtres, tri);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  compteur.textContent = String(nombreArticles(panier));
  messagePanierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;

  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
}

function actualiser(): void {
    localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
  afficherCatalogue();
  afficherPanier();
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    actualiser();
  }
});
formulaireCode.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  codePromo = champCode.value;
  messageCode.textContent = codeValide(codePromo)
    ? "Code " + CODE_PROMO + " appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});

actualiser();