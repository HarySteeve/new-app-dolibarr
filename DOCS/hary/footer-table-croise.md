```TypeScript
import { TableCell } from "@/components/ui/table";
import { useQueries } from "@tanstack/react-query";
import type { Salary } from "@/features/salaries/SalaryType";

interface CrossedTableFooterCellProps {
    allSalaries: Salary[];
    userId: number;
    periods: Array<{ mois: number; annee: number }>;
}

export function CrossedTableFooterCell({ allSalaries, userId, periods }: CrossedTableFooterCellProps) {
    // On utilise useQueries pour récupérer en parallèle toutes les données du cache de cet utilisateur
    const queries = useQueries({
        queries: periods.map((period) => ({
            queryKey: ["salaries", "crossed-cell", userId, period.annee, period.mois], // Doit matcher le key de useGetCrossTable
            // Si useGetCrossTable utilise une autre clé, utilisez le hook directement ou la fonction sous-jacente
            queryFn: () => salaryService.getSalariesByYearMonthUser(allSalaries, userId, period.annee, period.mois),
            enabled: allSalaries.length > 0,
        })),
    });

    const isLoading = queries.some((q) => q.isLoading);

    if (isLoading) {
        return <TableCell className="text-xs text-muted-foreground animate-pulse">Calcul...</TableCell>;
    }

    // Accumulation des restes à payer de toutes les périodes de cet utilisateur
    const globalRestePayer = queries.reduce((sum, query) => {
        return sum + (query.data?.restePayer || 0);
    }, 0);

    return (
        <TableCell className="font-bold text-sm bg-muted/30">
            <span className={globalRestePayer > 0 ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground"}>
                {globalRestePayer.toLocaleString()} €
            </span>
        </TableCell>
    );
}

```

```TypeScript
import { useMemo } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableFooter, // 1. Importer TableFooter
} from "@/components/ui/table";
import { useGetUsers } from "@/features/users/useUser";
import { useGetSalaries } from "../useSalary";
import { CrossedTableCell } from "./CrossedTableCell"; 
import { CrossedTableFooterCell } from "./CrossedTableFooterCell"; // 2. Importer la cellule de footer
import { salaryService } from "../salaryService";

export default function ListSalariesUserMoisAnneeAlea() {
    const { data: allSalaries = [], isLoading: salariesLoading } = useGetSalaries();
    const { data: allUsers = [], isLoading: usersLoading } = useGetUsers();

    const uniqueMonthsYears = useMemo(() => {
        if (!allSalaries.length) return [];
        return salaryService.getUniqueMonthsYearsList(allSalaries);
    }, [allSalaries]);

    if (salariesLoading || usersLoading) {
        return <div className="p-8 text-center text-sm text-muted-foreground">Chargement des structures...</div>;
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tableau croisé des restes à payer
                    </h1>
                </div>
            </div>

            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Suivi par Période</h2>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead className="w-[150px]">Mois / Année</TableHead>
                                {allUsers.map((user) => (
                                    <TableHead key={user.id}>
                                        {user.lastname}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {uniqueMonthsYears.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={allUsers.length + 1}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun historique de salaire trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                uniqueMonthsYears.map((period) => (
                                    <TableRow key={`${period.mois}-${period.annee}`}>
                                        <TableCell className="font-mono font-medium text-sm">
                                            {period.mois.toString().padStart(2, "0")}-{period.annee}
                                        </TableCell>

                                        {allUsers.map((user) => (
                                            <CrossedTableCell
                                                key={`${period.mois}-${period.annee}-${user.id}`}
                                                allSalaries={allSalaries}
                                                userId={user.id!}
                                                annee={period.annee}
                                                mois={period.mois}
                                            />
                                        ))}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>

                        {/* 3. Ajout du pied de page contenant les totaux par colonne */}
                        {uniqueMonthsYears.length > 0 && (
                            <TableFooter className="border-t bg-muted/50 font-bold">
                                <TableRow>
                                    <TableCell className="text-sm font-semibold">Total Général</TableCell>
                                    {allUsers.map((user) => (
                                        <CrossedTableFooterCell
                                            key={`footer-${user.id}`}
                                            allSalaries={allSalaries}
                                            userId={user.id!}
                                            periods={uniqueMonthsYears}
                                        />
                                    ))}
                                </TableRow>
                            </TableFooter>
                        )}
                    </Table>
                </div>
            </section>
        </div>
    );
}