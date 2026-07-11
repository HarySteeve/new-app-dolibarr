import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import type { SalaireMoisAnneeUser, Salary, SalaryPerGender, SalaryPerMonth } from "./SalaryType";
import { dateUtils } from "@/utils/dateUtils";
import { userService } from "../users/userService";
import { paymentsService } from "./payments/payementsService";
import type { User } from "../users/UserType";
import { holidayService } from "../holidays/holidayService";

interface SalariesCalculationResult {
    salaries: Salary[];
    total: number;
    restePayer: number;
}

export interface MonthYearGroup {
    mois: number;
    annee: number;
}

class SalaryService {
    async mapToSalary(rawData: any): Promise<Salary> {
        const refExtFromExtra = rawData.array_options?.options_ref_externe;
        const userId = Number(rawData.fk_user);
        const user = await userService.getUsers({id: userId});
        return {
            id: rawData.id ? Number(rawData.id) : undefined,
            ref_ext: refExtFromExtra? Number(refExtFromExtra) : 0,
            fk_user: Number(rawData.fk_user),
            user_login: user[0] !== undefined? user[0].login : "",
            // Dolibarr renvoie des secondes. On multiplie par 1000 pour les millisecondes JS
            datesp: rawData.datesp ? dateUtils.formatTimestampToYYYYMMDD(rawData.datesp) : "",
            dateep: rawData.dateep ? dateUtils.formatTimestampToYYYYMMDD(rawData.dateep) : "",
            amount: rawData.amount ? parseFloat(rawData.amount) : 0,
            label: rawData.label || "",
            paye: rawData.paye === "1"? true : false,
            array_options: rawData.array_options,
        };
    }
    
    async getAmountMajore(user: User, salairejournalier: number, amount: number, startDateStr: string, endDateStr: string, majoration: number, isSamedi: boolean, isDimanche: boolean, majorationWeekEnd: number): Promise<number> {
        // const user = await userService.getUsers({id: userid});
        let userWeeklyHours = 0;
        if(user !== undefined) {
            userWeeklyHours = user.weeklyhours;
        }

        // Sécurité : si pas de salaire ou pas d'heures, pas de majoration possible
        if (userWeeklyHours === 0) {
            return 0;
        }

        // 1. Réutilisation de votre fonction pour obtenir le total d'heures normales sur la période
        const totalContractHours = await userService.calculateTotalHoursWorked(user, startDateStr, endDateStr);
        
        // Si la période ne compte aucune heure de travail (ex: que du week-end), on s'arrête
        if (totalContractHours === 0) {
            return 0;
        }

        // 2. Calcul du taux horaire réel et précis pour CE contrat spécifique
        const hourlyRate = amount / totalContractHours;

        // 3. Heures théoriques pour une seule journée de travail (ex: 35h / 5 = 7h)
        const hoursPerDay = userWeeklyHours / 5;

        // 4. Réutilisation de votre fonction pour récupérer les jours fériés hors week-end
        let holidaysInPeriod = [];
        try {
            holidaysInPeriod = await holidayService.getHolidaysBetween(startDateStr, endDateStr);
        } catch (error) {
            console.error("Erreur lors de la récupération des jours fériés :", error);
            return 0;
        }

        // 5. Calcul cumulé des bonus de majoration
        let totalMajorationAmount = 0;

        holidaysInPeriod.forEach((holiday) => {
            let taux = majoration;
            if((isSamedi || isDimanche) && dateUtils.isWeekEnd(holiday.day, holiday.month, holiday.specificYear!)) {
                taux = Math.max(majoration, majorationWeekEnd);
            }
            // Valeur financière d'un jour normal avec le taux horaire de ce contrat
            // const standardDayAmount = hoursPerDay * hourlyRate;
            
            // Calcul du bonus généré par la majoration (ex: 100€ * 0.1)
            const dayMajorationBonus = salairejournalier * taux;
            
            totalMajorationAmount += dayMajorationBonus;
        });

        // eto ilay totalMajorationAmount atao * nbWeekEnd * majorationWeekEnd
        totalMajorationAmount += salairejournalier * dateUtils.getNbWeekEnd(startDateStr, endDateStr, isSamedi, isDimanche) * majorationWeekEnd;
        return totalMajorationAmount;
    }

