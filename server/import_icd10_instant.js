const fs = require('fs');
const path = require('path');
const https = require('https');
const readline = require('readline');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'skillstack.db');
const csvUrl = 'https://raw.githubusercontent.com/brandonerose/rosyicd10_simple/main/ICD10_dataframe.csv';
const tempCsvPath = path.join(__dirname, 'temp_icd10.csv');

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

// Simple CSV line parser that handles quotes and commas
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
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

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download file, status code: ${response.statusCode}`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

async function startImport() {
  console.log('Downloading 70,000+ ICD-10 codes from public GitHub repository...');
  try {
    await downloadFile(csvUrl, tempCsvPath);
    console.log('Download complete. Processing and importing to database...');
  } catch (err) {
    console.error('❌ Failed to download dataset:', err.message);
    process.exit(1);
  }

  const fileStream = fs.createReadStream(tempCsvPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineCount = 0;
  let importedCount = 0;
  let headers = [];

  db.exec('BEGIN TRANSACTION');

  for await (const line of rl) {
    lineCount++;
    const columns = parseCsvLine(line);

    if (lineCount === 1) {
      headers = columns.map(h => h.toLowerCase());
      console.log('Detected headers:', headers);
      continue;
    }

    const codeIdx = headers.indexOf('code');
    const nameIdx = headers.indexOf('name');
    const levelIdx = headers.indexOf('level');
    const notesIdx = headers.indexOf('notes');

    const code = codeIdx !== -1 ? columns[codeIdx] : '';
    const name = nameIdx !== -1 ? columns[nameIdx] : '';
    const level = levelIdx !== -1 ? columns[levelIdx] : 'General';
    const notes = notesIdx !== -1 ? columns[notesIdx] : '';

    if (code && name) {
      const id = `icd-${code}`;
      insertStmt.run(
        id,
        code,
        name,
        'ICD-10',
        level || 'General',
        notes || '',
        null,
        '',
        'https://github.com/brandonerose/rosyicd10_simple'
      );
      importedCount++;

      if (importedCount % 10000 === 0) {
        db.exec('COMMIT');
        console.log(`...Imported ${importedCount} codes`);
        db.exec('BEGIN TRANSACTION');
      }
    }
  }

  db.exec('COMMIT');
  console.log(`\n✅ Finished! Successfully loaded ${importedCount} ICD-10 codes into 'medical_codes' table.`);

  // Cleanup temp file
  if (fs.existsSync(tempCsvPath)) {
    fs.unlinkSync(tempCsvPath);
  }
}

startImport().catch(err => {
  console.error('❌ Error during import:', err);
});
