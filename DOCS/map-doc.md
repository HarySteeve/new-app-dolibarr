# Guide complet de `Array.map()` en JavaScript

> Ce document explique en détail la méthode `map()` en JavaScript.
>
> À la fin de ce guide, tu sauras :
>
> - Comprendre le fonctionnement de `map()`
> - Transformer des tableaux
> - Modifier des objets sans les altérer
> - Créer de nouveaux objets
> - Combiner `map()` avec d'autres méthodes
> - Les erreurs fréquentes
> - Les bonnes pratiques

---

# Sommaire

- Introduction
- Syntaxe
- Fonctionnement
- Valeur de retour
- Les paramètres du callback
- Transformer des nombres
- Transformer des chaînes
- Transformer des objets
- Ajouter des propriétés
- Supprimer des propriétés
- Map imbriqués
- Combinaison avec filter()
- Combinaison avec find()
- Combinaison avec reduce()
- Les erreurs fréquentes
- Bonnes pratiques
- Cas d'utilisation réels

---

# 1. Introduction

`map()` permet de transformer **chaque élément** d'un tableau.

Contrairement à `filter()`, il ne supprime aucun élément.

Il retourne toujours un nouveau tableau ayant exactement la même taille.

Exemple

```javascript
const nombres = [1,2,3];

const resultat = nombres.map(
    nombre => nombre * 2
);

console.log(resultat);
```

Résultat

```text
[2,4,6]
```

---

# 2. Syntaxe

```javascript
tableau.map(callback)
```

ou

```javascript
tableau.map((element) => {
    return nouvelElement;
});
```

---

# 3. Fonctionnement

Pour chaque élément :

```
élément

↓

transformation

↓

nouvelle valeur

↓

ajout dans le nouveau tableau
```

Exemple

```javascript
[1,2,3]

↓

x2

↓

[2,4,6]
```

---

# 4. Valeur de retour

Retourne toujours

- un nouveau tableau

Le tableau original n'est jamais modifié.

---

# 5. Les paramètres du callback

```javascript
tableau.map(

    (element, index, tableau) => {

    }

);
```

---

## element

Élément courant.

```javascript
const fruits = [

    "Pomme",
    "Banane"

];

fruits.map(fruit => fruit.toUpperCase());
```

---

## index

Position de l'élément.

```javascript
fruits.map((fruit, index) => {

    console.log(index);

});
```

Résultat

```
0
1
```

---

## tableau

Le tableau complet.

```javascript
fruits.map((fruit,index,array)=>{

    console.log(array);

});
```

---

# 6. Transformer des nombres

Multiplier

```javascript
const resultat = nombres.map(

    n => n * 10

);
```

---

Additionner

```javascript
nombres.map(

    n => n + 5

);
```

---

Carré

```javascript
nombres.map(

    n => n ** 2

);
```

---

Racine carrée

```javascript
nombres.map(

    n => Math.sqrt(n)

);
```

---

Valeur absolue

```javascript
nombres.map(

    n => Math.abs(n)

);
```

---

# 7. Transformer des chaînes

Majuscule

```javascript
fruits.map(

    fruit => fruit.toUpperCase()

);
```

---

Minuscule

```javascript
fruits.map(

    fruit => fruit.toLowerCase()

);
```

---

Longueur

```javascript
fruits.map(

    fruit => fruit.length

);
```

---

Ajouter du texte

```javascript
fruits.map(

    fruit => "Fruit : " + fruit

);
```

---

Template String

```javascript
fruits.map(

    fruit => `Le fruit est ${fruit}`

);
```

---

# 8. Transformer des objets

```javascript
const users = [

    {
        id:1,
        nom:"Alice",
        age:20
    },

    {
        id:2,
        nom:"Bob",
        age:35
    }

];
```

---

Extraire une propriété

```javascript
const noms = users.map(

    user => user.nom

);
```

Résultat

```javascript
[
    "Alice",
    "Bob"
]
```

---

Extraire les âges

```javascript
users.map(

    user => user.age

);
```

---

Créer un nouvel objet

```javascript
users.map(user => {

    return {

        id:user.id,

        nom:user.nom

    };

});
```

---

# 9. Ajouter une propriété

```javascript
const resultat = users.map(user => {

    return {

        ...user,

        actif:true

    };

});
```

Résultat

```javascript
[
    {
        id:1,
        nom:"Alice",
        age:20,
        actif:true
    }
]
```

---

# 10. Modifier une propriété

```javascript
const resultat = users.map(user => {

    return {

        ...user,

        age:user.age + 1

    };

});
```

---

# 11. Supprimer une propriété

```javascript
users.map(user => {

    return {

        nom:user.nom

    };

});
```

---

Avec destructuring

```javascript
users.map(({age, ...reste}) => reste);
```

