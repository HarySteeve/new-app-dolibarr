export interface User {
    ref_employee: number,
    lastname: string,
    gender: string,
    login: string,
    pass_crypted: string,
    weeklyhours: number,
}

export interface UserParsed {
    ref_employee: number,
    lastname: string,
    gender: string,
    login: string,
    password: string,
    weeklyhours: number,
}