interface ContenidoIncidencia {
    turnoId: number;
    nombreUsuario: string;
    descripcion: string;
}

export function formatearContenidoNotificacion(canal: string, contenido: string): string {
    if (canal === 'IncidenciaTurno') {
        try {
            const data = JSON.parse(contenido) as ContenidoIncidencia;
            return `${data.nombreUsuario} (Turno #${data.turnoId}): ${data.descripcion}`;
        } catch {
            return contenido;
        }
    }
    return contenido;
}

export function iconoPorCanal(canal: string): string {
    if (canal === 'IncidenciaTurno') return 'mdi-alert-circle-outline';
    if (canal === 'WhatsApp') return 'mdi-whatsapp';
    return 'mdi-bell-outline';
}

export function colorPorCanal(canal: string): string {
    if (canal === 'IncidenciaTurno') return 'orange';
    if (canal === 'WhatsApp') return 'green';
    return 'grey';
}

export function etiquetaCanal(canal: string): string {
    if (canal === 'IncidenciaTurno') return 'Incidencia de turno';
    return canal;
}