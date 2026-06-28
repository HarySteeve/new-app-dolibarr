import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Payments } from "./PaymentsType";
import { paymentsService } from "./payementsService";

const PAYMENTS_KEY = ["Payments"];

export const usePayments = () => {
    const queryClient = useQueryClient();

    // Récupérer TOUS les paiements
    const useGetPayments = () => {
        return useQuery({
            queryKey: PAYMENTS_KEY,
            queryFn: () => paymentsService.getPayments(),
        });
    };

    // Récupérer les paiements associés à un ID de salaire spécifique
    const useGetPaymentsBySalary = (idSalary: number) => {
        return useQuery({
            queryKey: [...PAYMENTS_KEY, "salary", idSalary],
            queryFn: () => paymentsService.getPaymentsBySalary(idSalary),
            enabled: !!idSalary, // Ne s'exécute que si l'ID est valide
        });
    };

    // 1. Créer un paiement
    const useCreatePayment = () => {
        return useMutation<Payments, Error, Payments>({
            mutationFn: (payload) => paymentsService.createPayment(payload),
            onSuccess: (newPayment) => {
                // Invalide la liste globale des paiements
                queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
                // Invalide aussi la liste spécifique du salaire concerné
                queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", newPayment.fk_salary] });
            },
        });
    };

    // 2. Mettre à jour un paiement
    const useUpdatePayment = () => {
        return useMutation<Payments, Error, { id: number; newValues: Partial<Payments> }>({
            mutationFn: ({ id, newValues }) => paymentsService.updatePayments(id, newValues),
            onSuccess: (updatedPayment) => {
                queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
                queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", updatedPayment.fk_salary] });
            },
        });
    };

    // 3. Supprimer un paiement par son ID
    const useDeletePayment = () => {
        const queryClient = useQueryClient();

        return useMutation<void, Error, { id: number; fkSalary: number }>({
            // On demande fkSalary en paramètre pour pouvoir vider précisément le cache du salaire lié
            mutationFn: ({ id }) => paymentsService.deleteSalaryPayments(id),
            onSuccess: (_, variables) => {
                queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
                queryClient.invalidateQueries({ queryKey: [...PAYMENTS_KEY, "salary", variables.fkSalary] });
            },
        });
    };

    // 4. Purger tous les paiements (Utile pour les phases de test ou de reset de base de données)
    const usePurgeAllSalaryPayments = () => {
        return useMutation<void, Error, void>({
            mutationFn: () => paymentsService.purgeAllSalaryPayments(),
            onSuccess: () => {
                // Réinitialise complètement tout l'historique mis en cache
                queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
            },
        });
    };

    return {
        useGetPayments,
        useGetPaymentsBySalary,
        useCreatePayment,
        useUpdatePayment,
        useDeletePayment,
        usePurgeAllSalaryPayments
    };
}