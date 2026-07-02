import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Edit2, Trash2 } from "lucide-react"; // Optionnel : pour des icônes plus pros

export default function DetailPageTemplate() {
    const entity = {
        id: 1,
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "+261 34 00 000 00",
        status: "Actif",
        role: "Administrateur",
        department: "Informatique",
        createdAt: "02/07/2026",
        updatedAt: "04/07/2026",
    };

    return (
        <div className="flex flex-col gap-4 max-w-6xl mx-auto w-full p-2">
            
            {/* Header ultra-optimisé en hauteur */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight">{entity.name}</h1>
                            <Badge variant="outline" className="bg-green-500/10 text-green-500 hover:bg-green-500/10 border-green-500/20 h-5">
                                {entity.status}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">ID: #{entity.id} — Profil utilisateur</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Button variant="outline" size="sm" className="gap-1.5 h-8">
                        <Edit2 className="h-3.5 w-3.5" /> Modifier
                    </Button>
                    <Button variant="destructive" size="sm" className="gap-1.5 h-8">
                        <Trash2 className="h-3.5 w-3.5" /> Supprimer
                    </Button>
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
                        <DetailItem label="Nom complet" value={entity.name} />
                        <DetailItem label="Adresse Email" value={entity.email} className="text-blue-600 dark:text-blue-400" />
                        <DetailItem label="Numéro de téléphone" value={entity.phone} />
                    </CardContent>
                </Card>

                {/* Colonne Secondaire / Métadonnées (Prend 1/3 de la largeur) */}
                <Card className="shadow-sm h-fit">
                    <CardHeader className="py-3 px-4 border-b">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            Affectation & Système
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 divide-y text-sm">
                        <DetailItem label="Département" value={entity.department} />
                        <DetailItem label="Rôle" value={entity.role} />
                        <DetailItem label="Créé le" value={entity.createdAt} />
                        <DetailItem label="Modifié le" value={entity.updatedAt} />
                    </CardContent>
                </Card>

            </div>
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