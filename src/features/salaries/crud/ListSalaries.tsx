import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetSalaries } from "../useSalary";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import type { Salary } from "../SalaryType";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { Payments } from "../payments/PaymentsType";
import { paymentsService } from "../payments/payementsService";
import { useCreatePayment } from "../payments/usePayments";
import ListPaymentsBySalary from "../payments/crud/ListPaymentsBySalary";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/features/users/components/UserAvatar";

export default function ListSalaries() {
    const navigate = useNavigate();
    const { data: salaries } = useGetSalaries();

    const { mutate: createPayments, isPending: isCreatePaymentsLoading } = useCreatePayment();

    const [formDataDialog, SetFormDataDialog] = useState({
        amounts: "",
        date_payments: "",
    });
    const [isDialogPaymentsOpen, setIsDialogPaymentsOpen] = useState<boolean>(false);
    const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    const handleClickPayment = (salary: Salary) => {
        setSelectedSalary(salary);

        setIsDialogPaymentsOpen(true);
    }

    const handleClickDetails = (salary: Salary) => {
        setSelectedSalary(salary);
        setIsDialogDetailsOpen(true);
    }

    const clearFormDataDialog = () => {
        SetFormDataDialog({
            amounts: "",
            date_payments: "",
        });
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const minimalPayloads: Partial<Payments> = {
            fk_salary: 0,
            amounts: {0: "0"},
            datep: "",
            datepaye: "",
            datev: "",
        }

        if(!selectedSalary || selectedSalary.id === undefined) {
            console.error("Aucun salaire sélectionné ou ID manquant");
            return;
        } 

        minimalPayloads.fk_salary = selectedSalary.id;

        if(formDataDialog.amounts) {
            minimalPayloads.amounts = {
                [selectedSalary.id]: formDataDialog.amounts
            };
            }
        if(formDataDialog.date_payments) {
            minimalPayloads.datep = formDataDialog.date_payments;
            minimalPayloads.datepaye = formDataDialog.date_payments;
            minimalPayloads.datev = formDataDialog.date_payments;
        }

        const finalPayload = paymentsService.parsedToPayments(minimalPayloads);

        createPayments(finalPayload, {
            onSuccess: (data) => {
                clearFormDataDialog();
                setIsDialogPaymentsOpen(false);
                console.log("Salaire créé avec succès dans Dolibarr :", data);
            },
            onError: (error) => {
                // L'erreur lancée par votre "throw new Error" arrivera directement ici
                console.error("L'enregistrement a échoué :", error.message);
            }
        });
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Liste Salaires
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button onClick={() => navigate("/salaries/create")}>
                        Creer un salaire
                    </Button>
                </div>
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
                            {salaries?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                salaries?.map((row) => (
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
                                                <Button aria-disabled={row.paye} onClick={() => handleClickPayment(row)} size="sm" disabled={row.paye}>
                                                    Payer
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
            <Dialog open={isDialogPaymentsOpen} onOpenChange={setIsDialogPaymentsOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Payer le salaire {selectedSalary?.ref_ext}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Date payment */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Date payment</Label>
                            <Input
                                id="dialog-name"
                                type="date"
                                value={formDataDialog.date_payments}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, date_payments: e.target.value}))}
                            />
                        </div>

                        {/* Montant */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Montant</Label>
                            <Input
                                id="dialog-reference"
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.amounts}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, amounts: e.target.value}))}
                                placeholder="Ex: 100"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" onClick={() => setIsDialogPaymentsOpen(false)} variant="outline">
                                Annuler
                            </Button>
                            <Button type="submit" disabled={isCreatePaymentsLoading}>
                                {isCreatePaymentsLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Traitement...
                                    </>
                                ) : (
                                    "Payer"
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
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