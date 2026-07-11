import { apiFetchGet, apiFetchPost, apiFetchPut, apiFetchDelete } from "@/api/dolibarrApi";
import { salaryService, type MonthYearGroup } from "../salaryService";
import type { Payments } from "./PaymentsType";
import { dateUtils } from "@/utils/dateUtils";
import type { Salary } from "../SalaryType";
import type { User } from "@/features/users/UserType";
import { Users } from "lucide-react";

class PaymentsService {
    // Méthode utilitaire pour mapper les données brutes de Dolibarr vers ton interface Payments
    mapToPayments(rawData: any): Payments {
        return {
            id: rawData.id ? Number(rawData.id) : undefined,
            fk_salary: Number(rawData.fk_salary || rawData.fk_salaries || 0),
            amount: rawData.amount ? parseFloat(rawData.amount) : 0,
            amounts: rawData.amounts || {},
            datep: dateUtils.formatTimestampToYYYYMMDD(rawData.datep) || "",
            datepaye: dateUtils.formatTimestampToYYYYMMDD(rawData.datep) || "",
            fk_account: Number(rawData.fk_account || 0),
            bank_account: Number(rawData.bank_account || 0),
            accountid: Number(rawData.accountid || 0),
            datev: dateUtils.formatTimestampToYYYYMMDD(rawData.datep) || "",
            paiementtype: Number(rawData.paimenttype || 0),
            fk_typepayment: Number(rawData.fk_typepayment || 0),
            chid: rawData.chid || "",
            num_payment: rawData.num_payment || "",
        };
    }

    // Calcule la somme déjà payée pour un salaire donné
    async getCurrentPaid(fkSalary: number): Promise<number> {
        try {
            const payments = await this.getPaymentsBySalary(fkSalary);
            // On additionne le montant de tous les paiements liés à ce salaire
            return payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
        } catch (error) {
            console.error(`[PaymentsService]: Erreur lors du calcul du montant payé pour le salaire ${fkSalary}`, error);
            return 0;
        }
    }

    // TODO: mila afaka modifiena ho 1 ilay "paye" ao amin'ny salary
    async getAmountToPaid(fkSalary: number, amount: number): Promise<number> {
        console.log("AMOUNT ARGUMENT FONCTION: getAmountToPaid" + amount);
        // Attention : Vérifie bien que getSalaryById existe dans ton salaryService
        const salary = await salaryService.getSalaryById(fkSalary);
        if (!salary) throw new Error(`Salaire introuvable avec l'ID ${fkSalary}`);

        const currentPaid = await this.getCurrentPaid(fkSalary);
        console.log(`Current paid: ${currentPaid}`)
        const toPaid = salary.amount - currentPaid;
        console.log(`To paid: ${toPaid}`)

        let montant = 0.0;

        if (toPaid >= amount) {
            montant = amount
            console.log("MONTANTTT IFF- " + montant);
        } else {
            montant = toPaid;
            console.log("MONTANTTT ELSEE- " + montant);
            const updatedSalary = await salaryService.updateSalary(fkSalary, {paye: true});
            console.log(`Le salaire ${updatedSalary.id} est désormais marqué comme payé.`);
        }
        
        return montant;
    }

    // 1. Create Payments
    async createPayment(payload: Payments): Promise<Payments> {
        const amount = Number(payload.amounts?.[payload.fk_salary]);
        const amountToPaid = await this.getAmountToPaid(payload.fk_salary, amount);
        
        const payloadPayment: Payments = {
            ...payload,
            amount: amountToPaid,
            amounts: {
                [payload.fk_salary]: amountToPaid.toString(), // Correction : Pas besoin de ré-appeler getAmountToPaid ici
            }
        };

        const response = await apiFetchPost<number>(`/salaries/${payload.fk_salary}/payments`, payloadPayment);

        if (!response.success || !response.data) {
            throw new Error("[Create SalaryPayments Error]: " + response.error);
        }

        const paymentsId = response.data;
        return { ...payloadPayment, id: paymentsId };
    }

