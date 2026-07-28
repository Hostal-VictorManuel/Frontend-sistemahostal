interface ErrorResponseBody {
    message?: string;
    errores?: string[] | Record<string, string[]>;
}

export function extraerMensajeError(err: any, fallback: string): string {
    const body = err.response?.data as ErrorResponseBody | undefined;
    if (!body) return fallback;

    if (body.errores) {
        if (Array.isArray(body.errores)) {
            return body.errores.join(' ');
        }
        return Object.values(body.errores).flat().join(' ');
    }

    return body.message || fallback;
}