export async function apiFetch(url: string, options: RequestInit = {}) {

    const response = await fetch(url, options);
    const contentType = response.headers.get("Content-Type");
    const text = await response.text();

    if (!response.ok) {
        const errorResponse = contentType?.includes("application/json")
            ? JSON.parse(text)
            : null;

        if (errorResponse?.code === "INVALID_TOKEN" || response.status === 403 || errorResponse?.code === "USER_NOT_FOUND") {
            if (typeof window !== "undefined") {
                localStorage.removeItem("token");
                localStorage.removeItem("userId");

                localStorage.setItem("pendingToast", "유효하지 않은 토큰입니다. 다시 로그인해주세요.");
                window.dispatchEvent(new CustomEvent("auth:expired"));
                return null;
            }
        }

        throw new Error(errorResponse?.message ?? text);
    }

    if (contentType?.includes("application/json")) {
        return text ? JSON.parse(text) : null;
    }
    return text;
}

export const getAuthHeaders = (token: string) => ({
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
});