    async createSalary(payload: Salary, salairejournalier?: number, majoration?: number, isSamedi?: boolean, isDimanche?: boolean, majorationWeekEnd?: number): Promise<Salary> {
        const user = await userService.getUserByRefEmployee(payload.fk_user);
        let refExt = payload.ref_ext;
        if(payload.ref_ext === 0) {
            const salaries = await this.getSalaries();
            refExt = salaries[salaries.length - 1].ref_ext + 1;
        }

        let montantMajore = 0
        if(user) {
            montantMajore = await this.getAmountMajore(user, salairejournalier || 0, payload.amount, payload.datesp, payload.dateep, majoration || 0, isSamedi || false, isDimanche || false, majorationWeekEnd || 0);
        }

        const finalPayload = {...payload, fk_user: user?.id, array_options: {"options_ref_externe": refExt}, amount: payload.amount + montantMajore};
        console.log("-----PAYLOADSS FINALL------");
        console.log(finalPayload);
        const response = await apiFetchPost<number>(`/salaries`, finalPayload);

        if(!response.success || !response.data) {
            throw new Error("[Create salary error]: " + response.error);
        }

        const salaryId = response.data;

        const responseUpdateUser = await apiFetchPut<any>(`/users/${user?.id}`, { salary: payload.amount })

        if(!responseUpdateUser.success || !response.data) {
            throw new Error("[Update User Salary error]: " + response.error);
        }

        return { ...payload, id: salaryId };
    }

    async getSalaries(): Promise<Salary[]> {
        const response = await apiFetchGet<any[]>(`/salaries`);

        if(!response.success || !response.data) {
            throw new Error("[Get salaries error]: " + response.error);
        }

        const allSalariesPromise =  response.data.map((salaryBrut) => {return this.mapToSalary(salaryBrut)});
        return Promise.all(allSalariesPromise);
    }

    async getSalaryByRefExt(refExt: number): Promise<Salary | null> {
        try {
            const allSalaries = await this.getSalaries();
            for(const sal of allSalaries) {
                console.log("REF-EXT: " + sal.ref_ext);
            }

            const salary = allSalaries.find(salaryBrut => salaryBrut.ref_ext === refExt);

            return salary || null
        } catch (error) {
            console.error(`[SalaryService]: Impossible de récupérer le salaire pour ref_ext ${refExt}`, error);
            return null;    
        }
    }

    async getSalaryById(id: number): Promise<Salary | null> {
        try {
            const allSalaries = await this.getSalaries();

            const salary = allSalaries.find(salaryBrut => salaryBrut.id === id);

            return salary || null
        } catch (error) {
            console.error(`[SalaryService]: Impossible de récupérer le salaire pour l'id ${id}`, error);
            return null;    
        }
    }

    async getSalariesByUser(id: number): Promise<Salary[]> {
        const allSalaries = await this.getSalaries();
        const result = allSalaries.filter((salary) => salary.fk_user === id);
        if(result.length === 0) {
            throw new Error("[Get Salaries By User error]")
        }
        return result;
    }

    async getSalaryByUserAndAmount(id: number, amount: number): Promise<Salary | null> {
        const userSalaries = await this.getSalariesByUser(id);
        const result = userSalaries.find((salary) => salary.amount === amount);
        return result ?? null;
    }

