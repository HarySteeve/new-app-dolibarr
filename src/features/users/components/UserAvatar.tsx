import { useEffect, useState } from "react";
import { photosService } from "../photos/photosService";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { PhotosGet } from "../photos/PhotosType";

interface UserAvatarProps {
    userId: number;
    login: string;
}

export function UserAvatar({ userId, login }: UserAvatarProps) {
    const [photo, setPhoto] = useState<PhotosGet | null>(null);

    useEffect(() => {
        // Chargement asynchrone de la photo de l'utilisateur uniquement
        photosService.get(userId)
            .then((data) => setPhoto(data))
            .catch(() => setPhoto(null)); // S'il n'y a pas de photo, on ignore l'erreur en silence
    }, [userId]);

    return (
        <Avatar className="h-8 w-8 border">
            {photo?.content ? (
                <AvatarImage 
                    src={`data:${photo["content-type"]};base64,${photo.content}`} 
                    alt={login} 
                    className="object-cover"
                />
            ) : null}
            <AvatarFallback className="text-xs uppercase bg-muted text-muted-foreground">
                {login?.substring(0, 2)}
            </AvatarFallback>
        </Avatar>
    );
}