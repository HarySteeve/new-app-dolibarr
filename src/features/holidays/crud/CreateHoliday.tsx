import { useState } from "react";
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
import type { Holiday } from "../HolidayType";
import { useCreateHoliday } from "../useHoliday";
import { useNavigate } from "react-router-dom";
import { Switch } from "@/components/ui/switch";

export default function CreateHoliday() {
    const navigate = useNavigate();

    const {mutate: createHoliday, isPending} = useCreateHoliday();

    const [formData, setFormData] = useState({
        day: "",
        month: "",
        specificYear: "",
        label: "",
        isRecursing: true, // Boolean
        chome: true // Boolean
    });

    const resetForm = () => {
        setFormData({
            day: "",
            month: "",
            specificYear: "",
            label: "",
            isRecursing: true,
            chome: true,
        });
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        const payloadsMinimal: Holiday = {
            day: 0,
            month: 0,
            specificYear: 0,
            label: "",
            isRecusing: true,
            chome: true,
        }
        e.preventDefault();
        if(formData.day) {
            payloadsMinimal.day = Number(formData.day);
        } if (formData.month) {
            payloadsMinimal.month = Number(formData.month);
        } if (formData.specificYear) {
            payloadsMinimal.specificYear = Number(formData.specificYear);
        } if(formData.label) {
            payloadsMinimal.label = formData.label;
        }
        payloadsMinimal.isRecusing =  formData.isRecursing? true : false;
        payloadsMinimal.chome =  formData.chome? true : false;
        createHoliday(payloadsMinimal, {
            onSuccess: (data) => {
                // Le paramètre "data" contient ici le salaire créé avec son nouvel ID !
                console.log("Jours ferie créé avec succès dans Sqlite :", data);
                // navigate("/salaries")
                // C'est ici que vous mettez vos actions de fin :
                // - Rediriger l'utilisateur
                // - Afficher un toast de succès
                // - Réinitialiser le formulaire
                resetForm();
            },
            onError: (error) => {
                // L'erreur lancée par votre "throw new Error" arrivera directement ici
                console.error("L'enregistrement a échoué :", error.message);
            }
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Creation Jours feries
                </h1>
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
                        {/* Jour */}
                        <div className="space-y-2">
                            <Label htmlFor="jour">Jour</Label>
                            <Input
                                id="jour"
                                type="text"
                                value={formData.day}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, day: e.target.value }))
                                }
                            />
                        </div>

                        {/* Mois */}
                        <div className="space-y-2">
                            <Label htmlFor="mois">Mois</Label>
                            <Input
                                id="mois"
                                value={formData.month}
                                type="text"
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        month: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        {/* Annee */}
                        <div className="space-y-2">
                            <Label htmlFor="annee">Annee</Label>
                            <Input
                                id="annee"
                                value={formData.specificYear}
                                type="text"
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        specificYear: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        {/* Label */}
                        <div className="space-y-2">
                            <Label htmlFor="label">Lable</Label>
                            <Input
                                id="label"
                                value={formData.label}
                                type="text"
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        label: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        {/* Switch */}
                        <div className="flex items-center justify-between rounded-md border p-4">
                            <div className="space-y-1">
                            <p className="font-medium">Élément actif</p>
                            <p className="text-sm text-muted-foreground">
                                Active ou désactive ces éléments.
                            </p>
                            </div>

                            <Label htmlFor="recursing">Chaque annee?</Label>
                            <Switch
                                id="recursing"
                                checked={formData.isRecursing}
                                onCheckedChange={(checked) =>
                                    setFormData((prev) => ({ ...prev, isRecursing: checked }))
                                }
                            />

                            <Label htmlFor="recursing">Chome?</Label>
                            <Switch
                                id="chome"
                                checked={formData.chome}
                                onCheckedChange={(checked) =>
                                    setFormData((prev) => ({ ...prev, chome: checked }))
                                }
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                            Annuler
                        </Button>
                        <Button type="submit">
                            {isPending ? "En cour d'enregistement...." : "Creer"}
                        </Button>
                    </div>
                </form>
            </section>
        </div>
    );
}