# Guide Complet - Créer un Pop-up (Modal) avec Vue.js

## Sommaire

- Pourquoi utiliser un pop-up ?
- Structure recommandée
- Exemple simple
- Créer un composant Modal réutilisable
- Utilisation du composant
- Envoyer des données au popup
- Retourner des données au parent
- Popup de confirmation
- Popup avec formulaire
- Fermer avec la touche Échap
- Fermer en cliquant à l'extérieur
- Bonnes pratiques

---

# Pourquoi utiliser un Pop-up ?

Un popup (ou Modal) permet de :

- confirmer une action
- afficher des détails
- modifier une donnée
- créer un élément
- afficher une image
- afficher une erreur
- etc.

Exemple :

```
+----------------------------+
|      Modifier Employé      |
|----------------------------|
| Nom : ____________         |
| Age : ____________         |
|                            |
|   Annuler    Enregistrer   |
+----------------------------+
```

---

# Structure recommandée

```
src/

components/
    BaseModal.vue

views/
    EmployeeView.vue
```

Le popup est un composant indépendant.

---

# Exemple simple

## Template

```vue
<template>

<button @click="showPopup = true">
    Ouvrir
</button>

<div v-if="showPopup" class="modal">

    <div class="modal-content">

        <h2>Mon popup</h2>

        <p>Bonjour !</p>

        <button @click="showPopup = false">
            Fermer
        </button>

    </div>

</div>

</template>
```

## Script

```vue
<script setup>

import { ref } from "vue"

const showPopup = ref(false)

</script>
```

## CSS

```css
.modal{

    position:fixed;

    top:0;
    left:0;

    width:100%;
    height:100%;

    background:rgba(0,0,0,.5);

    display:flex;

    justify-content:center;
    align-items:center;

}

.modal-content{

    background:white;

    padding:20px;

    border-radius:8px;

    width:400px;

}
```

---

# Créer un composant Modal réutilisable

## BaseModal.vue

```vue
<template>

<div
    v-if="modelValue"
    class="overlay"
    @click.self="close"
>

    <div class="modal">

        <slot></slot>

    </div>

</div>

</template>

<script setup>

const props = defineProps({

    modelValue:Boolean

})

const emit = defineEmits([
    "update:modelValue"
])

function close(){

    emit("update:modelValue",false)

}

</script>

<style scoped>

.overlay{

    position:fixed;

    top:0;
    left:0;

    width:100%;
    height:100%;

    display:flex;

    justify-content:center;
    align-items:center;

    background:rgba(0,0,0,.4);

}

.modal{

    background:white;

    border-radius:8px;

    padding:20px;

    min-width:400px;

}

</style>
```

---

# Utiliser le composant

```vue
<template>

<button @click="showModal = true">

    Ajouter

</button>

<BaseModal v-model="showModal">

    <h2>Créer un employé</h2>

    <button @click="showModal=false">

        Fermer

    </button>

</BaseModal>

</template>

<script setup>

import { ref } from "vue"
import BaseModal from "@/components/BaseModal.vue"

const showModal = ref(false)

</script>
```

---

# Envoyer des données au popup

Parent :

```vue
<BaseModal v-model="showModal">

    <h2>{{ employee.firstname }}</h2>

    <p>{{ employee.lastname }}</p>

</BaseModal>
```

```vue
<script setup>

const employee = {

    firstname:"John",

    lastname:"Doe"

}

</script>
```

---

# Popup avec Props

## BaseModal.vue

```vue
<script setup>

defineProps({

    title:String

})

</script>
```

Puis

```vue
<BaseModal
    v-model="showModal"
    title="Ajouter un employé"
>

</BaseModal>
```

Utilisation :

```vue
<h2>{{ title }}</h2>
```

---

# Retourner des données au parent

## Popup

```vue
<script setup>

const emit = defineEmits([
    "save"
])

function save(){

    emit("save")

}

</script>
```

Parent

```vue
<BaseModal
    v-model="showModal"
    @save="saveEmployee"
/>
```

```vue
function saveEmployee(){

    console.log("Sauvegarde")

}
```

---

# Popup de confirmation

```vue
<BaseModal
    v-model="showModal"
>

<h2>

Supprimer ?

</h2>

<p>

Cette action est irréversible.

</p>

<button
    @click="showModal=false"
>

Annuler

</button>

<button
    @click="deleteEmployee"
>

Supprimer

</button>

</BaseModal>
```

---

# Popup avec formulaire

```vue
<BaseModal
    v-model="showModal"
>

<h2>

Nouvel employé

</h2>

<input
    v-model="firstname"
    placeholder="Prénom"
/>

<input
    v-model="lastname"
    placeholder="Nom"
/>

<button
    @click="save"
>

Enregistrer

</button>

</BaseModal>
```

```vue
<script setup>

import { ref } from "vue"

const firstname = ref("")
const lastname = ref("")

function save(){

    console.log(firstname.value)

}

</script>
```

---

# Fermer avec la touche Échap

```vue
<script setup>

import { onMounted,onUnmounted } from "vue"

const emit = defineEmits([
    "update:modelValue"
])

function handleKey(event){

    if(event.key==="Escape"){

        emit("update:modelValue",false)

    }

}

onMounted(()=>{

    window.addEventListener("keydown",handleKey)

})

onUnmounted(()=>{

    window.removeEventListener("keydown",handleKey)

})

</script>
```

---

# Fermer en cliquant à l'extérieur

Très simple :

```vue
<div
    class="overlay"
    @click.self="close"
>
```

Le `.self` signifie que seul le clic sur le fond déclenche la fermeture.

---

# Bonnes pratiques

Toujours :

✅ créer un composant Modal

✅ utiliser `v-model`

✅ utiliser `<slot>` pour le contenu

✅ utiliser `defineEmits`

✅ utiliser `defineProps`

✅ fermer avec Échap

✅ fermer en cliquant à l'extérieur

✅ séparer le CSS du composant

---

# Exemple complet prêt à copier-coller

## Parent

```vue
<template>

<button @click="showModal=true">

Ajouter

</button>

<BaseModal
    v-model="showModal"
>

<h2>

Ajouter un employé

</h2>

<input
    v-model="name"
    placeholder="Nom"
/>

<br><br>

<button @click="showModal=false">

Annuler

</button>

<button @click="save">

Enregistrer

</button>

</BaseModal>

</template>

<script setup>

import { ref } from "vue"
import BaseModal from "@/components/BaseModal.vue"

const showModal = ref(false)

const name = ref("")

function save(){

    console.log(name.value)

    showModal.value=false

}

</script>
```

---

# Résumé

Le meilleur pattern est :

```
Parent
    │
    │
    ▼
BaseModal
    │
    ▼
Slot (contenu libre)
```

Ainsi, le composant Modal reste entièrement réutilisable pour :

- Ajouter
- Modifier
- Supprimer
- Voir les détails
- Afficher une erreur
- Afficher une confirmation
- Formulaire
- Images
- Messages personnalisés

C'est l'approche la plus utilisée dans les projets Vue.js professionnels.