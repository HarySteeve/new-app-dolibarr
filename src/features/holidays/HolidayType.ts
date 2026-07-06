export interface Holiday {
    id?: number,
    label: string,
    isRecusing: boolean,
    day: number,
    month: number,
    specificYear?: number,
    chome: boolean,
    tauxMajoration: number | null,
}