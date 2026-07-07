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
import { useGetUsers } from "@/features/users/useUser";
import { useState, useEffect } from "react";
import type { UserSearchCriteria } from "@/features/users/UserType";
import UserFilters from "@/features/users/components/UserFilters";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { Salary } from "../../SalaryType";
import { salaryService } from "../../salaryService";
import { useCreateSalaries } from "../../useSalary";
import { useNavigate } from "react-router-dom";
// 🎯 Importation d'un composant Checkbox (ou vous pouvez utiliser un <input type="checkbox" /> classique)
import { Checkbox } from "@/components/ui/checkbox"; 

export default function ListUsersGenerateSalaries() {
    const navigate = useNavigate();
    const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});
    const [isDialogCreateSalaries, setIsDialogCreateSalaries] = useState<boolean>(false);
    
    // 🎯 État pour stocker les IDs des utilisateurs cochés
    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

    const [formDataDialog, SetFormDataDialog] = useState({
        dateDebut: "",
        dateFin: "",
        amount: "",
    });
    
    const { data: users } = useGetUsers(activeFilters);
    const { mutate: createSalaries } = useCreateSalaries();

    // 🎯 Réinitialise la sélection lorsque les filtres changent (les utilisateurs affichés changent)
    useEffect(() => {
        setSelectedUserIds([]);
    }, [activeFilters]);

    // 🎯 Gestionnaire de clic pour cocher/décocher un utilisateur individuel
    const handleSelectUser = (userId: number, checked: boolean) => {
        if (checked) {
            setSelectedUserIds((prev) => [...prev, userId]);
        } else {
            setSelectedUserIds((prev) => prev.filter((id) => id !== userId));
        }
    };

    // 🎯 Gestionnaire pour "Tout Sélectionner" / "Tout Désélectionner"
    const handleSelectAll = (checked: boolean) => {
        if (checked && users) {
            // On récupère uniquement les IDs des utilisateurs valides et affichés
            const allIds = users.map((u) => u.id).filter((id): id is number => id !== undefined);
            setSelectedUserIds(allIds);
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleClickGenerateSalaries = () => {
        setIsDialogCreateSalaries(true);
    };

    const handleSubmintGenerateSalaries = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        // 🎯 Filtrer la liste globale des utilisateurs pour ne garder que ceux cochés
        const selectedUsers = users?.filter((u) => u.id !== undefined && selectedUserIds.includes(u.id)) || [];

        if (selectedUsers.length === 0) {
            console.error("Aucun utilisateur sélectionné");
            return;
        }

        const minimalPayloads: Partial<Salary> = {
            fk_user: 0,
            amount: 0,
            datesp: "",
            dateep: "",
            paye: false,
        };
        if (formDataDialog.dateDebut) minimalPayloads.datesp = formDataDialog.dateDebut;
        if (formDataDialog.dateFin) minimalPayloads.dateep = formDataDialog.dateFin;
        if (formDataDialog.amount) minimalPayloads.amount = Number(formDataDialog.amount);
        
        const finalPayloads = salaryService.parseToSalary(minimalPayloads);
        
        // 🎯 On envoie la liste filtrée 'selectedUsers' à la place de la liste complète
        createSalaries({ users: selectedUsers, payload: finalPayloads }, {
            onSuccess: (data) => {
                console.log("Salaires multiples générés pour les utilisateurs sélectionnés");
                setIsDialogCreateSalaries(false);
                navigate(`/salaries`);
            },
            onError: (error) => {
                console.error("Erreur Génération salaires Multiples: " + error);
            },
        });
    };

    // Déterminer l'état de la checkbox globale "Tout sélectionner"
    const isAllSelected = users && users.length > 0 && selectedUserIds.length === users.length;
    const isSomeSelected = users && selectedUserIds.length > 0 && selectedUserIds.length < users.length;

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Générations Salaires pour n-Users
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    {/* 🎯 Le bouton est désactivé si aucune ligne n'est cochée */}
                    <Button 
                        onClick={handleClickGenerateSalaries} 
                        disabled={selectedUserIds.length === 0}
                    >
                        Générer salaire ({selectedUserIds.length})
                    </Button>
                </div>
            </div>

            {/* Bloc filtres */}
            <UserFilters onSearch={setActiveFilters}/>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                {/* 🎯 Colonne Checkbox En-tête (Tout sélectionner) */}
                                <TableHead className="w-[50px]">
                                    <Checkbox 
                                        checked={isAllSelected ? true : isSomeSelected ? "indeterminate" : false}
                                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                                    />
                                </TableHead>
                                <TableHead>ID</TableHead>
                                <TableHead>Ref Employee</TableHead>
                                <TableHead>Identifiant</TableHead>
                                <TableHead>Nom</TableHead>
                                <TableHead>Genre</TableHead>
                                <TableHead>Heure par semaine</TableHead>
                                <TableHead>Poste</TableHead>
                                <TableHead>Salaire</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {users?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={9} // 🎯 Ajusté à 9 colonnes à cause de la nouvelle colonne checkbox
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users?.map((row) => (
                                    <TableRow key={row.id}>
                                        {/* 🎯 Ligne Checkbox Individuelle */}
                                        <TableCell>
                                            <Checkbox 
                                                checked={row.id !== undefined && selectedUserIds.includes(row.id)}
                                                onCheckedChange={(checked) => {
                                                    if (row.id !== undefined) {
                                                        handleSelectUser(row.id, !!checked);
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell className="font-medium">{row.ref_employee}</TableCell>
                                        <TableCell>{row.login}</TableCell>
                                        <TableCell>{row.lastname}</TableCell>
                                        <TableCell>{row.gender}</TableCell>
                                        <TableCell>{row.weeklyhours}</TableCell>
                                        <TableCell>{row.job}</TableCell>
                                        <TableCell>{row.salary}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </section>

            {/* Dialog de génération */}
            <Dialog open={isDialogCreateSalaries} onOpenChange={setIsDialogCreateSalaries}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        {/* 🎯 Affiche dynamiquement le nombre exact d'employés sélectionnés */}
                        <DialogTitle>Générer le salaire pour {selectedUserIds.length} employé(s) sélectionné(s)</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmintGenerateSalaries} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Date Début</Label>
                            <Input
                                id="dialog-name"
                                type="date"
                                value={formDataDialog.dateDebut}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, dateDebut: e.target.value}))}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dialog-name">Date Fin</Label>
                            <Input
                                id="dialog-name"
                                type="date"
                                value={formDataDialog.dateFin}
                                onChange={(e) => SetFormDataDialog((prev) => ({...prev, dateFin: e.target.value}))}
                            />
                        </div>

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

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="submit">
                                Générer
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}