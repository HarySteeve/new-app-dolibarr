import { useQuery } from "@tanstack/react-query";
import { TableCell } from "@/components/ui/table";
import type { Salary } from "@/features/salaries/SalaryType";
import { salaryService } from "../salaryService";
import { useGetCrossTable } from "../useSalary";
import { useNavigate } from "react-router-dom";

// Supposons que vos fonctions viennent d'un service importé :
// import { salaryService } from "../salaryService";

interface CrossedTableCellProps {
    allSalaries: Salary[];
    userId: number;
    annee: number;
    mois: number;
}

export function CrossedTableCell({ allSalaries, userId, annee, mois }: CrossedTableCellProps) {
    const navigate = useNavigate();
    // Appel TanStack Query isolé par cellule
    const { data, isLoading } = useGetCrossTable(allSalaries, userId, annee, mois);

    if (isLoading) {
        return <TableCell className="text-xs text-muted-foreground animate-pulse">...</TableCell>;
    }

    // Si aucun salaire ou reste à payer égal à 0
    if (!data || data.total === 0) {
        return <TableCell className="text-muted-foreground/50 text-sm">0 €</TableCell>;
    }

    const handleCellClick = () => {
        navigate(`/salaries/alea/details?userId=${userId}&annee=${annee}&mois=${mois}`);
    };

    return (
        <TableCell onClick={handleCellClick} className="font-medium text-sm">
            <span className="text-amber-600 dark:text-amber-500">
                {data.restePayer.toLocaleString()} €
            </span>
            {/* <span className="text-xs text-muted-foreground block text-[10px]">
                Sur {data.total.toLocaleString()} €
            </span> */}
        </TableCell>
    );
}