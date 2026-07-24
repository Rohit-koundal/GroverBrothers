export function parseCsv(text) {
  const source = String(text || '').replace(/^\uFEFF/, '');
  const records = [];
  let record = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    const nextCharacter = source[index + 1];

    if (character === '"') {
      if (quoted && nextCharacter === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      record.push(value);
      value = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && nextCharacter === '\n') index += 1;
      record.push(value);
      if (record.some((cell) => cell.trim() !== '')) records.push(record);
      record = [];
      value = '';
    } else {
      value += character;
    }
  }

  if (quoted) throw new Error('CSV contains an unclosed quoted value.');
  record.push(value);
  if (record.some((cell) => cell.trim() !== '')) records.push(record);
  if (!records.length) throw new Error('CSV file is empty.');

  const headers = records[0].map((header) => header.trim());
  if (headers.some((header) => !header)) throw new Error('Every CSV column must have a header.');
  if (new Set(headers).size !== headers.length) throw new Error('CSV has duplicate column headers.');

  const rows = records.slice(1).map((cells, index) => {
    if (cells.length > headers.length) {
      throw new Error(`CSV row ${index + 2} has more values than the header row.`);
    }
    return Object.fromEntries(headers.map((header, columnIndex) => [header, (cells[columnIndex] || '').trim()]));
  });

  if (!rows.length) throw new Error('CSV must contain at least one data row.');
  return { headers, rows };
}

export function createCsv(headers, rows = []) {
  return [
    headers,
    ...rows.map((row) => headers.map((header) => row[header] ?? '')),
  ].map((record) => record.map(escapeCsvValue).join(',')).join('\r\n');
}

function escapeCsvValue(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
