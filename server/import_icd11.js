const fs = require('fs');
const path = require('path');
const readline = require('readline');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'skillstack.db');

// Check for either .csv or .tsv file (preferring .csv)
const csvPath = fs.existsSync(path.join(__dirname, 'icd11_full.csv'))
  ? path.join(__dirname, 'icd11_full.csv')
  : fs.existsSync(path.join(__dirname, 'icd11_full.tsv'))
    ? path.join(__dirname, 'icd11_full.tsv')
    : null;

if (!csvPath) {
  console.error(`❌ Data file not found!`);
  console.log('\nTo resolve this:');
  console.log('1. Visit: http://icd.who.int/browse11/l-m/en');
  console.log('2. Click on the "Info" tab, then download the "Spreadsheet File".');
  console.log('3. Open the spreadsheet in Excel, save it as a "CSV (Comma delimited)" file.');
  console.log('4. Name it "icd11_full.csv" and save it inside: ' + __dirname);
  console.log('5. Re-run: node import_icd11.js\n');
  process.exit(1);
}

const isCsv = csvPath.endsWith('.csv');
const delimiter = isCsv ? ',' : '\t';
console.log(`📂 Found data file: ${path.basename(csvPath)} (parsing as ${isCsv ? 'CSV' : 'TSV'})`);

const db = new Database(dbPath);

// Ensure database table exists
db.exec(`
  CREATE TABLE IF NOT EXISTS medical_codes (
    id          TEXT PRIMARY KEY,
    code        TEXT NOT NULL,
    name        TEXT NOT NULL,
    system      TEXT NOT NULL,
    category    TEXT NOT NULL,
    description TEXT,
    icd_equivalent TEXT,
    symptoms    TEXT,
    source_url  TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

const insertStmt = db.prepare(`
  INSERT OR REPLACE INTO medical_codes (id, code, name, system, category, description, icd_equivalent, symptoms, source_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Robust parser to handle commas inside quotes for CSVs
function parseLine(line, delimiter) {
  if (delimiter === '\t') {
    return line.split('\t').map(c => c.replace(/^"|"$/g, '').trim());
  }
  
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

async function importCodes() {
  const fileStream = fs.createReadStream(csvPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineCount = 0;
  let importedCount = 0;
  let headers = [];

  console.log('Reading file and importing records in chunks...');

  db.exec('BEGIN TRANSACTION');

  for await (const line of rl) {
    lineCount++;
    const columns = parseLine(line, delimiter);

    // Read headers on line 1
    if (lineCount === 1) {
      headers = columns.map(h => h.toLowerCase());
      console.log('Headers detected:', headers);
      continue;
    }

    // Dynamic mapping of column indices based on headers
    const codeIdx = headers.indexOf('linearizationcode') !== -1 ? headers.indexOf('linearizationcode') : 1;
    const nameIdx = headers.indexOf('title') !== -1 ? headers.indexOf('title') : 2;
    const uriIdx = headers.indexOf('linearizationuri') !== -1 ? headers.indexOf('linearizationuri') : 4;

    const code = columns[codeIdx];
    const name = columns[nameIdx];
    const uri = columns[uriIdx] || columns[3] || 'https://icd.who.int/browse11/l-m/en';

    if (code && name) {
      const id = `icd-${code}`;
      insertStmt.run(
        id,
        code,
        name,
        'ICD-11',
        'General Diagnostic Codes',
        '', // Description
        null, // equivalent
        '',  // symptoms
        uri
      );
      importedCount++;

      // Commit and start a new transaction every 10,000 entries
      if (importedCount % 10000 === 0) {
        db.exec('COMMIT');
        console.log(`...Imported ${importedCount} codes`);
        db.exec('BEGIN TRANSACTION');
      }
    }
  }

  db.exec('COMMIT');
  console.log(`\n✅ Finished! Imported ${importedCount} out of ${lineCount} records into the 'medical_codes' table.`);
}

importCodes().catch(err => {
  console.error('❌ Error during import:', err);
});
