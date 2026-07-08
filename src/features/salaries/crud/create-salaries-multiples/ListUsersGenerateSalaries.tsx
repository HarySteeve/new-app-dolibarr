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
import { useCreateSalaries } from "../../useSalary";
import { useNavigate } from "react-router-dom";
import { UserAvatar } from "@/features/users/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

export default function ListUsersGenerateSalaries() {
    const navigate = useNavigate();
    const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});
    const [isDialogCreateSalaries, setIsDialogCreateSalaries] = useState<boolean>(false);
    const [formDataDialog, SetFormDataDialog] = useState({
        dateDebut: "",
        dateFin: "",
        amount: "",
    });
    
    const {data: users} = useGetUsers(activeFilters);
    const {mutate: createSalaries, isPending: isCreateSalariesPending} = useCreateSalaries();

    const handleClickGenerateSalaries = () => {
        setIsDialogCreateSalaries(true);
    };

    const handleSubmintGenerateSalaries = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const minimalPayloads: Partial<Salary> = {
            fk_user: 0,
            amount: 0,
            datesp: "",
            dateep: "",
            paye: false,
        }
        if(formDataDialog.dateDebut) {
            minimalPayloads.datesp = formDataDialog.dateDebut;
        }
        if(formDataDialog.dateFin) {
            minimalPayloads.dateep = formDataDialog.dateFin;
        }
        if(formDataDialog.amount) {
            minimalPayloads.amount = Number(formDataDialog.amount);
        }
        const finalPayloads = salaryService.parseToSalary(minimalPayloads);
        if(users != undefined) {
            createSalaries({users, payload: finalPayloads}, {
                onSuccess: (data) => {
                    console.log("Salaires multiples generes");
                    console.table(
                        data.map((salary) => ({
                            "Ref Salaire": salary.ref_ext,
                            "Montant": salary.amount,
                            "Date Début": salary.datesp,
                            "Date Fin": salary.dateep,
                            "ID Usr Dolibarr": salary.fk_user,
                        }))
                    )
                    setIsDialogCreateSalaries(false);
                    navigate(`/salaries`);
                },
                onError: (error) => {
                    console.error("Erreur Generation salaires Multiples: " + error);
                },
            })
        } else {
            console.error("Users est undefined ou il y a un probleme");
        }
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Generations Salaires pour n-Users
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
                            <Label htmlFor="dialog-name">Date Debut</Label>
                            <Input
                                id="dialog-name"
                                type="date"
                                value={formDataDialog.dateDebut}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, dateDebut: e.target.value}))}
                            />
                        </div>

                        {/* Date fin */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Date Fin</Label>
                            <Input
                                id="dialog-name"
                                type="date"
                                value={formDataDialog.dateFin}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, dateFin: e.target.value}))}
                            />
                        </div>

                        {/* Montant */}
                        <div className="space-y-2">
                            <Label htmlFor="dialog-reference">Montant</Label>
                            <Input
                                id="dialog-reference"
                                type="text"
                                inputMode="decimal"
                                value={formDataDialog.amount}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, amount: e.target.value}))}
                                placeholder="Ex: 100"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button onClick={() => setIsDialogCreateSalaries(false)} type="button" variant="outline">
                                Annuler
                            </Button>
                            <Button type="submit">
                                {isCreateSalariesPending ? (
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