# Fonctions utilitaires avancées pour manipuler les dates en JavaScript

> Ce document regroupe des fonctions utilitaires très utilisées dans les applications métier (ERP, CRM, RH, Comptabilité, Gestion commerciale, Planning, Dashboard, etc.).
>
> Toutes les fonctions sont indépendantes et peuvent être copiées directement dans un projet.

---

# Sommaire

- Détection de jours particuliers
- Comparaison de périodes
- Début / Fin de périodes
- Calculs métier
- Listes de dates
- Calendriers
- Fonctions RH
- Fonctions de reporting
- Fonctions de dashboard
- Fonctions de validation

---

# 1. Vérifier si une date est un week-end

```javascript
function isWeekend(date){

    const day = date.getDay();

    return day === 0 || day === 6;

}
```

Exemple

```javascript
isWeekend(new Date());
```

---

# 2. Vérifier si c'est un jour ouvré

```javascript
function isWorkingDay(date){

    return !isWeekend(date);

}
```

---

# 3. Vérifier si deux dates sont dans le même mois

```javascript
function isSameMonth(date1, date2){

    return (

        date1.getMonth() === date2.getMonth()

        &&

        date1.getFullYear() === date2.getFullYear()

    );

}
```

---

# 4. Vérifier si deux dates sont dans la même année

```javascript
function isSameYear(date1,date2){

    return date1.getFullYear() === date2.getFullYear();

}
```

---

# 5. Vérifier si une date est comprise entre deux dates

```javascript
function isBetween(date, start, end){

    return date >= start && date <= end;

}
```

---

# 6. Début de semaine

(Lundi)

```javascript
function startOfWeek(date){

    const copy = new Date(date);

    const day = copy.getDay();

    const diff = day === 0 ? -6 : 1 - day;

    copy.setDate(copy.getDate() + diff);

    copy.setHours(0,0,0,0);

    return copy;

}
```

---

# 7. Fin de semaine

(Dimanche)

```javascript
function endOfWeek(date){

    const copy = startOfWeek(date);

    copy.setDate(copy.getDate()+6);

    copy.setHours(23,59,59,999);

    return copy;

}
```

---

# 8. Début du trimestre

```javascript
function startOfQuarter(date){

    const quarter = Math.floor(date.getMonth()/3);

    return new Date(

        date.getFullYear(),

        quarter * 3,

        1

    );

}
```

---

# 9. Fin du trimestre

```javascript
function endOfQuarter(date){

    const quarter = Math.floor(date.getMonth()/3);

    return new Date(

        date.getFullYear(),

        quarter * 3 + 3,

        0,

        23,

        59,

        59,

        999

    );

}
```

---

# 10. Nombre de jours dans un mois

```javascript
function daysInMonth(date){

    return new Date(

        date.getFullYear(),

        date.getMonth()+1,

        0

    ).getDate();

}
```

---

# 11. Vérifier une année bissextile

```javascript
function isLeapYear(year){

    return (

        year % 4 === 0

        &&

        (year % 100 !== 0 || year % 400 === 0)

    );

}
```

---

# 12. Nombre de jours restants dans l'année

```javascript
function remainingDaysOfYear(date){

    const end = new Date(

        date.getFullYear(),

        11,

        31

    );

    return Math.ceil(

        (end-date)/(1000*60*60*24)

    );

}
```

---

# 13. Calculer l'âge

```javascript
function getAge(birthDate){

    const today = new Date();

    let age =

        today.getFullYear()

        -

        birthDate.getFullYear();

    const m =

        today.getMonth()

        -

        birthDate.getMonth();

    if(

        m < 0 ||

        (m===0 && today.getDate()<birthDate.getDate())

    ){

        age--;

    }

    return age;

}
```

---

# 14. Nombre de mois entre deux dates

```javascript
function monthsBetween(date1,date2){

    return (

        (date2.getFullYear()-date1.getFullYear())*12

        +

        date2.getMonth()

        -

        date1.getMonth()

    );

}
```

---

# 15. Nombre d'années entre deux dates

```javascript
function yearsBetween(date1,date2){

    return date2.getFullYear()-date1.getFullYear();

}
```

---

# 16. Générer tous les jours entre deux dates

```javascript
function getDatesBetween(start,end){

    const dates=[];

    let current = new Date(start);

    while(current<=end){

        dates.push(new Date(current));

        current.setDate(current.getDate()+1);

    }

    return dates;

}
```

---

# 17. Générer toutes les semaines d'un mois

```javascript
function getWeeksOfMonth(date){

    const semaines=[];

    let current=startOfWeek(

        new Date(

            date.getFullYear(),

            date.getMonth(),

            1

        )

    );

    while(

        current.getMonth()

        <=

        date.getMonth()

    ){

        semaines.push(new Date(current));

        current.setDate(current.getDate()+7);

    }

    return semaines;

}
```

---

# 18. Générer tous les mois d'une année

```javascript
function getMonthsOfYear(year){

    return Array.from(

        {length:12},

        (_,i)=>new Date(year,i,1)

    );

}
```

---

# 19. Trier un tableau de dates

```javascript
dates.sort(

    (a,b)=>a-b

);
```

---

Ordre décroissant

```javascript
dates.sort(

    (a,b)=>b-a

);
```

---

# 20. Obtenir la date la plus ancienne

