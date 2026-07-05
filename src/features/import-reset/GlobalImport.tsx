import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Terminal, RefreshCw, Trash2 } from 'lucide-react';

// Importation de la nouvelle zone Enfant
import { UserImport } from '../users/import-reset/UserImport';
import { SalaryPaymentsImport } from '../salaries/import-reset/SalaryPaymentsImport';

// Hooks d'importation TanStack Query & existants
import { useCreateUser } from '@features/users/useUser';
import { usePurgeAllUsers } from '@features/users/useUser';

import { useCreateSalaryPayments } from '../salaries/useSalaryPayments';
import { usePurgeAllSalary } from '../salaries/useSalary';
import { usePurgeAllSalaryPayments } from '../salaries/payments/usePayments';

// Types
import type { UserParsed } from '@features/users/UserType';
import type { SalaryPaymentsInterface } from '../salaries/salaryPayments';
import { usePurgeHolidays } from '../holidays/useHoliday';
import type { PhotosPost } from '../users/photos/PhotosType';
import { PhotosImport } from '../users/photos/import-reset/PhotosImport';
import { useCreatePhotos, usePurgePhotos } from '../users/photos/usePhotos';

interface LogMessage {
    timestamp: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
}

export const GlobalImport: React.FC = () => {
    const [globalLogs, setGlobalLogs] = useState<LogMessage[]>([]);
    const [isGlobalProcessing, setIsGlobalProcessing] = useState(false);

    // --- ÉTATS CENTRALISÉS NOUVEAU MODULE : USERS --- ETC
    const [parsedUsers, setParsedUsers] = useState<UserParsed[]>([]);
    const [userIsProcessing, setUserIsProcessing] = useState(false);
    const [userProgress, setUserProgress] = useState(0);
    const [userReport, setUserReport] = useState<any[]>([]);

    const [parsedSalaryPayments, setParsedSalaryPayments] = useState<SalaryPaymentsInterface[]>([]);
    const [salaryPaymentsIsProcessing, setSalaryPaymentsIsProcessing] = useState(false);
    const [salaryPaymentsProgress, setsalaryPaymentsProgress] = useState(0);
    const [salaryPaymentsReport, setsalaryPaymentsReport] = useState<any[]>([]);

    const [parsedPhotos, setParsedPhotos] = useState<PhotosPost[]>([]);
    const [photosIsProcessing, setPhotosIsProcessing] = useState(false);
    const [photosProgress, setPhotosProgress] = useState(0);
    const [photosReport, setPhotosReport] = useState<any[]>([]);

    // --- INSTANCIATION DU HOOK TANSTACK QUERY (USERS) --- ETC
    const { mutateAsync: triggerUserImport } = useCreateUser();
    const { mutateAsync: triggerPurgeAllUsers, isPending: isUserPurging } = usePurgeAllUsers();

    const { mutateAsync: triggerSalaryPaymentsImport } = useCreateSalaryPayments();
    const { mutateAsync: triggerPurgeAllSalaries, isPending: isSalariesPurging } = usePurgeAllSalary();
    const { mutateAsync: triggerPurgeAllSalaryPayments, isPending: isSalaryPaymentsPurging } = usePurgeAllSalaryPayments();

    const { mutateAsync: triggerPurgeHolidays, isPending: isHolidaysPending } = usePurgeHolidays();

    const { mutateAsync: triggerPhotosImport } = useCreatePhotos();
    const { mutateAsync: triggerPurgePhotos, isPending: isPhotosPurging } = usePurgePhotos();

    const isAnyResetting = isUserPurging || isSalariesPurging || isSalaryPaymentsPurging || isHolidaysPending || isPhotosPurging;

    const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
        const now = new Date().toLocaleTimeString();
        setGlobalLogs(prev => [{ timestamp: now, type, message }, ...prev]);
    };

    useEffect(() => {
        addLog("Console d'orchestration Dolibarr & GLPI initialisée.", "info");
    }, []);

    const handleClearInterfaceStates = () => {
        setParsedUsers([]);
        setUserReport([]);
        setUserProgress(0);

        setParsedSalaryPayments([]);
        setsalaryPaymentsReport([]);
        setsalaryPaymentsProgress(0);

        setParsedPhotos([]);

        addLog("Interface réinitialisée. Rapports et fichiers locaux effacés.", "info");
    };

    // --- PIPELINE INDIVIDUEL : USERS VIA MUTATEASYNC ---
    const executeUserImport = async (usersToImport: UserParsed[]): Promise<boolean> => {
        if (usersToImport.length === 0) return false;
        setUserIsProcessing(true);
        setUserProgress(0);
        setUserReport([]);
        addLog(`[Users] Lancement de l'importation (${usersToImport.length} comptes)...`, "info");

        try {
            // Simulation/Suivi de progression par batchs ou complet
            setUserProgress(50);
            const result = await triggerUserImport(usersToImport);
            setUserProgress(100);

            // Génération dynamique du rapport de succès
            const reports = result.map(u => ({
                title: `${u.lastname} (${u.login})`,
                details: `Compte v2 créé avec succès. Heures hebdo : ${u.weeklyhours}h`,
                status: 'success'
            }));

            setUserReport(reports);
            addLog(`[Users] Importation achevée : ${reports.length} comptes synchronisés.`, "success");
            return true;
        } catch (error: any) {
            setUserProgress(0);
            setUserReport([{ title: "Erreur globale", details: error.message, status: "error" }]);
            addLog(`[Users] Échec critique : ${error.message}`, "error");
            return false;
        } finally {
            setUserIsProcessing(false);
        }
    };

    const executeSalaryPaymentsImport = async (salaryPaymentsToImport: SalaryPaymentsInterface[]): Promise<boolean> => {
        if (salaryPaymentsToImport.length === 0) return false;
        setSalaryPaymentsIsProcessing(true);
        setsalaryPaymentsProgress(0);
        setsalaryPaymentsReport([]);
        addLog(`[SalaryPayments] Lancement de l'importation (${salaryPaymentsToImport.length} salary-payments)...`, "info");

        try {
            // Simulation/Suivi de progression par batchs ou complet
            setsalaryPaymentsProgress(50);
            const result = await triggerSalaryPaymentsImport(salaryPaymentsToImport);
            setsalaryPaymentsProgress(100);

            // Génération dynamique du rapport de succès
            const reports = result.map(sp => ({
                title: `Salaire du ${sp.salary.dateep} au ${sp.salary.datesp}`,
                details: `Salaire et payment v2 créé avec succès (${sp.payments.length} payments)`,
                status: 'success'
            }));

            setsalaryPaymentsReport(reports);
            addLog(`[SalaryPayments] Importation achevée : ${reports.length} Salaire et payments synchronisés.`, "success");
            return true;
        } catch (error: any) {
            setsalaryPaymentsProgress(0);
            setsalaryPaymentsReport([{ title: "Erreur globale", details: error.message, status: "error" }]);
            addLog(`[SalaryPayments] Échec critique : ${error.message}`, "error");
            return false;
        } finally {
            setSalaryPaymentsIsProcessing(false);
        }
    };

    const executePhotosImport = async (photosToImport: PhotosPost[]): Promise<boolean> => {
        if (photosToImport.length === 0) return false;
        setPhotosIsProcessing(true);
        setPhotosProgress(0);
        setPhotosReport([]);
        addLog(`[Photos] Lancement de l'importation (${photosToImport.length} images)...`, "info");

        try {
            // Simulation/Suivi de progression par batchs ou complet
            setPhotosProgress(50);
            const result = await triggerPhotosImport(photosToImport);
            setPhotosProgress(100);

            // Génération dynamique du rapport de succès
            const reports = result.map(photo => ({
                title: `Photos ${photo.id}`,
                details: `Photos v2 créé avec succès (${photo.subdir})`,
                status: 'success'
            }));

            setPhotosReport(reports);
            addLog(`[Photos] Importation achevée : ${reports.length} images importees.`, "success");
            return true;
        } catch (error: any) {
            setPhotosProgress(0);
            setPhotosReport([{ title: "Erreur globale", details: error.message, status: "error" }]);
            addLog(`[Photos] Échec critique : ${error.message}`, "error");
            return false;
        } finally {
            setPhotosIsProcessing(false);
        }
    };

    // --- BATCH SEQUENTIEL GLOBAL COMPLETÉ ---
    const handleTriggerAllImports = async () => {
        addLog("=== DÉMARRAGE DE L'INJECTION GLOBALE SEQUENTIELLE ===", "info");
        setIsGlobalProcessing(true);

        try {
            // --- ÉTAPE 1 : UTILSATEURS ---
            if (parsedUsers.length > 0) {
                await executeUserImport(parsedUsers);
            } else {
                addLog("Zone Users : Aucun compte prêt. Étape ignorée.", "warning");
            }

            if(parsedSalaryPayments.length > 0) {
                await executeSalaryPaymentsImport(parsedSalaryPayments);
            } else {
                addLog("Zone SalaryPayments : Aucun salaire et payment prêt. Étape ignorée.", "warning");
            }

            if(parsedPhotos.length > 0) {
                await executePhotosImport(parsedPhotos);
            } else {
                addLog("Zone Photos : Aucunes photos. Étape ignorée.", "warning");
            }

            addLog("=== CONSOLE GLOBAL PROCESSUS TERMINÉ ===", "success");
        } catch (error: any) {
            addLog(`Échec global : ${error.message}`, "error");
        } finally {
            setIsGlobalProcessing(false);
        }
    };

    const handleGlobalReset = async () => {
        if (!window.confirm("Êtes-vous sûr de vouloir purger l'ensemble des utilisateurs, Payments salaires, salaires importés dans Dolibarr ? Cette action est irréversible.")) {
            return;
        }

        addLog("=== LANCEMENT DE LA PURGE GLOBALE DE LA BASE ===", "warning");

        try {
            await triggerPurgeAllUsers();

            await triggerPurgeAllSalaryPayments();
            await triggerPurgeAllSalaries();
            await triggerPurgeHolidays();
            await triggerPurgePhotos();
            handleClearInterfaceStates();
            addLog("Purge terminée avec succès. Base de données Dolibarr nettoyée.", "success");
            
        } catch (error: any) {
            addLog(`Échec de la purge globale : ${error.message}`, "error");
        }
    }

    return (
        <div className="w-full max-w-5xl mx-auto p-4 space-y-6">
            {/* BARRE D'OUTILS PRINCIPALE */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-white border rounded-xl shadow-sm dark:bg-slate-900 gap-4">
                <div>
                    <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
                        Console de Synchronisation de Données Métiers
                    </h1>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                        Évaluation S6 • Multi-endpoints REST v2 (Dolibarr)
                    </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Button
                        onClick={handleClearInterfaceStates}
                        disabled={isGlobalProcessing}
                        variant="outline"
                        className="text-xs h-8 px-3 gap-1.5 border-slate-200 dark:border-slate-800"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Vider l'écran
                    </Button>

                    <Button
                        onClick={handleTriggerAllImports}
                        disabled={isGlobalProcessing}
                        className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs h-8 px-4 gap-1.5 shadow-sm"
                    >
                        <Play className="h-3.5 w-3.5" />
                        Tout Injecter en Séquence
                    </Button>

                    <Button
                        onClick={handleGlobalReset}
                        disabled={isGlobalProcessing || isAnyResetting}
                        variant="destructive"
                        className="flex-1 md:flex-initial text-xs text-white font-semibold h-9 px-4 gap-2 bg-red-600 hover:bg-red-700 dark:bg-red-950 dark:hover:bg-red-900"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        {isAnyResetting ? "Purge en cours..." : "Tout Réinitialiser"}
                    </Button>
                </div>
            </div>

            {/* GRILLE DES MODULES : 2 COLONNES EQUILIBRÉES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* COLONNE GAUCHE */}
                <div className="space-y-6">
                    <UserImport 
                        parsedUsers={parsedUsers}
                        onDataParsed={setParsedUsers}
                        isProcessing={userIsProcessing || isGlobalProcessing}
                        progress={userProgress}
                        importReport={userReport}
                        onSingleImportTrigger={() => executeUserImport(parsedUsers)}
                    />

                    <PhotosImport 
                        parsedPhotos={parsedPhotos}
                        onDataParsed={setParsedPhotos}
                        isProcessing={photosIsProcessing || isGlobalProcessing}
                        progress={photosProgress}
                        importReport={photosReport}
                        onSingleImportTrigger={() => executePhotosImport(parsedPhotos)}
                    />
                </div>

                {/* COLONNE DROITE */}
                <div className="space-y-6">
                    <SalaryPaymentsImport
                        parsedSalaryPayments={parsedSalaryPayments}
                        onDataParsed={setParsedSalaryPayments}
                        isProcessing={salaryPaymentsIsProcessing || isGlobalProcessing}
                        progress={salaryPaymentsProgress}
                        importReport={salaryPaymentsReport}
                        onSingleImportTrigger={() => executeSalaryPaymentsImport(parsedSalaryPayments)}
                    />
                </div>
            </div>

            {/* CONSOLE DE LOGS (Inchangée) */}
            <Card className="border-slate-800 bg-slate-950 text-slate-200 font-mono shadow-inner">
                <CardHeader className="p-3 border-b border-slate-900 flex flex-row items-center gap-2 space-y-0">
                    <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                    <CardTitle className="text-[10px] uppercase tracking-wider text-indigo-400">
                        Flux de traces d'orchestration
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                    <div className="max-h-36 overflow-y-auto text-[11px] space-y-1">
                        {globalLogs.map((log, i) => (
                            <div key={i} className="flex gap-2">
                                <span className="text-slate-500">{log.timestamp}</span>
                                <span className={log.type === 'success' ? 'text-green-400' : log.type === 'error' ? 'text-red-400' : 'text-blue-400'}>
                                    [{log.type.toUpperCase()}]
                                </span>
                                <span className="text-slate-300">{log.message}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};