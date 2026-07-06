# Manipulation des dates en JavaScript

> Guide complet sur les objets `Date` en JavaScript.
>
> Ce document couvre :
>
> - Création d'une date
> - Lecture des informations
> - Modification
> - Comparaison
> - Calculs
> - Formatage
> - Timestamp
> - Fuseaux horaires
> - Bonnes pratiques
> - Pièges à éviter

---

# Sommaire

- Les objets Date
- Créer une date
- Timestamp
- Lire une date
- Modifier une date
- Comparer des dates
- Calculer une différence
- Ajouter / Retirer du temps
- Vérifier une date
- Formatage
- Dates ISO
- UTC
- Fuseaux horaires
- Les erreurs fréquentes
- Fonctions utilitaires

---

# 1. Les objets Date

Toutes les dates en JavaScript utilisent la classe :

```javascript
const date = new Date();
```

Une date contient :

- année
- mois
- jour
- heure
- minute
- seconde
- millisecondes
- fuseau horaire

---

# 2. Créer une date

## Date actuelle

```javascript
const now = new Date();

console.log(now);
```

---

## Date précise

```javascript
const date = new Date(2026, 6, 5);
```

Résultat

```
05 Juillet 2026
```

Attention :

Le mois commence à **0**

| Valeur | Mois |
|---------|------|
|0|Janvier|
|1|Février|
|2|Mars|
|3|Avril|
|4|Mai|
|5|Juin|
|6|Juillet|
|11|Décembre|

---

## Avec heure

```javascript
const date = new Date(
    2026,
    6,
    5,
    14,
    30,
    45
);
```

---

## Depuis une chaîne

Format ISO recommandé

```javascript
const date = new Date("2026-07-05");
```

ou

```javascript
const date = new Date("2026-07-05T14:30:00");
```

---

## Depuis un timestamp

```javascript
const date = new Date(1783267200000);
```

---

# 3. Timestamp

Nombre de millisecondes depuis le 1 janvier 1970.

Obtenir le timestamp actuel :

```javascript
Date.now();
```

ou

```javascript
new Date().getTime();
```

Exemple

```javascript
const timestamp = Date.now();

console.log(timestamp);
```

---

Créer une date depuis un timestamp

```javascript
const date = new Date(timestamp);
```

---

# 4. Lire les informations

## Année

```javascript
date.getFullYear();
```

---

## Mois

```javascript
date.getMonth();
```

Attention :

Retourne

```
0 -> Janvier
11 -> Décembre
```

Pour obtenir le vrai numéro

```javascript
date.getMonth() + 1;
```

---

## Jour du mois

```javascript
date.getDate();
```

---

## Jour de la semaine

```javascript
date.getDay();
```

Retour

|Valeur|Jour|
|------|----|
|0|Dimanche|
|1|Lundi|
|6|Samedi|

---

## Heure

```javascript
date.getHours();
```

---

## Minutes

```javascript
date.getMinutes();
```

---

## Secondes

```javascript
date.getSeconds();
```

---

## Millisecondes

```javascript
date.getMilliseconds();
```

---

# 5. Modifier une date

Changer l'année

```javascript
date.setFullYear(2030);
```

---

Changer le mois

```javascript
date.setMonth(10);
```

---

Changer le jour

```javascript
date.setDate(20);
```

---

Changer l'heure

```javascript
date.setHours(15);
```

---

Changer les minutes

```javascript
date.setMinutes(45);
```

---

Changer les secondes

```javascript
date.setSeconds(10);
```

---

# 6. Comparer des dates

Deux objets Date ne se comparent pas directement.

Mauvais

```javascript
date1 == date2
```

Toujours faux sauf même référence.

---

Comparer le timestamp

```javascript
date1.getTime() === date2.getTime()
```

---

Avant

```javascript
date1 < date2
```

---

Après

```javascript
date1 > date2
```

---

# 7. Calculer une différence

## En millisecondes

```javascript
const diff = date2 - date1;
```

---

## En secondes

```javascript
const secondes = diff / 1000;
```

---

## Minutes

```javascript
const minutes = diff / (1000 * 60);
```

---

## Heures

```javascript
const heures = diff / (1000 * 60 * 60);
```

---

## Jours

```javascript
const jours = diff / (1000 * 60 * 60 * 24);
```

---

# 8. Ajouter du temps

Ajouter un jour

```javascript
date.setDate(
    date.getDate() + 1
);
```

---

Ajouter une semaine

