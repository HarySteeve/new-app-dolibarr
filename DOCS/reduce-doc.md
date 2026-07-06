# Guide complet de `Array.reduce()` en JavaScript

> Ce document explique en détail la méthode `reduce()` en JavaScript.
>
> À la fin de ce guide, tu sauras :
>
> - Comprendre le fonctionnement de `reduce()`
> - Additionner des valeurs
> - Transformer un tableau en une seule valeur
> - Construire des objets
> - Regrouper des données
> - Compter des occurrences
> - Aplatir des tableaux
> - Les erreurs fréquentes
> - Les bonnes pratiques

---

# Sommaire

- Introduction
- Pourquoi utiliser reduce()
- Syntaxe
- Fonctionnement
- Les paramètres
- Les accumulateurs
- Addition
- Multiplication
- Maximum / Minimum
- Construire un objet
- Group By
- Comptage
- Suppression des doublons
- Flat
- Map avec reduce
- Filter avec reduce
- Cas réels
- Les erreurs fréquentes
- Bonnes pratiques

---

# 1. Introduction

Contrairement à `map()` ou `filter()`, `reduce()` ne retourne pas forcément un tableau.

Il permet de **réduire** un tableau entier en une seule valeur.

Cette valeur peut être :

- un nombre
- une chaîne
- un objet
- un tableau
- un Map
- un Set
- n'importe quel type JavaScript

Exemple

```javascript
const nombres = [1,2,3,4];

const somme = nombres.reduce(

    (acc, nombre) => acc + nombre,

    0

);

console.log(somme);
```

Résultat

```
10
```

---

# 2. Pourquoi utiliser reduce()

`reduce()` est utilisé lorsqu'on souhaite parcourir un tableau une seule fois afin de produire un résultat final.

Exemples :

- somme
- moyenne
- prix total
- regroupement
- statistiques
- dictionnaire
- indexation
- suppression de doublons
- fusion d'objets

---

# 3. Syntaxe

```javascript
tableau.reduce(

    (accumulateur, element) => {

        return nouvelAccumulateur;

    },

    valeurInitiale

);
```

---

# 4. Fonctionnement

Prenons :

```javascript
[1,2,3]
```

avec

```javascript
acc + valeur
```

Au départ

```
acc = 0
```

Puis

```
0 + 1 = 1
```

Puis

```
1 + 2 = 3
```

Puis

```
3 + 3 = 6
```

Résultat

```
6
```

---

# 5. Les paramètres

```javascript
tableau.reduce(

    (acc, element, index, array)=>{

    },

    valeurInitiale

);
```

---

## acc

L'accumulateur.

Il contient le résultat intermédiaire.

---

## element

Élément courant.

---

## index

Indice courant.

---

## array

Le tableau complet.

---

## valeurInitiale

Valeur de départ.

Toujours conseillé de la préciser.

---

# 6. Somme

```javascript
const somme = nombres.reduce(

    (acc,nombre)=>acc+nombre,

    0

);
```

---

# 7. Produit

```javascript
const produit = nombres.reduce(

    (acc,nombre)=>acc*nombre,

    1

);
```

---

# 8. Moyenne

```javascript
const moyenne =

    nombres.reduce(

        (acc,n)=>acc+n,

        0

    )

    / nombres.length;
```

---

# 9. Maximum

```javascript
const max = nombres.reduce(

    (acc,n)=>Math.max(acc,n),

    nombres[0]

);
```

---

# 10. Minimum

```javascript
const min = nombres.reduce(

    (acc,n)=>Math.min(acc,n),

    nombres[0]

);
```

---

# 11. Concaténer des chaînes

```javascript
const mots = [

    "Bonjour",

    "tout",

    "le",

    "monde"

];

const phrase = mots.reduce(

    (acc,mot)=>acc+" "+mot

);
```

Résultat

```
Bonjour tout le monde
```

---

# 12. Transformer en objet

```javascript
const users = [

    {
        id:1,
        nom:"Alice"
    },

    {
        id:2,
        nom:"Bob"
    }

];
```

```javascript
const objet = users.reduce(

    (acc,user)=>{

        acc[user.id]=user;

        return acc;

    },

    {}

);
```

Résultat

```javascript
{

    1:{...},

    2:{...}

}
```

---

# 13. Compter les occurrences

```javascript
const lettres = [

    "A",

    "B",

    "A",

    "C",

    "B",

    "A"

];

const compteur = lettres.reduce(

    (acc,lettre)=>{

        acc[lettre]=(acc[lettre]||0)+1;

        return acc;

    },

    {}

);
```

Résultat

```javascript
{

    A:3,

    B:2,

    C:1

}
```

---

# 14. Group By

```javascript
const users = [

    {

        nom:"Alice",

        ville:"Paris"

    },

    {

        nom:"Bob",

        ville:"Paris"

    },

    {

        nom:"Charlie",

        ville:"Londres"

    }

];
```

```javascript
const groupes = users.reduce(

    (acc,user)=>{

        if(!acc[user.ville]){

            acc[user.ville]=[];

        }

        acc[user.ville].push(user);

        return acc;

    },

    {}

);
```

Résultat

```javascript
{

    Paris:[...],

    Londres:[...]

}
```

---

# 15. Supprimer les doublons

