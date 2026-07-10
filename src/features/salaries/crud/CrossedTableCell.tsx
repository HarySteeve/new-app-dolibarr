import { useQuery } from "@tanstack/react-query";
import { TableCell } from "@/components/ui/table";
import type { Salary } from "@/features/salaries/SalaryType";
import { salaryService } from "../salaryService";

// Supposons que vos fonctions viennent d'un service importé :
// import { salaryService } from "../salaryService";

interface CrossedTableCellProps {
    allSalaries: Salary[];
    userId: number;
    annee: number;
    mois: number;
}

export function CrossedTableCell({ allSalaries, userId, annee, mois }: CrossedTableCellProps) {
    // Appel TanStack Query isolé par cellule
    const { data, isLoading } = useQuery({
        queryKey: ["salaries", "crossed-cell", userId, annee, mois],
        queryFn: () => salaryService.getSalariesByYearMonthUser(allSalaries, userId, annee, mois),
        enabled: allSalaries.length > 0, // Ne s'exécute que si on a des salaires
    });

    if (isLoading) {
        return <TableCell className="text-xs text-muted-foreground animate-pulse">...</TableCell>;
    }

    // Si aucun salaire ou reste à payer égal à 0
    if (!data || data.total === 0) {
        return <TableCell className="text-muted-foreground/50 text-sm">0 €</TableCell>;
    }

    return (
        <TableCell className="font-medium text-sm">
            <span className="text-amber-600 dark:text-amber-500">
                {data.restePayer.toLocaleString()} €
            </span>
            {/* <span className="text-xs text-muted-foreground block text-[10px]">
                Sur {data.total.toLocaleString()} €
            </span> */}
        </TableCell>
    );
}