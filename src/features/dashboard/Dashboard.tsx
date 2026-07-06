import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useGetAmountSalaryPerGender } from "../salaries/useSalary";
import { SalaryPerMonthDashboard } from "./SalaryPerMonthDashboard";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {

    const {data: salaryPerGender, isLoading} = useGetAmountSalaryPerGender();

    const salaryMale = salaryPerGender?.filter((salaryGender) => salaryGender.gender === "homme");
    const salaryFemale = salaryPerGender?.filter((salaryGender) => salaryGender.gender === "femme");

    const [yearInput, setYearInput] = useState<number>(2026);
    const [yearTarget, setYearTarget] = useState<number>(2026)

    const handleClickYearTarget = () => {
        setYearTarget(yearInput);
    }

    if (isLoading) {
        return <div className="text-center py-4 text-sm text-muted-foreground">Chargement...</div>;
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">
                    le montant de salaire par genre, le montant de salaire par mois
                </p>
            </div>

            {/* Grille de statistiques */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Montant Salaire Homme
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <div className="text-2xl font-semibold">{salaryMale?.[0].amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</div>
                        {/* <p className="text-sm text-muted-foreground">+12% ce mois</p> */}
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Montant Salaire Femme
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <div className="text-2xl font-semibold">{salaryFemale?.[0].amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</div>
                        {/* <p className="text-sm text-muted-foreground">5 urgents</p> */}
                    </CardContent>
                </Card>

                {/* <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Revenus
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <div className="text-2xl font-semibold">Ar 2 400 000</div>
                        <p className="text-sm text-muted-foreground">
                            Mise à jour aujourd’hui
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Imports récents
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <div className="text-2xl font-semibold">12</div>
                        <p className="text-sm text-muted-foreground">3 erreurs détectées</p>
                    </CardContent>
                </Card> */}
            </div>

            {/* Bloc de contenu */}
            {/* <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Dernières activités</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-3">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm">Import des matériels terminé</span>
                            <Badge>Récent</Badge>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm">Création d’un ticket urgent</span>
                            <Badge variant="secondary">Nouveau</Badge>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm">Mise à jour des couleurs Kanban</span>
                            <Badge variant="outline">Config</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Informations</CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                        <p>
                            Ce bloc peut contenir un résumé métier, des conseils, un état
                            global ou un rappel important.
                        </p>
                        <p>
                            Tu peux aussi y afficher une synthèse d’import, un état de stock,
                            un nombre de tickets, ou tout autre indicateur métier.
                        </p>
                    </CardContent>
                </Card>
            </div> */}
            {/* <div className="space-y-6 w-lg"> */}
                <div className="bg-muted/50 rounded-xl flex gap-4 items-center w-fit">
                    {/* <Input
                        type="text"
                        onChange={(e) => setYearInput(Number(e.target.value))}
                        value={yearInput}
                    />
                    <Button onClick={() => handleClickYearTarget()}>
                        Filtrer
                    </Button> */}
                </div>
            {/* </div> */}
            <SalaryPerMonthDashboard year={yearTarget}/>
        </div>
    );
}