```javascript
function minDate(dates){

    return new Date(

        Math.min(

            ...dates.map(

                d=>d.getTime()

            )

        )

    );

}
```

---

# 21. Obtenir la date la plus récente

```javascript
function maxDate(dates){

    return new Date(

        Math.max(

            ...dates.map(

                d=>d.getTime()

            )

        )

    );

}
```

---

# 22. Regrouper des dates par année

```javascript
function groupByYear(dates){

    return dates.reduce(

        (acc,date)=>{

            const year=date.getFullYear();

            if(!acc[year]){

                acc[year]=[];

            }

            acc[year].push(date);

            return acc;

        },

        {}

    );

}
```

---

# 23. Regrouper par mois

```javascript
function groupByMonth(dates){

    return dates.reduce(

        (acc,date)=>{

            const key=

                date.getFullYear()

                +

                "-"

                +

                (date.getMonth()+1);

            if(!acc[key]){

                acc[key]=[];

            }

            acc[key].push(date);

            return acc;

        },

        {}

    );

}
```

---

# 24. Compter les événements par mois

```javascript
function countByMonth(dates){

    return dates.reduce(

        (acc,date)=>{

            const month=date.getMonth()+1;

            acc[month]=(acc[month]||0)+1;

            return acc;

        },

        {}

    );

}
```

---

# 25. Trouver les dates futures

```javascript
function futureDates(dates){

    const today = new Date();

    return dates.filter(

        d=>d>today

    );

}
```

---

# 26. Trouver les dates passées

```javascript
function pastDates(dates){

    const today = new Date();

    return dates.filter(

        d=>d<today

    );

}
```

---

# 27. Trier des objets par date

```javascript
commandes.sort(

    (a,b)=>

        new Date(a.date)

        -

        new Date(b.date)

);
```

---

# 28. Filtrer les événements de cette semaine

```javascript
function eventsThisWeek(events){

    const start=startOfWeek(new Date());

    const end=endOfWeek(new Date());

    return events.filter(

        e=>e.date>=start && e.date<=end

    );

}
```

---

# 29. Filtrer les événements de ce mois

```javascript
function eventsThisMonth(events){

    const now=new Date();

    return events.filter(

        e=>

            e.date.getMonth()===now.getMonth()

            &&

            e.date.getFullYear()===now.getFullYear()

    );

}
```

---

# 30. Détecter une échéance proche

Exemple : moins de 7 jours.

```javascript
function isDeadlineNear(date){

    const today=new Date();

    const diff=

        (date-today)/(1000*60*60*24);

    return diff<=7 && diff>=0;

}
```

---

# 31. Vérifier si une date est un jour férié

Exemple avec une liste de jours fériés.

```javascript
function isHoliday(date, holidays){

    return holidays.some(

        h=>

            h.getDate()===date.getDate()

            &&

            h.getMonth()===date.getMonth()

            &&

            h.getFullYear()===date.getFullYear()

    );

}
```

---

# 32. Calculer le prochain jour ouvré

```javascript
function nextWorkingDay(date){

    const copy=new Date(date);

    do{

        copy.setDate(copy.getDate()+1);

    }

    while(isWeekend(copy));

    return copy;

}
```

---

# 33. Calculer le nombre de jours ouvrés entre deux dates

```javascript
function workingDaysBetween(start,end){

    let count=0;

    let current=new Date(start);

    while(current<=end){

        if(!isWeekend(current)){

            count++;

        }

        current.setDate(

            current.getDate()+1

        );

    }

    return count;

}
```

---

# 34. Générer les 12 prochains mois

```javascript
function next12Months(){

    const now=new Date();

    return Array.from(

        {length:12},

        (_,i)=>

            new Date(

                now.getFullYear(),

                now.getMonth()+i,

                1

            )

    );

}
```

---

# 35. Obtenir le trimestre d'une date

```javascript
function getQuarter(date){

    return Math.floor(

        date.getMonth()/3

    )+1;

}
```

---

# Cas d'utilisation métier

Ces fonctions sont très utilisées dans :

## Ressources Humaines

- Calcul de l'ancienneté
- Calcul de l'âge
- Calcul des jours travaillés
- Gestion des congés
- Gestion des jours fériés

---

## Comptabilité

- Clôture mensuelle
- Clôture trimestrielle
- Clôture annuelle
- Calcul des échéances

---

## ERP

- Date de livraison
- Date de facture
- Date de paiement
- Date d'expiration
- Contrats

---

## Dashboard

- Nombre de ventes par mois
- Nombre de tickets par semaine
- Évolution annuelle
- Comparaison mensuelle

---

## CRM

- Dernière connexion
- Dernière commande
- Relances automatiques
- Alertes d'expiration

---

# Bonnes pratiques

✅ Toujours manipuler des objets `Date` plutôt que des chaînes de caractères lors des calculs.

✅ Créer une copie (`new Date(date)`) avant de modifier une date pour éviter les effets de bord.

✅ Centraliser ces fonctions dans un fichier utilitaire (`dateUtils.js` ou `dateUtils.ts`).

✅ Réutiliser ces fonctions dans toute l'application pour garantir des calculs cohérents.

✅ Pour les applications métier (ERP, RH, Comptabilité, Gestion commerciale), prévoir des fonctions supplémentaires tenant compte des jours fériés, des fuseaux horaires et des calendriers de travail spécifiques.