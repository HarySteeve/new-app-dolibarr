import { useMutation, useQueryClient } from "@tanstack/react-query"
import { salaryPaymentsService, type SalaryPaymentsInterface } from "./salaryPayments";
import { SALARIES_KEY } from "./useSalary";
import { PAYMENTS_KEY } from "./payments/usePayments";

export const useCreateSalaryPayments = () => {
    const queryClient = useQueryClient();

    return useMutation<
        SalaryPaymentsInterface[], 
        Error, 
        { payload: SalaryPaymentsInterface[]; onProgress?: (progress: number) => void }
    >({
        mutationFn: async ({ payload, onProgress }) => {
            const salaryPaymentsCreated: SalaryPaymentsInterface[] = [];
            const batchSize = 5;
            const total = payload.length;

            for (let i = 0; i < total; i += batchSize) {
                const batch = payload.slice(i, i + batchSize);
                
                // Si tu as basculé sur la fonction importAll optimisée plus haut, 
                // tu peux directement l'appeler ici. Sinon, voici la version Promise.all :
                const results = await Promise.all(
                    batch.map(sp => salaryPaymentsService.createSalaryPayments(sp))
                );
                salaryPaymentsCreated.push(...results);

                if (onProgress) {
                    const progress = Math.round((Math.min(i + batchSize, total) / total) * 100);
                    onProgress(progress);
                }
            }
            return salaryPaymentsCreated;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SALARIES_KEY });
            queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
        }
    });
};