export interface Salary {
    id?: number,
    ref_ext: number,
    fk_user: number,
    user_login?: string,
    datesp: string,
    dateep: string,
    amount: number,
    label: string,
    paye: boolean,
    array_options: Record<string, number>
}

export interface SalaryPerGender {
    gender: string;
    amount: number;
}

export interface SalaryPerMonth {
    year?: number,
    month: number,
    amount: number,
}

export interface SalaireMoisAnneeUser {
    mois: number,
    annee: number,
    salaireUser: {
        idUser: number,
        salaries: Salary[],
        total: number,
        restePayer: number,
    }
}