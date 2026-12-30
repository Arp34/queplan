// Tests del perfil con dependencias FALSAS: sin base de datos ni servicio C#.
import { NotFoundException } from '@nestjs/common';
import { ReputacionService } from '../reputacion/reputacion.service';
import { UsuariosRepository } from './usuarios.repository';
import { UsuariosService } from './usuarios.service';
import { CambiosPerfil, Usuario } from './usuarios.types';

const ana: Usuario = {
  id: 'u1',
  nombre: 'Ana',
  email: 'ana@example.com',
  passwordHash: 'hash-secreto',
  rol: 'usuario',
  nivel: 'nuevo-explorador',
  bio: 'Hola',
  fotoUrl: null,
  refreshTokenHash: 'otro-secreto',
  creadoEn: new Date(),
  actualizadoEn: new Date(),
};

describe('UsuariosService (perfiles)', () => {
  const buscarPorId = jest.fn<Promise<Usuario | null>, [string]>();
  const actualizarPerfil = jest.fn<Promise<void>, [string, CambiosPerfil]>();
  const recalcularNiveles = jest.fn();
  let service: UsuariosService;

  beforeEach(() => {
    jest.resetAllMocks();
    buscarPorId.mockResolvedValue(ana);
    recalcularNiveles.mockResolvedValue([
      {
        id: 'u1',
        nivel: 'explorador-activo',
        siguienteNivel: 'guia-local',
        promedioAjustado: 4.1,
        faltantes: ['Publicar 5 plan(es) más'],
        planesPublicados: 3,
        calificacionesDadas: 6,
      },
    ]);
    service = new UsuariosService(
      { buscarPorId, actualizarPerfil } as unknown as UsuariosRepository,
      { recalcularNiveles } as unknown as ReputacionService,
    );
  });

  // toEqual compara el objeto entero: si se colara el email o un hash, este test falla.
  it('junta los datos públicos con la reputación recién calculada', async () => {
    await expect(service.perfil('u1')).resolves.toEqual({
      id: 'u1',
      nombre: 'Ana',
      bio: 'Hola',
      fotoUrl: null,
      nivel: 'explorador-activo',
      siguienteNivel: 'guia-local',
      faltantes: ['Publicar 5 plan(es) más'],
      planesPublicados: 3,
      calificacionesDadas: 6,
    });
    expect(recalcularNiveles).toHaveBeenCalledWith(['u1']);
  });

  it('responde 404 si el usuario no existe, sin calcular nada', async () => {
    buscarPorId.mockResolvedValue(null);
    await expect(service.perfil('u9')).rejects.toBeInstanceOf(NotFoundException);
    expect(recalcularNiveles).not.toHaveBeenCalled();
  });

  it('solo cambia los campos que llegan', async () => {
    await service.editarPerfil('u1', { nombre: 'Ana María' });
    expect(actualizarPerfil).toHaveBeenCalledWith('u1', { nombre: 'Ana María' });
  });

  it.each(['', null])('una bio %p borra la biografía', async (bio) => {
    await service.editarPerfil('u1', { bio });
    expect(actualizarPerfil).toHaveBeenCalledWith('u1', { bio: null });
  });

  it('sin cambios no escribe en la base y devuelve el perfil', async () => {
    await expect(service.editarPerfil('u1', {})).resolves.toMatchObject({ nombre: 'Ana' });
    expect(actualizarPerfil).not.toHaveBeenCalled();
  });
});
