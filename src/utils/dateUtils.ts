class DateUtils {
    formatTimestampToYYYYMMDD(timestamp: number): string {
        const date = new Date(timestamp * 1000);
        const year = date.getFullYear();
        // padStart s'assure d'avoir deux chiffres (ex: 6 devient "06")
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    formatFRToYYYYMMDD(dateStr: string): string {
        if (!dateStr || !dateStr.includes('/')) return dateStr;
        
        let [day, month, year] = dateStr.split('/');
        
        // 🌟 Si l'année ne fait que 2 caractères (ex: "26"), on ajoute "20" devant
        if (year && year.length === 2) {
            year = `20${year}`;
        }
        
        return `${year}-${month}-${day}`;
    }

    getJoursMaxMois(annee: number, mois: number): number {
        // Le mois est indexé à 0 (0 = janvier, 11 = décembre).
        // En mettant le jour à 0 pour le mois (mois + 1), on obtient le dernier jour du mois précédent.
        return new Date(annee, mois + 1, 0).getDate();
    }

    isWeekEnd(jour: number, mois: number, annee: number): boolean {
        const jsMonth = mois - 1;
        const date = new Date(annee, jsMonth, jour);
        return date.getDay() === 6 || date.getDay() === 0; 
    }

    getNbJourOuvrable(dateDebutStr: string, dateFinStr: string): number {
        const dateDebut = new Date(dateDebutStr);
        const dateFin = new Date(dateFinStr);
        const unJourEnMillisecondes = 24 * 60 * 60 * 1000;
        dateDebut.setHours(0, 0, 0, 0);
        dateFin.setHours(0, 0, 0, 0);

        const diffJours = ((dateFin.getTime() - dateDebut.getTime()) / unJourEnMillisecondes) + 1;
        let count = 0;
        for(let i = 0; i < diffJours; i++) {
            const jourActuel = (dateDebut.getDay() + i) % 7;
            if(jourActuel === 6 || jourActuel === 0) {
                continue;
            }
            count++;
        }
        return count;

    }

    getNbWeekEnd(dateDebutStr: string, dateFinStr: string, isSamedi: boolean, isDimanche: boolean): number {
        const dateDebut = new Date(dateDebutStr);
        const dateFin = new Date(dateFinStr);

        const unJourEnMillisecondes = 24 * 60 * 60 * 1000;
        dateDebut.setHours(0, 0, 0, 0);
        dateFin.setHours(0, 0, 0, 0);

        const diffJours = ((dateFin.getTime() - dateDebut.getTime()) / unJourEnMillisecondes) + 1;
        let count = 0;
        for(let i = 0; i < diffJours; i++) {
            const jourActuel = (dateDebut.getDay() + i) % 7;
            if(isSamedi && jourActuel === 6) {
                count ++;
            }
            if(isDimanche && jourActuel === 0) {
                count ++;
            }
        }
        return count;
    }
}

export const dateUtils = new DateUtils();