    async updateSalary(idOrRefExt: number, newValues: Partial<Salary>): Promise<Salary> {
        let salary: Salary | null = null;

        salary = await this.getSalaryById(idOrRefExt).catch(() => null);

        if(!salary) {
            salary = await this.getSalaryByRefExt(idOrRefExt);
        }

        if (!salary) {
            throw new Error(`Le salaire avec l'identifiant ou la ref_ext "${idOrRefExt}" n'existe pas`);
        }

        // On prépare l'objet partiel destiné à Dolibarr en convertissant les types si présents
        const valuesToDolibarr: any = { ...newValues };
        
        if (newValues.paye !== undefined) {
            valuesToDolibarr.paye = newValues.paye ? "1" : "0";
        }
        if (newValues.datesp) {
            valuesToDolibarr.datesp = newValues.datesp.includes('/') ? dateUtils.formatFRToYYYYMMDD(newValues.datesp) : newValues.datesp;
        }
        if (newValues.dateep) {
            valuesToDolibarr.dateep = newValues.dateep.includes('/') ? dateUtils.formatFRToYYYYMMDD(newValues.dateep) : newValues.dateep;
        }

        const response = await apiFetchPut<any>(`/salaries/${salary.id}`, valuesToDolibarr);

        if (!response.success || !response.data) {
            throw new Error("[Update Salary Error]: " + response.error);
        }

        return this.mapToSalary(response.data);
    }

    async deleteSalary(refExt: number): Promise<void> {
        const salary = await this.getSalaryByRefExt(refExt);

        if(!salary) {
            throw new Error(`Le salaire avec la ref_ext ${refExt} n'existe pas`);
        }

        const response = await apiFetchDelete(`/salaries/${salary.id}`);

        if(!response.success) {
            throw new Error("[Delete Salary Error]: " + response.error);
        }
    }

    parseToSalary(payload: Partial<Salary>): Salary {
        const defaultSalary: Salary = {
            ref_ext: payload.ref_ext || 0,
            fk_user: payload.fk_user || 0,
            amount: payload.amount || 0,
            datesp: "",
            dateep: "",
            paye: false,
            label: `Salaire Ext Ref ${payload.ref_ext || 0}`,
            // 🌟 On envoie la référence dans les extrafields attendus par Dolibarr
            array_options: {
                "options_ref_externe": payload.ref_ext || 0// Dolibarr préfixe souvent par "options_" à l'API
            }
        };

        const finalSalary = { ...defaultSalary, ...payload };

        return {
            ...finalSalary,
            datesp: finalSalary.datesp.includes('/') ? dateUtils.formatFRToYYYYMMDD(finalSalary.datesp) : finalSalary.datesp,
            dateep: finalSalary.dateep.includes('/') ? dateUtils.formatFRToYYYYMMDD(finalSalary.dateep) : finalSalary.dateep,
            paye: false,
        };
    }

    async purgeAllSalaries(): Promise<void> {
        try {
            const allSalaries = await this.getSalaries();

            if(allSalaries.length === 0) {
                throw new Error("[Purge Salaries Error]: Aucun salaire importe disponible a purger");
            }

            let deletedCount = 0;

            for(const salary of allSalaries) {
                const response = await apiFetchDelete(`/salaries/${salary.id}`);

                if(!response.success) {
                    console.error(`Impossible de supprimer le salaire ID ${salary.id}: ${response.error}`);
                } else {
                    deletedCount++;
                }
            }

            console.log(`[Purge Salaries]: Purge terminée avec succès. ${deletedCount}/${allSalaries.length} salaires supprimés.`);
        } catch (error) {
            throw new Error("Erreur lors de la purge des salaires : " + error);
        }
    }

    // async getAmountSalaryPerGender(): Promise<SalaryPerGender[]> {
    //     const users = await userService.getUsers();
    //     const salariesPerGender: SalaryPerGender[] = [];

    //     const usersMale = users.filter((user) => user.gender === "homme");
    //     salariesPerGender.push({
    //         gender: "homme",
    //         amount: usersMale.reduce((sum, user) => sum + (user.salary || 0), 0)
    //     });

    //     const userFemale = users.filter((user) => user.gender === "femme");
    //     salariesPerGender.push({
    //         gender: "femme",
    //         amount: userFemale.reduce((sum, user) => sum + (user.salary || 0), 0)
    //     });

    //     return salariesPerGender;
    // }

