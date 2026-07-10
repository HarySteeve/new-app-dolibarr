```TypeScript
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react"; // Optionnel pour le visuel

// ...

{uniqueMonthsYears.map((period) => {
    // Fonction déclenchée au clic sur la ligne entière
    const handlePayRow = (m: number, a: number) => {
        console.log(`Payer TOUS les utilisateurs pour la période : ${m}-${a}`);
        // Exemple : openModal({ mois: m, annee: a, userId: "all" })
    };

    return (
        <TableRow key={`${period.mois}-${period.annee}`}>
            {/* Colonne 1 : Label + Bouton Payer la ligne */}
            <TableCell className="font-mono font-medium text-sm flex items-center justify-between gap-2 min-w-[160px]">
                <span>{period.mois.toString().padStart(2, "0")}-{period.annee}</span>
                <Button 
                    size="xs" 
                    variant="ghost" 
                    className="h-7 px-2 text-xs text-primary"
                    onClick={() => handlePayRow(period.mois, period.annee)}
                >
                    <CreditCard className="mr-1 h-3 w-3" /> Payer
                </Button>
            </TableCell>

            {/* Cellules Croisées Dynamiques */}
            {allUsers.map((user) => (
                <CrossedTableCell
                    key={`${period.mois}-${period.annee}-${user.id}`}
                    allSalaries={allSalaries}
                    userId={user.id!}
                    annee={period.annee}
                    mois={period.mois}
                />
            ))}
        </TableRow>
    );
})}
```

```TypeScript
{/* En-tête du tableau croisé */}
<TableHeader className="bg-muted">
    <TableRow>
        <TableHead className="w-[180px]">Mois / Année</TableHead>
        {allUsers.map((user) => {
            // Fonction déclenchée au clic sur la colonne
            const handlePayColumn = (userId: number) => {
                console.log(`Payer TOUTES les périodes pour l'ID Utilisateur : ${userId}`);
                // Exemple : navigate(`/payments/batch?userId=${userId}`)
            };

            return (
                <TableHead key={user.id} className="py-3">
                    <div className="flex flex-col gap-1 items-start">
                        <span className="font-semibold text-foreground">{user.lastname}</span>
                        <Button 
                            size="xs" 
                            variant="link" 
                            className="h-auto p-0 text-[11px] text-amber-600 dark:text-amber-500 hover:text-amber-700 font-normal"
                            onClick={() => handlePayColumn(user.id!)}
                        >
                            Tout payer
                        </Button>
                    </div>
                </TableHead>
            );
        })}
    </TableRow>
</TableHeader>

