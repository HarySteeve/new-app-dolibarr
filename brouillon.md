# SALARIES
- Documentation attributs pour type Salary
- Documentation attributs pour type SalaryPayments

- Creation types:
    - SalaryParsed
    - SalaryPaymentsParsed

- creation class salaryService:
    - CRUD salary:
        1. Salary createSalary(payload: SalaryParsed)
        2. Salary[] getSalaries(id?)
        3. Salary updateSalary(id, newValues)
        4. void deleteSalary(id)
    - SalaryParsed[] salariesCsvToParsed(file)
    - Purge all salaries
        1. void purgeAllSalaries()
    - Reouvrir une salaire et aussi toutes
        1. Salary reopenSalary(id)
        2. Salary[] reopenAllSalaries()

- creation class salaryPaymentsService:
    - CRUD salary:
        1. SalaryPayments[] createSalary(payload: SalaryPaymentsParsed)
        2. SalaryPayments[] getSalaryPayments(id?)
        3. SalaryPayments[] getSalaryPaymentsBySalary(idSalary)
        4. SalaryPayments updateSalaryPayments(id, newValues)
        5. void deleteSalaryPayments(id)
    - salaryPaymentsCsvToParsed(file)
    - purgeAllSalaryPayments()

- creation hooks 
    - useSalary:
        1. useCreateSalary(payload: SalaryParsed)
        2. useGetSalary(id?)
        3. mutation useUpdateSalary()
        4. mutation useDeleteSalary()
        5. usePurgeAllSalary()
    - useSalaryPayments
        1. useCreateSalaryPayments(payload: SalaryPaymentsParsed[])
        2. useGetSalaryPayments(id?)
        3. useGetSalaryPayments(idSalary)
        4. mutation useUpdateSalaryPayments()
        5. mutation useDeleteSalaryPayments()
        6. usePurgeAllSalaryPayments()

- creation utils: fonction parse qui appelle salariesCsvToParsed(file) && salaryPaymentsCsvToParsed(file)


{
    ref: 4,
    statut: true,
    status: true,
    employee: true,
    lastname: "Hary",
    gender: "homme",
    login: "HarySteeve",
    weeklyhours: 50,
    pass: "mdp"
}

Parameter	Value	Description	Parameter Type	Data Type
createUsersModel	
{
  "ref": 4,
  "statut": true,
  "status": true,
  "employee": true,
  "lastname": "Hary",
  "gender": "homme",
  "login": "HarySteeve",
  "weeklyhours": 50,
  "pass": "hImsghv2pqC0"
}

payload pour salary:
fk_user,
label,
datesp,
dateep,
amount,
note_private?
type_payment?
type_payment_code?

payload pour salaryPayments
fk_salary,
type_code?,
fk_typepayment?,
paiementtype?,
fk_account?,
accountid?,
bank_account?,
type_label?,
datep,
datepayed,
datev
amounts: {
    [createdSalary]
}

j'ai plusieurs fichies csv comme ceci:
fichier-1
ref_employe,nom,genre,identifiant,mdp,heure_travail_semaine,poste
1,Rakotobe,homme,rakoto1,hImsghv2pqC0,35,Comptable
2,Rasoabe,femme,rasoa1,hImsghv2pqC0,35,Technicien
3,Rajao,homme,rajao1,hImsghv2pqC0,30,Vente

fichier-2
ref_salaire,ref_employe,date_debut,date_fin,montant,paiement
1,1,01/03/2026,08/03/2026,890,"{[""08/03/26"",890]}"
2,1,02/03/2026,04/04/2026,780,"{[""08/03/26"",480],[""08/03/26"",300]}"
3,1,02/05/2026,14/05/2026,500,"{[""08/05/26"",200]}"
4,2,01/03/2026,08/03/2026,"677,56",

j'ai aussi une table jour ferie dans sqlite comme ceci:
package com.example.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "holiday")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Holiday {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false)
    String label;

    @Column(nullable = false)
    Boolean isRecusing;

    @Column(nullable = false)
    Integer day;

    @Column(nullable = false)
    Integer month;

    Integer specificYear;

    @Column(nullable = false)
    Boolean chome;
}
voici les premieres fonctionnalites:
NewAPP
Backoffice ( avec code unique comme mot de passe, pas de login , mettre par defaut sur le formulaire )
il faut protéger les pages du back office
créer une page avec un bouton pour réinitialiser les données
créer la page pour importer les 2 fichiers 
2 fichiers csv pour le contenu import-data-serie3-juin-26	 
1 fichier zip pour les images : 
https://drive.google.com/file/d/1aMUyrndiSaN1dKSYJEg59WXJpTLNquJ2/view?usp=sharing 	
Dashboard pour afficher 
le montant de salaire par genre
le montant de salaire par mois ( date debut salaire comme reference)


FrontOffice
Créer la page pour afficher la liste des salairés
avec recherche multi critère
Page pour créer et payer un salaire ( on payer en plusieurs fois)

ExistingApp
s’assurer que 
Toutes les données importées sont visibles quelque part dans le backoffice de DOLIBARR.
Que la modification des données aient un impact sur la NewAPP	