    async getAmountSalaryPerGender(): Promise<SalaryPerGender[]> {
        const allSalaries = await this.getSalaries();
        const mapSalariesPerGender = new Map<string, SalaryPerGender>();
        mapSalariesPerGender.set("homme", { gender: "homme", amount: 0 });
        mapSalariesPerGender.set("femme", { gender: "femme", amount: 0 });

        for(const salary of allSalaries) {
            const user = await userService.getUsers({id: salary.fk_user});
            if(user[0] && user[0].gender === "homme") {
                const salaryMale = mapSalariesPerGender.get("homme")!;
                salaryMale.amount += salary.amount;
            } else {
                const salaryFemale = mapSalariesPerGender.get("femme")!;
                salaryFemale.amount += salary.amount;
            }
        }

        return Array.from(mapSalariesPerGender.values());
    }

    async getSalaryPerMonth(targetYear?: number): Promise<SalaryPerMonth[]> {
        const mapSalaryPerMonth = new Map<number, SalaryPerMonth>();

        for(let i = 1; i <= 12; i++) {
            mapSalaryPerMonth.set(i, { month: i, amount: 0 });
        }

        const salaries = await salaryService.getSalaries();
        salaries.map((salary) => {
            if(!salary.datesp) return;

            const parts = salary.datesp.split("-");
            const year = Number(parts[0]);
            const month = Number(parts[1]);

            if(mapSalaryPerMonth.has(month)) {
                const salaryPerMonth = mapSalaryPerMonth.get(month)!;
                salaryPerMonth.amount += salary.amount || 0;
            }
        });

        return Array.from(mapSalaryPerMonth.values());
    }

    async createSalaries(users: User[], payload: Salary): Promise<Salary[]> {
        const salariesCreated: Salary[] = [];
        
        // 1. On récupère la liste une seule fois avant la boucle
        const salaries = await this.getSalaries();
        
        // 2. On détermine le dernier refExt de départ
        let currentRefExt = salaries.length > 0 ? salaries[salaries.length - 1].ref_ext : 0;

        // 3. On boucle séquentiellement sur nos payloads
        for (const user of users) {
            // Si le payload demande un ref_ext automatique (égal à 0)
            if (payload.ref_ext === 0) {
                currentRefExt++; // On incrémente notre compteur local (+1, +2, +3...)
                payload.ref_ext = currentRefExt; // On l'assigne au payload
            }

            // 4. On passe le payload mis à jour à createSalary
            const newSalary = await this.createSalary({ ...payload, fk_user: user.ref_employee! });
            salariesCreated.push(newSalary);
        }
        return salariesCreated;
    }

