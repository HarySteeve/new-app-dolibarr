import Papa from 'papaparse';
import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import type { User, UserCsv, UserParsed } from "./UserType";

class UserService {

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

    async getUsers(): Promise<User[]> {

        const response = await apiFetchGet<User[]>("/users");

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        return response.data.map(({pass, pass_crypted, ...cleanUser}) => { return cleanUser as User });
    }

    async getUserByRef(ref: number): Promise<User | null> {

        const sqlFilters = `(t.ref:=:${ref})`;
        const response = await apiFetchGet<User[]>(`/users/${sqlFilters}`);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        if(response.data.length === 0) return null;

        const [foudUser] = response.data;
        const { pass, pass_crypted, ...cleanUser } = foudUser;
        return cleanUser;
    }

    // TODO return number not User
    async updateUser(ref: number, body: Partial<User>): Promise<User> {

        const user = await this.getUserByRef(ref);

        if(!user) {
            throw new Error(`L'utilisateur avec la référence ${ref} n'existe pas.`);
        }

        const response = await apiFetchPut<any>(`/users/${user.id}`, body);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const { pass, pass_crypted, ...cleanUser } = response.data;

        const updateUser: User = {
            id: Number(cleanUser.id),
            ref_employee: Number(cleanUser.ref_employee),
            statut: cleanUser.statut === "1",
            status: cleanUser.status === "1",
            employee: cleanUser.employee === "1",
            lastname: cleanUser.lastname,
            gender: cleanUser.gender,
            login: cleanUser.login, 
            weeklyhours: cleanUser.weeklyhours? parseFloat(cleanUser.weeklyhours) : 0.0,
        }

        return updateUser;
    }

    async deleteUser(ref: number): Promise<void> {

        const user = await this.getUserByRef(ref);

        if (!user) {
            throw new Error(`L'utilisateur avec la référence ${ref} n'existe pas.`);
        }

        const response = await apiFetchDelete(`/users/${(user as any).id}`);

        if (!response.success) {
            throw new Error(response.error || `Impossible de supprimer l'utilisateur avec la référence ${ref}`);
        }
    }
    // FONCTION PURGE
    // TODO: a faire plus tard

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
}

export const userService = new UserService();