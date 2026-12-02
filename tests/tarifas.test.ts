import { calcularTarifa, TipoCliente } from '../src/dominio/tarifas';

// Febrero de 2027 empieza en lunes. Las fechas se construyen en hora local.
const fecha = (dia: number, hora = 12) => new Date(2027, 1, dia, hora);
const hoy = fecha(1);

describe('Tarifas por tipo de cliente', () => {
  test.each<[TipoCliente, number, number]>([
    ['ESTUDIANTE', 24, 85000], ['ESTUDIANTE', 25, 85000], ['ESTUDIANTE', 26, 100000],
    ['ADULTO_MAYOR', 61, 100000], ['ADULTO_MAYOR', 62, 70000], ['ADULTO_MAYOR', 63, 70000],
    ['REGULAR', 25, 100000], ['REGULAR', 63, 100000],
    ['FRECUENTE', 25, 90000], ['FRECUENTE', 63, 90000],
  ])('%s de %i años paga %i', (tipo, edad, esperado) => {
    expect(calcularTarifa(100000, tipo, edad, fecha(2), undefined, hoy)).toBe(esperado);
  });
});

describe('Calendario y anticipación', () => {
  test.each([
    [1, 100000], [2, 100000], [3, 100000], [4, 100000],
    [5, 120000], [6, 100000], [7, 120000],
    [15, 100000], [16, 95000], [17, 95000],
  ])('viaje el %i de febrero paga %i', (dia, esperado) => {
    expect(calcularTarifa(100000, 'REGULAR', 30, fecha(dia), undefined, hoy)).toBe(esperado);
  });
  test('rechaza el día anterior', () => {
    expect(() => calcularTarifa(100000, 'REGULAR', 30, fecha(0), undefined, hoy)).toThrow();
  });
  test.each([[1, 100000], [16, 95000]])('día %i con hora anterior a la de compra', (dia, esperado) => {
    expect(calcularTarifa(100000, 'REGULAR', 30, fecha(dia, 8), undefined, hoy)).toBe(esperado);
  });
});

describe('Base, redondeo y cupón', () => {
  test.each([-1, 0])('rechaza base %i', base => {
    expect(() => calcularTarifa(base, 'REGULAR', 30, fecha(2), undefined, hoy)).toThrow();
  });
  test.each<[number, string | undefined, number]>([
    [1, undefined, 0], [10049, undefined, 10000], [10050, undefined, 10100],
    [10051, undefined, 10100], [100000, 'OTRO', 100000], [100000, 'RUTA10', 90000],
    [19800, 'RUTA10', 9900], [20000, 'RUTA10', 10000], [20200, 'RUTA10', 10200],
    [10001, 'RUTA10', 5100],
  ])('base %i con cupón %s paga %i', (base, cupon, esperado) => {
    expect(calcularTarifa(base, 'REGULAR', 30, fecha(2), cupon, hoy)).toBe(esperado);
  });
  test('estudiante con anticipación, recargo del viernes y cupón', () => {
    expect(calcularTarifa(100000, 'ESTUDIANTE', 25, fecha(19), 'RUTA10', hoy)).toBe(86900);
  });
});
