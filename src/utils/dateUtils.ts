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
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`;
    }
}

export const dateUtils = new DateUtils();