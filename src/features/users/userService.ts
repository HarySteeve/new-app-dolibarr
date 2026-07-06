import Papa from 'papaparse';
import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import type { User, UserCsv, UserParsed, UserSearchCriteria } from "./UserType";

class UserService {

    mapToUser(rawData: any): User {
        return {
            id: rawData.id ? Number(rawData.id) : undefined,
            ref_employee: Number(rawData.ref_employee),
            statut: rawData.statut === "1",
            status: rawData.status === "1",
            employee: rawData.employee === "1",
            lastname: rawData.lastname || "",
            gender: rawData.gender || "",
            login: rawData.login || "",
            weeklyhours: rawData.weeklyhours ? parseFloat(rawData.weeklyhours) : 0,
            job: rawData.job? rawData.job : "",
            salary: rawData.salary? Number(rawData.salary) : 0,
        };
    }

    async createUser(payload: UserParsed): Promise<User> {

        const payloadUser: User = {
            ref_employee: payload.ref,
            statut: true,
            status: true,
            employee: true,
            lastname: payload.lastname,
            gender: payload.gender,
            login: payload.login,
            weeklyhours: payload.weeklyhours,
            job: payload.job,
            pass: payload.password
        }

        const response = await apiFetchPost<number>("/users", payloadUser);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const userIdCreated = response.data;

        const { pass, ...cleanUser } = payloadUser;

        return {...cleanUser, id: userIdCreated};
    }

    async getUsers(criteria?: UserSearchCriteria): Promise<User[]> {
        let url = "/users";

        if(criteria && Object.keys(criteria).length > 0) {
            const sqlFilters: string[] = [];
            if(criteria.id !== undefined) {
                sqlFilters.push(`(t.rowid:=:${criteria.id})`);
            }
            if(criteria.ref_employee !== undefined) {
                sqlFilters.push(`(t.ref_employee:=:${criteria.ref_employee})`);
            }
            if(criteria.login !== undefined) {
                sqlFilters.push(`(t.login:like:'%${criteria.login}%')`);
            }
            if(criteria.lastname !== undefined) {
                sqlFilters.push(`(t.lastname:like:'%${criteria.lastname}%')`);
            }
            if(criteria.gender !== undefined) {
                sqlFilters.push(`(t.gender:=:'${criteria.gender}')`);
            }
            if(criteria.weeklyhours_min !== undefined) {
                sqlFilters.push(`(t.weeklyhours:>=:${criteria.weeklyhours_min})`);
            }
            if(criteria.weeklyhours_max !== undefined) {
                sqlFilters.push(`(t.weeklyhours:<=:${criteria.weeklyhours_max})`);
            }
            if(criteria.job !== undefined) {
                sqlFilters.push(`(t.job:=:'${criteria.job}')`);
            }

            if(sqlFilters.length > 0) {
                const sqlFiltersJoin = sqlFilters.join(" and ");
                url += `?sqlfilters=${encodeURIComponent(sqlFiltersJoin)}`;
            }
        }

        const response = await apiFetchGet<User[]>(url);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const allUsers = response.data.map((userBrut) => { return this.mapToUser(userBrut) });
        return allUsers.filter((user) => user.id !== 1 && user.login !== "login");
    }

    async getUserByRefEmployee(ref: number): Promise<User | null> {
        // 1. On respecte la syntaxe exacte demandée par le Swagger de Dolibarr
        const sqlFilters = `(t.ref_employee:=:${ref})`;
        
        // 2. On l'encode à 100% pour masquer les caractères ( ) : = aux yeux du pare-feu
        const encodedFilters = encodeURIComponent(sqlFilters);

        // 3. On l'envoie sous forme de Query Parameter (?sqlfilters=...)
        const response = await apiFetchGet<User[]>(`/users?sqlfilters=${encodedFilters}`);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        if(response.data.length === 0) return null;

        const [foundUser] = response.data;
        return this.mapToUser(foundUser);
    }

    // TODO return number not User
    async updateUser(ref: number, body: Partial<User>): Promise<User> {

        const user = await this.getUserByRefEmployee(ref);

        if(!user) {
            throw new Error(`L'utilisateur avec la référence ${ref} n'existe pas.`);
        }

        const response = await apiFetchPut<any>(`/users/${user.id}`, body);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const { pass, pass_crypted, ...cleanUser } = response.data;

        const updateUser = this.mapToUser(cleanUser);

        return updateUser;
    }

