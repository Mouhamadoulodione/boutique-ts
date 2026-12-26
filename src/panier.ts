import type { LignePanier, Produit } from "./types.ts";

// Quantité d'un produit déjà dans le panier
export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find((l) => l.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const quantite = quantiteDans(panier, produit.id);
  // On ne dépasse jamais le stock
  if (quantite >= produit.stock) return panier;

  if (quantite === 0) return [...panier, { produit, quantite: 1 }];

  return panier.map((l) =>
    l.produit.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l
  );
}

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((l) => l.produit.id !== idProduit);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((somme, l) => somme + l.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((somme, l) => somme + l.produit.prix * l.quantite, 0);
}
export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
    .map((l) =>
      l.produit.id === idProduit
        ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
        : l
    )
    .filter((l) => l.quantite > 0);
}