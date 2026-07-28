export interface IngresoPorDia {
    fecha: string;
    total: number;
}

export interface FlujoCaja {
    anio: number;
    mes: number;
    totalIngresos: number;
    ingresosPorDia: IngresoPorDia[];
}