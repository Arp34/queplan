export interface UsuarioAutenticado {
  id: string;
  nombre: string;
  email: string;
  rol: 'usuario' | 'admin';
  nivel: 'nuevo-explorador' | 'explorador-activo' | 'guia-local' | 'referente';
}
