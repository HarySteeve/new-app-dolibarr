# Guide complet de `Array.filter()` en JavaScript

> Ce document explique en détail la méthode `filter()` en JavaScript.
>
> À la fin de ce guide, tu sauras :
>
> - Comprendre le fonctionnement de `filter()`
> - Filtrer des nombres
> - Filtrer des chaînes
> - Filtrer des objets
> - Combiner plusieurs conditions
> - Utiliser les paramètres du callback
> - Éviter les erreurs courantes
> - Optimiser les performances
> - Connaître les cas d'utilisation les plus fréquents

---

# Sommaire

- Introduction
- Syntaxe
- Fonctionnement
- Valeur de retour
- Les paramètres du callback
- Exemples simples
- Filtrer des tableaux d'objets
- Conditions multiples
- Recherches textuelles
- Suppression d'éléments
- Combinaison avec map()
- Combinaison avec sort()
- Combinaison avec reduce()
- Les erreurs fréquentes
- Bonnes pratiques
- Cas d'utilisation réels

---

# 1. Introduction

`filter()` permet de créer un **nouveau tableau** contenant uniquement les éléments qui respectent une condition.

Le tableau d'origine **n'est jamais modifié**.

Exemple :

```javascript
const notes = [5, 10, 15, 20];

const resultat = notes.filter(note => note >= 10);

console.log(resultat);
```

Résultat

```text
[10, 15, 20]
```

Le tableau initial :

```javascript
[5,10,15,20]
```

reste inchangé.

---

# 2. Syntaxe

```javascript
tableau.filter(callback)
```

ou

```javascript
tableau.filter((element) => {
    return condition;
});
```

---

# 3. Fonctionnement

Pour chaque élément du tableau :

```
élément

↓

condition ?

↓

true

↓

on garde

↓

false

↓

on ignore
```

---

# 4. Valeur de retour

Retourne toujours :

- un nouveau tableau

Jamais :

- un nombre
- un objet
- un booléen

Même si aucun élément ne correspond.

Exemple

```javascript
const resultat = [1,2,3].filter(x => x > 10);

console.log(resultat);
```

Résultat

```javascript
[]
```

---

# 5. Les paramètres du callback

Le callback reçoit trois paramètres.

```javascript
tableau.filter(
    (element, index, tableau) => {

    }
);
```

---

## element

L'élément courant.

```javascript
const nombres = [5,10,15];

nombres.filter(nombre => nombre > 8);
```

---

## index

Position de l'élément.

```javascript
const fruits = [
    "Pomme",
    "Banane",
    "Orange"
];

fruits.filter((fruit, index) => {
    console.log(index);
});
```

Affiche

```
0
1
2
```

---

## tableau

Le tableau complet.

```javascript
nombres.filter(
    (nombre, index, tableau) => {
        console.log(tableau);
    }
);
```

---

# 6. Filtrer des nombres

Supérieur à

```javascript
const result = nombres.filter(
    n => n > 50
);
```

---

Inférieur à

```javascript
nombres.filter(
    n => n < 10
);
```

---

Égal

```javascript
nombres.filter(
    n => n === 5
);
```

---

Différent

```javascript
nombres.filter(
    n => n !== 5
);
```

---

Pair

```javascript
nombres.filter(
    n => n % 2 === 0
);
```

---

Impair

```javascript
nombres.filter(
    n => n % 2 !== 0
);
```

---

Positif

```javascript
nombres.filter(
    n => n > 0
);
```

---

Négatif

```javascript
nombres.filter(
    n => n < 0
);
```

---

# 7. Filtrer des chaînes

```javascript
const villes = [
    "Paris",
    "Londres",
    "Tokyo"
];
```

Commence par

```javascript
villes.filter(
    v => v.startsWith("P")
);
```

---

Finit par

```javascript
villes.filter(
    v => v.endsWith("s")
);
```

---

Contient

```javascript
villes.filter(
    v => v.includes("on")
);
```

---

Longueur

```javascript
villes.filter(
    v => v.length > 5
);
```

---

# 8. Filtrer des objets

```javascript
const users = [

    {
        id:1,
        nom:"Alice",
        age:25
    },

    {
        id:2,
        nom:"Bob",
        age:40
    },

    {
        id:3,
        nom:"Charlie",
        age:18
    }

];
```

---

Age supérieur

```javascript
const adultes = users.filter(
    user => user.age >= 18
);
```

---

Nom

```javascript
users.filter(
    user => user.nom === "Alice"
);
```

---

ID

```javascript
users.filter(
    user => user.id === 2
);
```

---

# 9. Plusieurs conditions

ET

```javascript
users.filter(user =>

    user.age >= 18 &&
    user.age <= 30

);
```

---

OU

```javascript
users.filter(user =>

    user.nom === "Alice" ||
    user.nom === "Bob"

);
```

---

Mélange

```javascript
users.filter(user =>

    user.age > 20 &&
    user.nom.startsWith("A")

);
```

