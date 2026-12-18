// DOMINIO: qué entra y qué sale del cálculo del ranking, y el cálculo en sí.
// La misma forma que el contrato con C# (docs/contrato-csharp.yaml, /ranking).
import { bayes, novedad, ParametrosBayes, redondear } from './formulas';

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
