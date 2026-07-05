import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { PhotosPost } from "./PhotosType";
import { photosService } from "./photosService";

export const IMPORT_ZIP_KEY = ["images", "import-zip"];

export const useProcessZipImages = () => {
    const queryClient = useQueryClient();

    return useMutation<PhotosPost[], Error, File>({
        mutationFn: (file) => photosService.processZipImages(file),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: IMPORT_ZIP_KEY})
        },
    });
}