---

# 12. Utiliser l'index

Numéroter une liste

```javascript
const resultat = fruits.map(

    (fruit,index)=>{

        return {

            id:index+1,

            nom:fruit

        };

    }

);
```

---

# 13. map() imbriqué

```javascript
const tableau = [

    [1,2],

    [3,4]

];

const resultat = tableau.map(

    ligne =>

        ligne.map(

            nombre => nombre * 2

        )

);
```

Résultat

```javascript
[
    [2,4],
    [6,8]
]
```

---

# 14. Combinaison avec filter()

```javascript
const noms = users

    .filter(

        user => user.age >= 18

    )

    .map(

        user => user.nom

    );
```

---

# 15. Combinaison avec find()

```javascript
const utilisateur = users.find(

    user => user.id === 1

);

const nom = utilisateur?.nom;
```

---

# 16. Combinaison avec reduce()

Somme des âges

```javascript
const somme = users

    .map(

        user => user.age

    )

    .reduce(

        (a,b)=>a+b,

        0

    );
```

---

# 17. Combinaison avec sort()

```javascript
users

    .map(

        user => user.nom

    )

    .sort();
```

---

# 18. Les erreurs fréquentes

## Oublier le return

Mauvais

```javascript
users.map(user=>{

    user.nom;

});
```

Résultat

```javascript
[
    undefined,
    undefined
]
```

---

Correct

```javascript
users.map(user=>{

    return user.nom;

});
```

ou

```javascript
users.map(

    user => user.nom

);
```

---

## Modifier directement les objets

Mauvais

```javascript
users.map(user=>{

    user.age++;

    return user;

});
```

Cela modifie le tableau original.

---

Correct

```javascript
users.map(user=>{

    return {

        ...user,

        age:user.age+1

    };

});
```

---

## Confondre map() et filter()

```
map()

↓

transforme
```

```
filter()

↓

sélectionne
```

---

## Confondre map() et forEach()

```
map()

↓

retourne un tableau
```

```
forEach()

↓

ne retourne rien
```

---

# 19. Performance

Complexité

```
O(n)
```

Un seul parcours du tableau.

---

# 20. Cas d'utilisation réels

## Liste de noms

```javascript
const noms = users.map(

    user => user.nom

);
```

---

## Convertir en DTO

```javascript
const dto = users.map(user=>{

    return{

        id:user.id,

        nom:user.nom

    };

});
```

---

## Préparer un tableau pour un Select Vue

```javascript
const options = users.map(user=>{

    return{

        label:user.nom,

        value:user.id

    };

});
```

---

## Ajouter une URL d'image

```javascript
const resultat = users.map(user=>{

    return{

        ...user,

        avatar:`/images/${user.id}.png`

    };

});
```

---

## Calculer un prix TTC

```javascript
const produits = articles.map(article=>{

    return{

        ...article,

        prixTTC:article.prixHT * 1.2

    };

});
```

---

## Formatter une date

```javascript
const resultat = commandes.map(cmd=>{

    return{

        ...cmd,

        date:new Date(cmd.date)
            .toLocaleDateString("fr-FR")

    };

});
```

---

## Ajouter un statut

```javascript
const resultat = tickets.map(ticket=>{

    return{

        ...ticket,

        estOuvert:ticket.status==="OPEN"

    };

});
```

---

# 21. Résumé

| Besoin | Méthode |
|---------|----------|
| Transformer chaque élément | `map()` |
| Garder certains éléments | `filter()` |
| Trouver un élément | `find()` |
| Trier | `sort()` |
| Calculer une somme | `reduce()` |
| Vérifier une condition | `some()` / `every()` |
| Parcourir sans retour | `forEach()` |

---

# Bonnes pratiques

✅ Utiliser `map()` uniquement pour transformer des données.

✅ Ne jamais modifier directement les objets du tableau.

✅ Utiliser le **spread operator (`...`)** pour créer un nouvel objet.

✅ Utiliser `map()` avec `filter()` pour des traitements complexes.

✅ Préférer les fonctions fléchées (`=>`) pour les transformations simples.

✅ Donner des noms explicites aux variables (`user`, `ticket`, `product`, `commande`, etc.).

✅ Utiliser `map()` pour préparer les données destinées à l'affichage (Vue.js, React, Angular) ou aux appels API.

---

# Astuce : `map()` vs `filter()` vs `forEach()`

| Méthode | Taille du tableau de sortie | Retour | Usage principal |
|---------|------------------------------|---------|-----------------|
| `map()` | Identique au tableau d'origine | Nouveau tableau | Transformer chaque élément |
| `filter()` | Plus petite, égale ou vide | Nouveau tableau | Conserver certains éléments |
| `forEach()` | Aucune | `undefined` | Exécuter une action sur chaque élément |