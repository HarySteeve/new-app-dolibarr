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
import { useGetAllPosts, useGetUsers } from "../useUser";
import { useState } from "react";
import type { UserSearchCriteria } from "../UserType";

export default function ListUsers() {
    // 1. États pour stocker la saisie en direct des composants (Inputs et Selects)
    const [inputRef, setInputRef] = useState("");
    const [inputLastname, setInputLastname] = useState("");
    const [inputGender, setInputGender] = useState("all"); // "all" gère l'option par défaut du Select
    const [inputLogin, setInputLogin] = useState("");
    const [inputHoursMin, setInputHoursMin] = useState("");
    const [inputHoursMax, setInputHoursMax] = useState("");
    const [inputJob, setInputJob] = useState("");

    // 2. État "validé" qui correspond strictement à l'interface userSearchCriteria
    // Cet état est passé directement à votre hook personnalisé useGetUsers(activeFilters)
    const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});

    // 3. Gestionnaire de soumission de la recherche
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault(); // Empêche le rechargement de la page si intégré dans un <form>
        
        setActiveFilters({
            ref_employee: inputRef ? Number(inputRef) : undefined,
            lastname: inputLastname || undefined,
            gender: inputGender === "all" ? undefined : inputGender,
            login: inputLogin || undefined,
            weeklyhours_min: inputHoursMin ? Number(inputHoursMin) : undefined,
            weeklyhours_max: inputHoursMax ? Number(inputHoursMax) : undefined,
            job: inputJob === "all" ? undefined : inputJob,
        });
    };

    // 4. Réinitialisation complète des filtres
    const resetFilters = () => {
        setInputRef("");
        setInputLastname("");
        setInputGender("all");
        setInputLogin("");
        setInputHoursMin("");
        setInputHoursMax("");
        setInputJob("");
        
        setActiveFilters({});
    };

    const {data: users} = useGetUsers(activeFilters);
    const {data: postes} = useGetAllPosts();

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Liste Users
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button>
                        Ajouter
                    </Button>
                </div>
            </div>

            {/* Bloc filtres */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-2">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Filtres de recherche</h2>
                    <p className="text-sm text-muted-foreground">
                        Ajustez les critères ci-dessous pour filtrer les utilisateurs.
                    </p>
                </div>

                {/* Formulaire pour pouvoir déclencher handleSearch à la touche "Entrée" */}
                <form onSubmit={handleSearch} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
                        {/* Réf Employé */}
                        <Input
                            type="number"
                            placeholder="Réf. Employé"
                            value={inputRef}
                            onChange={(e) => setInputRef(e.target.value)}
                            className="w-full"
                        />

                        {/* Identifiant / Login */}
                        <Input
                            placeholder="Identifiant"
                            value={inputLogin}
                            onChange={(e) => setInputLogin(e.target.value)}
                            className="w-full"
                        />

                        {/* Nom */}
                        <Input
                            placeholder="Nom"
                            value={inputLastname}
                            onChange={(e) => setInputLastname(e.target.value)}
                            className="w-full"
                        />

                        {/* Genre */}
                        <Select value={inputGender} onValueChange={setInputGender}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Genre" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les genres</SelectItem>
                                <SelectItem value="homme">Masculin</SelectItem>
                                <SelectItem value="femme">Féminin</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Heures Min */}
                        <Input
                            type="number"
                            placeholder="Heures min."
                            value={inputHoursMin}
                            onChange={(e) => setInputHoursMin(e.target.value)}
                            className="w-full"
                        />

                        {/* Heures Max */}
                        <Input
                            type="number"
                            placeholder="Heures max."
                            value={inputHoursMax}
                            onChange={(e) => setInputHoursMax(e.target.value)}
                            className="w-full"
                        />

                        {/* Genre */}
                        <Select value={inputJob} onValueChange={setInputJob}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Poste" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Toutes les postes</SelectItem>
                                {postes?.map((poste) => (
                                    <SelectItem key={poste} value={poste}>
                                      {poste}
                                    </SelectItem>   
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Boutons d'action */}
                    <div className="flex justify-end gap-2 pt-2 border-t">
                        <Button type="button" variant="outline" onClick={resetFilters}>
                            Réinitialiser
                        </Button>
                        <Button type="submit">
                            Appliquer
                        </Button>
                    </div>
                </form>
            </section>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Ref Employee</TableHead>
                                <TableHead>Identifiant</TableHead>
                                <TableHead>Nom</TableHead>
                                <TableHead>Genre</TableHead>
                                <TableHead>Heure par semaine</TableHead>
                                <TableHead>Poste</TableHead>
                                <TableHead>salaire</TableHead>
                                <TableHead className="w-[1%]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {users?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users?.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell className="font-medium">{row.ref_employee}</TableCell>
                                        <TableCell>{row.login}</TableCell>
                                        <TableCell>{row.lastname}</TableCell>
                                        <TableCell>{row.gender}</TableCell>
                                        <TableCell>{row.weeklyhours}</TableCell>
                                        <TableCell>{row.job}</TableCell>
                                        <TableCell>{row.salary}</TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm">
                                                    Voir
                                                </Button>
                                                <Button size="sm">
                                                    Modifier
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
        </div>
    );
}