import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ProductoApi } from '@/catalogo/infrastructure/producto-api';
import { ProductoAssembler } from '@/catalogo/infrastructure/producto.assembler';
import type { ProductoResumen, ProductoDetalle } from '@/catalogo/domain/model/producto.model';
import { extraerMensajeError } from '@/shared/utils/error-handler';

const productoApi = new ProductoApi();

const useProductosStore = defineStore('productos', () => {
    const productos = ref<ProductoResumen[]>([]);
    const cargando = ref(false);
    const error = ref('');

    async function listar(filtros: { texto?: string; categoriaId?: number; estado?: 'Activo' | 'Inactivo' } = {}) {
        cargando.value = true;
        error.value = '';
        try {
            const response = await productoApi.listar(filtros);
            productos.value = ProductoAssembler.toResumenes(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar la lista de productos.');
        } finally {
            cargando.value = false;
        }
    }

    async function listarStockCritico() {
        cargando.value = true;
        error.value = '';
        try {
            const response = await productoApi.stockCritico();
            productos.value = ProductoAssembler.toResumenes(response.data);
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo cargar el stock crítico.');
        } finally {
            cargando.value = false;
        }
    }

    async function obtenerDetalle(id: number): Promise<ProductoDetalle> {
        const response = await productoApi.obtener(id);
        return ProductoAssembler.toDetalle(response.data);
    }

    async function crear(payload: {
        codigoBarras: string;
        nombre: string;
        categoriaId: number;
        precio: number;
        stockInicial: number;
        stockMinimo: number;
    }) {
        error.value = '';
        try {
            const response = await productoApi.crear({ ...payload, imagenUrl: null });
            productos.value.push(ProductoAssembler.toResumen(response.data));
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo crear el producto.');
            throw err;
        }
    }

    async function actualizar(
        id: number,
        payload: { nombre: string; categoriaId: number; precio: number; stockMinimo: number }
    ) {
        error.value = '';
        try {
            const response = await productoApi.actualizar(id, { ...payload, imagenUrl: null });
            const actualizado = ProductoAssembler.toResumen(response.data);
            const index = productos.value.findIndex((p) => p.id === id);
            if (index !== -1) productos.value[index] = actualizado;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo actualizar el producto.');
            throw err;
        }
    }

    async function activar(id: number) {
        await productoApi.activar(id);
        const producto = productos.value.find((p) => p.id === id);
        if (producto) producto.estado = 'Activo';
    }

    async function desactivar(id: number) {
        await productoApi.desactivar(id);
        const producto = productos.value.find((p) => p.id === id);
        if (producto) producto.estado = 'Inactivo';
    }

    async function ingresoStock(id: number, cantidad: number) {
        error.value = '';
        try {
            await productoApi.ingresoStock(id, cantidad);
            const producto = productos.value.find((p) => p.id === id);
            if (producto) producto.stockActual += cantidad;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo registrar el ingreso de stock.');
            throw err;
        }
    }

    async function ajustarStock(id: number, nuevoStock: number, motivo: string) {
        error.value = '';
        try {
            await productoApi.ajustarStock(id, nuevoStock, motivo);
            const producto = productos.value.find((p) => p.id === id);
            if (producto) producto.stockActual = nuevoStock;
        } catch (err: any) {
            error.value = extraerMensajeError(err, 'No se pudo ajustar el stock.');
            throw err;
        }
    }

    return {
        productos,
        cargando,
        error,
        listar,
        listarStockCritico,
        obtenerDetalle,
        crear,
        actualizar,
        activar,
        desactivar,
        ingresoStock,
        ajustarStock,
    };
});

export default useProductosStore;