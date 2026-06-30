import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { salaryPaymentsService } from '../salaryPayments';
import type { SalaryPaymentsInterface } from '../salaryPayments';
import { usePurgeAllSalary } from '../useSalary';
import { usePurgeAllSalaryPayments } from '../payments/usePayments';

interface SalaryPaymentsImportProps {
    parsedSalaryPayments: SalaryPaymentsInterface[];
    onDataParsed: (data: SalaryPaymentsInterface[]) => void;
    isProcessing: boolean;
    progress: number;
    importReport: any[];
    onSingleImportTrigger: () => Promise<boolean>;
}

export const SalaryPaymentsImport: React.FC<SalaryPaymentsImportProps> = ({
    parsedSalaryPayments,
    onDataParsed,
    isProcessing,
    progress,
    importReport,
    onSingleImportTrigger,
}) => {
    const [loading, setLoading] = useState(false);
    const { mutateAsync: purgeSalaries, isPending: isSalariesPurging } = usePurgeAllSalary();
    const { mutateAsync: purgeSalaryPayments, isPending: isSalaryPaymentsPurging } = usePurgeAllSalaryPayments();

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLoading(true);
        onDataParsed([]);
        try {
            // Utilisation de ta fonction de parsing CSV complétée précédemment
            const data = await salaryPaymentsService.parseCsvToSalaryPayments(file);
            console.log("=== Structure complète ===", data);

            // 2. Le console.table "aplati" (idéal pour voir un beau tableau résumé)
            console.table(
                data.map((item) => ({
                    "Ref Salaire": item.salary.ref_ext,
                    "Montant": item.salary.amount,
                    "Date Début": item.salary.datesp,
                    "Date Fin": item.salary.dateep,
                    "ID Usr Dolibarr": item.salary.fk_user,
                    "Nb Paiements": item.payments.length
                }))
            );

            // 1. On "aplatit" tous les paiements dans une seule liste pour console.table
            const tousLesPaiements = data.flatMap((item) => {
                return item.payments.map((p) => {
                    // On récupère le montant stocké dans l'objet amounts { 0: montant }
                    const montantPaiement = p.amounts?.[0] || 0;

                    return {
                        "Ref Salaire Lié": item.salary.ref_ext, // Pour savoir à quel salaire ça appartient
                        "Date Paiement": p.datep,
                        "Montant": montantPaiement,
                        "paimenttype": p.paiementtype,
                        "fk_typepayment": p.fk_typepayment,
                        "chid": p.chid
                    };
                });
            });

            console.log("=== Détails de tous les sous-paiements ===");
            console.table(tousLesPaiements);
            onDataParsed(data);
        } catch (error) {
            console.error("Erreur lors du parsing du CSV Utilisateurs :", error);
        } finally {
            setLoading(false);
        }
    };

    // TODO: add function handle purge users
    const handlePurgeSalaryPayments = async () => {
        try {
            const confirmFirst = window.confirm(
                "⚠️ ATTENTION : Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT tous les salaires et leurs paiments importés de Dolibarr ?"
            );
        
            if (!confirmFirst) return;
            
            await purgeSalaryPayments();
            await purgeSalaries();

            alert("User purges avec succes");

            const fileInput = document.getElementById("user-csv-file") as HTMLInputElement;
            if(fileInput) fileInput.value = "";

        } catch (error: any) {
            console.log("Erreur lors de la suppression individuel de salary payments: " + error.message);
        }
    }

    return (
        <Card className="w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="px-4">
                <CardTitle className="text-base font-bold">Importation des Salaires et Payments</CardTitle>
                <CardDescription className="text-xs">
                    Format accepté : .csv (ref_salaire, ref_employe, date_debut, date_fin, montant, paiement)
                </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pt-0 space-y-4">
                <div className="grid w-full items-center gap-1.5">
                    <Input 
                        id="salarypayments-csv-file" 
                        type="file" 
                        accept=".csv" 
                        onChange={handleFileChange}
                        disabled={loading || isProcessing}
                        className="h-9 text-xs"
                    />
                </div>
                
                {loading && (
                    <p className="text-xs text-muted-foreground animate-pulse">
                        Analyse du fichier salary-payments en cours...
                    </p>
                )}
                
                {/* Bouton d'action manuel unitaire */}
                {parsedSalaryPayments.length > 0 && !isProcessing && importReport.length === 0 && (
                    <div className="p-3 border rounded-lg bg-slate-50 space-y-2 dark:bg-slate-950 text-xs">
                        <p className="text-slate-600 dark:text-slate-400">
                            <strong>{parsedSalaryPayments.length}</strong> utilisateur(s) prêt(s) à être injecté(s).
                        </p>
                        <Button 
                            onClick={onSingleImportTrigger} 
                            className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-sm"
                        >
                            Injecter les Utilisateurs via API v2
                        </Button>
                    </div>
                )}

                {/* Barre de progression */}
                {isProcessing && (
                    <div className="space-y-1.5 p-2.5 border rounded-lg bg-slate-50 dark:bg-slate-950">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                            <span className="font-medium animate-pulse">Création des comptes sur Dolibarr...</span>
                            <span className="font-bold">{progress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden dark:bg-slate-800">
                            <div 
                                className="bg-emerald-600 h-full transition-all duration-200" 
                                style={{ width: `${progress}%` }} 
                            />
                        </div>
                    </div>
                )}

                {/* Liste du rapport d'importation */}
                {importReport.length > 0 && (
                    <div className="space-y-2 pt-1">
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Rapport d'importation des Comptes :
                        </h4>
                        <div className="border rounded-lg max-h-36 overflow-y-auto divide-y text-[11px] bg-white dark:bg-slate-900 dark:divide-slate-800">
                            {importReport.map((item, idx) => (
                                <div key={idx} className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <div className="pr-2 truncate">
                                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.title}</p>
                                        <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{item.details}</p>
                                    </div>
                                    <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                        item.status === 'success' 
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                    }`}>
                                        {item.status === 'success' ? 'Succès' : 'Échec'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Zone de danger locale */}
                <div className="pt-3 border-t border-red-100 dark:border-red-950/40">
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handlePurgeSalaryPayments}
                        disabled={isSalariesPurging || isSalaryPaymentsPurging || isProcessing}
                        className="w-full h-8 text-[11px] font-semibold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 border border-transparent"
                    >
                        Purger les états locaux Utilisateurs
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};