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
import type { Salary } from "../SalaryType";
import { salaryService } from "../salaryService";
import { useCreateSalary } from "../useSalary";
import { useGetUsers } from "@/features/users/useUser";
import { useNavigate } from "react-router-dom";

export default function CreateSalary() {
    const navigate = useNavigate();

    const {mutate: createSalary, isPending} = useCreateSalary();
    const {data: users} = useGetUsers();

    const [formData, setFormData] = useState({
        fk_user: "",
        datesp: "",
        dateep: "",
        amount: "",
    });

    const resetForm = () => {
        setFormData({
            fk_user: "",
            datesp: "",
            dateep: "",
            amount: "",
        });
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        const payloadsMinimal: Partial<Salary> = {
            fk_user: 0,
            datesp: "",
            dateep: "",
            amount: 0.0,
        }
        e.preventDefault();
        if(formData.fk_user) {
            payloadsMinimal.fk_user = Number(formData.fk_user);
        } if (formData.datesp) {
            payloadsMinimal.datesp = formData.datesp;
        } if (formData.dateep) {
            payloadsMinimal.dateep = formData.dateep;
        } if(formData.amount) {
            payloadsMinimal.amount = parseFloat(formData.amount.replace(',', '.'));
        }
        const finalPayload = await salaryService.parseToSalary(payloadsMinimal);
        // ✅ On utilise mutate() sans "await"
        createSalary(finalPayload, {
            onSuccess: (data) => {
                // Le paramètre "data" contient ici le salaire créé avec son nouvel ID !
                console.log("Salaire créé avec succès dans Dolibarr :", data);
                navigate("/salaries")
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
                    Creation salaire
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
                        {/* Date debut */}
                        <div className="space-y-2">
                            <Label htmlFor="date-debut">Date debut</Label>
                            <Input
                                id="date-debut"
                                type="date"
                                value={formData.datesp}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, datesp: e.target.value }))
                                }
                            />
                        </div>

                        {/* Date fin */}
                        <div className="space-y-2">
                            <Label htmlFor="date-debut">Date fin</Label>
                            <Input
                                id="date-debut"
                                value={formData.dateep}
                                type="date"
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        dateep: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        {/* Users */}
                        <div className="space-y-2">
                            <Label>Users</Label>
                            <Select
                                value={formData.fk_user}
                                onValueChange={(value) =>
                                    setFormData((prev) => ({ ...prev, fk_user: value === "clear" ? "" : value }))
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Choisir un user" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="clear" className="text-muted-foreground italic">
                                        -- Choisir un nouveau user --
                                    </SelectItem>
                                    {users?.length === 0 ? (
                                        <SelectItem value="">Aucun user trouve</SelectItem>
                                    ) : (
                                        users?.map((user) => (
                                            <SelectItem key={user.ref_employee} value={user.ref_employee.toString()}>{user.login}</SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Montant */}
                        <div className="space-y-2">
                            <Label htmlFor="amount">Montant salaire</Label>
                            <Input
                                id="amount"
                                value={formData.amount}
                                type="text"
                                inputMode="decimal"
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        amount: e.target.value,
                                    }))
                                }
                                placeholder="100"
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