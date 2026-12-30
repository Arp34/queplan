// REGLAS de reputación: niveles y lo que le falta a cada usuario para subir (reglas de negocio,
// sección 8). Funciones puras. La fórmula bayesiana y el redondeo NO se repiten aquí:
// se importan de las reglas del ranking, que es el único lugar donde están escritos.
import { bayes, ParametrosBayes, redondear } from '../ranking/ranking.rules';

export type Nivel = 'nuevo-explorador' | 'explorador-activo' | 'guia-local' | 'referente';

export interface UsuarioParaReputacion {
  id: string;
  planesPublicados: number;
  calificacionesDadas: number;
  promedioRecibido: number | null; // null si nadie ha calificado sus planes
  votosRecibidos: number;
  reportesConfirmados30d: number;
}

export interface PeticionReputacion extends ParametrosBayes {
  usuarios: UsuarioParaReputacion[];
}

export interface ResultadoReputacion {
  id: string;
  nivel: Nivel;
  siguienteNivel: Nivel | null; // null si ya es referente
  promedioAjustado: number;
  faltantes: string[];
}

// Lo que recibe quien pide un recálculo: el resultado y los contadores con los que se calculó.
// Van aparte de ResultadoReputacion porque el contrato con C# no los devuelve.
export type ReputacionDeUsuario = ResultadoReputacion &
  Pick<UsuarioParaReputacion, 'planesPublicados' | 'calificacionesDadas'>;

// Requisitos de cada nivel. Un requisito que no aparece no se exige en ese nivel.
interface Requisitos {
  planes?: number;
  calificaciones?: number;
  promedio?: number;
  sinReportes?: boolean;
}

// Del más alto al más bajo: se asigna el PRIMERO que se cumpla (sección 8).
const NIVELES: { nivel: Nivel; requisitos: Requisitos }[] = [
  { nivel: 'referente', requisitos: { planes: 15, promedio: 4.3, sinReportes: true } },
  { nivel: 'guia-local', requisitos: { planes: 8, promedio: 4.0 } },
  { nivel: 'explorador-activo', requisitos: { planes: 3, calificaciones: 5 } },
  { nivel: 'nuevo-explorador', requisitos: {} },
];

// Lo que se compara con los requisitos. El promedio ajustado es el valor ya redondeado a
// 4 decimales: el mismo que se le muestra al usuario, para que nunca vea «actual 4.30»
// y a la vez «te falta subir a 4.30».
interface Datos {
  planes: number;
  calificaciones: number;
  promedio: number;
  reportes: number;
}

// Los textos exactos del contrato, en el orden en que se listan.
function faltantesPara(requisitos: Requisitos, datos: Datos): string[] {
  const faltantes: string[] = [];
  if (requisitos.planes !== undefined && datos.planes < requisitos.planes) {
    faltantes.push(`Publicar ${requisitos.planes - datos.planes} plan(es) más`);
  }
  if (requisitos.calificaciones !== undefined && datos.calificaciones < requisitos.calificaciones) {
    faltantes.push(`Dar ${requisitos.calificaciones - datos.calificaciones} calificación(es) más`);
  }
  if (requisitos.promedio !== undefined && datos.promedio < requisitos.promedio) {
    const objetivo = requisitos.promedio.toFixed(2);
    const actual = redondear(datos.promedio, 2).toFixed(2);
    faltantes.push(`Subir tu promedio ajustado a ${objetivo} (actual ${actual})`);
  }
  if (requisitos.sinReportes && datos.reportes > 0) {
    faltantes.push('No tener reportes confirmados en los últimos 30 días');
  }
  return faltantes;
}

export function calcularReputacion({ m, c, usuarios }: PeticionReputacion): ResultadoReputacion[] {
  return usuarios.map((usuario) => {
    const promedioAjustado = redondear(
      bayes(usuario.promedioRecibido, usuario.votosRecibidos, { m, c }),
      4,
    );
    const datos: Datos = {
      planes: usuario.planesPublicados,
      calificaciones: usuario.calificacionesDadas,
      promedio: promedioAjustado,
      reportes: usuario.reportesConfirmados30d,
    };

    // Siempre encuentra uno: el último nivel no tiene requisitos.
    const indice = NIVELES.findIndex(
      ({ requisitos }) => faltantesPara(requisitos, datos).length === 0,
    );
    const siguiente = indice > 0 ? NIVELES[indice - 1] : null;

    return {
      id: usuario.id,
      nivel: NIVELES[indice].nivel,
      siguienteNivel: siguiente?.nivel ?? null,
      promedioAjustado,
      faltantes: siguiente ? faltantesPara(siguiente.requisitos, datos) : [],
    };
  });
}
