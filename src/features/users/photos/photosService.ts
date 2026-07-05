import { apiFetchDelete, apiFetchGet, apiFetchPost, apiFetchPut } from "@/api/dolibarrApi";
import { userService } from "../userService";
import type { PhotosGet, PhotosPost } from "./PhotosType";
import JSZip from "jszip";
import type { User } from "../UserType";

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
                        overwriteifexists: 1,
                        refUser: Number(partsFilename[0]),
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

    async create(payload: PhotosPost): Promise<PhotosPost> {
        try {
            const { refUser, ...intermediatePayload  } = payload
            console.log(intermediatePayload);
            const user = await userService.getUsers({ref_employee: payload.refUser})

            const finalPayload: PhotosPost = { ...intermediatePayload, subdir: `${user[0].id}/photos` };
            const response = await apiFetchPost<number>(`/documents/upload`, finalPayload);

            if(!response.success || !response.data) {
                throw new Error("Erruer envoie POST photos: " + response.error);
            }

            const responseUser = await apiFetchPut<User>(`/users/${user[0].id}`, { photo: "photo.png" });

            if(!responseUser.success || !responseUser.data) {
                throw new Error("Erruer Modification PUT attribut photo user: " + response.error);
            }

            const newId = response.data;

            return { ...finalPayload, id: newId };
        } catch (error) {
            throw new Error("[Erreur Create Photos]: " + error)
        }
    }

    async get(idUser: number): Promise<PhotosGet> {
        const parameters = `modulepart=user&original_file=${idUser}/photos/photo.png`;
        const response = await apiFetchGet<PhotosGet>(`/documents/download?${parameters}`);

        if(!response.success || !response.data) {
            throw new Error("[Erreur Get Photos User]: " + response.error);
        }

        return {...response.data, refUser: idUser};
    }

    async purge(): Promise<number[]> {
        try {
            const allUsers = await userService.getUsers();
            const ids: number[] = [];
            for(const user of allUsers) {
                const response = await apiFetchDelete(`/documents?modulepart=user&original_file=${user.id}/photos/photo.png`);

                if(!response.success) {
                    throw new Error(`Erreur Suppression Photo pour l'user (${user.id})${user.login}: ${response.error}`);
                }

                ids.push(user.id || 0);
            }   
            console.log("Purge Termine");
            return ids;
        } catch (error) {
            throw new Error("[Purge Photos Erreur]: " + error);
        }
    }
}

export const photosService = new PhotosService();