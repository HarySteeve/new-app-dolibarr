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
import { useDeleteHoliday, useGetAllHolidays } from "../useHoliday";
import { useNavigate } from "react-router-dom";

export default function ListHolidays() {
    const navigate = useNavigate();
    const { data: holidays } = useGetAllHolidays();
    const { mutate: deleteHoliday } = useDeleteHoliday();

    const handleDeleteHoliday = (id: number) => {
        const confirmFirst = window.confirm(
                "⚠️ ATTENTION : Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT Ce jour ferie?"
            );
        
        if (!confirmFirst) return;
        deleteHoliday(id, {
            onSuccess: () => {
                console.log("Holiday supprime avec succes")
            },
            onError: (error) => {
                console.error("Erreur suppression holiday: " + error);
            }
        })
    }

    // const [formDataDialog, SetFormDataDialog] = useState({
    //     amounts: "",
    //     date_payments: "",
    // });
    // const [isDialogPaymentsOpen, setIsDialogPaymentsOpen] = useState<boolean>(false);
    // const [isDialogDetailsOpen, setIsDialogDetailsOpen] = useState<boolean>(false);
    // const [selectedSalary, setSelectedSalary] = useState<Salary | null>(null);

    // const handleClickDetails = (salary: Salary) => {
    //     setSelectedSalary(salary);
    //     setIsDialogDetailsOpen(true);
    // }

    // const clearFormDataDialog = () => {
    //     SetFormDataDialog({
    //         amounts: "",
    //         date_payments: "",
    //     });
    // }

    // const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    //     e.preventDefault();
    //     const minimalPayloads: Partial<Payments> = {
    //         fk_salary: 0,
    //         amounts: {0: "0"},
    //         datep: "",
    //         datepaye: "",
    //         datev: "",
    //     }

    //     if(!selectedSalary || selectedSalary.id === undefined) {
    //         console.error("Aucun salaire sélectionné ou ID manquant");
    //         return;
    //     } 

    //     minimalPayloads.fk_salary = selectedSalary.id;

    //     if(formDataDialog.amounts) {
    //         minimalPayloads.amounts = {
    //             [selectedSalary.id]: formDataDialog.amounts
    //         };
    //         }
    //     if(formDataDialog.date_payments) {
    //         minimalPayloads.datep = formDataDialog.date_payments;
    //         minimalPayloads.datepaye = formDataDialog.date_payments;
    //         minimalPayloads.datev = formDataDialog.date_payments;
    //     }

    //     const finalPayload = paymentsService.parsedToPayments(minimalPayloads);

    //     createPayments(finalPayload, {
    //         onSuccess: (data) => {
    //             clearFormDataDialog();
    //             setIsDialogPaymentsOpen(false);
    //             console.log("Salaire créé avec succès dans Dolibarr :", data);
    //         },
    //         onError: (error) => {
    //             // L'erreur lancée par votre "throw new Error" arrivera directement ici
    //             console.error("L'enregistrement a échoué :", error.message);
    //         }
    //     });
    // }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Liste Jours feries
                    </h1>
                </div>

                <div className="flex items-center gap-2">
                    <Button onClick={() => navigate("/holidays/create")}>
                        Creer un jour ferie
                    </Button>
                </div>
            </div>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Jour</TableHead>
                                <TableHead>Mois</TableHead>
                                <TableHead>Annee</TableHead>
                                <TableHead>Label</TableHead>
                                <TableHead>Est-recurant</TableHead>
                                <TableHead>Est-chome</TableHead>
                                <TableHead className="w-[1%]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {holidays?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                holidays?.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell className="font-medium">{row.day}</TableCell>
                                        <TableCell>{row.month}</TableCell>
                                        <TableCell>{row.specificYear? row.specificYear : 2026}</TableCell>
                                        <TableCell>{row.label}</TableCell>
                                        <TableCell>{row.isRecusing? "Oui" : "Non"}</TableCell>
                                        <TableCell>{row.chome? "Oui" : "Non"}</TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button onClick={() => navigate(`/holidays/modif/${row.id}`)} variant="outline" size="sm">
                                                    Modifier
                                                </Button>
                                                <Button onClick={() => handleDeleteHoliday(Number(row.id))} size="sm">
                                                    Supprimer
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