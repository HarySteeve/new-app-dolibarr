import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { photosService } from '../photosService';
import type { PhotosPost } from '../PhotosType';
import { usePurgePhotos } from '../usePhotos';

interface UserImportProps {
    parsedPhotos: PhotosPost[];
    onDataParsed: (data: PhotosPost[]) => void;
    isProcessing: boolean;
    progress: number;
    importReport: any[];
    onSingleImportTrigger: () => Promise<boolean>;
}

export const PhotosImport: React.FC<UserImportProps> = ({
    parsedPhotos,
    onDataParsed,
    isProcessing,
    progress,
    importReport,
    onSingleImportTrigger,
}) => {
    const [loading, setLoading] = useState(false);
    const { mutateAsync: purgePhotos, isPending: isPhotosPurging } = usePurgePhotos();

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLoading(true);
        onDataParsed([]);
        try {
            // Utilisation de ta fonction de parsing CSV complétée précédemment
            const data = await photosService.processZipImages(file);
            onDataParsed(data);

            console.table(
                data.map((item) => ({
                    "filename": item.filename,
                    "modulepart": item.modulepart,
                    "subdir": item.subdir,
                    "overwriteifexists": item.overwriteifexists,
                    "fileContent": item.filecontent,
                }))
            );
        } catch (error) {
            console.error("Erreur lors du parsing du CSV Utilisateurs :", error);
        } finally {
            setLoading(false);
        }
    };

    // TODO: add function handle purge users
    const handlePurgePhotos = async () => {
        try {
            const confirmFirst = window.confirm(
                "⚠️ ATTENTION : Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT tous les photos importés de Dolibarr ?"
            );
        
            if (!confirmFirst) return;
            
            await purgePhotos()

            alert("Photos purges avec succes");

            const fileInput = document.getElementById("user-csv-file") as HTMLInputElement;
            if(fileInput) fileInput.value = "";

        } catch (error: any) {
            console.log("Erreur lors de la suppression individuel de photos: " + error.message);
        }
    }

    return (
        <Card className="w-full border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="px-4">
                <CardTitle className="text-base font-bold">Importation Photos Employees</CardTitle>
                <CardDescription className="text-xs">
                    Format accepté : fichier Zip contenant des images
                </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pt-0 space-y-4">
                <div className="grid w-full items-center gap-1.5">
                    <Input 
                        id="user-csv-file" 
                        type="file" 
                        accept=".zip"
                        onChange={handleFileChange}
                        disabled={loading || isProcessing}
                        className="h-9 text-xs"
                    />
                </div>
                
                {loading && (
                    <p className="text-xs text-muted-foreground animate-pulse">
                        Analyse du fichier utilisateurs en cours...
                    </p>
                )}
                
                {/* Bouton d'action manuel unitaire */}
                {parsedPhotos.length > 0 && !isProcessing && importReport.length === 0 && (
                    <div className="p-3 border rounded-lg bg-slate-50 space-y-2 dark:bg-slate-950 text-xs">
                        <p className="text-slate-600 dark:text-slate-400">
                            <strong>{parsedPhotos.length}</strong> Photo(s) prêt(s) à être injecté(s).
                        </p>
                        <Button 
                            onClick={onSingleImportTrigger} 
                            className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-sm"
                        >
                            Injecter les photos via API v2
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
                        onClick={handlePurgePhotos}
                        disabled={isPhotosPurging || isProcessing}
                        className="w-full h-8 text-[11px] font-semibold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 border border-transparent"
                    >
                        Purger les états locaux Utilisateurs
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};