    // 2. Get All Payments
    async getPayments(): Promise<Payments[]> {
        // En général, l'endpoint Dolibarr global pour l'historique des paiements de salaires
        const response = await apiFetchGet<any[]>("/salaries/payments");

        if (!response.success || !response.data) {
            throw new Error("[Get Payments Error]: " + response.error);
        }

        return response.data.map(paymentBrut => this.mapToPayments(paymentBrut));
    }

    // 3. Get Payments By Salary ID (Sans sqlfilters)
    async getPaymentsBySalary(idSalary: number): Promise<Payments[]> {
        // Filtre local propre à partir de la récupération de tous les paiements
        const allPayments = await this.getPayments();
        return allPayments.filter(payment => payment.fk_salary === idSalary);
    }

    // 4. Update Payments (Utilise l'ID de l'objet)
    async updatePayments(id: number, newValues: Partial<Payments>): Promise<Payments> {
        // Formatage des valeurs à envoyer au cas où il y aurait des structures complexes ou types à adapter
        const valuesToDolibarr = { ...newValues };

        const response = await apiFetchPut<any>(`/salaries/payments/${id}`, valuesToDolibarr);

        if (!response.success || !response.data) {
            throw new Error(`[Update Payments Error ID ${id}]: ` + response.error);
        }

        return this.mapToPayments(response.data);
    }

    // 5. Delete Salary Payments (Utilise l'ID de l'objet)
    async deleteSalaryPayments(id: number): Promise<void> {
        const response = await apiFetchDelete(`/salaries/payments/${id}`);

        if (!response.success) {
            throw new Error(`[Delete Payments Error ID ${id}]: ` + response.error);
        }
    }

    parsedToPayments(payload: Partial<Payments>): Payments {
        const fkSalary = payload.fk_salary || 0;

        const defaultPayments: Payments = {
            fk_salary: fkSalary,
            amounts: fkSalary? {[fkSalary]: "0"} : {},
            datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
            datepaye: new Date().toISOString().split('T')[0],
            fk_account: 2,
            bank_account: 2,
            accountid: 2,
            datev: new Date().toISOString().split('T')[0],
            paiementtype: 6,
            fk_typepayment: 6,
            chid: "",
            num_payment: "",
        };

        return {
            ...defaultPayments,
            ...payload,
            fk_salary: fkSalary
        }
    }

    async purgeAllSalaryPayments(): Promise<void> {
        const allPayments = await this.getPayments();

        if(allPayments.length === 0) {
            console.warn("[Purge Salary Payements]: aucuns payments trouves");
        }

        let deletedCount = 0;
        for(const payment of allPayments) {
            const response = await apiFetchDelete(`/salaries/${payment.id}/payments`)

            if(!response.success) {
                console.error(`Impossible de supprimer le payment ID ${payment.id} du fk_salary ${payment.fk_salary}: ${response.error}`);
            } else {
                deletedCount++;
            }
        }

        console.log(`[Purge Salaries]: Purge terminée avec succès. ${deletedCount}/${allPayments.length} /salaries/id/payments.`);
    }