    async deleteUser(ref: number): Promise<void> {

        const user = await this.getUserByRefEmployee(ref);

        if (!user) {
            throw new Error(`L'utilisateur avec la référence ${ref} n'existe pas.`);
        }

        const response = await apiFetchDelete(`/users/${user.id}`);

        if (!response.success) {
            throw new Error(response.error || `Impossible de supprimer l'utilisateur avec la référence ${ref}`);
        }
    }

    async getAllPosts(): Promise<string[]> {
        const users = await this.getUsers();

        const allPosts = new Set<string>();

        for(const user of users) {
            if(user.job && user.job.trim() !== "") {
                allPosts.add(user.job.trim());
            }
        } 

        return Array.from(allPosts);
    }

    // FONCTION PURGE
    // TODO: a faire plus tard
    async purgeAllUsers(): Promise<void> {
        try {
            const allUsers = await this.getUsers();

            const usersToPurge = allUsers.filter(user => user.login !== "login" && user.id !== 1);

            if(usersToPurge.length === 0) {
                throw new Error("Aucun utilisateur importé disponible à purger.");
            }

            for(const user of usersToPurge) {
                const response = await apiFetchDelete(`/users/${user.id}`);

                if(!response.success) {
                    console.error(`Impossible de supprimer l'utilisateur ID ${user.id}: ${response.error}`);
                }
            }
        } catch (error: any) {
            throw new Error("Erreur lors de la purge des utilisateurs : " + error.message);
        }
    }

    usersCsvToUsersParsed(file: File): Promise<UserParsed[]> {
        return new Promise((resolve, reject) => {
            Papa.parse<UserCsv>(file, {
                header: true, // Utilise la première ligne (Name, Status...) comme clés
                skipEmptyLines: true,
                complete: (results) => {
                    try {
                        const usersParsed: UserParsed[] = results.data.map((rows) => {
                            return {
                                ref: Number(rows.ref_employe) || 0,
                                lastname: rows.nom,
                                gender: rows.genre,
                                login: rows.identifiant,
                                password: rows.mdp,
                                weeklyhours: Number(rows.heure_travail_semaine) || 0,
                                job: rows.poste.trim()
                            }
                        });

                        resolve(usersParsed);
                    } catch (error) {
                        reject(new Error("Erreur lors du traitement initial du CSV feuille 1 User : " + error));
                    }
                },
                error: (error) => {
                    reject(error);
                }
            })
        });
    }

    /**
     * Calcule le total des heures théoriques travaillées par un employé entre deux dates.
     * Exclut automatiquement les samedis et dimanches.
     * * @param user L'objet utilisateur contenant la propriété weeklyhours
     * @param startDateStr Date de début au format "yyyy-mm-dd"
     * @param endDateStr Date de fin au format "yyyy-mm-dd"
     * @returns Le nombre total d'heures travaillées (number)
     */
    async calculateTotalHoursWorked(userid: number, startDateStr: string, endDateStr: string): Promise<number> {
        const user = await this.getUsers({id: userid});

        const startDate = new Date(startDateStr);
        const endDate = new Date(endDateStr);

        // Sécurité si les dates fournies sont invalides ou inversées
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || startDate > endDate) {
            return 0;
        }

        let businessDaysCount = 0;
        // On crée une copie de la date pour boucler sur l'intervalle jour après jour
        const currentDate = new Date(startDate);

        while (currentDate <= endDate) {
            const dayOfWeek = currentDate.getDay();
            
            // currentDate.getDay() retourne : 0 pour Dimanche, 6 pour Samedi
            // On incrémente uniquement si c'est un jour de la semaine (Lundi à Vendredi)
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                businessDaysCount++;
            }

            // On passe au jour suivant
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Nombre d'heures travaillées par jour (ex: 35h / 5 jours = 7h par jour)
        const hoursPerDay = user[0].weeklyhours / 5;

        // Total général des heures sur la période
        return businessDaysCount * hoursPerDay;
    }
}

export const userService = new UserService();