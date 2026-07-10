import { useEffect, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetPaymentsBySalary } from "../usePayments";
import type { Salary } from "@/features/salaries/SalaryType";

interface ListPaymentsBySalaryProps {
    salaries: Salary[];
}

interface PaymentRowLoaderProps {
    salary: Salary;
    onPaymentsCalculated: (salaryId: number, amountPaid: number) => void;
}

// Composant intermédiaire interne optimisé
function PaymentRowLoader({ salary, onPaymentsCalculated }: PaymentRowLoaderProps) {
    const { data: payments } = useGetPaymentsBySalary(salary.id!);

    const todayStr = new Date().toLocaleDateString("fr-CA"); // Génère directement "YYYY-MM-DD"
    console.log(`DATE TODAY ${todayStr}`);

    // 2. Filtrer les paiements pour ne garder que ceux d'aujourd'hui
    const todayPayments = payments?.filter((p) => p.datepaye === todayStr) || [];

    // Calculer le total payé pour CE salaire précis dès que les données arrivent
    const currentSalaryTotalPaid = todayPayments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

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

export default function ListPaymentsBySalaryGrouped({ salaries }: ListPaymentsBySalaryProps) {
    // État pour suivre le montant payé de chaque salaire : { [salaryId]: montantPayé }
    const [trackedPayments, setTrackedPayments] = useState<Record<number, number>>({});

    // 1. Somme totale due (Montant initial cumulé de tous les salaires)
    const totalSalaryAmount = salaries.reduce((sum, s) => sum + (s.amount || 0), 0);

    // Callback pour enregistrer le montant retourné par chaque ligne
    const handlePaymentsCalculated = (salaryId: number, amountPaid: number) => {
        setTrackedPayments((prev) => {
            // Éviter un re-render inutile si la valeur n'a pas changé
            if (prev[salaryId] === amountPaid) return prev;
            return { ...prev, [salaryId]: amountPaid };
        });
    };

    // 2. Somme totale payée calculée à partir de notre état de suivi
    const totalPaid = Object.values(trackedPayments).reduce((sum, amount) => sum + amount, 0);

    // 3. Reste à payer global
    const restToPaid = Math.max(0, totalSalaryAmount - totalPaid);

    return (
        <div className="flex flex-col gap-6">
            {/* Header de la modale avec les statistiques globales cumulées */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b pb-4">
                <div className="space-y-1">
                    <h1 className="text-xl font-semibold tracking-tight">
                        Historique des Paiements de l'utilisateur
                    </h1>
                    <div className="flex flex-col sm:flex-row sm:gap-4 text-sm text-muted-foreground">
                        <p>
                            Cumul des salaires dus :{" "}
                            <span className="font-semibold text-foreground">{totalSalaryAmount.toLocaleString()} €</span>
                        </p>
                        <p className="hidden sm:block">•</p>
                        <p>
                            Total payé :{" "}
                            <span className="font-semibold text-emerald-600">{totalPaid.toLocaleString()} €</span>
                        </p>
                        <p className="hidden sm:block">•</p>
                        {/* <p>
                            Reste à payer :{" "}
                            <span className="font-semibold tracking-tight text-amber-600 dark:text-amber-500">{restToPaid.toLocaleString()} €</span>
                        </p> */}
                        {/* <h2 className="text-xl font-bold tracking-tight text-amber-600 dark:text-amber-500">
                            Reste à payer : {restToPaid.toLocaleString()} €
                        </h2> */}
                    </div>
                </div>

                {/* <div className="space-y-1 md:text-right">
                    <h2 className="text-xl font-bold tracking-tight text-amber-600 dark:text-amber-500">
                        Reste à payer : {restToPaid.toLocaleString()} €
                    </h2>
                </div> */}
            </div>

            {/* Bloc tableau */}
            <section className="space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Détails des transactions</h2>
                    <p className="text-sm text-muted-foreground">
                        Liste de tous les versements effectués sur les {salaries.length} contrat(s) concerné(s).
                    </p>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID Paiement</TableHead>
                                <TableHead>Origine Salaire</TableHead>
                                <TableHead>Date Paiement</TableHead>
                                <TableHead>Montant Versé</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {salaries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                                        Aucun salaire associé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                salaries.map((salary) => (
                                    <PaymentRowLoader
                                        key={salary.id}
                                        salary={salary}
                                        onPaymentsCalculated={handlePaymentsCalculated}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </section>
        </div>
    );
}