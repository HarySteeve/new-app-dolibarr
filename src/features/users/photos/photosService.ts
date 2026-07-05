import type { PhotosPost } from "./PhotosType";
import JSZip from "jszip";

class PhotosService {
    async processZipImages(zipFile: File): Promise<PhotosPost[]> {
        const jsZip = new JSZip();
        const photosPostList: PhotosPost[] = [];

        try {
            const unzipped = await jsZip.loadAsync(zipFile);
            const filePromises: Promise<void>[] = [];

            unzipped.forEach((relativePath, fileEntry) => {
                // 1. On ignore les dossiers ou les fichiers système s'il y en a
                if (fileEntry.dir || relativePath.startsWith("__MACOSX") || relativePath.includes(".DS_Store")) {
                    return;
                }

                // 2. On vérifie que c'est une image
                const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(relativePath);
                if (!isImage) return;

                // 3. Extraction directe du nom du fichier
                // Si le fichier est à la racine, "relativePath" vaut directement "photo.jpg"
                const filename = relativePath;
                const partsFilename = filename.split(".");

                const promise = fileEntry.async("base64").then((base64Content) => {
                    photosPostList.push({
                        filename: "photo.png",       // Exemple: "avatar.png"
                        modulepart: "user",
                        subdir: `${partsFilename[0]}/photos`,              // "." ou "root" pour indiquer la racine
                        filecontent: base64Content,
                        fileencoding: "base64",
                        overwriteifexists: true,
                    });
                });

                filePromises.push(promise);
            });

            await Promise.all(filePromises);
            return photosPostList;

        } catch (error) {
            console.error("Erreur ZIP :", error);
            throw new Error("Impossible de lire le fichier ZIP.");
        }
    }
}

export const photosService = new PhotosService();