import { useMemo, useState } from "react";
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

type TableRowData = {
  id: number;
  name: string;
  category: string;
  status: string;
};

const mockRows: TableRowData[] = [
  { id: 1, name: "Ordinateur Dell", category: "Matériel", status: "Actif" },
  { id: 2, name: "Ticket #1045", category: "Support", status: "En attente" },
  { id: 3, name: "Imprimante HP", category: "Matériel", status: "Actif" },
  { id: 4, name: "Utilisateur Admin", category: "Compte", status: "Inactif" },
];

export default function TablePageTemplate() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const filteredRows = useMemo(() => {
    return mockRows.filter((row) => {
      const matchesSearch =
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "all" || row.status.toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header de page */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            TablePageTemplate
          </h1>
          <p className="text-sm text-muted-foreground">
            Template de page avec tableau + filtres + bouton d’action.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button>
            Ajouter
          </Button>
        </div>
      </div>

      {/* Bloc filtres */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Filtres</h2>
          <p className="text-sm text-muted-foreground">
            Filtrer les éléments affichés dans le tableau.
          </p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Input
            placeholder="Rechercher par nom ou catégorie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="md:max-w-sm"
          />

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full md:w-[220px]">
              <SelectValue placeholder="Choisir un statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="actif">Actif</SelectItem>
              <SelectItem value="en attente">En attente</SelectItem>
              <SelectItem value="inactif">Inactif</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-2 md:ml-auto">
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
            <Button>
              Appliquer
            </Button>
          </div>
        </div>
      </section>

      {/* Bloc tableau */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Résultats</h2>
          <p className="text-sm text-muted-foreground">
            Liste des éléments filtrés.
          </p>
        </div>

        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Aucun résultat trouvé.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell className="text-right">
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