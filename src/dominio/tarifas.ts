export type TipoCliente = 'REGULAR' | 'ESTUDIANTE' | 'ADULTO_MAYOR' | 'FRECUENTE';

function diaCivil(fecha: Date): number {
  return Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000;
}

export function calcularTarifa(base: number, tipo: TipoCliente, edad: number,
    fechaViaje: Date, cupon?: string, hoy: Date = new Date()): number {
  if (base <= 0) throw new Error('Tarifa base inválida');
  let total = base;
  const dias = diaCivil(fechaViaje) - diaCivil(hoy);
  if (dias < 0) throw new Error('Fecha de viaje en el pasado');
  if (tipo === 'ESTUDIANTE' && edad <= 25) total *= 0.85;
  else if (tipo === 'ADULTO_MAYOR' && edad >= 62) total *= 0.70;
  else if (tipo === 'FRECUENTE') total *= 0.90;
  const dia = fechaViaje.getDay();
  if (dia === 5 || dia === 0) total *= 1.20;   // viernes y domingo
  if (dias >= 15) total *= 0.95;               // compra anticipada
  if (cupon === 'RUTA10') {
    const minimoEnCentenas = Math.ceil(base / 200);
    return Math.max(minimoEnCentenas, Math.round((total - 10000) / 100)) * 100;
  }
  return Math.round(total / 100) * 100;
}
