// REGLAS del ranking (reglas de negocio, sección 7). Funciones puras: sin NestJS, sin HTTP,
// sin base de datos, por eso se prueban sin preparar nada. Es el ÚNICO lugar del backend donde
// están escritas: el cálculo local del ranking y el de la reputación las importan de aquí
// (issue #17: «no duplicar las fórmulas»).

// Votos de confianza (m) y promedio de la plataforma cuando aún no hay calificaciones (C).
export const VOTOS_DE_CONFIANZA = 5;
export const PROMEDIO_SIN_CALIFICACIONES = 3.5;

export interface ParametrosBayes {
  m: number;
  c: number;
}

// Redondea a `decimales` con el punto medio alejándose de cero, igual que C#
// (`Math.Round(x, 4, MidpointRounding.AwayFromZero)`, ver docs/contrato-csharp.yaml).
// No se usa `Math.round(x * 10000) / 10000` porque la multiplicación en binario falla con
// algunos valores: 1.00005 * 10000 da 10000.499999… y redondearía hacia abajo.
// Con la notación `e` el desplazamiento de la coma se hace sobre el texto del número, sin ese error.
export function redondear(valor: number, decimales: number): number {
  const signo = valor < 0 ? -1 : 1;
  const desplazado = Math.round(moverComa(Math.abs(valor), decimales));
  return signo * moverComa(desplazado, -decimales);
}

// Multiplica por 10^posiciones moviendo la coma en el texto del número. JavaScript escribe los
// números muy pequeños o muy grandes con exponente (`5.55e-17`): se suma a ese exponente en vez
// de pegar otro (`5.55e-17e4` no es un número).
function moverComa(valor: number, posiciones: number): number {
  const [mantisa, exponente = '0'] = String(valor).split('e');
  return Number(`${mantisa}e${Number(exponente) + posiciones}`);
}

// Promedio bayesiano: con pocos votos el resultado se acerca a C; con muchos, al promedio real R.
// Así un plan con un solo 5 no supera a uno con 40 votos de 4,6 (caso de referencia A vs. B).
export function bayes(promedio: number | null, votos: number, { m, c }: ParametrosBayes): number {
  if (votos === 0 || promedio === null) {
    return c;
  }
  return (votos / (votos + m)) * promedio + (m / (votos + m)) * c;
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const DIAS_DE_NOVEDAD = 14;

// Ventaja de 0.5 para un plan recién publicado, que baja en línea recta hasta 0 a los 14 días.
// Los días llevan decimales (horas / 24) para que el resultado no salte de un día a otro.
export function novedad(publicadoEn: Date, ahora: Date): number {
  const dias = (ahora.getTime() - publicadoEn.getTime()) / MS_POR_DIA;
  return 0.5 * Math.max(0, 1 - dias / DIAS_DE_NOVEDAD);
}

// Qué entra y qué sale del cálculo del ranking: la misma forma que el contrato con C#
// (docs/contrato-csharp.yaml, /ranking).
export interface PlanParaRanking {
  id: string;
  promedio: number | null; // null si el plan no tiene calificaciones
  votos: number;
  publicadoEn: Date;
}

export interface PeticionRanking extends ParametrosBayes {
  ahora: Date; // lo fija quien llama, para que el cálculo sea reproducible en los tests
  planes: PlanParaRanking[];
}

export interface ResultadoRanking {
  id: string;
  puntaje: number;
  bayes: number;
  novedad: number;
}

// Los resultados salen en el mismo orden que los planes (quien ordena el feed es la consulta SQL).
// Se suman los valores SIN redondear y se redondea solo al final (reglas de negocio, sección 7).
export function calcularRanking({ m, c, ahora, planes }: PeticionRanking): ResultadoRanking[] {
  return planes.map((plan) => {
    const valorBayes = bayes(plan.promedio, plan.votos, { m, c });
    const valorNovedad = novedad(plan.publicadoEn, ahora);
    return {
      id: plan.id,
      puntaje: redondear(valorBayes + valorNovedad, 4),
      bayes: redondear(valorBayes, 4),
      novedad: redondear(valorNovedad, 4),
    };
  });
}
