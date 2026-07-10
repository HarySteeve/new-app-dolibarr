import { useMemo } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetUsers } from "@/features/users/useUser";
import { useGetSalaries } from "../useSalary";
import { CrossedTableCell } from "./CrossedTableCell"; 
import { salaryService } from "../salaryService";
import { CrossedTableFooterCell } from "./CrossedTableFooterCell";
// import { salaryService } from "../salaryService";

export default function ListSalariesUserMoisAnneeAlea() {
    const { data: allSalaries = [], isLoading: salariesLoading } = useGetSalaries();
    const { data: allUsers = [], isLoading: usersLoading } = useGetUsers();

    // Génération synchrone et unique de la liste des mois/années présents
    const uniqueMonthsYears = useMemo(() => {
        if (!allSalaries.length) return [];
        return salaryService.getUniqueMonthsYearsList(allSalaries);
    }, [allSalaries]);

    // Écran de chargement initial global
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
                        {/* En-tête du tableau croisé (Les utilisateurs en colonnes) */}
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

                        {/* Corps du tableau croisé (Les périodes en lignes) */}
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
                                        {/* Colonne 1 : Label de la période */}
                                        <TableCell className="font-mono font-medium text-sm">
                                            {period.mois.toString().padStart(2, "0")}-{period.annee}
                                        </TableCell>

                                        {/* Multi-colonnes : Rendu asynchrone des cellules utilisateurs */}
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