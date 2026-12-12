(function () {
  console.log('🔌 HealthBridge Telehealth Assistant loaded.');

  // 1. Get parameters from URL or SessionStorage
  const urlParams = new URLSearchParams(window.location.search);
  let consultationId = urlParams.get('consultationId');
  let token = urlParams.get('token');

  if (consultationId && token) {
    sessionStorage.setItem('hb_consultationId', consultationId);
    sessionStorage.setItem('hb_token', token);
  } else {
    consultationId = sessionStorage.getItem('hb_consultationId');
    token = sessionStorage.getItem('hb_token');
  }

  // If no consultation is active, don't show the widget
  if (!consultationId || !token) {
    console.log('ℹ HealthBridge: No active consultation ID / token in parameters. Assistant idle.');
    return;
  }

  console.log(`✅ HealthBridge: Active session recognized: ${consultationId}`);

  // 2. Insert CSS Styles dynamically
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    #healthbridge-assistant-widget {
      position: fixed;
      bottom: 85px;
      left: 20px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 16px;
      color: #f8fafc;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4);
      width: 250px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      backdrop-filter: blur(12px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    #healthbridge-assistant-widget.collapsed {
      width: 48px;
      height: 48px;
      padding: 0;
      border-radius: 50%;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
    }
    .hb-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .hb-title {
      font-weight: 800;
      color: #818cf8;
      font-size: 10px;
      letter-spacing: 0.8px;
      text-transform: uppercase;
    }
    .hb-status-badge {
      font-size: 9px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 9999px;
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .hb-content {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hb-desc {
      color: #94a3b8;
      font-size: 10px;
      line-height: 1.4;
    }
    .hb-btn {
      background: #4f46e5;
      border: none;
      color: #fff;
      padding: 8px 12px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 10px;
      font-weight: 800;
      text-align: center;
      transition: background 0.2s;
    }
    .hb-btn:hover {
      background: #4338ca;
    }
    .hb-btn-outline {
      background: transparent;
      border: 1px solid #475569;
      color: #cbd5e1;
    }
    .hb-btn-outline:hover {
      background: #1e293b;
      border-color: #64748b;
    }
    .hb-input-group {
      display: flex;
      gap: 6px;
    }
    .hb-input {
      flex: 1;
      background: #020617;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 6px 10px;
      color: #f8fafc;
      font-size: 10px;
      outline: none;
    }
    .hb-input:focus {
      border-color: #6366f1;
    }
    .hb-collapse-toggle {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 14px;
      padding: 2px;
      border-radius: 4px;
    }
    .hb-collapse-toggle:hover {
      color: #f8fafc;
      background: #1e293b;
    }
    .hb-logo-bubble {
      display: none;
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
    }
    #healthbridge-assistant-widget.collapsed .hb-logo-bubble {
      display: block;
    }
    #healthbridge-assistant-widget.collapsed .hb-header,
    #healthbridge-assistant-widget.collapsed .hb-content {
      display: none;
    }
  `;
  document.head.appendChild(styleEl);

  // 3. Create Widget DOM element
  const widget = document.createElement('div');
  widget.id = 'healthbridge-assistant-widget';
  widget.innerHTML = `
    <div class="hb-logo-bubble" title="Expand HealthBridge Telehealth Companion">🩺</div>
    <div class="hb-header">
      <span class="hb-title">HealthBridge Sync</span>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span class="hb-status-badge" id="hb-sync-status">🟢 Active</span>
        <button class="hb-collapse-toggle" id="hb-collapse-btn" title="Collapse Widget">×</button>
      </div>
    </div>
    <div class="hb-content">
      <p class="hb-desc">
        Consultation ID: <strong style="color: #fbbf24; font-family: monospace;">${consultationId.slice(0, 15)}...</strong>
      </p>
      <p class="hb-desc" style="font-size: 9px; line-height: 1.3;">
        Please enable **captions (CC button)** in the Google Meet toolbar below. The extension will automatically sync both speakers to your clinical dashboard.
      </p>
      
      <button class="hb-btn" id="hb-enable-cc-btn">🪄 Auto-Enable CC</button>
      
      <div style="border-t: 1px solid #1e293b; margin-top: 4px; padding-top: 8px;">
        <div class="hb-input-group">
          <input type="text" class="hb-input" id="hb-note-input" placeholder="Type a consultation note..." />
          <button class="hb-btn hb-btn-outline" id="hb-send-note-btn" style="padding: 0 10px;">Send</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  // 4. Widget Expand / Collapse Event Listeners
  const collapseBtn = widget.querySelector('#hb-collapse-btn');
  const logoBubble = widget.querySelector('.hb-logo-bubble');

  const toggleWidget = () => {
    widget.classList.toggle('collapsed');
  };

  collapseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleWidget();
  });

  logoBubble.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleWidget();
  });

  // Auto-CC button helper
  const ccBtn = widget.querySelector('#hb-enable-cc-btn');
  ccBtn.addEventListener('click', () => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const captionsButton = buttons.find(btn => {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      const title = (btn.getAttribute('title') || '').toLowerCase();
      const jsname = btn.getAttribute('jsname') || '';
      return label.includes('captions') || title.includes('captions') || jsname === 'r27t1d';
    });
    
    if (captionsButton) {
      captionsButton.click();
      ccBtn.textContent = 'CC Requested';
      ccBtn.style.background = '#059669';
    } else {
      alert('Google Meet CC button not found. Please click the captions icon manually.');
    }
  });

  // Manual note submittal listener
  const noteInput = widget.querySelector('#hb-note-input');
  const sendNoteBtn = widget.querySelector('#hb-send-note-btn');

  const submitManualNote = () => {
    const text = noteInput.value.trim();
    if (!text) return;
    
    sendTranscriptLine('Doctor Note', text);
    noteInput.value = '';
    
    const originalText = sendNoteBtn.textContent;
    sendNoteBtn.textContent = 'Saved!';
    sendNoteBtn.style.color = '#34d399';
    setTimeout(() => {
      sendNoteBtn.textContent = originalText;
      sendNoteBtn.style.color = '';
    }, 1500);
  };

  sendNoteBtn.addEventListener('click', submitManualNote);
  noteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitManualNote();
  });

  // 5. Observer & Scraping Logic for captions
  let lastTextMap = new Map();
  let captionTimers = new Map();

  const syncStatusLabel = widget.querySelector('#hb-sync-status');

  const observer = new MutationObserver(() => {
    // In Google Meet, captions are placed inside container nodes such as CN444e or divs with jsname="YS7M5c" / "tga3Cc"
    const blocks = document.querySelectorAll('div[jscontroller="5mSDFb"], div.CN444e, div.a4b0Cm');
    
    if (blocks.length > 0) {
      syncStatusLabel.textContent = '🎙️ Transcribing';
      syncStatusLabel.style.background = 'rgba(99, 102, 241, 0.15)';
      syncStatusLabel.style.color = '#818cf8';
      syncStatusLabel.style.borderColor = 'rgba(99, 102, 241, 0.3)';
    } else {
      syncStatusLabel.textContent = '🟢 Connected';
      syncStatusLabel.style.background = '';
      syncStatusLabel.style.color = '';
      syncStatusLabel.style.borderColor = '';
    }

    blocks.forEach(block => {
      const speakerEl = block.querySelector('div[jsname="YS7M5c"], .XgoNXf');
      const textEl = block.querySelector('div[jsname="tga3Cc"], .T4WSNb');
      
      if (speakerEl && textEl) {
        const speakerName = speakerEl.textContent.trim();
        const text = textEl.textContent.trim();
        
        if (text && lastTextMap.get(speakerName) !== text) {
          lastTextMap.set(speakerName, text);
          
          // Debounce word increments to capture complete spoken sentences
          if (captionTimers.has(speakerName)) {
            clearTimeout(captionTimers.get(speakerName));
          }
          
          captionTimers.set(speakerName, setTimeout(() => {
            sendTranscriptLine(speakerName, text);
            captionTimers.delete(speakerName);
          }, 1200));
        }
      }
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // 6. Network Helper: Send to local dashboard server
  function sendTranscriptLine(sender, text) {
    const payload = {
      sender: sender,
      text: text,
      timestamp: new Date().toISOString()
    };

    fetch(`http://localhost:3001/api/consultations/${consultationId}/call/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    }).then(res => {
      if (res.ok) {
        console.log(`✅ HealthBridge sync success: [${sender}]: ${text}`);
      } else {
        console.warn(`⚠️ HealthBridge sync fail: ${res.status}`);
      }
    }).catch(err => {
      console.error('❌ HealthBridge network error:', err);
    });
  }

})();
