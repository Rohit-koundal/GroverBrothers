import { createCsv, parseCsv } from './csv';

describe('CSV utilities', () => {
  test('parses quoted commas and escaped quotes', () => {
    const result = parseCsv('name,description\r\n"Phone, Pro","6.1"" display"');
    expect(result.headers).toEqual(['name', 'description']);
    expect(result.rows).toEqual([{ name: 'Phone, Pro', description: '6.1" display' }]);
  });

  test('rejects duplicate headers', () => {
    expect(() => parseCsv('name,name\nA,B')).toThrow('duplicate column headers');
  });

  test('creates a round-trippable CSV', () => {
    const csv = createCsv(['name', 'description'], [{ name: 'Phone, Pro', description: 'Fast' }]);
    expect(parseCsv(csv).rows[0]).toEqual({ name: 'Phone, Pro', description: 'Fast' });
  });
});
