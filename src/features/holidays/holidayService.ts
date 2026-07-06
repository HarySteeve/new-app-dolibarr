import { springFetchDelete, springFetchGet, springFetchPost, springFetchPut } from "@/api/springApi";
import type { Holiday } from "./HolidayType";

class HolidayService {
    async createHoliday(payload: Holiday): Promise<Holiday> {
        const response = await springFetchPost<Holiday>(`/holidays`, payload);

        if(!response.success || !response.data) {
            throw new Error("[Create Holiday Error]: " + response.error);
        }

        return response.data;
    }

    async getAllHolidays(): Promise<Holiday[]> {
        const response = await springFetchGet<Holiday[]>(`/holidays`);

        if(!response.success || !response.data) {
            throw new Error("[Get All Holidays Error]: " + response.error);
        }

        return response.data;
    }

    async getHolidayById(id: number): Promise<Holiday> {
        const response = await springFetchGet<Holiday>(`/holidays/${id}`);

        if(!response.success || !response.data) {
            throw new Error("[Get Holidays Id Error]: " + response.error);
        }

        return response.data;
    }

    async updateHolliday(id: number, payload: Holiday): Promise<Holiday> {
        const response = await springFetchPut<Holiday>(`/holidays/${id}`, payload);

        if(!response.success || !response.data) {
            throw new Error("[Update Holiday Error]: " + response.error);
        }

        return response.data;
    }

    async deleteHoliday(id: number): Promise<void> {
        const response = await springFetchDelete(`/holidays/${id}`);

        if(!response.success) {
            throw new Error("[Delete Holiday Error]: " + response.error);
        }
    }

    async purgeHolidays(): Promise<void> {
        const response = await springFetchGet(`/holidays/purge`);

        if(!response.success) {
            throw new Error("[Purge Holidays Error]: " + response.error);
        }
    }

    /**
     * Récupère tous les jours fériés entre deux dates (y compris les week-ends)
     * @param startDate Date de début au format "yyyy-mm-dd"
     * @param endDate Date de fin au format "yyyy-mm-dd"
     */
    async getHolidaysBetween(startDate: string, endDate: string): Promise<Holiday[]> {
        const queryParams = `?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
        const response = await springFetchGet<Holiday[]>(`/holidays/search${queryParams}`);

        if (!response.success || !response.data) {
            throw new Error("[Get Holidays Between Error]: " + response.error);
        }

        return response.data;
    }

    /**
     * Récupère tous les jours fériés entre deux dates en excluant les samedis et dimanches
     * @param startDate Date de début au format "yyyy-mm-dd"
     * @param endDate Date de fin au format "yyyy-mm-dd"
     */
    async getHolidaysExcludingWeekends(startDate: string, endDate: string): Promise<Holiday[]> {
        const queryParams = `?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
        const response = await springFetchGet<Holiday[]>(`/holidays/search/no-weekends${queryParams}`);

        if (!response.success || !response.data) {
            throw new Error("[Get Holidays No Weekends Error]: " + response.error);
        }

        return response.data;
    }
}

export const holidayService = new HolidayService();