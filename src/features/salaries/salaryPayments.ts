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
    async parseCsvToSalaryPayments(file: File): Promise<SalaryPaymentsInterface[]> {
        return new Promise((resolve, reject) => {
            Papa.parse<CsvSalaryRow>(file, {
                header: true,
                skipEmptyLines: true,
                error: (error) => {
                    reject(new Error(`[PapaParse]: Erreur lors du parsing du fichier: ${error.message}`));
                },
                complete: async (parsedCsv) => {
                    try {
                        const rows = parsedCsv.data;
                        const results: SalaryPaymentsInterface[] = [];

                        for (const row of rows) {
                            if (!row.ref_salaire || !row.ref_employe) {
                                continue;
                            }

                            const refSalaire = Number(row.ref_salaire);
                            const refEmploye = Number(row.ref_employe);
                            const dateDebut = row.date_debut;
                            const dateFin = row.date_fin;
                            
                            const montant = parseFloat(row.montant.replace(',', '.'));
                            const paiementRaw = row.paiement || "";
                            // Ajoute ce log temporaire pour voir la structure exacte du texte brut :
                            console.log(`Contenu brut de paiementRaw pour ref ${refSalaire} :`, paiementRaw);
                            let fkSalary: number | undefined = undefined;
                            // let fkUser: number | undefined = undefined;
                            
                            try {
                                const existingSalary = await salaryService.getSalaryByRefExt(refSalaire);
                                if (existingSalary && existingSalary.id) {
                                    fkSalary = existingSalary.id;
                                }
                            } catch (error) {
                                console.error(`[SalaryPayments]: Impossible de récupérer le salaire pour ref_ext ${refSalaire}`, error);
                            }

                            // try {
                            //     const exisitingUser = await userService.getUserByRefEmployee(refEmploye);
                            
                            //     if (exisitingUser && exisitingUser.id) {
                            //         fkUser = exisitingUser.id;
                            //     } else {
                            //         throw new Error(`L'employé n'existe pas dans le système Dolibarr.`);
                            //     }
                            // } catch (error: any) {
                            //     throw new Error(`[Users]: Impossible de traiter la ligne. Ref_employee: ${refEmploye}. Cause: ${error.message}`);
                            // }

                            const rawSalaryPayload: Partial<Salary> = {
                                ref_ext: refSalaire,
                                fk_user: refEmploye,
                                datesp: dateDebut,
                                dateep: dateFin,
                                amount: montant,
                            };

                            const parsedSalary = salaryService.parseToSalary(rawSalaryPayload);
                            const parsedPayments: Payments[] = [];

                            if (paiementRaw && paiementRaw !== "{}") {
                                // 🌟 REHEX CORRIGÉE : On cherche un seul guillemet [ " date " , montant ]
                                const paymentRegex = /\["([^"]+)"\s*,\s*([\d.,]+)\]/g;
                                let match;

                                while ((match = paymentRegex.exec(paiementRaw)) !== null) {
                                    const rawDate = match[1];
                                    const rawAmount = parseFloat(match[2].replace(',', '.'));
                                    console.log("RAWDATE: " + rawDate);
                                    let formattedDatep = rawDate;
                                    if (rawDate.includes('/')) {
                                        formattedDatep = dateUtils.formatFRToYYYYMMDD(rawDate);
                                    }

                                    const paymentItem = paymentsService.parsedToPayments({
                                        fk_salary: 0,
                                        datep: formattedDatep,
                                        datepaye: formattedDatep,
                                        datev: formattedDatep,
                                        amounts: { 0: rawAmount.toString() },
                                    });

                                    parsedPayments.push(paymentItem);
                                }
                            }

                            results.push({
                                salary: parsedSalary,
                                payments: parsedPayments
                            });
                        }

                        // Une fois la boucle terminée, on résout la promesse globale
                        resolve(results);

                    } catch (error) {
                        // Attrape les erreurs levées dans la boucle (ex: utilisateur introuvable)
                        reject(error);
                    }
                }
            });
        });
    }

    async createSalaryPayments(payload: SalaryPaymentsInterface): Promise<SalaryPaymentsInterface> {
        const paymentsCreated: Payments[] = [];
        try {
            const salaryCreated = await salaryService.createSalary(payload.salary)

            if(!salaryCreated || !salaryCreated.id) {
                throw new Error("L'API Dolibarr n'a pas retourné d'ID pour le salaire créé.");
            }

            const newSalaryId = salaryCreated.id;

            for(const payments of payload.payments) {
                const rowAmounts = payments.amounts?.[0] || "";

                const created = await paymentsService.createPayment({
                    ...payments,
                    amounts: { [newSalaryId]: rowAmounts },
                    fk_salary: newSalaryId
                });

                paymentsCreated.push(created);
            }

            return {
                salary: salaryCreated,
                payments: paymentsCreated,
            }
        } catch (error) {
            throw new Error(`[createSalaryPayments Failed]: ${error instanceof Error ? error.message : error}`);
        }
    }
}

export const salaryPaymentsService = new SalaryPayments();