```javascript
date.setDate(
    date.getDate() + 7
);
```

---

Ajouter un mois

```javascript
date.setMonth(
    date.getMonth() + 1
);
```

---

Ajouter un an

```javascript
date.setFullYear(
    date.getFullYear() + 1
);
```

---

Retirer

```javascript
date.setDate(
    date.getDate() - 5
);
```

---

# 9. Vérifier une date

Date valide

```javascript
!isNaN(date.getTime())
```

---

# 10. Formatage

## ISO

```javascript
date.toISOString();
```

Résultat

```
2026-07-05T08:00:00.000Z
```

---

## Local

```javascript
date.toLocaleDateString();
```

---

## Heure locale

```javascript
date.toLocaleTimeString();
```

---

## Date + Heure

```javascript
date.toLocaleString();
```

---

## Français

```javascript
date.toLocaleDateString(
    "fr-FR"
);
```

Résultat

```
05/07/2026
```

---

## Anglais

```javascript
date.toLocaleDateString(
    "en-US"
);
```

Résultat

```
7/5/2026
```

---

## Personnaliser

```javascript
date.toLocaleDateString(
    "fr-FR",
    {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }
);
```

Résultat

```
dimanche 5 juillet 2026
```

---

# 11. UTC

Lire

```javascript
date.getUTCFullYear();
date.getUTCMonth();
date.getUTCDate();
date.getUTCHours();
```

Modifier

```javascript
date.setUTCDate(15);
```

---

# 12. Copier une date

Mauvais

```javascript
const d2 = d1;
```

Les deux variables pointent vers le même objet.

---

Bon

```javascript
const d2 = new Date(d1);
```

---

# 13. Premier jour du mois

```javascript
const first = new Date(
    date.getFullYear(),
    date.getMonth(),
    1
);
```

---

# 14. Dernier jour du mois

```javascript
const last = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
);
```

---

# 15. Premier jour de l'année

```javascript
new Date(
    date.getFullYear(),
    0,
    1
);
```

---

# 16. Dernier jour de l'année

```javascript
new Date(
    date.getFullYear(),
    11,
    31
);
```

---

# 17. Les erreurs fréquentes

## Erreur n°1

Le mois commence à 0

```javascript
new Date(2026,0,1)
```

=

```
1 janvier
```

---

## Erreur n°2

Comparer directement deux objets

```javascript
date1 == date2
```

Utiliser

```javascript
date1.getTime()
```

---

## Erreur n°3

Modifier une date sans la copier

```javascript
const d2 = d1;
```

---

## Erreur n°4

Parser des formats non standards

Mauvais

```javascript
new Date("05/07/2026");
```

Selon le navigateur le résultat peut changer.

Préférer

```javascript
new Date("2026-07-05");
```

---

# 18. Fonctions utilitaires

## Aujourd'hui

```javascript
function today() {
    return new Date();
}
```

---

## Ajouter des jours

```javascript
function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}
```

---

## Retirer des jours

```javascript
function subDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() - days);
    return copy;
}
```

---

## Comparer deux dates

```javascript
function sameDate(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}
```

---

## Nombre de jours entre deux dates

```javascript
function daysBetween(a, b) {
    const diff = Math.abs(b - a);

    return Math.floor(
        diff / (1000 * 60 * 60 * 24)
    );
}
```

---

## Début de journée

```javascript
function startOfDay(date) {
    const copy = new Date(date);

    copy.setHours(0,0,0,0);

    return copy;
}
```

---

## Fin de journée

```javascript
function endOfDay(date) {
    const copy = new Date(date);

    copy.setHours(23,59,59,999);

    return copy;
}
```

---

## Vérifier si aujourd'hui

```javascript
function isToday(date) {
    return sameDate(date, new Date());
}
```

---

## Vérifier si une date est passée

```javascript
function isPast(date) {
    return date < new Date();
}
```

---

## Vérifier si une date est future

```javascript
function isFuture(date) {
    return date > new Date();
}
```

---

# Bonnes pratiques

✅ Utiliser toujours le format ISO (`YYYY-MM-DD`) pour créer des dates.

✅ Copier une date avant de la modifier.

✅ Comparer les timestamps (`getTime()`).

✅ Utiliser `toLocaleDateString()` pour l'affichage.

✅ Utiliser `Date.now()` pour obtenir le timestamp courant.

✅ Éviter de parser des dates ambiguës comme `01/02/2026`.

✅ Toujours garder en tête que les mois commencent à 0.
