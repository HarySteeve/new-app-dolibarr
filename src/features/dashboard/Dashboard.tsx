import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetAmountSalaryPerGender } from "../salaries/useSalary";
import { SalaryPerMonthDashboard } from "./SalaryPerMonthDashboard";

// Lucide Icons optionnels pour rendre les cartes vivantes
import { Users, User, CalendarDays } from "lucide-react";

export default function Dashboard() {
    const { data: salaryPerGender, isLoading } = useGetAmountSalaryPerGender();

    const salaryMale = salaryPerGender?.find((s) => s.gender === "homme");
    const salaryFemale = salaryPerGender?.find((s) => s.gender === "femme");

    const [yearInput, setYearInput] = useState<number>(2026);
    const [yearTarget, setYearTarget] = useState<number>(2026);

    const handleClickYearTarget = () => {
        if (!isNaN(yearInput) && yearInput > 1900 && yearInput < 2100) {
            setYearTarget(yearInput);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground animate-pulse font-sans">
                Chargement des indicateurs financiers...
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 font-sans">
            
            {/* ─── HEADER DE PAGE ─── */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-5">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Tableau de bord des rémunérations
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Analyse comparative de la masse salariale par genre et par mois.
                    </p>
                </div>

                {/* Barre de filtrage par année réactivée et nettoyée */}
                <div className="flex items-center gap-2 bg-card p-2 rounded-xl border border-border shadow-sm max-w-sm">
                    <div className="relative flex-1">
                        <CalendarDays className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="number"
                            min={2000}
                            max={2030}
                            onChange={(e) => setYearInput(Number(e.target.value))}
                            value={yearInput}
                            className="w-32 pl-9 bg-background border-input h-9 text-sm rounded-md focus-visible:ring-ring"
                        />
                    </div>
                    <Button 
                        onClick={handleClickYearTarget}
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 rounded-md font-medium text-xs shadow-sm"
                    >
                        Filtrer
                    </Button>
                </div>
            </div>

            {/* ─── GRILLE DE STATISTIQUES (KPIN) ─── */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                
                {/* Carte Homme */}
                <Card className="bg-card text-card-foreground border border-border rounded-lg shadow-sm overflow-hidden transition-all hover:shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <div className="space-y-1">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Masse Salariale Hommes
                            </CardTitle>
                            <CardDescription className="text-[11px] text-muted-foreground">
                                Total cumulé des contrats masculins
                            </CardDescription>
                        </div>
                        <div className="h-8 w-8 rounded-md bg-accent text-accent-foreground flex items-center justify-center border border-border">
                            <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold tracking-tight text-foreground">
                            {salaryMale?.amount 
                                ? salaryMale.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }) 
                                : "0,00 €"}
                        </div>
                    </CardContent>
                </Card>

                {/* Carte Femme */}
                <Card className="bg-card text-card-foreground border border-border rounded-lg shadow-sm overflow-hidden transition-all hover:shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <div className="space-y-1">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Masse Salariale Femmes
                            </CardTitle>
                            <CardDescription className="text-[11px] text-muted-foreground">
                                Total cumulé des contrats féminins
                            </CardDescription>
                        </div>
                        <div className="h-8 w-8 rounded-md bg-accent text-accent-foreground flex items-center justify-center border border-border">
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold tracking-tight text-foreground">
                            {salaryFemale?.amount 
                                ? salaryFemale.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }) 
                                : "0,00 €"}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ─── BLOC GRAPHIQUE MENSUEL ─── */}
            <Card className="bg-card border border-border rounded-lg shadow-sm p-4">
                <CardHeader className="px-2">
                    <CardTitle className="text-base font-semibold">Évolution Mensuelle</CardTitle>
                    <CardDescription className="text-xs">Distribution analytique</CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                    <SalaryPerMonthDashboard year={yearTarget} />
                </CardContent>
            </Card>
            
        </div>
    );
}