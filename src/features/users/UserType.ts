import type { PhotosGet } from "./photos/PhotosType";

export interface User {
    id?: number,
    ref_employee: number,
    statut: boolean,
    status: boolean,
    employee: boolean,
    lastname: string,
    gender: string,
    login: string,
    weeklyhours: number,
    job: string,
    pass_crypted?: string,
    pass?: string,
    salary?: number,
    photo?: PhotosGet,
}

export interface UserParsed {
    ref : number,
    lastname: string,
    gender: string,
    login: string,
    password: string,
    weeklyhours: number,
    job: string,
}

export interface UserCsv {
    ref_employe: string,
    nom: string,
    genre: string,
    identifiant: string,
    mdp: string,
    heure_travail_semaine: string,
    poste: string,
}

export interface UserSearchCriteria {
    id?: number,
    ref_employee?: number,
    lastname?: string,
    gender?: string,
    login?: string,
    weeklyhours_min?: number,
    weeklyhours_max?: number,
    job?: string,
}