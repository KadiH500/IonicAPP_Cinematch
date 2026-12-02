# Algorithme de matching

Le score entre deux utilisateurs est une moyenne pondérée de 5 critères, entre 0 et 100 %.

| Critère | Poids | Méthode |
|---|---|---|
| Films favoris en commun | 35 % | Indice de Jaccard sur les identifiants de films |
| Genres | 25 % | Similarité cosinus des vecteurs de genres (comptage) |
| Acteurs | 20 % | Similarité cosinus des vecteurs d'acteurs |
| Années de sortie | 10 % | 1 - (écart des années moyennes / 30 ans), borné à 0 |
| Réalisateurs | 10 % | Similarité cosinus des vecteurs de réalisateurs |

Seuls les utilisateurs au score strictement supérieur à 75 % sont affichés.
Les comptes désactivés et l'utilisateur lui-même sont exclus.