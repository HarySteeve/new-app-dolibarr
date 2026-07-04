import {useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Holiday } from "./HolidayType"
import { holidayService } from "./holidayService";

export const useGetAllHolidays = () => {
    return useQuery<Holiday[], Error>({
        queryKey: ["Holidays"],
        queryFn: () => holidayService.getAllHolidays(),
    });
}

export const useGetHolidayById = (id: number) => {
    return useQuery<Holiday, Error>({
        queryKey: ["Holidays", id],
        queryFn: () => holidayService.getHolidayById(id),
    });
}

export const useCreateHoliday = () => {
    const queryClient = useQueryClient();

    return useMutation<Holiday, Error, Holiday>({
        mutationFn: async (payload: Holiday) => {
            const holiday = await holidayService.createHoliday(payload);

            return holiday;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["Holidays"]});
        }
    });
}

export const useUpdateHoliday = () => {
    const queryClient = useQueryClient();

    return useMutation<Holiday, Error, Holiday>({
        mutationFn: async (payload: Holiday) => {
            const holiday = await holidayService.updateHolliday(payload.id || 0, payload);

            return holiday;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({queryKey: ["Holidays"]});
            queryClient.invalidateQueries({queryKey: ["Holidays", data.id]});
        },
    });
}

export const useDeleteHoliday = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => holidayService.deleteHoliday(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({queryKey: ["Holidays"]});
            queryClient.invalidateQueries({queryKey: ["Holidays", id]});
        }
    });
}

export const usePurgeHolidays = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error>({
        mutationFn: () => holidayService.purgeHolidays(),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["Holidays"]});
        }
    });
}