    async getIntervalleACombler(salaries: Salary[], mois: number, annee: number): Promise<Partial<Salary>[]> {
        const results: Partial<Salary>[] = [];
        
        // Un mois JavaScript commence à 0 (Janvier = 0, Décembre = 11)
        const jsMonth = mois - 1; 
        
        // Définir le premier et le dernier jour absolu du mois demandé
        const startOfMonth = new Date(annee, jsMonth, 1);
        const endOfMonth = new Date(annee, jsMonth + 1, 0); // Jour 0 du mois suivant = dernier jour du mois en cours

        // 1. SÉCURITÉ & TRI : Classer impérativement les salaires du plus ancien au plus récent
        const sortedSalaries = [...salaries].sort((a, b) => new Date(a.datesp).getTime() - new Date(b.datesp).getTime());

        // Si l'utilisateur n'a aucun salaire ce mois-ci, on doit combler TOUT le mois d'un coup
        if (sortedSalaries.length === 0) {
            results.push({
                datesp: this.formatDate(startOfMonth),
                dateep: this.formatDate(endOfMonth),
            });
            return results;
        }

        // 2. TROU INITIAL : Est-ce que le premier salaire commence après le 1er du mois ?
        const firstSalaryStart = new Date(sortedSalaries[0].datesp);
        if (firstSalaryStart > startOfMonth) {
            const gapEnd = new Date(firstSalaryStart);
            gapEnd.setDate(gapEnd.getDate() - 1); // La veille du premier contrat
            
            results.push({
                datesp: this.formatDate(startOfMonth),
                dateep: this.formatDate(gapEnd)
            });
        }

        // 3. TROUS INTERMÉDIAIRES : On cherche les espaces vides entre chaque contrat
        for (let i = 0; i < sortedSalaries.length - 1; i++) {
            const currentEnd = new Date(sortedSalaries[i].dateep);
            const nextStart = new Date(sortedSalaries[i + 1].datesp);

            // On calcule la différence en jours
            const diffTime = nextStart.getTime() - currentEnd.getTime();
            const diffDays = diffTime / (1000 * 60 * 60 * 24);

            // S'il y a plus de 1 jour d'écart, il y a un trou à combler !
            if (diffDays > 1) {
                const gapStart = new Date(currentEnd);
                gapStart.setDate(gapStart.getDate() + 1);

                const gapEnd = new Date(nextStart);
                gapEnd.setDate(gapEnd.getDate() - 1);

                results.push({
                    datesp: this.formatDate(gapStart),
                    dateep: this.formatDate(gapEnd)
                });
            }
        }

        // 4. TROU FINAL : Est-ce que le dernier salaire s'arrête avant le dernier jour du mois ?
        const lastSalaryEnd = new Date(sortedSalaries[sortedSalaries.length - 1].dateep);
        if (lastSalaryEnd < endOfMonth) {
            const gapStart = new Date(lastSalaryEnd);
            gapStart.setDate(gapStart.getDate() + 1);

            results.push({
                datesp: this.formatDate(gapStart),
                dateep: this.formatDate(endOfMonth)
            });
        }

        return results;
    }

    /**
     * Fonction utilitaire pour formater proprement une Date en "YYYY-MM-DD"
     */
    private formatDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    async transformInputAlea(
        users: User[] | undefined, 
        mois: number, 
        annee: number, 
        salairejournalier: number,
        isSamedi: boolean,
        isDimanche: boolean
    ): Promise<Salary[]> {
        
        const results: Salary[] = [];
        if (!users) return results;

        for (const user of users) {
            const userId = user.id || 0;
            if (userId === 0) continue;

            // 1. Récupération des salaires de l'utilisateur
            const userSalaries = await this.getSalariesByUser(userId);

            // 2. Filtrage strict sur le mois et l'année demandés
            const salaryFiltered = userSalaries.filter((salary) => {
                const dateParts = salary.datesp.split("-"); // [YYYY, MM, DD]
                return Number(dateParts[1]) === mois && Number(dateParts[0]) === annee;
            });

            // 3. Calcul des intervalles manquants
            const intervallACombler = await this.getIntervalleACombler(salaryFiltered, mois, annee);

            // 4. Construction des payloads de salaires d'aléa
            for (const intervall of intervallACombler) {
                if (!intervall.datesp || !intervall.dateep) continue;

                // Calcul mathématique exact du nombre de jours inclus dans l'intervalle
                // const start = new Date(intervall.datesp);
                // const end = new Date(intervall.dateep);
                // const diffInTime = end.getTime() - start.getTime();
                
                // +1 pour inclure inclusivement le jour de début et de fin
                const totalDaysInGap = dateUtils.getNbJourOuvrable(intervall.datesp, intervall.dateep) + dateUtils.getNbWeekEnd(intervall.datesp, intervall.dateep, isSamedi, isDimanche); 

                results.push({
                    datesp: intervall.datesp,
                    dateep: intervall.dateep,
                    ref_ext: 0,
                    fk_user: user.ref_employee, // Id de l'utilisateur concerné au lieu de 0
                    label: "alea",
                    amount: salairejournalier * totalDaysInGap, // Montant calculé
                    paye: false,
                    array_options: {
                        "options_ref_externe": 0
                    }
                });
            }
        }

        return results;
    }

