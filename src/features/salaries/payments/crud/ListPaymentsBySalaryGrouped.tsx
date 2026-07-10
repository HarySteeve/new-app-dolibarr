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

// Composant intermédiaire interne pour récupérer les paiements d'un seul salaire de la liste
function PaymentRowLoader({ salary, onPaymentsLoaded }: { salary: Salary, onPaymentsLoaded: (amount: number, paymentsList: any[]) => void }) {
    const { data: payments } = useGetPaymentsBySalary(salary.id!);

    // On utilise un effet ou un calcul direct pour remonter les infos si nécessaire, 
    // mais le plus simple est de gérer le rendu de chaque paiement directement ici.
    if (!payments) return null;

    return (
        <>
            {payments.map((row) => (
                <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs">{row.id}</TableCell>
                    <TableCell className="text-xs font-medium text-muted-foreground">Ref: {salary.ref_ext}</TableCell>
                    <TableCell className="font-medium">{row.datepaye}</TableCell>
                    <TableCell className="text-emerald-600 font-medium">+{row.amount} €</TableCell>
                </TableRow>
            ))}
        </>
    );
}

export default function ListPaymentsBySalaryGrouped({ salaries }: ListPaymentsBySalaryProps) {
    // 1. Somme totale due pour l'ensemble des fiches de cet utilisateur
    const totalSalaryAmount = salaries.reduce((sum, s) => sum + (s.amount || 0), 0);

    // Note : Pour obtenir le total payé de manière synchronisée de plusieurs requêtes parallèles sans casser l'architecture,
    // le plus propre est de laisser chaque ligne afficher ses données ou d'avoir une API globale.
    // Si votre hook `useGetPaymentsBySalary` effectue des requêtes isolées, voici un affichage clair :

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between border-b pb-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        Historique des Paiements de l'utilisateur
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Cumul des salaires dus : <span className="font-bold text-foreground">{totalSalaryAmount} €</span>
                    </p>
                </div>
            </div>

            <section className="space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Détails des transactions</h2>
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
                            {salaries.map((salary) => (
                                <PaymentRowLoader 
                                    key={salary.id} 
                                    salary={salary} 
                                    onPaymentsLoaded={() => {}} 
                                />
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </section>
        </div>
    );
}