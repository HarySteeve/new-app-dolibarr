import Papa from "papaparse";
import type { Payments } from "./payments/PaymentsType";
import type { Salary } from "./SalaryType";
import { salaryService } from "./salaryService";
import { userService } from "../users/userService";
import { dateUtils } from "@/utils/dateUtils";
import { paymentsService } from "./payments/payementsService";

export interface SalaryPaymentsInterface {
    salary: Salary,
    payments: Payments[],
}

// Représente la structure d'une ligne d'objet extraite par PapaParse
interface CsvSalaryRow {
    ref_salaire: string;
    ref_employe: string;
    date_debut: string;
    date_fin: string;
    montant: string;
    paiement: string;
}

class SalaryPayments {
    /**
     * Reçoit le contenu complet d'un fichier CSV (chaîne de caractères multi-lignes),
     * le parse avec PapaParse via des clés d'en-têtes, puis résout les relations Dolibarr.
     */
    async parseCsvToSalaryPayments(csvContent: string): Promise<SalaryPaymentsInterface[]> {
        // 1. Parsing global du CSV avec l'option header active
        const parsedCsv = Papa.parse<CsvSalaryRow>(csvContent, {
            header: true,         // Utilise la première ligne comme clés d'accès
            skipEmptyLines: true,
        });

        const rows = parsedCsv.data;
        const results: SalaryPaymentsInterface[] = [];

        for (const row of rows) {
            // Sécurité si une ligne manque de colonnes essentielles
            if (!row.ref_salaire || !row.ref_employe) {
                continue;
            }

            // Extraction typée et sémantique grâce aux en-têtes
            const refSalaire = Number(row.ref_salaire);
            const refEmploye = Number(row.ref_employe);
            const dateDebut = row.date_debut;
            const dateFin = row.date_fin;
            
            // Nettoyage de la virgule décimale française pour le cast en Float
            const montant = parseFloat(row.montant.replace(',', '.'));
            const paiementRaw = row.paiement || "";

            // --- 2. Résolution des informations Dolibarr ---
            let fkSalary: number | undefined = undefined;
            let fkUser: number | undefined = undefined;
            
            try {
                const existingSalary = await salaryService.getSalaryByRefExt(refSalaire);
                if (existingSalary && existingSalary.id) {
                    fkSalary = existingSalary.id;
                }
            } catch (error) {
                console.error(`[SalaryPayments]: Impossible de récupérer le salaire pour ref_ext ${refSalaire}`, error);
            }

            try {
                const exisitingUser = await userService.getUserByRefEmployee(refEmploye);
                if(exisitingUser && exisitingUser.id) {
                    fkUser = exisitingUser.id;
                }
            } catch (error) {
                console.error(`[Users]: Impossible de récupérer l'user pour ref_employee ${refEmploye}`, error);
            }

            // --- 3. Construction de l'objet Salary ---
            const rawSalaryPayload: Partial<Salary> = {
                ref_ext: refSalaire,
                fk_user: fkUser,
                datesp: dateDebut,
                dateep: dateFin,
                amount: montant,
            };

            const parsedSalary = salaryService.parseToSalary(rawSalaryPayload);

            // --- 4. Extraction des sous-paiements textuels ---
            const parsedPayments: Payments[] = [];

            if (paiementRaw && paiementRaw !== "{}") {
                const paymentRegex = /\[""([^""]+)""\s*,\s*([\d.,]+)\]/g;
                let match;

                while ((match = paymentRegex.exec(paiementRaw)) !== null) {
                    const rawDate = match[1];
                    const rawAmount = parseFloat(match[2].replace(',', '.'));

                    let formattedDatep = rawDate;
                    if (rawDate.includes('/')) {
                        formattedDatep = dateUtils.formatFRToYYYYMMDD(rawDate);
                    }

                    const paymentItem = paymentsService.parsedToPayments({
                        fk_salary: fkSalary || 0,
                        datep: formattedDatep,
                        datepaye: formattedDatep,
                        datev: formattedDatep,
                        amounts: fkSalary ? { [fkSalary]: rawAmount } : {}
                    });

                    parsedPayments.push(paymentItem);
                }
            }

            results.push({
                salary: parsedSalary,
                payments: parsedPayments
            });
        }

        return results;
    }
}

export const salaryPaymentsService = new SalaryPayments();