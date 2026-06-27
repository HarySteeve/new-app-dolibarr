export interface Salary {
    id?: number,
    ref_ext: number,
    fk_user: number,
    datesp: string,
    dateep: string,
    amount: number,
    label: string,
    paye: boolean,
}