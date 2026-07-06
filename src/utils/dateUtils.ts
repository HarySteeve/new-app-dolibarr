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
}

export const dateUtils = new DateUtils();