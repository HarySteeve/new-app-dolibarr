import { useMemo, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useGetUsers } from "@/features/users/useUser";
import { useGetSalaries } from "../useSalary";
import { CrossedTableCell } from "./CrossedTableCell"; 
import { salaryService } from "../salaryService";
import { CrossedTableFooterCell } from "./CrossedTableFooterCell";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";
import { Label } from "@/components/ui/label";
import { useCreateMultiplePaymentsCrossedForMonthYearGroups, useCreateMultiplePaymentsCrossedForUsers } from "../payments/usePayments";
// import { salaryService } from "../salaryService";

export default function ListSalariesUserMoisAnneeAlea() {
    const { data: allSalaries = [], isLoading: salariesLoading } = useGetSalaries();
    const { data: allUsers = [], isLoading: usersLoading } = useGetUsers();
    const { mutate: createMultiplePaymentsCrossedForUsers , isPending: isPaymentsForUsers} = useCreateMultiplePaymentsCrossedForUsers();
    const { mutate: createMultiplePaymentsCrossedForMonthYearGroups , isPending: isPaymentsForMonthYearGroups} = useCreateMultiplePaymentsCrossedForMonthYearGroups();

    const [pourcentage, setPourcentage] = useState<string>("");

    // Génération synchrone et unique de la liste des mois/années présents
    const uniqueMonthsYears = useMemo(() => {
        if (!allSalaries.length) return [];
        return salaryService.getUniqueMonthsYearsList(allSalaries);
    }, [allSalaries]);

    // Écran de chargement initial global
    if (salariesLoading || usersLoading) {
        return <div className="p-8 text-center text-sm text-muted-foreground">Chargement des structures...</div>;
    }

    const handlePayRow = (m: number, a: number) => {
        console.log(`Payer TOUS les utilisateurs pour la période : ${m}-${a}`);
        const confirmFirst = window.confirm(
            "TOUT PAYER?"
        );
    
        if (!confirmFirst) return;
        createMultiplePaymentsCrossedForUsers({pourcentage: Number(pourcentage), users: allUsers, monthYearGroup: {mois: m, annee: a}},{
            onSuccess: (data) => {
                console.log("Payments effectues avec succes " + data.length);
            }, onError: (error) => {
                throw new Error("[erreur creation payment lignes]: " + error)
            }
        })
        // Exemple : openModal({ mois: m, annee: a, userId: "all" })
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tableau croisé des restes à payer
                    </h1>
                </div>
                <div className="space-y-1">
                    <Label htmlFor="pourcentage">Pourcentage</Label>
                    <Input
                        id="pourcentage"
                        type="text"
                        inputMode="decimal"
                        onChange={(e) => {setPourcentage(e.target.value)}}
                        placeholder="1 - 100"
                    />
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
                                {allUsers.map((user) => {
                                    // Fonction déclenchée au clic sur la colonne
                                    const handlePayColumn = (userId: number) => {
                                        console.log(`Payer TOUTES les périodes pour l'ID Utilisateur : ${userId}`);
                                        const confirmFirst = window.confirm(
                                            "TOUT PAYER?"
                                        );
                                    
                                        if (!confirmFirst) return;
                                        console.log(`LENGHT: ${uniqueMonthsYears.length}`);
                                        uniqueMonthsYears.map((x) => console.log(`mois: ${x.mois}, annee: ${x.annee}`))
                                        console.log(`USERS: ${user.lastname}`)
                                        createMultiplePaymentsCrossedForMonthYearGroups({pourcentage: Number(pourcentage), user: user, monthYearGroups: uniqueMonthsYears}, {
                                            onSuccess: (data) => {
                                                console.log("Payments succes " + data.length)
                                            }, onError: (error) => {
                                                throw new Error("[erreur payments colonnes]:" + error);
                                            }
                                        })
                                        // Exemple : navigate(`/payments/batch?userId=${userId}`)
                                    };

                                    return (
                                        <TableHead key={user.id} className="py-3">
                                            <div className="flex flex-col gap-1 items-start">
                                                <span className="font-semibold text-foreground">{user.lastname}</span>
                                                <Button 
                                                    size="xs" 
                                                    variant="link" 
                                                    className="h-auto p-0 text-[11px] text-amber-600 dark:text-amber-500 hover:text-amber-700 font-normal"
                                                    onClick={() => handlePayColumn(user.id!)}
                                                >
                                                    Tout payer
                                                </Button>
                                            </div>
                                        </TableHead>
                                    );
                                })}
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
                                            <Button 
                                                size="xs" 
                                                variant="ghost" 
                                                className="h-7 px-2 text-xs text-primary"
                                                onClick={() => handlePayRow(period.mois, period.annee)}
                                            >
                                                <CreditCard className="mr-1 h-3 w-3" /> Payer
                                            </Button>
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