dernierement, dans mon projet, on m'a demande de faire ces fonctionnalites:
NewAPP
Backoffice
importer la colonne poste du fichier “import”
ajouter une table jour férié dans sqlite
créer un CRUD pour les jours fériés
FrontOffice
créer une page pour générer le salaire de plusieurs salariés en même temps
il y a filtre qui permet de choisir les salariés
Poste
Genre
Heure de travail min et max
ensuite il y a un bouton générer salaire
date début et date fin
montant
cela va générer le salaire de tous les employés sélectionnés par le filtre
créer une page “liste salariés”, sans filtre
créer un  lien pour chaque salairé, qui va afficher:
les infos du salarié
un tableau historique des salaires et les paiements correspondant
le montant “reste à payer"

propose moi un alea qui fait que je dois touche aux spring-boot, au new app, creer une nouvelle page d'apres ces donnees

je developperais l'alea que tu me proposes

Taux horraire != de chaque poste
Miala ny weekend
raha ao anatina jour ferie de ilay valeur ana taux horaire no fois 1.2 (raha 20% ilay majoration)

omeo anah ny montant a payer pour ce n[1 -> 4] semaine pour ce mois

manabotra page vaovao migenerer salaire de parametre ao mois sy annee
misy champ salaire / j
misy champ % -> majoration jourferie stockena en dure

izay salaire tsy ao amin'ilay mois annee no generena
ex -> mois janvier 2026: 1 a 10 efa genere, a generer 11 a jours farany janvier somme ny salaire journalie fois nombre de jour entre 11 a jours farany janvier
raha misy jours ferie ao dia applique ilay majoration

possible efa misy intervalle maromaro amin'ny mois de janvier

# Alea hariva
manambotra page vaovao migenere payment, mitovy filtre ana user poste, genre, min max + liste user

misy champ montant dia misy paye de misy ordre ipayena azy en fonction anilay condition omen'i Mr

champ select poste prioritaire
champ mois sy annee
date aloha indrindra no payena voalohany

rehefa vita iny de mamaoka liste ana olona concerne tamin'ilay payment tamin'iny mois sy annee iny

possible efa mety misy payment ao amin'ny ilay import

# Alea 15h
generer salaire salaire/j, majoration, mois, annee
asiana case a coche anakiroa samedi dimanche -> coche reo, miasa samedi sy dimanche izany
asiana majoration ray samedi sy dimanche
raha ohatra ka mitotona amin'ny we ilay jf dia ilay max(majoration) no alaina


ref_salaire	ref_employe	genre	poste	date_debut	date_fin	montant
1	1	Homme	Comptable	01/03/26	08/03/26	890
2	1	Homme	Comptable	02/03/26	21/03/26	780
3	1	Homme	Comptable	01/02/24	29/02/24	500
4	2	Femme	Technicien	01/02/24	01/02/24	20
5	4	Homme	Technicien	01/02/24	09/02/24	220
6	2	Femme	Technicien	02/02/24	15/02/24	300
7	4	Homme	Technicien	10/02/24	20/02/24	200
8	4	Homme	Technicien	13/02/24	20/02/24	200
9	2	Femme	Technicien	16/02/24	19/02/24	120
10	2	Femme	Technicien	20/02/24	21/02/24	100
11	4	Homme	Technicien	21/02/24	29/02/24	240
12	2	Femme	Technicien	22/02/24	26/02/24	160
13	2	Femme	Technicien	27/02/24	29/02/24	150
14	2	Femme	Technicien	01/03/26	08/03/26	677.56

Homme	3030
Femme	1527.56

------------------------

ref_salaire	ref_employe	genre	poste	date_debut	date_fin	montant	paiement				
1	1	Homme	Comptable	01/03/26	08/03/26	890	{["08/03/26",890]}				
2	1	Homme	Comptable	02/03/26	21/03/26	780	{["08/03/26",480],["08/03/26",300]}				
3	1	Homme	Comptable	01/02/24	29/02/24	500	{["08/05/26",200]}				
4	2	Femme	Technicien	01/02/24	01/02/24	20					
5	4	Homme	Technicien	01/02/24	09/02/24	220					
6	2	Femme	Technicien	02/02/24	15/02/24	300					
7	4	Homme	Technicien	10/02/24	20/02/24	200					
8	4	Homme	Technicien	13/02/24	20/02/24	200					
9	2	Femme	Technicien	16/02/24	19/02/24	120					
10	2	Femme	Technicien	20/02/24	21/02/24	100					
11	4	Homme	Technicien	21/02/24	29/02/24	240					
12	2	Femme	Technicien	22/02/24	26/02/24	160					
13	2	Femme	Technicien	27/02/24	29/02/24	150	40				
14	2	Femme	Technicien	01/03/26	08/03/26	677.56					
                                            
                                salaire journalier	20		
    Homme	3030						majoration	100.00%	majoration we	100.00%
    Femme	1527.56						valeur finale	20		20
                                            
                                jour ferie		        isSamedi	TRUE
                 						14/02/24		isDimanche	TRUE
                        				22/02/24			

page ray tableau ray
mois syo


