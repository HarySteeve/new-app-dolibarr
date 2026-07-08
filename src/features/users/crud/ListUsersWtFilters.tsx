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
import { useGetUsers } from "../useUser";
import { useState } from "react";
import type { UserSearchCriteria } from "../UserType";
import { useNavigate } from "react-router-dom";
import { UserAvatar } from "../components/UserAvatar";
import { Badge } from "@/components/ui/badge";
// import UserFilters from "../components/UserFilters";

export default function ListUsersWtFilters() {
    // const [activeFilters, setActiveFilters] = useState<UserSearchCriteria>({});
    const navigate = useNavigate();
    const {data: users} = useGetUsers();

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Liste Users Sans filtres
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button>
                        Ajouter
                    </Button>
                </div>
            </div>

            {/* Bloc filtres */}
            {/* <UserFilters onSearch={setActiveFilters}/> */}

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
                                <TableHead className="w-[1%] text-center">Actions</TableHead>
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
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button onClick={() => navigate(`/users/${row.id}`)} variant="outline" size="sm">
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