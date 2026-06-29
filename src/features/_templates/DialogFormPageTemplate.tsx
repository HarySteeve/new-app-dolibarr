import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DialogFormPageTemplate() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [reference, setReference] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log({
      name,
      category,
      reference,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          DialogFormPageTemplate
        </h1>
        <p className="text-sm text-muted-foreground">
          Template de page avec un bouton qui ouvre un formulaire dans un dialog.
        </p>
      </div>

      {/* Bloc principal */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Création rapide</h2>
          <p className="text-sm text-muted-foreground">
            Utilise ce modèle si tu veux ouvrir un formulaire dans une fenêtre
            modale.
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
              Ouvrir le formulaire
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Créer un élément</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nom */}
              <div className="space-y-2">
                <Label htmlFor="dialog-name">Nom</Label>
                <Input
                  id="dialog-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom de l’élément"
                />
              </div>

              {/* Référence */}
              <div className="space-y-2">
                <Label htmlFor="dialog-reference">Référence</Label>
                <Input
                  id="dialog-reference"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex: REF-2026"
                />
              </div>

              {/* Catégorie */}
              <div className="space-y-2">
                <Label>Catégorie</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hardware">Matériel</SelectItem>
                    <SelectItem value="software">Logiciel</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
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
      </section>
    </div>
  );
}