---

# 10. Recherche insensible à la casse

```javascript
users.filter(user =>

    user.nom
        .toLowerCase()
        .includes("ali")

);
```

---

# 11. Supprimer un élément

On garde tous sauf un.

```javascript
const resultat = users.filter(

    user => user.id !== 2

);
```

---

Supprimer plusieurs

```javascript
users.filter(

    user => user.age >= 18

);
```

---

# 12. Garder les valeurs uniques

```javascript
const nombres = [
    1,
    2,
    2,
    3,
    4,
    4
];

const uniques = nombres.filter(

    (value, index, array) =>

        array.indexOf(value) === index

);
```

Résultat

```
[1,2,3,4]
```

---

# 13. Filtrer les valeurs nulles

```javascript
const valeurs = [

    null,
    5,
    "",
    undefined,
    10

];

const resultat = valeurs.filter(

    valeur => valeur != null

);
```

---

Supprimer les valeurs falsy

```javascript
valeurs.filter(Boolean);
```

Supprime :

- null
- undefined
- ""
- false
- 0
- NaN

---

# 14. Avec map()

```javascript
const noms = users

    .filter(user => user.age >= 18)

    .map(user => user.nom);
```

Résultat

```javascript
[
    "Alice",
    "Bob",
    "Charlie"
]
```

---

# 15. Avec sort()

```javascript
users

    .filter(user => user.age >= 18)

    .sort(
        (a,b) => a.age - b.age
    );
```

---

# 16. Avec reduce()

```javascript
users

    .filter(user => user.age >= 18)

    .reduce(

        (total,user) =>

            total + user.age,

        0

    );
```

---

# 17. Avec some()

```javascript
const existe = users

    .filter(user => user.age > 30)

    .some(user => user.nom === "Bob");
```

---

# 18. Avec every()

```javascript
const tousAdultes = users

    .filter(user => user.age > 10)

    .every(user => user.age >= 18);
```

---

# 19. Avec find()

Premier élément seulement

```javascript
const user = users.find(

    user => user.age > 20

);
```

Alors que

```javascript
filter()
```

retourne plusieurs éléments.

---

# 20. Erreurs fréquentes

## Oublier le return

Mauvais

```javascript
users.filter(user => {

    user.age > 18;

});
```

Retour

```javascript
[]
```

---

Correct

```javascript
users.filter(user => {

    return user.age > 18;

});
```

ou

```javascript
users.filter(

    user => user.age > 18

);
```

---

## Modifier le tableau

Éviter

```javascript
filter()
```

pour modifier des données.

Utiliser plutôt

```javascript
map()
```

---

## Confondre filter et find

```
find

↓

Premier élément

```

```
filter

↓

Tous les éléments
```

---

# 21. Performance

`filter()` parcourt tout le tableau.

Complexité

```
O(n)
```

Si tu cherches uniquement un élément :

Utilise

```javascript
find()
```

au lieu de

```javascript
filter()[0]
```

---

# 22. Cas d'utilisation réels

## Recherche utilisateur

```javascript
const resultat = users.filter(

    user =>

        user.nom
            .toLowerCase()
            .includes(recherche.toLowerCase())

);
```

---

## Produits en stock

```javascript
const disponibles = produits.filter(

    produit => produit.stock > 0

);
```

---

## Tickets ouverts

```javascript
const ouverts = tickets.filter(

    ticket => ticket.status === "OPEN"

);
```

---

## Tickets fermés

```javascript
const fermes = tickets.filter(

    ticket => ticket.status === "CLOSED"

);
```

---

## Employés actifs

```javascript
const actifs = employes.filter(

    employe => employe.active

);
```

---

## Prix inférieur à 100 €

```javascript
const produits = articles.filter(

    article => article.prix < 100

);
```

---

## Dates futures

```javascript
const aujourdHui = new Date();

const evenements = events.filter(

    event => event.date > aujourdHui

);
```

---

# 23. Résumé

| Besoin | Solution |
|---------|----------|
| Garder certains éléments | `filter()` |
| Transformer les éléments | `map()` |
| Trouver le premier élément | `find()` |
| Vérifier qu'un élément existe | `some()` |
| Vérifier que tous respectent une condition | `every()` |
| Trier | `sort()` |
| Calculer une somme | `reduce()` |

---

# Bonnes pratiques

✅ Utiliser `filter()` uniquement pour sélectionner des éléments.

✅ Toujours retourner un booléen (`true` ou `false`).

✅ Privilégier les fonctions fléchées (`=>`) pour des conditions simples.

✅ Enchaîner `filter()` avec `map()` ou `sort()` pour écrire un code lisible.

✅ Utiliser `find()` si un seul élément est attendu.

✅ Éviter de modifier les objets dans le callback de `filter()`.

✅ Donner des noms explicites aux variables (`user`, `ticket`, `product`, etc.) pour améliorer la lisibilité.