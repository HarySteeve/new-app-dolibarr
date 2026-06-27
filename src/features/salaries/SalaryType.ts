export interface Salary {
    id?: number,
    ref_ext: number,
    fk_user: number,
    datesp: Date,
    dateep: Date,
    amount: number,
    label: string,
    paye: boolean,
}