import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import type { Salary, SalaryPerGender, SalaryPerMonth } from "./SalaryType";
import { dateUtils } from "@/utils/dateUtils";
import { userService } from "../users/userService";
import { paymentsService } from "./payments/payementsService";
import type { User } from "../users/UserType";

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

    async createSalary(payload: Salary): Promise<Salary> {
        const user = await userService.getUserByRefEmployee(payload.fk_user);
        let refExt = payload.ref_ext;
        if(payload.ref_ext === 0) {
            const salaries = await this.getSalaries();
            refExt = salaries[salaries.length - 1].ref_ext + 1;
        }
        const finalPayload = {...payload, fk_user: user?.id, array_options: {"options_ref_externe": refExt}};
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

    async getSalaryPerMonth(targetYear: number): Promise<SalaryPerMonth[]> {
        const mapSalaryPerMonth = new Map<number, SalaryPerMonth>();

        for(let i = 1; i <= 12; i++) {
            mapSalaryPerMonth.set(i, { year: targetYear, month: i, amount: 0 });
        }

        const salaries = await salaryService.getSalaries();
        salaries.map((salary) => {
            if(!salary.datesp) return;

            const parts = salary.datesp.split("-");
            const year = Number(parts[0]);
            const month = Number(parts[1]);

            if(targetYear === year && mapSalaryPerMonth.has(month)) {
                const salaryPerMonth = mapSalaryPerMonth.get(month)!;
                salaryPerMonth.amount += salary.amount || 0;
            }
        });

        return Array.from(mapSalaryPerMonth.values());
    }

    async createSalaries(users: User[], payload: Salary): Promise<Salary[]> {
        const salariesCreated: Salary[] = [];
        for(const user of users) {
            salariesCreated.push(await this.createSalary({...payload, fk_user: user.ref_employee}))
        }
        return salariesCreated;
    }
}

export const salaryService = new SalaryService();