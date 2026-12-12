// PUERTO: calcular el nivel de reputación de unos usuarios (C# o local, el caso de uso no lo sabe).
import { PeticionReputacion, ResultadoReputacion } from '../../domain/reputacion';

export const REPUTACION_PORT = Symbol('REPUTACION_PORT');

export interface ReputacionPort {
  calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]>;
}