```javascript
const uniques = nombres.reduce(

    (acc,n)=>{

        if(!acc.includes(n)){

            acc.push(n);

        }

        return acc;

    },

    []

);
```

---

# 16. Aplatir un tableau

```javascript
const tableau = [

    [1,2],

    [3,4],

    [5,6]

];
```

```javascript
const resultat = tableau.reduce(

    (acc,ligne)=>acc.concat(ligne),

    []

);
```

Résultat

```javascript
[1,2,3,4,5,6]
```

---

# 17. Recréer map()

```javascript
const resultat = nombres.reduce(

    (acc,n)=>{

        acc.push(n*2);

        return acc;

    },

    []

);
```

Equivalent à

```javascript
nombres.map(n=>n*2);
```

---

# 18. Recréer filter()

```javascript
const resultat = nombres.reduce(

    (acc,n)=>{

        if(n>5){

            acc.push(n);

        }

        return acc;

    },

    []

);
```

Equivalent à

```javascript
nombres.filter(

    n=>n>5

);
```

---

# 19. Somme d'un panier

```javascript
const panier = [

    {

        produit:"PC",

        prix:1500

    },

    {

        produit:"Souris",

        prix:40

    }

];
```

```javascript
const total = panier.reduce(

    (acc,item)=>

        acc+item.prix,

    0

);
```

Résultat

```
1540
```

---

# 20. Calcul d'une masse salariale

```javascript
const masse = employes.reduce(

    (acc,e)=>

        acc+e.salaire,

    0

);
```

---

# 21. Nombre d'utilisateurs actifs

```javascript
const actifs = users.reduce(

    (acc,user)=>

        user.actif

            ? acc+1

            : acc,

    0

);
```

---

# 22. Les erreurs fréquentes

## Oublier le return

Mauvais

```javascript
reduce((acc,n)=>{

    acc+n;

},0)
```

Retour

```
undefined
```

---

Correct

```javascript
reduce((acc,n)=>{

    return acc+n;

},0)
```

---

## Oublier la valeur initiale

```javascript
reduce((acc,n)=>acc+n)
```

Fonctionne parfois mais peut provoquer des erreurs sur un tableau vide.

Toujours préférer

```javascript
reduce(

    (acc,n)=>acc+n,

    0

);
```

---

## Modifier directement les objets

Toujours créer une copie lorsque nécessaire.

---

# 23. Cas d'utilisation réels

## Prix total

```javascript
const total = commandes.reduce(

    (acc,c)=>

        acc+c.prix,

    0

);
```

---

## Total des heures

```javascript
const heures = employes.reduce(

    (acc,e)=>

        acc+e.heures,

    0

);
```

---

## Indexer des produits

```javascript
const index = produits.reduce(

    (acc,p)=>{

        acc[p.id]=p;

        return acc;

    },

    {}

);
```

---

## Construire une liste d'IDs

```javascript
const ids = users.reduce(

    (acc,user)=>{

        acc.push(user.id);

        return acc;

    },

    []

);
```

---

## Grouper par statut

```javascript
const tickets = data.reduce(

    (acc,ticket)=>{

        if(!acc[ticket.status]){

            acc[ticket.status]=[];

        }

        acc[ticket.status].push(ticket);

        return acc;

    },

    {}

);
```

---

# 24. Comparaison avec les autres méthodes

| Méthode | Retour | Utilisation |
|----------|---------|-------------|
| map() | Tableau | Transformer |
| filter() | Tableau | Sélectionner |
| find() | Objet | Premier élément |
| some() | Booléen | Au moins un |
| every() | Booléen | Tous |
| reduce() | N'importe quel type | Agréger des données |

---

# 25. Quand utiliser reduce()

Utiliser `reduce()` lorsque tu veux :

- calculer une somme
- calculer une moyenne
- calculer un minimum ou un maximum
- construire un objet
- créer un dictionnaire
- regrouper des données (`groupBy`)
- compter des occurrences
- supprimer des doublons
- aplatir des tableaux
- transformer un tableau en une seule valeur

---

# Bonnes pratiques

✅ Toujours fournir une valeur initiale (`0`, `[]`, `{}`, etc.).

✅ Donner un nom explicite à l'accumulateur (`total`, `resultat`, `groupes`, `compteur`, etc.).

✅ Préférer `map()` ou `filter()` lorsqu'ils suffisent ; `reduce()` est plus puissant mais aussi moins lisible.

✅ Éviter les callbacks trop complexes. Si la logique devient importante, extraire le traitement dans une fonction dédiée.

✅ Utiliser `reduce()` lorsqu'un seul parcours du tableau permet d'obtenir le résultat souhaité, afin d'éviter plusieurs itérations inutiles.

---

# Astuce : Le rôle de l'accumulateur

L'accumulateur peut être de n'importe quel type :

| Valeur initiale | Résultat final |
|-----------------|----------------|
| `0` | Somme, moyenne, compteur |
| `1` | Produit |
| `[]` | Nouveau tableau |
| `{}` | Objet ou dictionnaire |
| `new Map()` | Collection `Map` |
| `new Set()` | Ensemble de valeurs uniques |

C'est la **valeur initiale** qui détermine souvent le type du résultat produit par `reduce()`.