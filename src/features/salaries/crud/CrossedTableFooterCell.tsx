import { TableCell } from "@/components/ui/table";
import { useQueries } from "@tanstack/react-query";
import type { Salary } from "@/features/salaries/SalaryType";
import { salaryService } from "../salaryService";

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