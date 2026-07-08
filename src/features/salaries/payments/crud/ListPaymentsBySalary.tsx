import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useGetPaymentsBySalary } from "../usePayments";
import { useGetSalaryById } from "../../useSalary";

interface ListPaymentsBySalaryProps {
    idSalary: number,
}

export default function ListPaymentsBySalary({ idSalary }: ListPaymentsBySalaryProps) {

    const { data: payments } = useGetPaymentsBySalary(idSalary);

    const { data: salary } = useGetSalaryById(idSalary);

    const totalPaid = payments?.reduce((sum, payment) => sum + (payment.amount || 0), 0);

    let restToPaid = 0;
    if(salary && totalPaid){
        restToPaid = salary?.amount - totalPaid;
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de page */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Details
                    </h1>
                     <h4 className="text-sm text-muted-foreground">
                        Total paye: {totalPaid}
                    </h4>
                </div>

                <div className="space-y-1">
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Reste a paye: {restToPaid}
                    </h2>
                </div>

                {/* <div className="flex items-center gap-2">
                    <Button onClick={() => navigate("/salaries/create")}>
                        Creer un salaire
                    </Button>
                </div> */}
            </div>

            {/* Bloc tableau */}
            <section className="rounded-lg border bg-card p-4 shadow-sm space-y-4">
                <div className="space-y-1">
                    <h2 className="text-base font-medium">Résultats</h2>
                    <p className="text-sm text-muted-foreground">
                        Liste des éléments.
                    </p>
                </div>

                <div className="rounded-md border overflow-hidden">
                    <Table className="w-full whitespace-nowrap">
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Date payment</TableHead>
                                <TableHead>Montant paye</TableHead>
                                {/* <TableHead className="w-[1%]">Actions</TableHead> */}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {payments?.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
                                        className="py-8 text-center text-muted-foreground"
                                    >
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                payments?.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-mono text-xs">{row.id}</TableCell>
                                        <TableCell className="font-medium">{row.datepaye}</TableCell>
                                        <TableCell>{row.amount}</TableCell>
                                        {/* <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm">
                                                    Voir details
                                                </Button>
                                                <Button size="sm">
                                                    Payer
                                                </Button>
                                            </div>
                                        </TableCell> */}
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