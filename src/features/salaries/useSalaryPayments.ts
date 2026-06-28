import { useMutation, useQueryClient } from "@tanstack/react-query"
import { salaryPaymentsService, type SalaryPaymentsInterface } from "./salaryPayments";
import { SALARIES_KEY } from "./useSalary";
import { PAYMENTS_KEY } from "./payments/usePayments";

export const useCreateSalaryPayments = () => {
    const queryClient = useQueryClient();

    return useMutation<SalaryPaymentsInterface[], Error, SalaryPaymentsInterface[]>({
        mutationFn: async (payload: SalaryPaymentsInterface[]) => {
            const salaryPaymentsCreated: SalaryPaymentsInterface[] = [];

            for(const salaryPayments of payload) {
                const created = await salaryPaymentsService.createSalaryPayments(salaryPayments);
                
                salaryPaymentsCreated.push(created);
            }

            return salaryPaymentsCreated;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: SALARIES_KEY});
            queryClient.invalidateQueries({queryKey: PAYMENTS_KEY});
        }
    });
}