    async createSalariesAlea(payloads: Salary[], salairejournalier: number, majoration: number, isSamedi: boolean, isDimanche: boolean, majorationWeekEnd: number): Promise<Salary[]> {
        const salariesCreated: Salary[] = [];
        
        // 1. On récupère la liste une seule fois avant la boucle
        const salaries = await this.getSalaries();
        
        // 2. On détermine le dernier refExt de départ
        let currentRefExt = salaries.length > 0 ? salaries[salaries.length - 1].ref_ext : 0;

        // 3. On boucle séquentiellement sur nos payloads
        for (const payload of payloads) {
            // Si le payload demande un ref_ext automatique (égal à 0)
            if (payload.ref_ext === 0) {
                currentRefExt++; // On incrémente notre compteur local (+1, +2, +3...)
                payload.ref_ext = currentRefExt; // On l'assigne au payload
            }

            // 4. On passe le payload mis à jour à createSalary
            const newSalary = await this.createSalary({ ...payload }, salairejournalier, majoration, isSamedi, isDimanche, majorationWeekEnd);
            salariesCreated.push(newSalary);
        }
        return salariesCreated;
    }

    async getSalariesByPostePrioritaire(posteprioritaire: string, annee: number, mois: number): Promise<Salary[]> {
        const results: Salary[] = [];
        const allUsers = await userService.getUsers({job: posteprioritaire});
        for(const user of allUsers) {
            const hisSalaries = await salaryService.getSalariesByUser(user.id || 0);
            for(const salary of hisSalaries) {
                results.push(salary);
            }
        }
         const salaryFiltered = results.filter((salary) => {
                const dateParts = salary.datesp.split("-"); // [YYYY, MM, DD]
                return Number(dateParts[1]) === mois && Number(dateParts[0]) === annee && salary.paye === false;
            });
        const sortedSalaries = [...salaryFiltered].sort((a, b) => new Date(a.datesp).getTime() - new Date(b.datesp).getTime());
        return sortedSalaries;
    }

    async getSalariesByYearMonth(annee: number, mois: number): Promise<Salary[]> {
        const allSalaries = await this.getSalaries();
        const salaryFiltered = allSalaries.filter((salary) => {
                const dateParts = salary.datesp.split("-"); // [YYYY, MM, DD]
                return Number(dateParts[1]) === mois && Number(dateParts[0]) === annee && salary.paye === false;
            });
        const sortedSalaries = [...salaryFiltered].sort((a, b) => new Date(a.datesp).getTime() - new Date(b.datesp).getTime());
        return sortedSalaries;
    }

    async getSalariesByMonthAndYearWithUsers(allSalaries: Salary[], mois: number, annee: number, users: User[]): Promise<Salary[]> {
        const results: Salary[] = [];
        for(const user of users) {
            const salaries = await this.getSalariesByYearMonthUserNonPaye(allSalaries, user.id || 0, annee, mois);
            for(const salary of salaries.salaries) {
                results.push(salary);
            }
        }
        return results;
    }

    async getSalariesByUserWithMonthYears(allSalaries: Salary[], user: User, monthYearGroups: MonthYearGroup[]): Promise<Salary[]> {
        const results: Salary[] = [];
        for(const monthYearGroup of monthYearGroups) {
            let salaries =  await this.getSalariesByYearMonthUserNonPaye(allSalaries, user.id || 0, monthYearGroup.annee, monthYearGroup.mois);
            for(const salary of salaries.salaries) {
                console.log("SALARY: " + salary);
                results.push(salary);
            }
        }
        return results;
    }

    getUniqueMonthsYearsList(allSalaries: Salary[]): MonthYearGroup[] {
        const uniqueKeys = new Set<string>();
        const result: MonthYearGroup[] = [];

        for (const salary of allSalaries) {
            if (!salary.datesp) continue;

            const dateParts = salary.datesp.split("-");
            const annee = Number(dateParts[0]);
            const mois = Number(dateParts[1]);
            const key = `${mois}-${annee}`;

            // Si la combinaison mois-année n'a pas encore été enregistrée
            if (!uniqueKeys.has(key)) {
                uniqueKeys.add(key);
                result.push({ mois, annee });
            }
        }

        // Optionnel : Trier du plus récent au plus ancien
        return result.sort((a, b) => {
            if (a.annee !== b.annee) return b.annee - a.annee;
            return b.mois - a.mois;
        });
    }

