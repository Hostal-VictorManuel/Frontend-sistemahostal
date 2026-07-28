import type { ProductoResumen } from '@/catalogo/domain/model/producto.model';

export interface ProductoMasVendido {
    productoId: number;
    nombreProducto: string;
    cantidadVendida: number;
    totalVendido: number;
}

export interface DashboardRecepcionista {
    cantidadVentasHoy: number;
    totalVentasHoy: number;
    productosVendidosHoy: number;
    productosStockCritico: ProductoResumen[];
}

export interface DashboardAdministrador {
    cantidadVentasHoy: number;
    totalVentasHoy: number;
    cantidadVentasMes: number;
    totalVentasMes: number;
    topProductosMasVendidos: ProductoMasVendido[];
    productosStockCritico: ProductoResumen[];
    usuariosActivos: number;
}