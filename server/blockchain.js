const crypto = require('crypto');
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'skillstack.db');
let db;

try {
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
} catch (err) {
  console.error("Blockchain module failed to connect to SQLite DB:", err.message);
}

// Mining difficulty (number of leading zeros in SHA-256 hash)
// 3 zeros is fast (takes 1-10ms) but simulates real mining
const DIFFICULTY = '000';

/**
 * Calculates SHA-256 hash of block contents
 */
function calculateHash(index, timestamp, prevHash, dataStr, nonce) {
  const content = `${index}${timestamp}${prevHash}${dataStr}${nonce}`;
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Initializes the blockchain database table and inserts genesis block if empty
 */
function initBlockchain() {
  if (!db) return;
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS blockchain_ledger (
      block_index   INTEGER PRIMARY KEY,
      timestamp     TEXT NOT NULL,
      data          TEXT NOT NULL,
      hash          TEXT NOT NULL UNIQUE,
      prev_hash     TEXT NOT NULL,
      nonce         INTEGER NOT NULL
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM blockchain_ledger').get().count;
  if (count === 0) {
    console.log('⛓️ Blockchain Ledger is empty. Generating genesis block...');
    const genesisData = JSON.stringify({
      type: 'GENESIS',
      message: 'UpCred-X Trust Ledger Genesis Block initialized.'
    });
    const timestamp = new Date().toISOString();
    const prevHash = '0'.repeat(64);
    
    // Mine genesis block
    let nonce = 0;
    let hash = '';
    while (true) {
      hash = calculateHash(0, timestamp, prevHash, genesisData, nonce);
      if (hash.startsWith(DIFFICULTY)) break;
      nonce++;
    }

    db.prepare(`
      INSERT INTO blockchain_ledger (block_index, timestamp, data, hash, prev_hash, nonce)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(0, timestamp, genesisData, hash, prevHash, nonce);
    
    console.log('✅ Genesis Block successfully mined & saved! Hash:', hash);
  }
}

/**
 * Gets all blocks from the ledger
 */
function getBlocks() {
  if (!db) return [];
  return db.prepare('SELECT * FROM blockchain_ledger ORDER BY block_index ASC').all().map(block => {
    return {
      index: block.block_index,
      timestamp: block.timestamp,
      data: JSON.parse(block.data),
      hash: block.hash,
      prevHash: block.prev_hash,
      nonce: block.nonce
    };
  });
}

/**
 * Mines and appends a new block to the chain
 */
function addBlock(type, payload) {
  if (!db) return null;
  
  initBlockchain(); // ensure table exists

  // Get the latest block to get index and prevHash
  const latestBlock = db.prepare('SELECT * FROM blockchain_ledger ORDER BY block_index DESC LIMIT 1').get();
  const nextIndex = latestBlock.block_index + 1;
  const prevHash = latestBlock.hash;
  const timestamp = new Date().toISOString();
  const dataStr = JSON.stringify({ type, payload });

  console.log(`⛏️ Mining block #${nextIndex} (Type: ${type})...`);
  const startTime = Date.now();
  let nonce = 0;
  let hash = '';
  
  while (true) {
    hash = calculateHash(nextIndex, timestamp, prevHash, dataStr, nonce);
    if (hash.startsWith(DIFFICULTY)) break;
    nonce++;
  }
  
  const mineTime = Date.now() - startTime;
  console.log(`✅ Block #${nextIndex} mined in ${mineTime}ms! Hash: ${hash}`);

  db.prepare(`
    INSERT INTO blockchain_ledger (block_index, timestamp, data, hash, prev_hash, nonce)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(nextIndex, timestamp, dataStr, hash, prevHash, nonce);

  return {
    index: nextIndex,
    timestamp,
    data: { type, payload },
    hash,
    prevHash,
    nonce,
    mineTimeMs: mineTime
  };
}

/**
 * Validates the full chain integrity
 */
function validateChain() {
  if (!db) return { isValid: false, error: 'Database disconnected' };
  
  const blocks = db.prepare('SELECT * FROM blockchain_ledger ORDER BY block_index ASC').all();
  
  for (let i = 0; i < blocks.length; i++) {
    const current = blocks[i];
    
    // 1. Verify computed hash matches stored hash
    const computedHash = calculateHash(
      current.block_index,
      current.timestamp,
      current.prev_hash,
      current.data,
      current.nonce
    );
    
    if (current.hash !== computedHash) {
      console.warn(`⚠️ Blockchain Invalid: Block #${current.block_index} has been altered! Stored Hash: ${current.hash} vs Computed Hash: ${computedHash}`);
      return { 
        isValid: false, 
        tamperedBlockIndex: current.block_index,
        details: `Hash mismatch at block #${current.block_index}. Data was modified.`
      };
    }
    
    // 2. Verify link to previous block
    if (i > 0) {
      const previous = blocks[i - 1];
      if (current.prev_hash !== previous.hash) {
        console.warn(`⚠️ Blockchain Invalid: Block #${current.block_index} link broken! Stored PrevHash: ${current.prev_hash} vs Actual Previous Hash: ${previous.hash}`);
        return { 
          isValid: false, 
          tamperedBlockIndex: current.block_index,
          details: `Link broken between block #${previous.block_index} and block #${current.block_index}.`
        };
      }
    }
    
    // 3. Verify difficulty criteria
    if (!current.hash.startsWith(DIFFICULTY)) {
      console.warn(`⚠️ Blockchain Invalid: Block #${current.block_index} hash does not meet difficulty criteria.`);
      return { 
        isValid: false, 
        tamperedBlockIndex: current.block_index,
        details: `Block #${current.block_index} does not meet proof of work difficulty.`
      };
    }
  }
  
  return { isValid: true };
}

/**
 * Simulates tampering with a block's data (Cybersecurity demo)
 */
function tamperBlock(index, tamperedData) {
  if (!db) return false;
  
  const block = db.prepare('SELECT * FROM blockchain_ledger WHERE block_index = ?').get(index);
  if (!block) return false;

  const originalData = block.data;
  
  // Directly alter the data in SQLite without updating the hash, which breaks the chain integrity!
  db.prepare('UPDATE blockchain_ledger SET data = ? WHERE block_index = ?').run(
    JSON.stringify(tamperedData),
    index
  );
  
  console.log(`😈 Tampered with block #${index}! Changed data to:`, tamperedData);
  return {
    success: true,
    originalData: JSON.parse(originalData)
  };
}

/**
 * Restores a block's data to repair it (or re-hashing it)
 */
function restoreBlock(index, originalData) {
  if (!db) return false;
  
  db.prepare('UPDATE blockchain_ledger SET data = ? WHERE block_index = ?').run(
    JSON.stringify(originalData),
    index
  );
  
  console.log(`🛡️ Restored block #${index} to original data.`);
  return true;
}

module.exports = {
  initBlockchain,
  getBlocks,
  addBlock,
  validateChain,
  tamperBlock,
  restoreBlock
};
