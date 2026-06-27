const DOLIBARR_SERVER_URL = "http://localhost"; // 👈 REMPLACE par l'IP ou le domaine réel de ton Dolibarr

// 2. Configure tes points d'accès finaux réels
const BASE_URL = `${DOLIBARR_SERVER_URL}/api/index.php`;
const ADMIN_TOKEN = import.meta.env.VITE_DOLIBARR_ADMIN_TOKEN;

export interface ApiResponse<T = any> {
    success: boolean;
    status: number;
    data: T |null;
    error?: string;
}

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
    const status = response.status;
    const success = response.ok;
    let data: T | null = null;
    let error: string | undefined;

    const dataText = await response.text();

    if (success) {
        // Si la requête a réussi et qu'il y a du contenu, on le parse
        if (dataText) {
            try {
                data = JSON.parse(dataText);
            } catch (e) {
                data = dataText as unknown as T;
            }
        }
        // Si dataText est vide, "data" reste simplement "null", ce qui est normal (ex: statut 204)
    } else {
        // Si la requête a échoué (ex: 400, 404, 500), on extrait le message d'erreur
        if (dataText) {
            try {
                // Souvent, Dolibarr renvoie l'erreur au format JSON { "error": { "message": "..." } }
                const parsedError = JSON.parse(dataText);
                error = parsedError.error?.message || parsedError.message || dataText;
            } catch (e) {
                error = dataText;
            }
        } else {
            error = `Erreur HTTP status: ${status}`;
        }
    }

    return { status, success, data, error };
};

// ==========================================
// 1. CONFIGURATION & HEADERS API V2
// ==========================================
const getHeaders = (): HeadersInit => {
    const accessToken = ADMIN_TOKEN;
    if (!accessToken) {
        throw new Error("Jeton d'accès (Access Token) v2 manquant.");
    }
    return {
        "DOLAPIKEY": accessToken,
        "Accept": "application/json",
    };
};

// ==========================================
// 3. FONCTIONS FETCH POUR L'API REST V2
// ==========================================
export const apiFetchGet = async <T>(endpoint: string): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "GET",
        headers: getHeaders(),
    });
    return handleResponse<T>(response);
};

export const apiFetchPost = async <T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { ...getHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    return handleResponse<T>(response);
};

export const apiFetchPut = async <T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "PUT",
        headers: { ...getHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    return handleResponse<T>(response);
};

export const apiFetchDelete = async <T = any>(endpoint: string): Promise<ApiResponse<T>> => {
    const response = await fetch(`${BASE_URL}${endpoint}`, { method: "DELETE", headers: getHeaders() });
    return handleResponse<T>(response);
};