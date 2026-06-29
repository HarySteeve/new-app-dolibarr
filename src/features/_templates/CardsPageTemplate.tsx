import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardsPageTemplate() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header de page */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          CardsPageTemplate
        </h1>
        <p className="text-sm text-muted-foreground">
          Template de page avec plusieurs cards de résumé et d’informations.
        </p>
      </div>

      {/* Grille de statistiques */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Utilisateurs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-semibold">1 245</div>
            <p className="text-sm text-muted-foreground">+12% ce mois</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tickets ouverts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-semibold">38</div>
            <p className="text-sm text-muted-foreground">5 urgents</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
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
        </Card>
      </div>

      {/* Bloc de contenu */}
      <div className="grid gap-4 md:grid-cols-2">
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
      </div>
    </div>
  );
}