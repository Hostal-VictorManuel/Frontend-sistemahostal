export interface RegistroBitacora {
    id: number;
    usuarioId: number;
    nombreUsuario: string;
    modulo: string;
    tipoOperacion: string;
    detalle: string;
    fechaHora: string;
}