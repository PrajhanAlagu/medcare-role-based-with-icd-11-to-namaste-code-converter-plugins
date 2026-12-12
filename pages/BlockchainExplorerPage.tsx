import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const DIFFICULTY = '000';

interface Block {
  index: number;
  timestamp: string;
  data: {
    type: string;
    payload: any;
  };
  hash: string;
  prevHash: string;
  nonce: number;
}

const BlockchainExplorerPage: React.FC = () => {
  const { token, authUser } = useAuth();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [chainValid, setChainValid] = useState<boolean | null>(null);
  const [tamperedIndex, setTamperedIndex] = useState<number | null>(null);
  const [originalDataMap, setOriginalDataMap] = useState<Record<number, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [tamperValue, setTamperValue] = useState('');
  const [showTamperModal, setShowTamperModal] = useState<number | null>(null);
  const [validationMessage, setValidationMessage] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const fetchBlocks = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(_API_BASE + '/api/blockchain/blocks');
      const data = await res.json();
      if (res.ok) {
        setBlocks(data);
      }
    } catch (err) {
      console.error('Failed to fetch blocks:', err);
    }
    setIsLoading(false);
  };

  const checkChainStatus = async () => {
    setIsValidating(true);
    setValidationMessage('Running cryptographic hash sum checks on ledger blocks...');
    await new Promise(r => setTimeout(r, 800)); // smooth micro-animation
    try {
      const res = await fetch(_API_BASE + '/api/blockchain/status');
      const data = await res.json();
      if (res.ok) {
        setChainValid(data.isValid);
        if (data.isValid) {
          setValidationMessage('✅ All blocks are cryptographically secure. Chain integrity is 100% intact.');
          setTamperedIndex(null);
        } else {
          setValidationMessage(`⚠️ Hash mismatch detected! Block #${data.tamperedBlockIndex} has been altered. Integrity violation.`);
          setTamperedIndex(data.tamperedBlockIndex);
        }
      }
    } catch (err) {
      setValidationMessage('❌ Failed to run validation checks.');
    }
    setIsValidating(false);
  };

  useEffect(() => {
    fetchBlocks();
    // Check initial status
    fetch(_API_BASE + '/api/blockchain/status')
      .then(res => res.json())
      .then(data => {
        setChainValid(data.isValid);
        if (!data.isValid) {
          setTamperedIndex(data.tamperedBlockIndex);
        }
      })
      .catch(console.error);
  }, []);

  const handleTamper = async (index: number) => {
    if (!tamperValue.trim()) return;
    try {
      const targetBlock = blocks.find(b => b.index === index);
      if (!targetBlock) return;

      const tamperedData = {
        ...targetBlock.data,
        payload: {
          ...targetBlock.data.payload,
          tampered_note: tamperValue,
          // Inject fake/altered medicine/scores
          totalCost: 0,
          verificationScore: 10, 
          medicines: [{ medicine_name: 'Placebo Water', dosage: '500ml', frequency: 'N/A', duration: '99 days', unit_cost: 0 }]
        }
      };

      const res = await fetch(_API_BASE + '/api/blockchain/tamper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ index, tamperedData })
      });
      const data = await res.json();
      if (res.ok) {
        // Save original data to restore it later
        setOriginalDataMap(prev => ({ ...prev, [index]: data.originalData }));
        setTamperedIndex(index);
        setChainValid(false);
        setValidationMessage(`⚠️ Database manipulated! Block #${index} contents altered. Hash validation broken.`);
        setShowTamperModal(null);
        setTamperValue('');
        fetchBlocks();
      } else {
        alert(data.error || 'Failed to tamper block.');
      }
    } catch (err) {
      alert('Error connecting to backend.');
    }
  };

  const handleRestore = async (index: number) => {
    const original = originalDataMap[index];
    if (!original) {
      alert('No backup data available for this block. Reloading ledger...');
      fetchBlocks();
      return;
    }
    try {
      const res = await fetch(_API_BASE + '/api/blockchain/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ index, originalData: original })
      });
      const data = await res.json();
      if (res.ok) {
        setOriginalDataMap(prev => {
          const next = { ...prev };
          delete next[index];
          return next;
        });
        setValidationMessage(`🛡️ Block #${index} restored to official records. Re-validating...`);
        await checkChainStatus();
        fetchBlocks();
      }
    } catch (err) {
      alert('Error connecting to backend.');
    }
  };

  const filteredBlocks = blocks.filter(b => {
    const term = searchQuery.toLowerCase();
    if (!term) return true;
    return (
      b.hash.toLowerCase().includes(term) ||
      b.data.type.toLowerCase().includes(term) ||
      JSON.stringify(b.data.payload).toLowerCase().includes(term)
    );
  });

  const getBadgeClass = (type: string) => {
    switch (type) {
      case 'GENESIS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PRESCRIPTION_ISSUED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'DOCTOR_VERIFIED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CERTIFICATE_VERIFIED':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header section with Glassmorphic Title Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/4 translate-x-1/4 backdrop-blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 border border-white/30 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
              Real-Time Block Ledger
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Trust Ledger & Block Explorer</h1>
            <p className="text-emerald-100/90 text-sm mt-2 max-w-2xl">
              An immutable audit network backing UpCred-X. Every medical prescription, credential validation, and doctor onboarding block is cryptographically linked and audited using SHA-256 signatures.
            </p>
          </div>
          
          {/* Quick stats box */}
          <div className="flex gap-4 self-start md:self-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3.5 border border-white/10 text-center">
              <p className="text-2xl font-black">{blocks.length}</p>
              <p className="text-xs text-emerald-200/95 font-medium uppercase tracking-wider">Blocks Mined</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3.5 border border-white/10 text-center">
              <p className="text-2xl font-black">000</p>
              <p className="text-xs text-emerald-200/95 font-medium uppercase tracking-wider">Difficulty</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chain health & validation control panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status card */}
        <div className={`p-6 rounded-2xl border transition-all shadow-md flex flex-col justify-between ${
          chainValid === true 
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' 
            : chainValid === false 
              ? 'bg-red-50/70 border-red-200 text-red-950 animate-pulse' 
              : 'bg-gray-50/70 border-gray-200 text-gray-900'
        }`}>
          <div>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                chainValid === true ? 'bg-emerald-200 text-emerald-800' : chainValid === false ? 'bg-red-200 text-red-800' : 'bg-gray-200 text-gray-600'
              }`}>
                {chainValid === true ? '🛡️' : chainValid === false ? '🚨' : '⚙️'}
              </div>
              <div>
                <h3 className="font-extrabold text-lg">Ledger Integrity</h3>
                <p className="text-xs opacity-75">SHA-256 Hashing System</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-black uppercase tracking-wider">
                {chainValid === true ? 'SECURE' : chainValid === false ? 'COMPROMISED' : 'UNCHECKED'}
              </p>
              <p className="text-sm mt-1 opacity-90 leading-snug">
                {chainValid === true 
                  ? 'All block link relationships and state values are valid and consistent.' 
                  : chainValid === false 
                    ? `Warning! Alterations detected on database records. Hash chain broken at Block #${tamperedIndex}.`
                    : 'Crytographic checks pending. Run audit check to verify blockchain ledger.'}
              </p>
            </div>
          </div>
          
          <div className="mt-6 flex gap-3">
            <button
              onClick={checkChainStatus}
              disabled={isValidating}
              className={`flex-1 font-bold text-sm px-4 py-2.5 rounded-xl border shadow-sm transition-all active:scale-95 duration-200 ${
                chainValid === true 
                  ? 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700' 
                  : chainValid === false 
                    ? 'bg-red-600 border-red-700 text-white hover:bg-red-700'
                    : 'bg-gray-900 border-gray-950 text-white hover:bg-gray-800'
              }`}
            >
              {isValidating ? 'Auditing Ledger...' : 'Validate Ledger'}
            </button>
            <button 
              onClick={fetchBlocks} 
              className="px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 active:scale-95 duration-200 font-semibold text-sm shadow-sm"
            >
              Sync
            </button>
          </div>
        </div>

        {/* Message logs panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl border p-6 shadow-md flex flex-col justify-between" style={{ borderColor: 'var(--color-border-light)' }}>
          <div>
            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
              <span>📜</span> Console Audits
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Real-time ledger event notifications</p>
            
            <div className="mt-4 p-4 bg-gray-50 rounded-xl font-mono text-xs text-gray-700 border min-h-[85px] leading-relaxed">
              {validationMessage || 'Initializing ledger monitor... Status: Listening for block additions.'}
            </div>
          </div>

          <div className="text-xs text-gray-400 mt-4">
            Security Status: Verified by SHA-256 Proof-Of-Work algorithm. Any database modifications immediately trigger signature failures.
          </div>
        </div>
      </div>

      {/* Block search and controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by block hash, type, ID, or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all"
          />
          <span className="absolute left-3.5 top-3.5 text-gray-400">🔍</span>
        </div>
        
        {authUser?.userType === 'admin' && tamperedIndex !== null && (
          <button
            onClick={() => handleRestore(tamperedIndex)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <span>🛡️</span> Restore Altered Records
          </button>
        )}
      </div>

      {/* Vertical Connected Block Stream */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-500 text-sm mt-3">Loading blockchain ledger stream...</p>
        </div>
      ) : filteredBlocks.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
          <p className="text-gray-400 text-sm">No blocks found matching query.</p>
        </div>
      ) : (
        <div className="relative pl-8 md:pl-10 space-y-8 before:absolute before:left-3.5 before:md:left-4.5 before:top-4 before:bottom-4 before:w-[2px] before:bg-emerald-500/20">
          {filteredBlocks.map((block) => {
            const isBlockTampered = tamperedIndex === block.index;
            return (
              <div 
                key={block.index} 
                className="relative group transition-all duration-300"
              >
                {/* Visual block connector node */}
                <div className={`absolute -left-8 md:-left-10 top-3.5 w-7 h-7 rounded-full border-4 bg-white flex items-center justify-center transition-all z-10 ${
                  isBlockTampered
                    ? 'border-red-500 text-red-500 animate-pulse scale-110'
                    : 'border-emerald-500 text-emerald-600'
                }`}>
                  <span className="text-[10px] font-black">{block.index}</span>
                </div>

                {/* Block card */}
                <div className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all duration-300 ${
                  isBlockTampered 
                    ? 'border-red-300 bg-red-50/20' 
                    : 'border-gray-200'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-3 border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400 font-mono">BLOCK #{block.index}</span>
                      <span className={`px-2.5 py-0.5 border text-[10px] font-bold rounded-full uppercase tracking-wider ${getBadgeClass(block.data.type)}`}>
                        {block.data.type}
                      </span>
                    </div>
                    
                    <span className="text-[11px] text-gray-400 font-mono">
                      {new Date(block.timestamp).toLocaleString()}
                    </span>
                  </div>

                  {/* Block layout details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono mb-4 text-gray-500">
                    <div className="space-y-1">
                      <p className="truncate">
                        <strong className="text-gray-700">Block Hash:</strong> <span className={isBlockTampered ? 'text-red-600 font-bold' : 'text-emerald-700 font-bold'}>{block.hash}</span>
                      </p>
                      <p className="truncate">
                        <strong className="text-gray-700">Prev Hash:</strong> <span>{block.prevHash}</span>
                      </p>
                    </div>
                    <div className="space-y-1 flex md:justify-end gap-6 md:text-right">
                      <div>
                        <strong className="text-gray-700">Nonce:</strong> <span>{block.nonce}</span>
                      </div>
                      <div>
                        <strong className="text-gray-700">Difficulty:</strong> <span>{DIFFICULTY.length} zeros</span>
                      </div>
                    </div>
                  </div>

                  {/* Data Content Box */}
                  <div className="bg-gray-50 border rounded-xl p-4 text-xs font-mono text-gray-700 overflow-x-auto max-h-48">
                    <div className="flex justify-between items-center mb-2 pb-1 border-b border-gray-200/50">
                      <span className="font-bold text-gray-500">Block Metadata</span>
                      <button 
                        onClick={() => setSelectedBlock(block)}
                        className="text-emerald-600 hover:text-emerald-800 text-[10px] font-bold"
                      >
                        Inspect Payload
                      </button>
                    </div>
                    {/* Render customized quick view based on data type */}
                    {block.data.type === 'GENESIS' && (
                      <p className="text-gray-600 italic">Genesis block initialized. Trust system up.</p>
                    )}
                    {block.data.type === 'PRESCRIPTION_ISSUED' && (
                      <div className="space-y-1">
                        <p>🏥 <strong className="text-gray-900">ID:</strong> {block.data.payload.prescriptionId}</p>
                        <p>👤 <strong className="text-gray-900">Patient:</strong> {block.data.payload.patientName} (ID: {block.data.payload.patientId})</p>
                        <p>🩺 <strong className="text-gray-900">Doctor:</strong> Dr. {block.data.payload.doctorName}</p>
                        <p>💊 <strong className="text-gray-900">Diagnosis:</strong> {block.data.payload.icdCode} - {block.data.payload.icdName}</p>
                      </div>
                    )}
                    {block.data.type === 'DOCTOR_VERIFIED' && (
                      <div className="space-y-1">
                        <p>👨‍⚕️ <strong className="text-gray-900">Doctor ID:</strong> {block.data.payload.doctorId}</p>
                        <p>📋 <strong className="text-gray-900">Name:</strong> Dr. {block.data.payload.doctorName}</p>
                        <p>🎯 <strong className="text-gray-900">Status:</strong> Verified via Government registry lookup</p>
                        <p>🛡️ <strong className="text-gray-900">Verified By:</strong> Admin ({block.data.payload.verifiedBy})</p>
                      </div>
                    )}
                    {block.data.type === 'CERTIFICATE_VERIFIED' && (
                      <div className="space-y-1">
                        <p>🎓 <strong className="text-gray-900">Certificate ID:</strong> {block.data.payload.id}</p>
                        <p>📖 <strong className="text-gray-900">Title:</strong> {block.data.payload.title}</p>
                        <p>🏫 <strong className="text-gray-900">Provider:</strong> {block.data.payload.provider}</p>
                        <p>🏆 <strong className="text-gray-900">NSQF Level:</strong> Level {block.data.payload.nsqfLevel}</p>
                      </div>
                    )}
                  </div>

                  {/* Tamper control buttons for admins */}
                  {authUser?.userType === 'admin' && (
                    <div className="mt-3 flex justify-end gap-2 text-xs">
                      {isBlockTampered ? (
                        <button
                          onClick={() => handleRestore(block.index)}
                          className="bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-800 font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5"
                        >
                          🛡️ Repair Chain Block
                        </button>
                      ) : (
                        block.data.type !== 'GENESIS' && (
                          <button
                            onClick={() => setShowTamperModal(block.index)}
                            className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5"
                          >
                            😈 Simulate Tampering
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Block Inspector Modal */}
      {selectedBlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold">Crypto Block Inspector</h3>
                <p className="text-xs text-emerald-100 font-mono">Block Hash: {selectedBlock.hash}</p>
              </div>
              <button 
                onClick={() => setSelectedBlock(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto font-mono text-xs">
              <div className="grid grid-cols-2 gap-4 border-b pb-4">
                <div>
                  <p className="text-gray-400">Block Index</p>
                  <p className="text-sm font-bold text-gray-900">Block #{selectedBlock.index}</p>
                </div>
                <div>
                  <p className="text-gray-400">Nonce Value</p>
                  <p className="text-sm font-bold text-gray-900">{selectedBlock.nonce}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-400">Previous Hash Relationship</p>
                  <p className="text-gray-900 break-all">{selectedBlock.prevHash}</p>
                </div>
              </div>
              
              <div>
                <p className="text-gray-400 mb-1">Transaction Payload Data (Decoded JSON)</p>
                <pre className="p-4 bg-gray-50 border rounded-xl overflow-x-auto text-gray-800">
                  {JSON.stringify(selectedBlock.data.payload, null, 2)}
                </pre>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 border-t flex justify-end">
              <button 
                onClick={() => setSelectedBlock(null)}
                className="bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm px-5 py-2 rounded-xl"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Tampering Input Modal */}
      {showTamperModal !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-red-600 p-4 text-white">
              <h3 className="font-extrabold flex items-center gap-2">
                <span>😈</span> Simulate Database Tampering
              </h3>
              <p className="text-xs text-red-100">Testing cybersecurity integrity detection</p>
            </div>
            
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600 leading-relaxed">
                You are about to simulate an unauthorized database edit. This will update the data payload directly in SQLite without re-running the mining algorithm, immediately breaking the link relation for Block #{showTamperModal}.
              </p>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Tampered Text / Note</label>
                <input
                  type="text"
                  placeholder="e.g. Altered dosage to 10 tabs, or verification score = 10"
                  value={tamperValue}
                  onChange={(e) => setTamperValue(e.target.value)}
                  className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none text-sm transition-all"
                />
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 border-t flex justify-end gap-3">
              <button 
                onClick={() => { setShowTamperModal(null); setTamperValue(''); }}
                className="bg-white border border-gray-300 text-gray-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleTamper(showTamperModal)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-5 py-2 rounded-xl"
              >
                Execute Tampering
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlockchainExplorerPage;
