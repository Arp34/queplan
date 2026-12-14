// PostgreSQL devuelve NUMERIC como texto (para no perder precisión); en el código lo queremos
// como number. Este transformador hace la conversión al leer y deja el valor igual al guardar.
import { ValueTransformer } from 'typeorm';

export const numericComoNumero: ValueTransformer = {
  to: (valor: number | null | undefined) => valor,
  from: (valor: string | null) => (valor === null ? null : Number(valor)),
};
