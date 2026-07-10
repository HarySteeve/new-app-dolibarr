import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { salaryService } from "./salaryService";
import type { SalaireMoisAnneeUser, Salary, SalaryPerGender, SalaryPerMonth } from "./SalaryType";
import type { User } from "../users/UserType";

// Clé de cache partagée pour React Query
export const SALARIES_KEY = ["salaries"] as const;

// 1. Récupérer tous les salaires
export const useGetSalaries = () => {
    return useQuery<Salary[], Error>({
        queryKey: SALARIES_KEY,
        queryFn: () => salaryService.getSalaries(),
    });
};

// 2. Récupérer un salaire par sa ref_ext (optionnel)
export const useGetSalary = (refExt?: number) => {
    return useQuery<Salary | null, Error>({
        queryKey: [...SALARIES_KEY, refExt],
        queryFn: () => (refExt !== undefined ? salaryService.getSalaryByRefExt(refExt) : null),
        enabled: refExt !== undefined, // La requête ne se lance que si refExt est fourni
    });
};

export const useGetSalaryById = (id?: number) => {
    return useQuery<Salary | null, Error>({
        queryKey: [...SALARIES_KEY, id],
        queryFn: () => (id !== undefined ? salaryService.getSalaryById(id) : null),
        enabled: id !== undefined, // La requête ne se lance que si refExt est fourni
    });
};

export const useGetSalariesByUser = (id: number) => {
    return useQuery<Salary[], Error>({
        queryKey: [...SALARIES_KEY, "users", id],
        queryFn: () => salaryService.getSalariesByUser(id),
        enabled: id !== undefined,
    });
}

export const useGetSalariesByUserAndAmount = (id: number, amount: number) => {
    return useQuery<Salary | null, Error>({
        queryKey: [...SALARIES_KEY, "users", "salary", id],
        queryFn: () => salaryService.getSalaryByUserAndAmount(id, amount),
    });
}

// 3. Créer un salaire
export const useCreateSalary = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary, Error, Salary>({
        mutationFn: (payload) => salaryService.createSalary(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
        },
    });
};

// 4. Modifier un salaire via sa ref_ext
export const useUpdateSalary = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary, Error, { refExt: number; newValues: Partial<Salary> }>({
        mutationFn: ({ refExt, newValues }) => salaryService.updateSalary(refExt, newValues),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
            queryClient.invalidateQueries({ queryKey: [...SALARIES_KEY, variables.refExt] });
        },
    });
};

// 5. Supprimer un salaire via sa ref_ext
export const useDeleteSalary = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (refExt) => salaryService.deleteSalary(refExt),
        onSuccess: (_, refExt) => {
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
            queryClient.invalidateQueries({ queryKey: [...SALARIES_KEY, refExt] });
        },
    });
};

// 6. Purger tous les salaires
export const usePurgeAllSalary = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, void>({
        mutationFn: () => salaryService.purgeAllSalaries(),
        onSuccess: () => {
            queryClient.setQueryData(SALARIES_KEY, []); // Vide instantanément le cache local
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
        },
    });
};

export const useGetAmountSalaryPerGender = () => {
    return useQuery<SalaryPerGender[], Error>({
        queryKey: ["salaryPerGender"],
        queryFn: () => salaryService.getAmountSalaryPerGender(),
    });
}

export const useGetSalaryPerMonth = (year?: number) => {
    return useQuery<SalaryPerMonth[], Error>({
        queryKey: ["salaryPerMonth", year],
        queryFn: () => salaryService.getSalaryPerMonth(year),
    });
}

export const useCreateSalaries = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary[], Error, { users: User[], payload: Salary }>({
        mutationFn: ({users, payload}) => salaryService.createSalaries(users, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY});
        },
    });
}

export const useTransformInputAlea = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary[], Error, { users: User[] | undefined, mois: number, annee: number, salairejournalier: number, isSamedi: boolean, isDimanche: boolean }>({
        mutationFn: ({ users, mois, annee, salairejournalier, isSamedi, isDimanche }) => 
            salaryService.transformInputAlea(users, mois, annee, salairejournalier, isSamedi, isDimanche),
    });
};

export const useCreateSalariesAlea = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary[], Error, { 
        payloads: Salary[],
        salairejournalier: number, 
        majoration: number, 
        isSamedi: boolean, 
        isDimanche: boolean, 
        majorationWeekEnd: number 
    }>({
        mutationFn: ({ payloads, salairejournalier, majoration, isSamedi, isDimanche, majorationWeekEnd }) => 
            salaryService.createSalariesAlea(payloads, salairejournalier ,majoration, isSamedi, isDimanche, majorationWeekEnd),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
        },
    });
};

export const useGetCrossTable = (allSalaries: Salary[], userId: number, annee: number, mois: number) => {
    return useQuery({
        queryKey: ["salaries", "crossed-cell", userId, annee, mois],
        queryFn: () => salaryService.getSalariesByYearMonthUser(allSalaries, userId, annee, mois),
        enabled: allSalaries.length > 0, // Ne s'exécute que si on a des salaires
    });
}
