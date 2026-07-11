import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Payments } from "./PaymentsType";
import { paymentsService } from "./payementsService";
import { SALARIES_KEY } from "../useSalary";
import type { Salary } from "../SalaryType";
import type { User } from "@/features/users/UserType";
import type { MonthYearGroup } from "../salaryService";

// Clé de cache partagée pour React Query
export const PAYMENTS_KEY = ["Payments"] as const;

// 1. Récupérer TOUS les paiements
export const useGetPayments = () => {
    return useQuery<Payments[], Error>({
        queryKey: PAYMENTS_KEY,
        queryFn: () => paymentsService.getPayments(),
    });
};

// 2. Récupérer les paiements associés à un ID de salaire spécifique
export const useGetPaymentsBySalary = (idSalary: number) => {
    return useQuery<Payments[], Error>({
        queryKey: [...PAYMENTS_KEY, "salary", idSalary],
        queryFn: () => paymentsService.getPaymentsBySalary(idSalary),
        enabled: !!idSalary, // Ne s'exécute que si l'ID est valide
    });
};

// 3. Créer un paiement
export const useCreatePayment = () => {
    const queryClient = useQueryClient();

    return useMutation<Payments, Error, Payments>({
        mutationFn: (payload) => paymentsService.createPayment(payload),
        onSuccess: (newPayment) => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY})
            // Invalide la liste globale des paiements
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
            // Invalide aussi la liste spécifique du salaire concerné
            queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", newPayment.fk_salary] });
        },
    });
};

// 4. Mettre à jour un paiement
export const useUpdatePayment = () => {
    const queryClient = useQueryClient();

    return useMutation<Payments, Error, { id: number; newValues: Partial<Payments> }>({
        mutationFn: ({ id, newValues }) => paymentsService.updatePayments(id, newValues),
        onSuccess: (updatedPayment) => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY});
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
            queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", updatedPayment.fk_salary] });
        },
    });
};

// 5. Supprimer un paiement par son ID
export const useDeletePayment = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, { id: number; fkSalary: number }>({
        // On demande fkSalary en paramètre pour pouvoir vider précisément le cache du salaire lié
        mutationFn: ({ id }) => paymentsService.deleteSalaryPayments(id),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY});
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
            queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", variables.fkSalary] });
        },
    });
};

// 6. Purger tous les paiements
export const usePurgeAllSalaryPayments = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, void>({
        mutationFn: () => paymentsService.purgeAllSalaryPayments(),
        onSuccess: () => {
            // Réinitialise complètement tout l'historique mis en cache
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
        },
    });
};

export const useCreatePaymentsMultiple = () => {
    const queryClient = useQueryClient();

    return useMutation<Salary[], Error, { posteprioritaire: string, annee: number, mois: number, montant: number }>({
        mutationFn: ({ posteprioritaire, annee, mois, montant }) => paymentsService.createMultiplePayments(posteprioritaire, annee, mois, montant),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY})
            // Invalide la liste globale des paiements
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
        }
    });
}

export const useCreateMultiplePaymentsCrossedForUsers = () => {
    const queryClient = useQueryClient();
    return useMutation<Payments[], Error, {pourcentage: number, users: User[], monthYearGroup?: MonthYearGroup}>({
        mutationFn: ({pourcentage, users, monthYearGroup}) => paymentsService.createMultiplePaymentsCrossedForUsers(pourcentage, users, monthYearGroup),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY})
            // Invalide la liste globale des paiements
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
        }
    });
}

export const useCreateMultiplePaymentsCrossedForMonthYearGroups = () => {
    const queryClient = useQueryClient();
    return useMutation<Payments[], Error, {pourcentage: number, user: User, monthYearGroups: MonthYearGroup[]}>({
        mutationFn: ({pourcentage, user, monthYearGroups}) => paymentsService.createMultiplePaymentsCrossedForMonthYearGroups(pourcentage, user, monthYearGroups),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY})
            // Invalide la liste globale des paiements
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
        }
    });
}