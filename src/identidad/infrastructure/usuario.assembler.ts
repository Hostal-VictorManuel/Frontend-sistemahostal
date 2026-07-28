import type { UsuarioAdmin } from '@/identidad/domain/model/usuario.model';

interface UsuarioResource {
    id: number;
    nombreCompleto: string;
    nombreUsuario: string;
    rol: string;
    estado: string;
}

export class UsuarioAssembler {
    static toEntity(resource: UsuarioResource): UsuarioAdmin {
        return {
            id: resource.id,
            nombreCompleto: resource.nombreCompleto,
            nombreUsuario: resource.nombreUsuario,
            rol: resource.rol as UsuarioAdmin['rol'],
            estado: resource.estado as UsuarioAdmin['estado'],
        };
    }

    static toEntities(resources: UsuarioResource[]): UsuarioAdmin[] {
        return resources.map(UsuarioAssembler.toEntity);
    }
}