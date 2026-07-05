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
    
    return useMutation<
        PhotosPost[], 
        Error, 
        { payloads: PhotosPost[]; onProgress?: (progress: number) => void }
    >({
        mutationFn: async ({ payloads, onProgress }) => {
            const createdPhotos: PhotosPost[] = [];
            const batchSize = 5;
            const total = payloads.length;

            for (let i = 0; i < total; i += batchSize) {
                const batch = payloads.slice(i, i + batchSize);
                
                const results = await Promise.all(
                    batch.map(payload => photosService.create(payload))
                );
                createdPhotos.push(...results);

                if (onProgress) {
                    const progress = Math.round((Math.min(i + batchSize, total) / total) * 100);
                    onProgress(progress);
                }
            }
            return createdPhotos;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: IMPORT_ZIP_KEY });
        }
    });
};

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