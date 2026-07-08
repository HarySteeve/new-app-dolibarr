import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Edit2, Trash2 } from "lucide-react"; // Optionnel : pour des icônes plus pros
import { useGetUsers } from "../useUser";
import { useNavigate, useParams } from "react-router-dom";
import { useGetSalariesByUser } from "@/features/salaries/useSalary";
import { useState } from "react";
import type { Salary } from "@/features/salaries/SalaryType";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import ListPaymentsBySalary from "@/features/salaries/payments/crud/ListPaymentsBySalary";
import { useGetPaymentsBySalary } from "@/features/salaries/payments/usePayments";
import { UserAvatar } from "../components/UserAvatar";

export default function DetailsUser() {
    const navigate = useNavigate();
    const { idUser } = useParams<{ idUser: string }>(); 
    const {data: entity} = useGetUsers({id: Number(idUser)});

    const { data: salaries } = useGetSalariesByUser(Number(idUser));

    const actualSalary = salaries?.reduce((max, current) => {
            const maxId = max.id ?? 0;
            const currentId = current.id ?? 0;

            return currentId > maxId ? current: max
        }, salaries[0]);

    const { data: payments } = useGetPaymentsBySalary(actualSalary?.id || 0);

    const totalPaid = payments?.reduce((sum, payment) => sum + (payment.amount || 0), 0) ?? 0;

    // 2. Récupération du montant du salaire de base (vaut 0 tant que les données chargent)
    const salaryAmount = actualSalary?.amount || 0;

    const restToPaid = salaryAmount - totalPaid;

    console.log(restToPaid);

    const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    const handleClickDetails = (salary: Salary) => {
        setSelectedSalary(salary);
        setIsDialogDetailsOpen(true);
    }

    return (
        <div className="flex flex-col gap-4 max-w-6xl mx-auto w-full p-2">
            
            {/* Header ultra-optimisé en hauteur */}
            {/* Modifiez cette section dans votre return principal */}
            <div className="flex items-center gap-3">
                <Button onClick={() => navigate(-1)} variant="ghost" size="icon" className="h-8 w-8">
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                
                {/* Conteneur Flex pour aligner l'Avatar et les textes */}
                <div className="flex items-center gap-3">
                    {/* ✨ Insertion de la photo via l'idUser de l'URL */}
                    {idUser && (
                        <div className="scale-110"> {/* Légèrement plus grand pour la page détail */}
                            <UserAvatar userId={Number(idUser)} login={entity?.[0].login || "User"} size="lg" />
                        </div>
                    )}

                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight">{entity?.[0].login}</h1>
                        </div>
                        <p className="text-xs text-muted-foreground">ID: #{entity?.[0].ref_employee} — Profil utilisateur</p>
                    </div>
                </div>
            </div>

            {/* Layout en grille multi-colonnes pour maximiser l'espace horizontal */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Colonne Principale (Prend 2/3 de la largeur) */}
                <Card className="md:col-span-2 shadow-sm h-fit">
                    <CardHeader className="py-3 px-4 border-b">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            Informations personnelles
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 divide-y text-sm">
                        <DetailItem label="Nom complet" value={entity?.[0].lastname} />
                        <DetailItem label="Genre" value={entity?.[0].gender} className="text-blue-600 dark:text-blue-400" />
                        <DetailItem label="Heure par semaine" value={entity?.[0].weeklyhours} />
                    </CardContent>
                </Card>

                {/* Colonne Secondaire / Métadonnées (Prend 1/3 de la largeur) */}
                <Card className="shadow-sm h-fit">
                    <CardHeader className="py-3 px-4 border-b">
                        <CardTitle className="flex justify-between text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            <p>additionnelles</p>
                            <p>Reste: {restToPaid}</p>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 divide-y text-sm">
                        <DetailItem label="Poste" value={entity?.[0].job} />
                        <DetailItem label="Salaire" value={entity?.[0].salary} />
                    </CardContent>
                </Card>

            </div>

            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                        Historique salaires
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

type DetailItemProps = {
    label: string;
    value: React.ReactNode;
    className?: string;
};

// Composant d'affichage en ligne (Row) au lieu d'un affichage en bloc (Stack)
function DetailItem({ label, value, className = "" }: DetailItemProps) {
    return (
        <div className="flex items-center justify-between p-3 px-4 gap-4 hover:bg-muted/30 transition-colors">
            <span className="text-muted-foreground font-medium text-xs sm:text-sm shrink-0">
                {label}
            </span>
            <div className={`font-medium text-right break-all text-xs sm:text-sm ${className}`}>
                {value}
            </div>
        </div>
    );
}   