    async generatePaymentsMultiple(salariesFiltered: Salary[], idSalariesConcerned: any, amount: number): Promise<{payments: Payments[], montant: number}> {
        const results: Payments[] = [];
        let montant = amount;
        if(salariesFiltered.length === 0) {
            throw new Error("[Generate Payments Multiple Error]: aucuns salaires filtres");
        }
        for(const salairePrioritaire of salariesFiltered) {
            if(montant <= 0) {
                break;
            }
            const payload: Payments = {
                fk_salary: salairePrioritaire.id || 0,
                amount: montant,
                amounts: salairePrioritaire.id? {[salairePrioritaire.id]: `${montant}`} : {},
                datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
                datepaye: new Date().toISOString().split('T')[0],
                fk_account: 2,
                bank_account: 2,
                accountid: 2,
                datev: new Date().toISOString().split('T')[0],
                paiementtype: 6,
                fk_typepayment: 6,
                chid: "",
                num_payment: "",
            }
            // console.log("=======PAYLOADS=======");
            // console.log(payload);
            console.log("=======SALAIRES=======");
            console.log(salairePrioritaire);
            console.log("=======PAYMENTS=======");
            const payments = await this.createPayment(payload);
            results.push(payments);
            console.log(payments);
            montant = montant - (payments.amount || 0);
            console.log(montant);
            idSalariesConcerned.add(salairePrioritaire.id || 0);
        }
        return {payments: results, montant: montant} ;
        // return montant;
    }

    async generatePaymentsMultipleCrossed(salaries: Salary[], pourcentage: number): Promise<Payments[]> {
        console.log(`POURCENTEGA: ${pourcentage}`)
        const results: Payments[] = [];
        if(salaries.length === 0) {
            throw new Error("[Generate Payments Multiple Error]: aucuns salaires filtres");
        }
        for(const salary of salaries) {
            const currentPaid = await paymentsService.getCurrentPaid(salary.id || 0);
            const montant = (salary.amount - currentPaid) * (pourcentage / 100);
            console.log(`AMOUNT: ${montant}`)
            const payload: Payments = {
                fk_salary: salary.id || 0,
                amount: montant,
                amounts: salary.id? {[salary.id]: `${montant}`} : {},
                datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
                datepaye: new Date().toISOString().split('T')[0],
                fk_account: 2,
                bank_account: 2,
                accountid: 2,
                datev: new Date().toISOString().split('T')[0],
                paiementtype: 6,
                fk_typepayment: 6,
                chid: "",
                num_payment: "",
            }
            // console.log("=======PAYLOADS=======");
            // console.log(payload);
            console.log("=======SALAIRES=======");
            console.log(salary);
            console.log("=======PAYMENTS=======");
            const payments = await this.createPayment(payload);
            results.push(payments);
            console.log(payments);
            console.log(montant);
        }
        return results;
    }

    async createMultiplePaymentsCrossedForUsers(pourcentage: number, users?: User[], monthYearGroup?: MonthYearGroup): Promise<Payments[]> {
        const allSalaries = await salaryService.getSalaries();
        let salaries: Salary[] = [];
        if(users !== undefined && monthYearGroup !== undefined) {
            salaries = await salaryService.getSalariesByMonthAndYearWithUsers(allSalaries, monthYearGroup.mois, monthYearGroup.annee, users);
        }
        const results = this.generatePaymentsMultipleCrossed(salaries, pourcentage);
        return results
    }

    async createMultiplePaymentsCrossedForMonthYearGroups(pourcentage: number, user: User, monthYearGroups: MonthYearGroup[]): Promise<Payments[]> {
        const allSalaries = await salaryService.getSalaries();
        allSalaries.map((salary) => console.log(salary));
        const salaries = await salaryService.getSalariesByUserWithMonthYears(allSalaries, user, monthYearGroups);
        const results = this.generatePaymentsMultipleCrossed(salaries, pourcentage);
        return results
    }

    async createMultiplePayments(posteprioritaire: string, annee: number, mois: number, amount: number): Promise<Salary[]> {
        const salairesPrioritaires = await salaryService.getSalariesByPostePrioritaire(posteprioritaire, annee, mois);
        const idSalairesEffectues = new Set<number>();

        const paymentsPioritaires = await this.generatePaymentsMultiple(salairesPrioritaires, idSalairesEffectues, amount);

        const resteMontant = paymentsPioritaires.montant!;
        // const resteMontant = paymentsPioritaires;

        if(resteMontant > 0) {
            const salairesMoisAnnee = await salaryService.getSalariesByYearMonth(annee, mois);
            const paymentsSecondaire = await this.generatePaymentsMultiple(salairesMoisAnnee, idSalairesEffectues, resteMontant);
            console.log(`payments secondaire ${paymentsSecondaire.payments.length} payes`);
        }

        const allsalaries = await salaryService.getSalaries();
        const finalSalaries = allsalaries.filter(salary => idSalairesEffectues.has(salary.id || 0));

        return finalSalaries;
    }

