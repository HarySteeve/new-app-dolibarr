```TypeScript
import { useEffect } from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { useGetPaymentsBySalary } from "../usePayments";
import type { Salary } from "@/features/salaries/SalaryType";

interface PaymentRowLoaderProps {
    salary: Salary;
    onPaymentsCalculated: (salaryId: number, amountPaid: number) => void;
}

function PaymentRowLoader({ salary, onPaymentsCalculated }: PaymentRowLoaderProps) {
    const { data: payments } = useGetPaymentsBySalary(salary.id!);

    // 1. Obtenir la date d'aujourd'hui au format YYYY-MM-DD (en tenant compte du fuseau horaire local)
    const todayStr = new Date().toLocaleDateString("fr-CA"); // Génère directement "YYYY-MM-DD"

    // 2. Filtrer les paiements pour ne garder que ceux d'aujourd'hui
    const todayPayments = payments?.filter((p) => p.datepaye === todayStr) || [];

    // 3. Calculer le total basé uniquement sur les paiements filtrés du jour
    const currentSalaryTotalPaid = todayPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    // Notifier le composant parent dès que la valeur change
    useEffect(() => {
        if (payments) {
            onPaymentsCalculated(salary.id!, currentSalaryTotalPaid);
        }
    }, [currentSalaryTotalPaid, payments, salary.id, onPaymentsCalculated]);

    if (!payments) return null;

    return (
        <>
            {todayPayments.map((row) => (
                <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs">{row.id}</TableCell>
                    <TableCell className="text-xs font-medium text-muted-foreground">
                        Ref: {salary.ref_ext}
                    </TableCell>
                    <TableCell className="font-medium">{row.datepaye}</TableCell>
                    <TableCell className="text-emerald-600 font-medium">
                        +{row.amount?.toLocaleString()} €
                    </TableCell>
                </TableRow>
            ))}
        </>
    );
}