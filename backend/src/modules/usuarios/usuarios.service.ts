// SERVICE: los perfiles (#19) y lo que otros módulos (auth, seed) pueden pedirle a usuarios.
// Ellos usan este service; el repository es interno del módulo.
import { Injectable, NotFoundException } from '@nestjs/common';
import { ReputacionService } from '../reputacion/reputacion.service';
import { UsuariosRepository } from './usuarios.repository';
import { CambiosPerfil, CrearUsuario, PerfilPublico, Usuario } from './usuarios.types';

@Injectable()
export class UsuariosService {
  constructor(
    private readonly usuarios: UsuariosRepository,
    private readonly reputacion: ReputacionService,
  ) {}

  buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.usuarios.buscarPorEmail(email);
  }

  buscarPorId(id: string): Promise<Usuario | null> {
    return this.usuarios.buscarPorId(id);
  }

  crear(datos: CrearUsuario): Promise<Usuario> {
    return this.usuarios.crear(datos);
  }

  actualizarRefreshTokenHash(usuarioId: string, refreshTokenHash: string | null): Promise<void> {
    return this.usuarios.actualizarRefreshTokenHash(usuarioId, refreshTokenHash);
  }

  // Los campos se copian uno por uno a propósito: así, si mañana `Usuario` gana un dato privado,
  // no se publica solo por existir.
  async perfil(id: string): Promise<PerfilPublico> {
    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario) throw new NotFoundException('El usuario no existe');

    // Se recalcula en vez de leer el nivel guardado porque un reporte deja de contar a los
    // 30 días sin que nadie haga nada. Si el nivel cambió, también queda al día en el feed.
    const [reputacion] = await this.reputacion.recalcularNiveles([id]);
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      bio: usuario.bio,
      fotoUrl: usuario.fotoUrl,
      nivel: reputacion.nivel,
      siguienteNivel: reputacion.siguienteNivel,
      faltantes: reputacion.faltantes,
      planesPublicados: reputacion.planesPublicados,
      calificacionesDadas: reputacion.calificacionesDadas,
    };
  }

  // `usuarioId` sale del token, nunca de la URL ni del body: por eso nadie edita un perfil ajeno.
  async editarPerfil(usuarioId: string, { nombre, bio }: CambiosPerfil): Promise<PerfilPublico> {
    const cambios: CambiosPerfil = {};
    if (nombre !== undefined) cambios.nombre = nombre;
    if (bio !== undefined) cambios.bio = bio || null; // una bio vacía es lo mismo que no tener
    if (Object.keys(cambios).length > 0) await this.usuarios.actualizarPerfil(usuarioId, cambios);
    return this.perfil(usuarioId);
  }
}
