import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetUsers } from "@/features/users/useUser";
import { useState } from "react";
import type { UserSearchCriteria } from "@/features/users/UserType";
import UserFilters from "@/features/users/components/UserFilters";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { Salary } from "../../SalaryType";
import { salaryService } from "../../salaryService";
import { useCreateSalariesAlea, useTransformInputAlea } from "../../useSalary";
import { useNavigate } from "react-router-dom";
import { UserAvatar } from "@/features/users/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function ListUsersGenerateSalariesAlea() {
    const navigate = useNavigate();
    const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});
    const [isDialogCreateSalaries, setIsDialogCreateSalaries] = useState<boolean>(false);
    const [formDataDialog, SetFormDataDialog] = useState({
        mois: "",
        annee: "",
        salairejournalier: "",
        majoration: "",
        isSamedi: false,
        isDimanche: false,
        majorationWeekEnd: "",
    });
    
    const {data: users} = useGetUsers(activeFilters);
    const { mutateAsync: createAlea, isPending: isCreating } = useCreateSalariesAlea();
    const { mutateAsync: transform, isPending: isTransforming } = useTransformInputAlea();

    const handleClickGenerateSalaries = () => {
        setIsDialogCreateSalaries(true);
    };

    const handleSubmintGenerateSalaries = async(e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        try {
            // 1. Génération locale/calcul des payloads (Salary[]) à combler
            const generatedPayloads = await transform({
                users, 
                mois: Number(formDataDialog.mois), 
                annee: Number(formDataDialog.annee), 
                salairejournalier: Number(formDataDialog.salairejournalier),
                isSamedi: formDataDialog.isSamedi,
                isDimanche: formDataDialog.isDimanche,
            });

            console.log("Intervalles d'aléa calculés :", generatedPayloads);
            
            // 2. Envoi direct à votre nouvelle fonction de création asynchrone
            const majorationValue = Number(formDataDialog.majoration) || 0;
            const salariesCreated = await createAlea({ 
                payloads: generatedPayloads, 
                salairejournalier: Number(formDataDialog.salairejournalier),
                majoration: majorationValue,
                isSamedi: formDataDialog.isSamedi,
                isDimanche: formDataDialog.isDimanche,
                majorationWeekEnd: Number(formDataDialog.majorationWeekEnd),
            });

            console.log("Salaires d'aléa enregistrés en BDD avec succès !", salariesCreated);

            // 3. Nettoyage de l'UI et redirection
            setIsDialogCreateSalaries(false);
            navigate(`/salaries`);

        } catch (error) {
            console.error("Le processus de génération/création d'aléa a échoué :", error);
        }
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
                        Generations Salaires alea pour n-Users
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button onClick={() => handleClickGenerateSalaries()}>
                        Generer salaire
                    </Button>
                </div>
            </div>

            {/* Bloc filtres */}
            <UserFilters onSearch={setActiveFilters}/>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                    <p className="text-sm text-muted-foreground">
                        Liste des collaborateurs et comptes enregistrés.
                    </p>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted/50">
                            <TableRow>
                                <TableHead className="w-[80px]">ID</TableHead>
                                <TableHead>Ref</TableHead>
                                <TableHead>Identifiant</TableHead>
                                <TableHead>Nom</TableHead>
                                <TableHead>Genre</TableHead>
                                <TableHead>Heures / semaine</TableHead>
                                <TableHead>Poste</TableHead>
                                <TableHead>Salaire Base</TableHead>
                                {/* <TableHead className="w-[1%] text-center">Actions</TableHead> */}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {users?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={9} // Ajusté à 9 pour couvrir toutes les colonnes déclarées
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users?.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-mono text-xs">{row.id}</TableCell>
                                        <TableCell className="font-medium text-primary">{row.ref_employee}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {/* Récupération sécurisée de l'avatar */}
                                                {row.id && <UserAvatar userId={row.id} login={row.login} size="sm" />}
                                                <span className="font-medium">{row.login}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{row.lastname}</TableCell>
                                        <TableCell>
                                            {row.gender === "homme" ? "Homme" : "Femme"}
                                        </TableCell>
                                        <TableCell>{row.weeklyhours}h</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-emerald-500/15 text-accent-foreground">
                                                    {row.job}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-medium">{row.salary}</TableCell>
                                        {/* <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm">
                                                    Voir
                                                </Button>
                                                <Button size="sm">
                                                    Modifier
                                                </Button>
                                            </div>
                                        </TableCell> */}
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
                        <DialogTitle>Generer le salaire pour {users?.length} employee(s)</DialogTitle>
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

                        {/* Montant */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Salaire journalier</Label>
                            <Input
                                id="dialog-reference"
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.salairejournalier}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, salairejournalier: e.target.value}))}
                                placeholder="Ex: 100"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Majoration Jour Ferie</Label>
                            <Input
                                id="dialog-reference"
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.majoration}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, majoration: e.target.value}))}
                                placeholder="Ex: 0.1"
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-md border p-4">
                            <div className="space-y-1">
                            <p className="font-medium">Travaille le:</p>
                            </div>

                            <Label htmlFor="recursing">Samedi?</Label>
                            <Switch
                                id="recursing"
                                checked={formDataDialog.isSamedi}
                                onCheckedChange={(checked) =>
                                    SetFormDataDialog((prev) => ({ ...prev, isSamedi: checked }))
                                }
                            />

                            <Label htmlFor="recursing">Dimanche?</Label>
                            <Switch
                                id="chome"
                                checked={formDataDialog.isDimanche}
                                onCheckedChange={(checked) =>
                                    SetFormDataDialog((prev) => ({ ...prev, isDimanche: checked }))
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Majoration Week End</Label>
                            <Input
                                id="dialog-reference"
                                disabled={formDataDialog.isSamedi === false && formDataDialog.isDimanche === false}
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.majorationWeekEnd}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, majorationWeekEnd: e.target.value}))}
                                placeholder="Ex: 0.1"
                            />
                        </div>


                        {/* Actions */}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button  onClick={() => setIsDialogCreateSalaries(false)} type="button" variant="outline">
                                Annuler
                            </Button>
                            <Button type="submit" disabled={isCreating || isTransforming}>
                                {isTransforming ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Generation des payloads...
                                    </>
                                ) : isCreating ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Traitement...
                                    </>
                                ) : (
                                    "Generer"
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}