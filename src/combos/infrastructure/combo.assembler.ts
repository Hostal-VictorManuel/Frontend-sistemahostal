import type { Combo, ComboItem, ComboAplicable, TipoCombo, CategoriaCombo, EstadoCombo } from '@/combos/domain/model/combo.model';
import type { ComboResource, ComboItemResource, ComboAplicableResource } from './combo-api';

export class ComboAssembler {
    static toItem(resource: ComboItemResource): ComboItem {
        return {
            productoId: resource.productoId,
            nombreProducto: resource.nombreProducto,
            cantidadRequerida: resource.cantidadRequerida,
        };
    }

    static toEntity(resource: ComboResource): Combo {
        return {
            id: resource.id,
            nombre: resource.nombre,
            tipo: resource.tipo as TipoCombo,
            categoria: resource.categoria as CategoriaCombo,
            precioCombo: resource.precioCombo,
            estado: resource.estado as EstadoCombo,
            fechaFinVigencia: resource.fechaFinVigencia,
            items: (resource.items ?? []).map(ComboAssembler.toItem),
        };
    }

    static toEntities(resources: ComboResource[]): Combo[] {
        return resources.map(ComboAssembler.toEntity);
    }

    static toAplicable(resource: ComboAplicableResource): ComboAplicable {
        return {
            comboId: resource.comboId,
            nombreCombo: resource.nombreCombo,
            vecesAplicado: resource.vecesAplicado,
            montoDescuento: resource.montoDescuento,
        };
    }

    static toAplicables(resources: ComboAplicableResource[]): ComboAplicable[] {
        return resources.map(ComboAssembler.toAplicable);
    }
}