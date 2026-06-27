import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { salaryService } from "./salaryService";
import type { Salary } from "./SalaryType";

// Clé de cache partagée pour React Query
const SALARIES_KEY = ["salaries"];

export const useSalary = () => {
    const queryClient = useQueryClient();

    // 1. Récupérer tous les salaires
    const useGetSalaries = () => {
        return useQuery<Salary[], Error>({
            queryKey: SALARIES_KEY,
            queryFn: () => salaryService.getSalaries(),
        });
    };

    // 2. Récupérer un salaire par sa ref_ext (optionnel)
    const useGetSalary = (refExt?: number) => {
        return useQuery<Salary | null, Error>({
            queryKey: [...SALARIES_KEY, refExt],
            queryFn: () => (refExt !== undefined ? salaryService.getSalaryByRefExt(refExt) : null),
            enabled: refExt !== undefined, // La requête ne se lance que si refExt est fourni
        });
    };

    // 3. Créer un salaire
    const useCreateSalary = () => {
        return useMutation<Salary, Error, Salary>({
            mutationFn: (payload) => salaryService.createSalary(payload),
            onSuccess: () => {
                // Invalide le cache pour forcer le rechargement de la liste des salaires
                queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
            },
        });
    };

    // 4. Modifier un salaire via sa ref_ext
    const useUpdateSalary = () => {
        return useMutation<Salary, Error, { refExt: number; newValues: Partial<Salary> }>({
            mutationFn: ({ refExt, newValues }) => salaryService.updateSalary(refExt, newValues),
            onSuccess: (data, variables) => {
                queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
                // Invalide aussi le cache spécifique du salaire modifié si utilisé
                queryClient.invalidateQueries({ queryKey: [...SALARIES_KEY, variables.refExt] });
            },
        });
    };

    // 5. Supprimer un salaire via sa ref_ext
    const useDeleteSalary = () => {
        return useMutation<void, Error, number>({
            mutationFn: (refExt) => salaryService.deleteSalary(refExt),
            onSuccess: (_, refExt) => {
                queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
                queryClient.invalidateQueries({ queryKey: [...SALARIES_KEY, refExt] });
            },
        });
    };

    // 6. Purger tous les salaires
    const usePurgeAllSalary = () => {
        return useMutation<void, Error, void>({
            mutationFn: () => salaryService.purgeAllSalaries(),
            onSuccess: () => {
                queryClient.setQueryData(SALARIES_KEY, []); // Vide instantanément le cache local
                queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
            },
        });
    };

    return {
        useGetSalaries,
        useGetSalary,
        useCreateSalary,
        useUpdateSalary,
        useDeleteSalary,
        usePurgeAllSalary,
    };
};