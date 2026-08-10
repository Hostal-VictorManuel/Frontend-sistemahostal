export type TipoCombo = 'PorCantidad' | 'PorCombinacion';
export type CategoriaCombo = 'Permanente' | 'ComboDeLaSemana';
export type EstadoCombo = 'Activo' | 'Inactivo';

export interface ComboItem {
    productoId: number;
    nombreProducto: string;
    cantidadRequerida: number;
}

export interface Combo {
    id: number;
    nombre: string;
    tipo: TipoCombo;
    categoria: CategoriaCombo;
    precioCombo: number;
    estado: EstadoCombo;
    fechaFinVigencia: string | null;
    items: ComboItem[];
}

export interface ComboAplicable {
    comboId: number;
    nombreCombo: string;
    vecesAplicado: number;
    montoDescuento: number;
}