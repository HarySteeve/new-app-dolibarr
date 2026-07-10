import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetAllPosts, useGetUsers } from "@/features/users/useUser";
import { useMemo, useState } from "react";
import type { UserSearchCriteria } from "@/features/users/UserType";
import UserFilters from "@/features/users/components/UserFilters";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
// import type { Salary } from "../../SalaryType";
// import { salaryService } from "../../salaryService";
// import { useCreateSalariesAlea, useTransformInputAlea } from "../../useSalary";
import { useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { useCreatePaymentsMultiple } from "../../usePayments";
import type { Salary } from "@/features/salaries/SalaryType";
// import ListPaymentsBySalary from "../ListPaymentsBySalary";
import { UserAvatar } from "@/features/users/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
// import ListPaymentsBySalaryGrouped from "../ListPaymentsBySalaryGrouped";

// Interface représentant une ligne groupée par utilisateur
interface GroupedUserSalary {
    fk_user: number;
    user_login: string;
    totalAmount: number;
    salaries: Salary[]; // On garde l'historique des salaires pour la modale
}

export default function ListSalariesUserMoisAnneeAlea() {
    const navigate = useNavigate();
    const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});
    const [isDialogCreateSalaries, setIsDialogCreateSalaries] = useState<boolean>(false);
    const [postePrioritaire, setPostePrioritaire] = useState<string>("");
    const [formDataDialog, SetFormDataDialog] = useState({
        mois: "",
        annee: "",
        montant: "",
    });
    const [salaries, setSalaries] = useState<Salary[]>([]);
    const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    const [isDialogDetailsGroupedOpen, setIsDialogDetailsGroupedOpen] = useState<boolean>(false);
    // On stocke l'utilisateur groupé sélectionné au lieu d'un seul salaire
    const [selectedUserGroup, setSelectedUserGroup] = useState<GroupedUserSalary | null>(null);
    
    // const {data: users} = useGetUsers(activeFilters);
    const { data: posts } = useGetAllPosts();
    // const { mutateAsync: createAlea, isPending: isCreating } = useCreateSalariesAlea();
    // const { mutateAsync: transform, isPending } = useTransformInputAlea();
    // const { mutate: createPaymentsMultiples, isPending: createPaymentsMultiplesPending } = useCreatePaymentsMultiple();
    // const { mutateAsync: createPaymentsMultiples, isPending: createPaymentsMultiplesPending } = useCreatePaymentsMultiple();
    
    // Logique de regroupement des salaires par utilisateur
    const groupedSalaries = useMemo(() => {
        const groups: Record<number, GroupedUserSalary> = {};

        salaries.forEach((salary) => {
            const userId = salary.fk_user;
            const userLogin = salary.user_login || `User #${userId}`;

            if (!groups[userId]) {
                groups[userId] = {
                    fk_user: userId,
                    user_login: userLogin,
                    totalAmount: 0,
                    salaries: []
                };
            }
            groups[userId].totalAmount += salary.amount;
            groups[userId].salaries.push(salary);
        });

        return Object.values(groups);
    }, [salaries]);
    
    const handleClickGenerateSalaries = () => {
        setIsDialogCreateSalaries(true);
    };

    const handleClickDetails = (salary: Salary) => {
        setSelectedSalary(salary);
        setIsDialogDetailsOpen(true);
    }

    const handleClickDetailsGrouped = (group: GroupedUserSalary) => {
        setSelectedUserGroup(group);
        setIsDialogDetailsGroupedOpen(true);
    };

    const handleSubmintGenerateSalaries = async(e: React.FormEvent<HTMLFormElement>) => {
        // e.preventDefault();
        // try {
        //     const salariesConcerned = await createPaymentsMultiples({
        //         posteprioritaire: postePrioritaire, 
        //         annee: Number(formDataDialog.annee), 
        //         mois: Number(formDataDialog.mois), 
        //         montant: Number(formDataDialog.montant)
        //     });
        //     if (salariesConcerned) {
        //         setSalaries(salariesConcerned);
        //         setIsDialogCreateSalaries(false);
        //     }
        // } catch (error) {
        //     console.error(error);
        // }
        // e.preventDefault();
        // createPaymentsMultiples({posteprioritaire: postePrioritaire, annee: Number(formDataDialog.annee), mois: Number(formDataDialog.mois), montant: Number(formDataDialog.montant)},{
        //     onSuccess: (data) => {
        //         setSalaries(data);
        //         console.log("payments multiple avec succes");
        //         setIsDialogCreateSalaries(false);
        //         // navigate("/salaries");
        //     },
        //     onError: (error) => {
        //         console.error("Erreur creation payments multiples: " + error);
        //     }
        // });
        // try {
        //     // 1. Génération locale/calcul des payloads (Salary[]) à combler
        //     const generatedPayloads = await transform({
        //         users, 
        //         mois: Number(formDataDialog.mois), 
        //         annee: Number(formDataDialog.annee), 
        //         salairejournalier: Number(formDataDialog.salairejournalier)
        //     });

        //     console.log("Intervalles d'aléa calculés :", generatedPayloads);
            
        //     // 2. Envoi direct à votre nouvelle fonction de création asynchrone
        //     const majorationValue = Number(formDataDialog.majoration) || 0;
        //     const salariesCreated = await createAlea({ 
        //         payloads: generatedPayloads, 
        //         salairejournalier: Number(formDataDialog.salairejournalier),
        //         majoration: majorationValue 
        //     });

        //     console.log("Salaires d'aléa enregistrés en BDD avec succès !", salariesCreated);

        //     // 3. Nettoyage de l'UI et redirection
        //     setIsDialogCreateSalaries(false);
        //     navigate(`/salaries`);

        // } catch (error) {
        //     console.error("Le processus de génération/création d'aléa a échoué :", error);
        // }
        // const minimalPayloads: Partial<Salary> = {
        //     fk_user: 0,
        //     amount: 0,
        //     datesp: "",
        //     dateep: "",
        //     paye: false,
        // }
        // if(formDataDialog.dateDebut) {
        //     minimalPayloads.datesp = formDataDialog.dateDebut;
        // }
        // if(formDataDialog.dateFin) {
        //     minimalPayloads.dateep = formDataDialog.dateFin;
        // }
        // if(formDataDialog.amount) {
        //     minimalPayloads.amount = Number(formDataDialog.amount);
        // }
        // const finalPayloads = salaryService.parseToSalary(minimalPayloads);
        // if(users != undefined) {
        //     createSalaries({users, payload: finalPayloads}, {
        //         onSuccess: (data) => {
        //             console.log("Salaires multiples generes");
        //             console.table(
        //                 data.map((salary) => ({
        //                     "Ref Salaire": salary.ref_ext,
        //                     "Montant": salary.amount,
        //                     "Date Début": salary.datesp,
        //                     "Date Fin": salary.dateep,
        //                     "ID Usr Dolibarr": salary.fk_user,
        //                 }))
        //             )
        //             setIsDialogCreateSalaries(false);
        //             navigate(`/salaries`);
        //         },
        //         onError: (error) => {
        //             console.error("Erreur Generation salaires Multiples: " + error);
        //         },
        //     })
        // } else {
        //     console.error("Users est undefined ou il y a un probleme");
        // }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Generations Payments alea pour n-Users
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button onClick={() => handleClickGenerateSalaries()}>
                        Generer payments
                    </Button>
                </div>
            </div>

            {/* Bloc filtres */}
            {/* <UserFilters onSearch={setActiveFilters}/> */}

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Liste des Salaires par Utilisateur</h2>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID Utilisateur</TableHead>
                                <TableHead>Utilisateur</TableHead>
                                <TableHead>Nombre de contrats/Salaires</TableHead>
                                <TableHead>Montant Cumulé</TableHead>
                                <TableHead className="w-[1%] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {groupedSalaries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                groupedSalaries.map((row) => (
                                    <TableRow key={row.fk_user}>
                                        <TableCell className="font-mono text-xs">{row.fk_user}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <UserAvatar userId={row.fk_user} login={row.user_login} size="sm" />
                                                <span className="font-medium">{row.user_login}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{row.salaries.length}</TableCell>
                                        <TableCell className="font-semibold text-primary">
                                            {row.totalAmount.toLocaleString()} €
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button onClick={() => handleClickDetailsGrouped(row)} variant="outline" size="sm">
                                                Voir détails
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Liste Salaires concernes</h2>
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
            <Dialog open={isDialogCreateSalaries} onOpenChange={setIsDialogCreateSalaries}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Generation de payments</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmintGenerateSalaries} className="space-y-4">
                        {/* Date debut */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Mois</Label>
                            <Input
                                id="dialog-name"
                                type="text"
                                value={formDataDialog.mois}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, mois: e.target.value}))}
                            />
                        </div>

                        {/* Date fin */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Annee</Label>
                            <Input
                                id="dialog-name"
                                type="text"
                                value={formDataDialog.annee}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, annee: e.target.value}))}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Poste prioritaire</Label>
                            <Select value={postePrioritaire} onValueChange={setPostePrioritaire}>
                                <SelectTrigger><SelectValue placeholder="Poste" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tous les postes</SelectItem>
                                    {posts?.map((poste) => (
                                        <SelectItem key={poste} value={poste}>{poste}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Montant */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Montant</Label>
                            <Input
                                id="dialog-reference"
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.montant}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, montant: e.target.value}))}
                                placeholder="Ex: 100"
                            />
                        </div>

                        {/* Actions */}
                        {/* <div className="flex justify-end gap-2 pt-2">
                            <Button onClick={() => setIsDialogCreateSalaries(false)} type="button" variant="outline">
                                Annuler
                            </Button>
                            <Button type="submit">
                                {createPaymentsMultiplesPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Traitement...
                                    </>
                                ) : (
                                    "Payer"
                                )}
                            </Button>
                        </div> */}
                    </form>
                </DialogContent>
            </Dialog>
            {/* Dialog Détails Groupés */}
            {/* <Dialog open={isDialogDetailsGroupedOpen} onOpenChange={setIsDialogDetailsGroupedOpen}>
                <DialogContent className="sm:max-w-3xl">
                    {selectedUserGroup ? (
                        <ListPaymentsBySalaryGrouped salaries={selectedUserGroup.salaries} />
                    ) : (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                            Aucun utilisateur sélectionné.
                        </div>
                    )}
                </DialogContent>
            </Dialog> */}
            {/* <Dialog open={isDialogDetailsOpen} onOpenChange={setIsDialogDetailsOpen}>
                <DialogContent className="sm:max-w-2xl">{/* CSS anilay ao ambony ihany aloha 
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
            </Dialog> */}
        </div>
        
    );
}