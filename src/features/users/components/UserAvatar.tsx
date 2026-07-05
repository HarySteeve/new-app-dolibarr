import { useEffect, useState } from "react";
import { photosService } from "../photos/photosService";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { PhotosGet } from "../photos/PhotosType";

interface UserAvatarProps {
    userId: number;
    login: string;
    size?: "sm" | "md" | "lg" | "xl"; // 👈 On ajoute des options de taille
}

export function UserAvatar({ userId, login, size = "md" }: UserAvatarProps) {
    const [photo, setPhoto] = useState<PhotosGet | null>(null);

    useEffect(() => {
        photosService.get(userId)
            .then((data) => setPhoto(data))
            .catch(() => setPhoto(null));
    }, [userId]);

    // 🗺️ Correspondance entre l'option choisie et les classes Tailwind
    const sizeClasses = {
        sm: "h-8 w-8 text-xs",     // 32px (Idéal pour les tableaux)
        md: "h-12 w-12 text-sm",   // 48px (Taille moyenne)
        lg: "h-16 w-16 text-base", // 64px (Idéal pour les headers de détails)
        xl: "h-24 w-24 text-xl",   // 96px (Très grand, style profil complet)
    };

    return (
        // 🚀 On applique la classe de taille dynamique ici
        <Avatar className={`${sizeClasses[size]} border shadow-sm`}>
            {photo?.content ? (
                <AvatarImage 
                    src={`data:${photo["content-type"]};base64,${photo.content}`} 
                    alt={login} 
                    className="object-cover"
                />
            ) : null}
            <AvatarFallback className="uppercase bg-muted text-muted-foreground font-semibold">
                {login?.substring(0, 2)}
            </AvatarFallback>
        </Avatar>
    );
}