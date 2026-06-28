import { apiFetchGet, apiFetchPost, apiFetchPut, apiFetchDelete } from "@/api/dolibarrApi";
import { salaryService } from "../salaryService";
import type { Payments } from "./PaymentsType";
import { dateUtils } from "@/utils/dateUtils";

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
            paimenttype: Number(rawData.paimenttype || 0),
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
        // Attention : Vérifie bien que getSalaryById existe dans ton salaryService
        const salary = await salaryService.getSalaryById(fkSalary);
        if (!salary) throw new Error(`Salaire introuvable avec l'ID ${fkSalary}`);

        const currentPaid = await this.getCurrentPaid(fkSalary);
        const toPaid = salary.amount - currentPaid;

        let montant = 0.0;

        if (toPaid > amount) {
            montant = amount
        } else {
            montant = toPaid;

            const updatedSalary = await salaryService.updateSalary(fkSalary, {paye: true});
            console.log(`Le salaire ${updatedSalary.id} est désormais marqué comme payé.`);
        }
        
        return montant;
    }

    // 1. Create Payments
    async createPayment(payload: Payments): Promise<Payments> {
        const amount = payload.amount !== undefined ? payload.amount : 0.0;
        const amountToPaid = await this.getAmountToPaid(payload.fk_salary, amount);
        
        const payloadPayment: Payments = {
            ...payload,
            amount: amountToPaid, // On s'assure d'enregistrer le montant ajusté
            amounts: {
                [payload.fk_salary]: amountToPaid, // Correction : Pas besoin de ré-appeler getAmountToPaid ici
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
            amounts: fkSalary? {[fkSalary]: 0} : {},
            datep: new Date().toISOString().split('T')[0], // Aujourd'hui au format "yyyy-MM-dd"
            datepaye: new Date().toISOString().split('T')[0],
            fk_account: 2,
            bank_account: 2,
            accountid: 2,
            datev: new Date().toISOString().split('T')[0],
            paimenttype: 6,
            fk_typepayment: 6,
            chid: '',
            num_payment: '',
        };

        return {
            ...defaultPayments,
            ...payload,
            fk_salary: fkSalary
        }
    }

    async purgeAllSalaryPayments(): Promise<void> {
        const allSalaries = await salaryService.getSalaries();

        if(allSalaries.length === 0) {
            throw new Error("[Purge Salary Payements Error]: aucuns salaires trouves");
        }

        let deletedCount = 0;
        for(const salary of allSalaries) {
            const response = await apiFetchDelete(`/salaries/${salary.id}/payments`)

            if(!response.success) {
                console.error(`Impossible de supprimer le salaire ID ${salary.id}: ${response.error}`);
            } else {
                deletedCount++;
            }
        }

        console.log(`[Purge Salaries]: Purge terminée avec succès. ${deletedCount}/${allSalaries.length} /salaries/id/payments.`);
    }
}

export const paymentsService = new PaymentsService();