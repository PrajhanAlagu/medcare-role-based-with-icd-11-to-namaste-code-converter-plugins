const fs = require('fs');
const path = require('path');
const readline = require('readline');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'skillstack.db');
const csvPath = path.join(__dirname, 'ayush_full.csv');

if (!fs.existsSync(csvPath)) {
  console.error(`❌ CSV file not found at: ${csvPath}`);
  console.log('\nTo resolve this:');
  console.log('1. Obtain the full AYUSH Morbidity standard terminology dataset (NAMC/NSMC/NUMC).');
  console.log('2. Format it in Excel with headers: Code, Name, System, Category, Description, ICDEquivalent, Symptoms');
  console.log('3. Save it as a CSV (Comma delimited) file named "ayush_full.csv" inside this directory: ' + __dirname);
  console.log('4. Re-run: node import_ayush.js\n');
  process.exit(1);
}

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

const systemPrefixes = {
  'Ayurveda': 'ayu',
  'Siddha': 'sid',
  'Unani': 'una',
  'Homeopathy': 'hom',
  'Yoga & Naturopathy': 'yn'
};

// Robust CSV parser to handle values wrapped in double quotes containing commas
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      // Handle escaped double quotes (e.g. "")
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

async function importAyushCodes() {
  const fileStream = fs.createReadStream(csvPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineCount = 0;
  let importedCount = 0;
  let headers = [];

  console.log('Reading AYUSH CSV file and importing records...');

  db.exec('BEGIN TRANSACTION');

  for await (const line of rl) {
    lineCount++;
    const columns = parseCsvLine(line);

    // Read headers on line 1
    if (lineCount === 1) {
      headers = columns.map(h => h.toLowerCase());
      console.log('CSV headers detected:', headers);
      continue;
    }

    // Dynamic mapping of column indices based on headers
    const codeIdx = headers.indexOf('code');
    const nameIdx = headers.indexOf('name');
    const systemIdx = headers.indexOf('system');
    const categoryIdx = headers.indexOf('category');
    const descIdx = headers.indexOf('description');
    const icdEqIdx = headers.indexOf('icdequivalent') !== -1 ? headers.indexOf('icdequivalent') : headers.indexOf('icd_equivalent');
    const symptomsIdx = headers.indexOf('symptoms');

    const code = codeIdx !== -1 ? columns[codeIdx] : '';
    const name = nameIdx !== -1 ? columns[nameIdx] : '';
    const system = systemIdx !== -1 ? columns[systemIdx] : 'Ayurveda';
    const category = categoryIdx !== -1 ? columns[categoryIdx] : 'General';
    const description = descIdx !== -1 ? columns[descIdx] : '';
    const icdEquivalent = icdEqIdx !== -1 ? columns[icdEqIdx] : null;
    const symptoms = symptomsIdx !== -1 ? columns[symptomsIdx] : '';

    if (code && name) {
      const prefix = systemPrefixes[system] || 'ayu';
      const id = `${prefix}-${code}`;

      insertStmt.run(
        id,
        code,
        name,
        system,
        category,
        description,
        icdEquivalent || null,
        symptoms,
        'https://namaste.ayush.gov.in/'
      );
      importedCount++;

      // Commit and start a new transaction periodically
      if (importedCount % 5000 === 0) {
        db.exec('COMMIT');
        console.log(`...Imported ${importedCount} AYUSH codes`);
        db.exec('BEGIN TRANSACTION');
      }
    }
  }

  db.exec('COMMIT');
  console.log(`\n✅ Finished! Imported ${importedCount} out of ${lineCount} records into the 'medical_codes' table.`);
}

importAyushCodes().catch(err => {
  console.error('❌ Error during import:', err);
});
