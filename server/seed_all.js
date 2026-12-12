const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'skillstack.db');
const projectRoot = path.resolve(__dirname, '..');
const distTemp = path.join(__dirname, 'dist_temp');

try {
  console.log('Compiling TypeScript constants to temporary JavaScript...');
  // Run tsc compiler command
  execSync(
    `npx tsc --target es2022 --module commonjs --skipLibCheck --outDir "${distTemp}" "${path.join(projectRoot, 'constants', 'ayushCodes.ts')}" "${path.join(projectRoot, 'constants', 'symptomIcdMap.ts')}"`,
    { stdio: 'inherit', cwd: projectRoot }
  );

  console.log('Loading compiled JS data...');
  const { AYUSH_CODES } = require(path.join(distTemp, 'constants', 'ayushCodes.js'));
  const { SYMPTOM_ICD_MAP } = require(path.join(distTemp, 'constants', 'symptomIcdMap.js'));

  console.log(`Loaded ${AYUSH_CODES.length} AYUSH codes and ${SYMPTOM_ICD_MAP.length} ICD codes.`);

  console.log('Connecting to database...');
  const db = new Database(dbPath);
  
  // Ensure the table exists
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

  // Clear existing medical_codes to avoid obsolete duplicates
  console.log('Clearing existing medical_codes...');
  db.exec('DELETE FROM medical_codes');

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

  console.log('Seeding codes inside database transaction...');
  const runTransaction = db.transaction(() => {
    let ayushCount = 0;
    let icdCount = 0;

    // Seed AYUSH codes
    for (const c of AYUSH_CODES) {
      const prefix = systemPrefixes[c.system] || 'ayu';
      const id = `${prefix}-${c.code}`;
      const symptomsStr = c.symptoms ? c.symptoms.join(',') : '';
      insertStmt.run(
        id,
        c.code,
        c.name,
        c.system,
        c.category,
        c.description || '',
        c.icdEquivalent || null,
        symptomsStr,
        'https://namaste.ayush.gov.in/'
      );
      ayushCount++;
    }

    // Seed ICD codes
    for (const c of SYMPTOM_ICD_MAP) {
      const id = `icd-${c.icd_code}`;
      const symptomsStr = c.keywords ? c.keywords.join(',') : '';
      insertStmt.run(
        id,
        c.icd_code,
        c.icd_name,
        c.icd_description || '',
        'ICD-11',
        c.icd_chapter || 'General',
        null,
        symptomsStr,
        'https://icd.who.int/browse/2025-01/mms/en'
      );
      icdCount++;
    }

    return { ayushCount, icdCount };
  });

  const result = runTransaction();
  console.log(`\n✅ Successfully seeded database!`);
  console.log(`- AYUSH codes seeded: ${result.ayushCount}`);
  console.log(`- ICD-11 codes seeded: ${result.icdCount}`);
  console.log(`- Total codes in DB: ${result.ayushCount + result.icdCount}`);

} catch (err) {
  console.error('❌ Error seeding database:', err);
} finally {
  console.log('Cleaning up temporary compiled directory...');
  if (fs.existsSync(distTemp)) {
    fs.rmSync(distTemp, { recursive: true, force: true });
  }
  console.log('Done.');
}
