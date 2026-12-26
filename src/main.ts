import "./style.css";
import type { Produit, LignePanier } from "./types.ts";
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, totalPanier, quantiteDans } from "./panier.ts";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) throw new Error(`Élément introuvable : ${selecteur}`);
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");

let panier: LignePanier[] = [];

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

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texteBouton(produit.stock, reste);
  bouton.disabled = reste === 0;
  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    actualiser();
  });

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");
  element.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Retirer";
  bouton.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    actualiser();
  });

  element.append(bouton);
  return element;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  return catalogue.filter(
    (produit) =>
      (categorie === "toutes" || produit.categorie === categorie) &&
      produit.nom.toLowerCase().includes(texte)
  );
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
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  messagePanierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
}

// Après chaque changement du panier
function actualiser(): void {
  afficherCatalogue();
  afficherPanier();
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    panier = [];
    actualiser();
  }
});

actualiser();