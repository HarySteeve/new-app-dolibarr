import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import type { User, UserParsed } from "./UserType";

class UserService {

    async createUser(payload: UserParsed): Promise<User> {

        const payloadUser: User = {
            ref: payload.ref,
            statut: true,
            status: true,
            employee: true,
            lastname: payload.lastname,
            gender: payload.gender,
            login: payload.login,
            weeklyhours: payload.weeklyhours,
            pass: payload.password
        }

        const response = await apiFetchPost<User>("/users", payloadUser);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const { pass, pass_crypted, ...cleanUser } = response.data;

        return cleanUser;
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

    async updateUser(ref: number, body: Partial<User>): Promise<User> {

        const user = await this.getUserByRef(ref);

        if(!user) {
            throw new Error(`L'utilisateur avec la référence ${ref} n'existe pas.`);
        }

        const response = await apiFetchPut<User>(`/users/${user.id}`, body);

        if(!response.success || !response.data) {
            throw new Error(response.error);
        }

        const { pass, pass_crypted, ...cleanUser } = response.data;

        return cleanUser as User;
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
}

export const userService = new UserService();