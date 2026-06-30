import { useGetSalaryPerMonth } from '@features/salaries/useSalary';

export function SalaryPerMonthDashboard({ year }: { year: number }) {
    const { data: salaries, isLoading, error } = useGetSalaryPerMonth(year);

    if (isLoading) return <div className="text-center p-6">Chargement du dashboard...</div>;
    if (error) return <div className="text-red-500 p-6">Erreur : {error.message}</div>;

    // Optionnel : Trouver le mois avec le salaire le plus élevé pour le mettre en valeur
    const maxAmount = salaries ? Math.max(...salaries.map(s => s.amount)) : 0;

    // Traduction des numéros de mois
    const monthNames = [
        "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];

    // Calcul du total annuel
    const totalAnnuel = salaries?.reduce((sum, s) => sum + s.amount, 0) || 0;

    return (
        <div className="space-y-6">
            {/* Résumé global */}
            <div className="p-4 bg-muted/50 rounded-xl border flex justify-between items-center">
                <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Masse Salariale Totale ({year})</h3>
                    <p className="text-2xl font-bold">{totalAnnuel.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
                </div>
                <div className="text-right">
                    <h3 className="text-sm font-medium text-muted-foreground">Moyenne Mensuelle</h3>
                    <p className="text-xl font-semibold">{(totalAnnuel / 12).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
                </div>
            </div>

            {/* Grille des 12 mois */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {salaries?.map((item) => {
                    const isMax = item.amount > 0 && item.amount === maxAmount;
                    return (
                        <div 
                            key={item.month} 
                            className={`p-4 rounded-xl border transition-all shadow-sm ${
                                isMax ? 'border-primary bg-primary/5 shadow-sm' : 'bg-card'
                            }`}
                        >
                            <span className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">
                                {monthNames[item.month - 1]}
                            </span>
                            <div className="mt-1 flex items-baseline justify-between">
                                <span className="text-lg font-bold">
                                    {item.amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                                </span>
                                {isMax && (
                                    <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium">
                                        Pic
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}