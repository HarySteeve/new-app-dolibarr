import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { PhotosGet, PhotosPost } from "./PhotosType";
import { photosService } from "./photosService";

export const IMPORT_ZIP_KEY = ["images", "import-zip"];
export const PHOTOS_GET = ["images"];

export const useProcessZipImages = () => {
    const queryClient = useQueryClient();

    return useMutation<PhotosPost[], Error, File>({
        mutationFn: (file) => photosService.processZipImages(file),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: IMPORT_ZIP_KEY});
        },
    });
}

export const useCreatePhotos = () => {
    const queryClient = useQueryClient();
    
    return useMutation<PhotosPost[], Error, PhotosPost[]>({
        mutationFn: async (payloads) => {
            const createdPhotos: PhotosPost[] = [];

            for(const payload of payloads) {
                const newPhotos = await photosService.create(payload);
                createdPhotos.push(newPhotos);
            }
            return createdPhotos;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: IMPORT_ZIP_KEY});
        }
    });
}

export const useGetPhotos = (idUser: number) => {
    return useQuery<PhotosGet, Error>({
        queryFn: () => photosService.get(idUser),
        queryKey: [...PHOTOS_GET, idUser],
        enabled: idUser !== undefined,
    });
}

export const usePurgePhotos = () => {
    const queryClient = useQueryClient();

    return useMutation<number[], Error>({
        mutationFn: () => photosService.purge(),
        onSuccess: (data) => {
            data.map((id) => queryClient.invalidateQueries({queryKey: [...PHOTOS_GET, id]}))
        }
    });
}