    // async createMultiplePayments(posteprioritaire: string, annee: number, mois: number, amount: number): Promise<Salary[]> {
    //     let montant = amount;
    //     // Poste prioritaires
    //     const results: Payments[] = [];
    //     const salairesPrioritaires = await salaryService.getSalariesByPostePrioritaire(posteprioritaire, annee, mois);
    //     const idSalairesEffectues = new Set<number>();
    //     for(const salairePrioritaire of salairesPrioritaires) {
    //         if(montant <= 0) {
    //             break;
    //         }
    //         const payload: Payments = {
    //             fk_salary: salairePrioritaire.id || 0,
    //             amount: montant,
    //             amounts: salairePrioritaire.id? {[salairePrioritaire.id]: `${montant}`} : {},
    //             datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
    //             datepaye: new Date().toISOString().split('T')[0],
    //             fk_account: 2,
    //             bank_account: 2,
    //             accountid: 2,
    //             datev: new Date().toISOString().split('T')[0],
    //             paiementtype: 6,
    //             fk_typepayment: 6,
    //             chid: "",
    //             num_payment: "",
    //         }
    //         // console.log("=======PAYLOADS=======");
    //         // console.log(payload);
    //         console.log("=======SALAIRES PRIORITAIRESS=======");
    //         console.log(salairePrioritaire);
    //         // console.log("=======PAYMENTS PRIORITAIRESS=======");
    //         // const payments = await this.createPayment(payload);
    //         // console.log(payments);
    //         montant = montant - (salairePrioritaire.amount - await paymentsService.getCurrentPaid(salairePrioritaire.id || 0) || 0);
    //         console.log(montant);
    //         // idSalairesEffectues.add(salairePrioritaire.id || 0);
    //     }

    //     // Mois et Annee
    //     const salairesMoisAnnee = await salaryService.getSalariesByYearMonth(annee, mois);
    //     for(const salaireMoisAnnee of salairesMoisAnnee) {
    //         if(montant <= 0) {
    //             break;
    //         }
    //         const payload: Payments = {
    //             fk_salary: salaireMoisAnnee.id || 0,
    //             amount: montant,
    //             amounts: salaireMoisAnnee.id? {[salaireMoisAnnee.id]: `${montant}`} : {},
    //             datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
    //             datepaye: new Date().toISOString().split('T')[0],
    //             fk_account: 2,
    //             bank_account: 2,
    //             accountid: 2,
    //             datev: new Date().toISOString().split('T')[0],
    //             paiementtype: 6,
    //             fk_typepayment: 6,
    //             chid: "",
    //             num_payment: "",
    //         }
    //         // console.log("=======PAYLOADS=======");
    //         // console.log(payload);
    //         console.log("=======SALAIRES MOIS ANNEE=======");
    //         console.log(salaireMoisAnnee);
    //         // console.log("=======PAYMENTS MOIS ANNEE=======");
    //         // const payments = await this.createPayment(payload);
    //         // results.push(payments);
    //         // console.log(payments);
    //         // montant = montant - (payments.amount || 0);
    //         // console.log(montant);
    //         // idSalairesEffectues.add(salaireMoisAnnee.id || 0);
    //     }
    //     const allsalaries = await salaryService.getSalaries();
    //     const finalSalaries = allsalaries.filter(salary => idSalairesEffectues.has(salary.id || 0));
    //     return finalSalaries;
    // }
}

export const paymentsService = new PaymentsService();