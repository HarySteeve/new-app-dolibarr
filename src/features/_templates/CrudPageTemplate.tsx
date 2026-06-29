import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type CrudRow = {
  id: number;
  name: string;
  type: string;
  status: string;
};

const initialRows: CrudRow[] = [
  { id: 1, name: "Technicien Niveau 1", type: "Support", status: "Actif" },
  { id: 2, name: "Fournisseur ABC", type: "Fournisseur", status: "Actif" },
  { id: 3, name: "Catégorie Réseau", type: "Configuration", status: "Inactif" },
];

export default function CrudPageTemplate() {
  const [rows] = useState<CrudRow[]>(initialRows);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [rowStatus, setRowStatus] = useState("");

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.type.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "all" || row.status.toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [rows, search, status]);

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log({
      name,
      type,
      rowStatus,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            CrudPageTemplate
          </h1>
          <p className="text-sm text-muted-foreground">
            Template complet de gestion : filtres + tableau + création dans un dialog.
          </p>
        </div>

        {/* Bouton d’ajout avec dialog */}
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              Ajouter un élément
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer un nouvel élément</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4">
              {/* Nom */}
              <div className="space-y-2">
                <Label htmlFor="crud-name">Nom</Label>
                <Input
                  id="crud-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom de l’élément"
                />
              </div>

              {/* Type */}
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="fournisseur">Fournisseur</SelectItem>
                    <SelectItem value="configuration">Configuration</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Statut */}
              <div className="space-y-2">
                <Label>Statut</Label>
                <Select value={rowStatus} onValueChange={setRowStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline">
                  Annuler
                </Button>
                <Button type="submit">
                  Créer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtres */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Filtres</h2>
          <p className="text-sm text-muted-foreground">
            Filtrer les éléments de gestion.
          </p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Input
            placeholder="Rechercher..."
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
              <SelectItem value="inactif">Inactif</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-2 md:ml-auto">
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
            <Button>
              Filtrer
            </Button>
          </div>
        </div>
      </section>

      {/* Tableau */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Liste des éléments</h2>
          <p className="text-sm text-muted-foreground">
            Tableau principal de gestion.
          </p>
        </div>

        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Type</TableHead>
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
                    Aucun élément trouvé.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{row.type}</TableCell>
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