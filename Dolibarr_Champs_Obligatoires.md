# Guide des Champs Obligatoires et Indispensables - Dolibarr v23+

Ce document récapitule les champs essentiels à renseigner dans Dolibarr v23 et versions supérieures pour la gestion des produits, des entrepôts, des ressources humaines (GRH), des congés et des notes de frais.

---

## 1. Gestion des Produits (`product`)
Pour qu'un produit soit correctement créé et exploitable (notamment d'après la structure JSON Dolibarr), les champs suivants doivent impérativement être complétés :

| Champ JSON | Libellé Dolibarr | Description / Rôle |
| :--- | :--- | :--- |
| **`ref`** | Référence | Identifiant unique et obligatoire du produit (ex: `"PDT1"`). |
| **`label`** | Libellé | Nom commercial ou désignation du produit (ex: `"Produit 1"`). |
| **`type`** | Type | `"0"` pour un produit physique, `"1"` pour un service. Crucial pour la gestion des stocks. |
| **`status`** / `tosell` | En vente | `"1"` pour actif (disponible à la vente), `"0"` pour hors vente. |
| **`status_buy`** / `tobuy` | En achat | `"1"` si le produit peut être acheté auprès d'un fournisseur, `"0"` sinon. |
| **`stockable_product`**| Stockable | À positionner à `"1"` pour activer le suivi et les mouvements de stock sur ce produit. |
| **`fk_default_warehouse`**| Entrepôt par défaut | ID de l'entrepôt principal où le produit est stocké par défaut (ex: `"1"`). |

---

## 2. Gestion des Entrepôts (`warehouse`)
L'entrepôt définit le lieu physique de stockage. Ses attributs obligatoires à la création sont :

| Champ Dolibarr | Description / Rôle |
| :--- | :--- |
| **`label`** | Nom ou description de l'entrepôt (ex: `"Dépôt Principal"` ou `"Zone A"`). |
| **`status`** | Statut de l'entrepôt : `1` pour Ouvert (permet les mouvements), `0` pour Fermé. |

---

## 3. Gestion des Ressources Humaines / Employés (`GRH`)
Toute la brique RH de Dolibarr s'appuie sur la fiche de l'**Utilisateur / Salarié**. Pour qu'un compte possède le statut d'employé, complétez :

| Champ Dolibarr | Description / Rôle |
| :--- | :--- |
| **`lastname`** | Nom de famille de l'employé. |
| **`firstname`** | Prénom de l'employé. |
| **`login`** | Identifiant de connexion (requis par Dolibarr, même si l'employé n'accède pas à l'interface). |
| **`employee`** (ou `statut`) | Flag Salarié : à cocher ou mettre à `1` pour indiquer qu'il s'agit d'un membre du personnel. |
| **`date_employment_start`**| Date d'embauche : indispensable pour le calcul automatique de l'ancienneté et des droits. |

---

## 4. Gestion des Congés (`holiday`)
Pour soumettre, valider et décompter des demandes d'absences, le système exige :

| Champ Dolibarr | Description / Rôle |
| :--- | :--- |
| **`fk_user`** | ID de l'utilisateur/salarié formulant la demande de congé. |
| **`date_debut`** | Date et heure (ou type de demi-journée) du début de l'absence. |
| **`date_fin`** | Date et heure de fin de la période d'absence. |
| **`fk_type`** | ID du type de congé (ex: Congés Payés, RTT, Maladie, Récupération). |
| *Configuration Requise* | Le **compteur de solde** de l'utilisateur doit être configuré initialement (*RH > Congés > Compteurs*) pour éviter les soldes négatifs non autorisés. |

---

## 5. Gestion des Notes de Frais (`expensereport`)
Une note de frais comporte une entête générale et plusieurs lignes de détails comptables.

### Entête de la Note de Frais
| Champ Dolibarr | Description / Rôle |
| :--- | :--- |
| **`fk_user`** | ID de l'employé ayant engagé les frais et demandant le remboursement. |
| **`date_debut`** & **`date_fin`** | Période globale couverte par la note de frais (ex: du 01/06/2026 au 30/06/2026). |

### Lignes de Détail (`expensereportdet`)
| Champ Dolibarr | Description / Rôle |
| :--- | :--- |
| **`fk_type`** | Type de dépense (ex: Transport/Kilométrage, Hôtel/Hébergement, Restaurant). |
| **`total_ht`** | Montant Hors Taxes de la dépense. |
| **`total_ttc`** | Montant Toutes Taxes Comprises (valeur réelle payée). |
| **`tva_tx`** | Taux de TVA appliqué à la ligne pour permettre la récupération comptable par l'entreprise. |

---

> **Rappel Dolibarr v23+ :** Avant d'envoyer des données dans ces champs via l'API ou l'interface, veillez à ce que les modules **Stocks**, **Entrepôts**, **Congés** et **Notes de frais** soient activés dans `Configuration > Modules`.
