import type { Categoria, EstadoCategoria } from '@/catalogo/domain/model/categoria.model';
import type { CategoriaResource } from './categoria-api';

export class CategoriaAssembler {
    static toEntity(resource: CategoriaResource): Categoria {
        return {
            id: resource.id,
            nombre: resource.nombre,
            estado: resource.estado as EstadoCategoria,
            cantidadProductos: resource.cantidadProductos,
            fechaCreacion: resource.fechaCreacion,
        };
    }

    static toEntities(resources: CategoriaResource[]): Categoria[] {
        return resources.map(CategoriaAssembler.toEntity);
    }
}