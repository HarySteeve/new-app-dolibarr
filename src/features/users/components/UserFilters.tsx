// @/components/UserFilters.tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetAllPosts } from "@/features/users/useUser";
import { useState } from "react";
import type { UserSearchCriteria } from "@/features/users/UserType";

interface UserFiltersProps {
    onSearch: (filters: UserSearchCriteria) => void;
    // Optionnel : masquer certains filtres si la page salaire n'a pas besoin de la "Ref" ou du "Login"
    hideCredentialsFilters?: boolean; 
}

export default function UserFilters({ onSearch, hideCredentialsFilters = false }: UserFiltersProps) {
    const [inputRef, setInputRef] = useState("");
    const [inputLastname, setInputLastname] = useState("");
    const [inputGender, setInputGender] = useState("all");
    const [inputLogin, setInputLogin] = useState("");
    const [inputHoursMin, setInputHoursMin] = useState("");
    const [inputHoursMax, setInputHoursMax] = useState("");
    const [inputJob, setInputJob] = useState("all");

    const { data: postes } = useGetAllPosts();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch({
            ref_employee: inputRef ? Number(inputRef) : undefined,
            lastname: inputLastname || undefined,
            gender: inputGender === "all" ? undefined : inputGender,
            login: inputLogin || undefined,
            weeklyhours_min: inputHoursMin ? Number(inputHoursMin) : undefined,
            weeklyhours_max: inputHoursMax ? Number(inputHoursMax) : undefined,
            job: inputJob === "all" ? undefined : inputJob,
        });
    };

    const resetFilters = () => {
        setInputRef("");
        setInputLastname("");
        setInputGender("all");
        setInputLogin("");
        setInputHoursMin("");
        setInputHoursMax("");
        setInputJob("all");
        onSearch({});
    };

    return (
        <section className="rounded-lg border bg-card p-4 shadow-sm space-y-2">
            <div className="space-y-1">
                <h2 className="text-base font-medium">Filtres de recherche</h2>
                <p className="text-sm text-muted-foreground">Ajustez les critères pour filtrer la liste.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
                    
                    {/* On affiche ces filtres uniquement si demandé */}
                    {!hideCredentialsFilters && (
                        <>
                            <Input type="number" placeholder="Réf. Employé" value={inputRef} onChange={(e) => setInputRef(e.target.value)} />
                            <Input placeholder="Identifiant" value={inputLogin} onChange={(e) => setInputLogin(e.target.value)} />
                        </>
                    )}

                    <Input placeholder="Nom" value={inputLastname} onChange={(e) => setInputLastname(e.target.value)} />

                    <Select value={inputGender} onValueChange={setInputGender}>
                        <SelectTrigger><SelectValue placeholder="Genre" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les genres</SelectItem>
                            <SelectItem value="homme">Masculin</SelectItem>
                            <SelectItem value="femme">Féminin</SelectItem>
                        </SelectContent>
                    </Select>

                    <Input type="number" placeholder="Heures min." value={inputHoursMin} onChange={(e) => setInputHoursMin(e.target.value)} />
                    <Input type="number" placeholder="Heures max." value={inputHoursMax} onChange={(e) => setInputHoursMax(e.target.value)} />

                    <Select value={inputJob} onValueChange={setInputJob}>
                        <SelectTrigger><SelectValue placeholder="Poste" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les postes</SelectItem>
                            {postes?.map((poste) => (
                                <SelectItem key={poste} value={poste}>{poste}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t">
                    <Button type="button" variant="outline" onClick={resetFilters}>Réinitialiser</Button>
                    <Button type="submit">Appliquer</Button>
                </div>
            </form>
        </section>
    );
}