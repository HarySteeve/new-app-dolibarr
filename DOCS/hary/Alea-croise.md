```TypeScript
import { TableCell } from "@/components/ui/table";
import { useGetCrossTable } from "../useSalary";
import { useNavigate } from "react-router-dom"; // 1. Importer useNavigate
import type { Salary } from "@/features/salaries/SalaryType";

interface CrossedTableCellProps {
    allSalaries: Salary[];
    userId: number;
    annee: number;
    mois: number;
}

export function CrossedTableCell({ allSalaries, userId, annee, mois }: CrossedTableCellProps) {
    const navigate = useNavigate(); // 2. Initialiser le hook
    const { data, isLoading } = useGetCrossTable(allSalaries, userId, annee, mois);

    if (isLoading) {
        return <TableCell className="text-xs text-muted-foreground animate-pulse">...</TableCell>;
    }

    if (!data || data.total === 0) {
        return <TableCell className="text-muted-foreground/50 text-sm">0 €</TableCell>;
    }

    // 3. Fonction de redirection lors du clic
    const handleCellClick = () => {
        navigate(`/salaries/details?userId=${userId}&annee=${annee}&mois=${mois}`);
    };

    return (
        <TableCell 
            onClick={handleCellClick}
            className="font-medium text-sm cursor-pointer hover:bg-muted/60 transition-colors select-none"
            title="Cliquez pour voir les détails"
        >
            <span className="text-amber-600 dark:text-amber-500">
                {data.restePayer.toLocaleString()} €
            </span>
        </TableCell>
    );
}
```
```TypeScript
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetCrossTable } from "../useSalary";
import { useNavigate, useSearchParams } from "react-router-dom"; // 1. Importer useSearchParams
import { useState } from "react";
import type { Salary } from "../SalaryType";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import ListPaymentsBySalary from "../payments/crud/ListPaymentsBySalary";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/features/users/components/UserAvatar";
import { ArrowLeft } from "lucide-react"; // Optionnel : icône de retour

interface ListDetailsTableauCroiseProps {
    allSalaries: Salary[]; // Conserver allSalaries global pour alimenter la fonction de filtrage
}

export default function ListDetailsTableauCroise({ allSalaries }: ListDetailsTableauCroiseProps) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams(); // 2. Récupérer les filtres de l'URL

    // 3. Extraire et convertir les valeurs depuis l'URL
    const userId = Number(searchParams.get("userId"));
    const annee = Number(searchParams.get("annee"));
    const mois = Number(searchParams.get("mois"));

    // Appeler la requête filtrée grâce aux paramètres d'URL dynamiques
    const { data: salaries, isLoading } = useGetCrossTable(allSalaries, userId, annee, mois);
    
    const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    const handleClickDetails = (salary: Salary) => {
        setSelectedSalary(salary);
        setIsDialogDetailsOpen(true);
    };

    if (isLoading) {
        return <div className="p-8 text-center text-sm text-muted-foreground">Chargement des détails...</div>;
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page avec bouton retour */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Détails des Salaires — Période {mois.toString().padStart(2, '0')}/{annee}
                        </h1>
                    </div>
                    <p className="text-sm text-muted-foreground pl-10">
                        Visualisation des fiches pour l'utilisateur sélectionné
                    </p>
                </div>
            </div>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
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
                            {!salaries || salaries.salaries.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé pour cette sélection.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                salaries.salaries.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-mono text-xs">{row.id}</TableCell>
                                        <TableCell className="font-medium text-primary">{row.ref_ext}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {row.id && <UserAvatar userId={row.id} login={row.user_login!} size="sm" />}
                                                <span className="font-medium">{row.user_login!}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{row.datesp}</TableCell>
                                        <TableCell>{row.dateep}</TableCell>
                                        <TableCell className="font-medium">{row.amount.toLocaleString()} €</TableCell>
                                        <TableCell>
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
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader />
                    {(selectedSalary && selectedSalary.id !== undefined) ? (
                        <ListPaymentsBySalary idSalary={selectedSalary.id} />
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