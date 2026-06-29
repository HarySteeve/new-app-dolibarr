import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FormData = {
  name: string;
  reference: string;
  email: string;
  quantity: string;
  category: string;
  priority: string;
  isActive: boolean;
};

export default function FormPageTemplate() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    reference: "",
    email: "",
    quantity: "",
    category: "",
    priority: "",
    isActive: true,
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Formulaire soumis :", formData);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header de page */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          FormPageTemplate
        </h1>
        <p className="text-sm text-muted-foreground">
          Template de page formulaire avec inputs, select et switch.
        </p>
      </div>

      {/* Bloc formulaire */}
      <section className="rounded-lg border bg-card p-4 shadow-sm space-y-6">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Informations générales</h2>
          <p className="text-sm text-muted-foreground">
            Compléter les informations nécessaires.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Nom */}
            <div className="space-y-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Ex: Ticket imprimante"
              />
            </div>

            {/* Référence */}
            <div className="space-y-2">
              <Label htmlFor="reference">Référence</Label>
              <Input
                id="reference"
                value={formData.reference}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    reference: e.target.value,
                  }))
                }
                placeholder="Ex: REF-001"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email de contact</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="Ex: admin@mail.com"
              />
            </div>

            {/* Quantité */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantité</Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: e.target.value,
                  }))
                }
                placeholder="Ex: 5"
              />
            </div>

            {/* Catégorie */}
            <div className="space-y-2">
              <Label>Catégorie</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category: value }))
                }
              >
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

            {/* Priorité */}
            <div className="space-y-2">
              <Label>Priorité</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une priorité" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Basse</SelectItem>
                  <SelectItem value="medium">Moyenne</SelectItem>
                  <SelectItem value="high">Haute</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Switch */}
          <div className="flex items-center justify-between rounded-md border p-4">
            <div className="space-y-1">
              <p className="font-medium">Élément actif</p>
              <p className="text-sm text-muted-foreground">
                Active ou désactive cet élément.
              </p>
            </div>

            <Switch
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline">
              Annuler
            </Button>
            <Button type="submit">
              Enregistrer
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}