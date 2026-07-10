import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetCrossTable, useGetSalaries } from "../useSalary";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import type { Salary } from "../SalaryType";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import ListPaymentsBySalary from "../payments/crud/ListPaymentsBySalary";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/features/users/components/UserAvatar";

// interface CrossedTableCellProps {
//     allSalaries: Salary[];
//     userId: number;
//     annee: number;
//     mois: number;
// }

export default function ListDetailsTableauCroise() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams(); // 2. Récupérer les filtres de l'URL

    // 3. Extraire et convertir les valeurs depuis l'URL
    const userId = Number(searchParams.get("userId"));
    const annee = Number(searchParams.get("annee"));
    const mois = Number(searchParams.get("mois"));
    const {data: allSalaries} = useGetSalaries();
    const { data: salaries } = useGetCrossTable(allSalaries || [], userId, annee, mois);
    const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    const handleClickDetails = (salary: Salary) => {
        setSelectedSalary(salary);
        setIsDialogDetailsOpen(true);
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <Button onClick={() => navigate(-1)} variant="ghost" size="icon" className="h-8 w-8">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Liste Salaires
                    </h1>
                </div>

                {/* <div className="flex items-center gap-2">
                    <Button onClick={() => navigate("/salaries/create")}>
                        Creer un salaire
                    </Button>
                </div> */}
            </div>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                    <p className="text-sm text-muted-foreground">
                        Liste des éléments.
                    </p>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Ref Ext</TableHead>
                                <TableHead>User Login</TableHead>
                                <TableHead>Date debut</TableHead>
                                <TableHead>Date fin</TableHead>
                                <TableHead>Montant</TableHead>
                                <TableHead>Est paye</TableHead>
                                <TableHead className="w-[1%]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {salaries?.salaries.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                salaries?.salaries.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-mono text-xs">{row.id}</TableCell>
                                        <TableCell className="font-medium text-primary">{row.ref_ext}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {/* Récupération sécurisée de l'avatar */}
                                                {row.id && <UserAvatar userId={row.id} login={row.user_login!} size="sm" />}
                                                <span className="font-medium">{row.user_login!}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{row.datesp}</TableCell>
                                        <TableCell>{row.dateep}</TableCell>
                                        <TableCell className="font-medium">{row.amount}</TableCell>
                                        <TableCell>
                                            {/* Rendu visuel propre à l'aide de ton composant Badge */}
                                            {row.paye ? (
                                                <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                                                    Payé
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20">
                                                    Non payé
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button onClick={() => handleClickDetails(row)} variant="outline" size="sm">
                                                    Voir détails
                                                </Button>
                                                {/* On peut désactiver le bouton si déjà payé, ou le laisser selon ta logique Dolibarr */}
                                                {/* <Button aria-disabled={row.paye} onClick={() => handleClickPayment(row)} size="sm" disabled={row.paye}>
                                                    Payer
                                                </Button> */}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </section>
            <Dialog open={isDialogDetailsOpen} onOpenChange={setIsDialogDetailsOpen}>
                <DialogContent className="sm:max-w-2xl">{/* CSS anilay ao ambony ihany aloha */}
                    <DialogHeader>
                    </DialogHeader>
                    {(selectedSalary && selectedSalary.id !== undefined)? (
                        <ListPaymentsBySalary idSalary={selectedSalary.id}/>
                    ) : (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                            Aucun salaire sélectionné.
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}