    async getSalariesByYearMonthUser(
        allSalaries: Salary[], 
        userId: number, 
        annee: number, 
        mois: number
    ): Promise<SalariesCalculationResult> {
        
        console.log(`Userid: ${userId}, annee: ${annee}, mois: ${mois}`);
        // 1. Filtrer les salaires correspondants à l'utilisateur, au mois et à l'année
        const salaryFiltered = allSalaries.filter((salary) => {
            if (!salary.datesp) return false;
            const dateParts = salary.datesp.split("-"); // [YYYY, MM, DD]
            return Number(dateParts[1]) === mois && Number(dateParts[0]) === annee && salary.fk_user === userId;
        });
        
        // 2. Trier les salaires filtrés par date croissante
        const sortedSalaries = [...salaryFiltered].sort(
            (a, b) => new Date(a.datesp).getTime() - new Date(b.datesp).getTime()
        );

        let totalAmount = 0;
        let totalRestePayer = 0;

        // 3. Boucler sur les salaires triés pour calculer les totaux financiers
        // On utilise for...of pour pouvoir utiliser "await" correctement à l'intérieur
        for (const salary of sortedSalaries) {
            // Cumuler le montant brut
            totalAmount += salary.amount || 0;

            // Récupérer le montant déjà payé pour ce salaire précis via le service
            const currentPaid = await paymentsService.getCurrentPaid(salary.id!);

            // Calculer le reste à payer pour ce salaire et l'ajouter au cumul global
            const restePourCeSalaire = (salary.amount || 0) - currentPaid;
            totalRestePayer += restePourCeSalaire;
        }

        // 4. Retourner l'objet contenant toutes les informations regroupées
        return {
            salaries: sortedSalaries,
            total: totalAmount,
            restePayer: totalRestePayer
        };
    }

    async getSalariesByYearMonthUserNonPaye(
        allSalaries: Salary[], 
        userId: number, 
        annee: number, 
        mois: number
    ): Promise<SalariesCalculationResult> {
        
        console.log(`Userid: ${userId}, annee: ${annee}, mois: ${mois}`);
        // 1. Filtrer les salaires correspondants à l'utilisateur, au mois et à l'année
        const salaryFiltered = allSalaries.filter((salary) => {
            if (!salary.datesp) return false;
            const dateParts = salary.datesp.split("-"); // [YYYY, MM, DD]
            return Number(dateParts[1]) === mois && Number(dateParts[0]) === annee && salary.fk_user === userId && salary.paye === false;
        });
        
        // 2. Trier les salaires filtrés par date croissante
        const sortedSalaries = [...salaryFiltered].sort(
            (a, b) => new Date(a.datesp).getTime() - new Date(b.datesp).getTime()
        );

        let totalAmount = 0;
        let totalRestePayer = 0;

        // 3. Boucler sur les salaires triés pour calculer les totaux financiers
        // On utilise for...of pour pouvoir utiliser "await" correctement à l'intérieur
        for (const salary of sortedSalaries) {
            // Cumuler le montant brut
            totalAmount += salary.amount || 0;

            // Récupérer le montant déjà payé pour ce salaire précis via le service
            const currentPaid = await paymentsService.getCurrentPaid(salary.id!);

            // Calculer le reste à payer pour ce salaire et l'ajouter au cumul global
            const restePourCeSalaire = (salary.amount || 0) - currentPaid;
            totalRestePayer += restePourCeSalaire;
        }

        // 4. Retourner l'objet contenant toutes les informations regroupées
        return {
            salaries: sortedSalaries,
            total: totalAmount,
            restePayer: totalRestePayer
        };
    }
}

export const salaryService = new SalaryService();