/**
 * Form Killer - Content Script
 * Feature 1: Analyzes form fields and classifies them as Essential, Optional, or Unclear
 * Feature 2: Summarizes Terms & Conditions and Privacy Policy pages
 * Privacy-first, rule-based classification
 */

// Classification rules - based on common field patterns
const FIELD_RULES = {
  essential: [
    // Identity & Account
    'email', 'username', 'account', 'user.?name', 'login', 'sign.?in',
    'password', 'pass', 'pwd', 'phone', 'mobile', 'contact',
    // Legal identification
    'aadhaar', 'pan', 'ssn', 'tax.?id', 'national.?id', 'id.?number',
    // Basic personal info
    'first.?name', 'last.?name', 'full.?name', 'name',
    // Address
    'address', 'street', 'city', 'state', 'zip.?code', 'postal', 'country',
    // Payment
    'card', 'account.?number', 'bank', 'routing', 'ifsc'
  ],
  
  optional: [
    // Demographic info
    'religion', 'caste', 'community', 'sect', 'faith',
    'gender', 'sex', 'male|female',
    'middle.?name', 'maiden', 'nickname', 'suffix',
    // Family info (often optional)
    'father', 'mother', 'guardian', 'spouse', 'parent',
    'marital', 'married', 'children',
    // Preferences
    'preference', 'interest', 'hobby', 'newsletter', 'subscribe',
    'notification', 'marketing', 'promotional',
    // Professional (often optional)
    'company', 'organization', 'job', 'position', 'designation', 'salary',
    'experience', 'qualification', 'education',
    // Optional fields
    'optional', 'notes', 'comment', 'message', 'feedback', 'remarks'
  ],

  unclear: [
    // Typically redundant or unclear purpose
    'reference', 'referee', 'recommendation',
    'sso|oauth|provider', 'captcha', 'verification.?code',
    'security.?question', 'mother.?name', 'pet.?name',
    'preferred.?method', 'source|how.?did.?you',
    'agreement|consent|terms'
  ]
};

// Global storage for classified fields
let classifiedFields = [];

/**
 * Classify a field based on its label text and attributes
 * Returns: { category: 'essential'|'optional'|'unclear', confidence: 'high'|'medium'|'low' }
 */
function classifyField(fieldElement) {
  const fieldText = getFieldLabel(fieldElement);
  if (!fieldText) {
    return { category: 'unclear', confidence: 'low' };
  }

  const normalized = fieldText.toLowerCase().replace(/[^a-z0-9|]/g, '');

  // Check against rules
  for (const [category, patterns] of Object.entries(FIELD_RULES)) {
    for (const pattern of patterns) {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(normalized)) {
        return { category, confidence: 'high' };
      }
    }
  }

  // Default to unclear if no pattern matched
  return { category: 'unclear', confidence: 'medium' };
}

/**
 * Extract human-readable label from field
 * Priority: label text > placeholder > name > id
 */
function getFieldLabel(fieldElement) {
  // From associated label
  if (fieldElement.labels && fieldElement.labels.length > 0) {
    const labelText = fieldElement.labels[0].textContent.trim();
    if (labelText) return labelText;
  }

  // From placeholder
  const placeholder = fieldElement.getAttribute('placeholder');
  if (placeholder) return placeholder;

  // From aria-label
  const ariaLabel = fieldElement.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel;

  // From name (fallback)
  const name = fieldElement.getAttribute('name');
  if (name) return name.replace(/[_-]/g, ' ');

  // From id (last resort)
  const id = fieldElement.getAttribute('id');
  if (id) return id.replace(/[_-]/g, ' ');

  return null;
}

/**
 * Get explanation text for each category
 */
function getExplanation(category) {
  const explanations = {
    essential: 'Essential field - Usually required for account or transaction validation.',
    optional: 'Optional field - Typically not required. Usually for record-keeping or demographic purposes.',
    unclear: 'Unclear purpose - Field may be redundant or serve a non-critical purpose.'
  };
  return explanations[category] || 'Unknown field';
}

/**
 * Create and attach indicator to form field
 */
function attachIndicator(fieldElement) {
  // Skip if already has indicator
  if (fieldElement.dataset.fkIndicator) {
    return;
  }

  const classification = classifyField(fieldElement);
  const { category, confidence } = classification;

  // Create indicator element
  const indicator = document.createElement('span');
  indicator.className = `fk-indicator fk-${category}`;
  indicator.title = getExplanation(category);
  
  // Icons
  const icons = {
    essential: '✔',
    optional: '⚠',
    unclear: '❓'
  };
  indicator.textContent = icons[category];

  // Add tooltip
  indicator.setAttribute('data-tooltip', getExplanation(category));

  // Position near field
  fieldElement.parentNode.insertBefore(indicator, fieldElement.nextSibling);
  fieldElement.dataset.fkIndicator = category;
}

/**
 * Process all form fields on page
 */
function analyzePageForms() {
  // Reset classified fields
  classifiedFields = [];

  // Find all form inputs
  const formFields = document.querySelectorAll(
    'input:not([type="password"]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), ' +
    'select, ' +
    'textarea'
  );

  formFields.forEach(field => {
    // Skip if field is not visible
    if (!isVisible(field)) return;
    
    const classification = classifyField(field);
    const label = getFieldLabel(field) || 'Unnamed field';
    
    // Store for summary
    classifiedFields.push({
      element: field,
      label: label,
      category: classification.category,
      confidence: classification.confidence
    });
    
    attachIndicator(field);
  });

  updateFloatingPanelContent();
}

/**
 * Check if element is visible on page
 */
function isVisible(element) {
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
}

/**
 * Re-analyze on DOM changes (for dynamic forms)
 */
function observeDOMChanges() {
  const observer = new MutationObserver((mutations) => {
    // Check if new form fields were added
    let hasNewFields = false;
    
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if this node or its children have form fields
            if (node.matches && node.matches('input, select, textarea')) {
              hasNewFields = true;
            }
            if (node.querySelectorAll && node.querySelectorAll('input, select, textarea').length > 0) {
              hasNewFields = true;
            }
          }
        });
      }
    });

    if (hasNewFields) {
      // Debounce re-analysis
      clearTimeout(window.fkAnalysisTimeout);
      window.fkAnalysisTimeout = setTimeout(analyzePageForms, 500);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false
  });
}

// ==================== T&C / PRIVACY POLICY SUMMARIZER ====================

/**
 * Detect if current page is Terms & Conditions or Privacy Policy
 */
function isLegalPage() {
  const url = window.location.href.toLowerCase();
  const title = document.title.toLowerCase();
  const headerText = document.body.innerText.slice(0, 500).toLowerCase();

  const legalKeywords = [
    'terms', 'conditions', 'privacy', 'policy', 'legal', 'agreement',
    'terms of service', 'terms of use', 'cookie', 'gdpr', 'disclaimer'
  ];

  return legalKeywords.some(keyword => 
    url.includes(keyword) || title.includes(keyword) || headerText.includes(keyword)
  );
}

/**
 * Extract main content from T&C pages (remove nav, footer, ads)
 */
function extractMainContent() {
  // Clone for processing
  const clone = document.body.cloneNode(true);

  // Remove unwanted elements
  const selectors = [
    'nav', 'footer', 'script', 'style', '.header', '.navbar', '#navigation',
    '.ad', '.advertisement', '.sidebar', '#sidebar', '.footer'
  ];

  selectors.forEach(selector => {
    clone.querySelectorAll(selector).forEach(el => el.remove());
  });

  return clone.innerText;
}

/**
 * Extract key sections and points from T&C text
 */
function summarizeLegalPage() {
  const fullText = extractMainContent();
  const lines = fullText.split('\n').filter(line => line.trim().length > 0);

  // Key phrases that indicate important sections
  const importantPatterns = [
    { regex: /limitation.*liability|liability.*limitation/i, label: '⚠️ LIABILITY LIMITS' },
    { regex: /indemnif/i, label: '⚠️ INDEMNIFICATION' },
    { regex: /warranty|warrantie/i, label: '⚠️ WARRANTY' },
    { regex: /termination|terminate/i, label: '🛑 TERMINATION RULES' },
    { regex: /intellectual property|copyright|patent|trademark/i, label: '©️ INTELLECTUAL PROPERTY' },
    { regex: /personal data|personal information|collect.*data/i, label: '🔐 DATA COLLECTION' },
    { regex: /third.?part|sharing.*data\|share.*information/i, label: '👥 DATA SHARING' },
    { regex: /cookie/i, label: '🍪 COOKIES' },
    { regex: /payment|billing|subscription|fee|charge/i, label: '💰 PAYMENT & FEES' },
    { regex: /user.*conduct|prohibited|illegal|abuse/i, label: '🚫 PROHIBITED CONDUCT' },
    { regex: /modification|change.*terms|reserve.*right/i, label: '📝 MODIFICATIONS' },
    { regex: /governing.*law|jurisdiction|dispute/i, label: '⚖️ JURISDICTION' },
    { regex: /children|minor|age.*13|gdpr/i, label: '👶 CHILDREN PRIVACY' },
    { regex: /delete.*account|data.*deletion|right.*forget/i, label: '🗑️ DATA DELETION' },
    { regex: /security|encrypt|protect/i, label: '🔒 SECURITY' }
  ];

  const foundSections = {};

  // Find lines that match important patterns
  lines.forEach((line, idx) => {
    importantPatterns.forEach(pattern => {
      if (pattern.regex.test(line) && line.length > 20) {
        if (!foundSections[pattern.label]) {
          foundSections[pattern.label] = [];
        }
        // Add this line and next 1-2 lines for context
        const context = [line];
        if (idx + 1 < lines.length) context.push(lines[idx + 1]);
        
        foundSections[pattern.label].push(context.join(' ').substring(0, 150) + '...');
      }
    });
  });

  return foundSections;
}

function isDarkModeEnabled() {
  const panel = document.getElementById('fk-floating-panel');
  return panel && panel.classList.contains('fk-dark-theme');
}

function getThemeVars() {
  const dark = isDarkModeEnabled();
  return {
    panelBg: dark ? '#101419' : '#ffffff',
    headerBg: dark ? 'linear-gradient(135deg,#2c3e50 0%,#34495e 100%)' : 'linear-gradient(135deg,#00bcd4 0%,#0097a7 100%)',
    contentBg: dark ? '#1a1a1a' : '#ffffff',
    contentText: dark ? '#e0e0e0' : '#333333',
    sectionBg: dark ? '#1f1f1f' : '#e0f7fa',
    sectionBorder: dark ? '#444444' : '#b2ebf2',
    sectionHeading: dark ? '#aecbff' : '#00695c',
    accentColor: dark ? '#9ad9ff' : '#00acc1',
    noteBg: dark ? '#1f1f1f' : '#fff3e0',
    noteBorder: dark ? '#444444' : '#ffcc02',
    noteText: dark ? '#cfcfcf' : '#e65100'
  };
}

function applyThemeStyles() {
  const panel = document.getElementById('fk-floating-panel');
  const header = document.getElementById('fk-floating-header');
  const content = document.getElementById('fk-floating-content');

  if (!panel || !header || !content) return;

  const vars = getThemeVars();
  panel.style.background = vars.panelBg;
  header.style.background = vars.headerBg;
  content.style.background = vars.contentBg;
  content.style.color = vars.contentText;

  const dynamic = document.getElementById('fk-floating-dynamic');
  if (dynamic) {
    dynamic.style.color = vars.contentText;
  }
}

function formatLegalSummary() {
  const summaries = summarizeLegalPage();
  const vars = getThemeVars();

  if (Object.keys(summaries).length === 0) {
    return `<p style="margin:0;color:${vars.contentText};">No strong clauses found automatically. Please review the full page yourself.</p>`;
  }

  let out = `<div style="padding:12px; background:${vars.sectionBg}; border:1px solid ${vars.sectionBorder}; border-radius:8px; margin-bottom:10px;"><h3 style="margin:0 0 6px;font-size:12px;color:${vars.sectionHeading};">Extracted key clauses</h3>`;
  Object.entries(summaries).slice(0,6).forEach(([title, lines]) => {
    out += `<div style="margin-bottom:8px;"><strong>${title}</strong><ul style="margin:4px 0 0 16px;color:${vars.contentText};">`;
    lines.slice(0,2).forEach(text => {
      out += `<li style="margin-bottom:4px;">${text.replace(/</g, '&lt;').substring(0, 130)}${text.length > 130 ? '…' : ''}</li>`;
    });
    out += '</ul></div>';
  });
  out += '</div>';
  return out;
}

function formatFormSummary() {
  const vars = getThemeVars();
  const essential = classifiedFields.filter(f => f.category === 'essential');
  const optional = classifiedFields.filter(f => f.category === 'optional');
  const unclear = classifiedFields.filter(f => f.category === 'unclear');

  let html = `
    <div style="padding:10px; border:1px solid ${vars.sectionBorder}; border-radius: 10px; background:${vars.sectionBg}; margin-bottom: 10px;">
      <p style="margin:0 0 4px; font-weight:600; color:${vars.sectionHeading};">Form fields detected on this page</p>
      <ul style="margin:0 0 0 16px; color:${vars.contentText};">
        <li><strong>${essential.length}</strong> essential fields</li>
        <li><strong>${optional.length}</strong> optional fields</li>
        <li><strong>${unclear.length}</strong> unclear fields</li>
      </ul>
    </div>
  `;

  if (classifiedFields.length > 0) {
    html += `<div style="max-height:200px; overflow-y:auto; border:1px solid ${vars.sectionBorder}; border-radius:6px; padding:8px; background:${vars.panelBg}; margin-bottom:10px;">`;
    html += `<p style="margin:0 0 6px; font-weight:600; color:${vars.contentText};">Field details (click to scroll):</p>`;

    const addFieldList = (fields, title, color) => {
      if (fields.length === 0) return '';
      let list = `<div style="margin-bottom:8px;"><strong style="color:${color};">${title}:</strong><ul style="margin:4px 0 0 16px;">`;
      fields.forEach((field, index) => {
        const fieldId = `fk-field-${field.category}-${index}`;
        field.element.id = fieldId;
        list += `<li><a href="#${fieldId}" onclick="event.preventDefault(); document.getElementById('${fieldId}').scrollIntoView({behavior:'smooth', block:'center'});" style="color:${vars.accentColor}; text-decoration:none; cursor:pointer;">${field.label}</a></li>`;
      });
      list += '</ul></div>';
      return list;
    };

    html += addFieldList(essential, 'Essential', '#d32f2f');
    html += addFieldList(optional, 'Optional', '#f57c00');
    html += addFieldList(unclear, 'Unclear', '#1976d2');

    html += '</div>';
  }

  html += `<div style="padding:8px; background:${vars.noteBg}; border:1px solid ${vars.noteBorder}; border-radius:8px; margin-bottom:10px; color:${vars.noteText};">This is data derived from the current page form fields. Validate all actual fields manually before submission.</div>`;

  return html;
}

function updateFloatingPanelContent() {
  const content = document.getElementById('fk-floating-dynamic');
  if (!content) return;

  const dark = isDarkModeEnabled();
  const headerColor = dark ? '#a8d8ff' : '#2c3e80';
  const noteBackground = dark ? '#2a2a2a' : '#ffffe0';
  const noteBorder = dark ? '#444' : '#f6e7a2';
  const noteText = dark ? '#cfcfcf' : '#5a5d6c';

  const vars = getThemeVars();

  if (isLegalPage()) {
    content.innerHTML = `
      <h3 style="margin:0 0 8px; font-size:13px; color:${vars.sectionHeading};">Terms & Conditions found on this page</h3>
      ${formatLegalSummary()}
      <div style="font-size:11px; color:${vars.noteText}; background:${vars.noteBg}; border:1px solid ${vars.noteBorder}; padding:8px; border-radius:6px;">Note: Always read the full Terms & Conditions text on the website as final source.</div>
    `;
  } else {
    content.innerHTML = `
      <h3 style="margin:0 0 8px; font-size:13px; color:${vars.sectionHeading};">Form Analysis for this page</h3>
      ${formatFormSummary()}
      <div style="font-size:11px; color:${vars.noteText}; background:${vars.noteBg}; border:1px solid ${vars.noteBorder}; padding:8px; border-radius:6px;">Note: Check each form field and label manually before providing personal info.</div>
    `;
  }
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Check if this is a T&C page
    if (isLegalPage()) {
      // T&C page - floating panel will show legal summary
    } else {
      // Regular form analysis
      analyzePageForms();
      observeDOMChanges();
    }
  });
} else {
  if (isLegalPage()) {
    // T&C page - floating panel will show legal summary
  } else {
    analyzePageForms();
    observeDOMChanges();
  }
}

// Also analyze when page state changes (e.g., navigation within SPA)
window.addEventListener('load', () => {
  if (!isLegalPage()) {
    analyzePageForms();
  }
  initFloatingPopup();
});

// Ensure floating panel is always available for testing/real UX
function initFloatingPopup() {
  if (document.getElementById('fk-floating-panel')) return;

  const savedState = JSON.parse(localStorage.getItem('formKillerFloatingState') || '{}');
  const width = savedState.width || 420;
  const height = savedState.height || 600;
  const left = typeof savedState.left === 'number' ? savedState.left : 50;
  const top = typeof savedState.top === 'number' ? savedState.top : 50;

  const panel = document.createElement('div');
  panel.id = 'fk-floating-panel';
  panel.style.cssText = [
    'position: fixed',
    'z-index: 2147483647',
    'width: ' + width + 'px',
    'height: ' + height + 'px',
    'left: ' + left + 'px',
    'top: ' + top + 'px',
    'background: rgba(255, 255, 255, 0.03)',
    'backdrop-filter: blur(12px)',
    '-webkit-backdrop-filter: blur(12px)',
    'border: 1px solid rgba(255, 255, 255, 0.4)',
    'border-radius: 18px',
    'box-shadow: 0 20px 40px rgba(0,0,0,0.25), 0 0 20px rgba(255,255,255,0.1)',
    'display: flex',
    'flex-direction: column',
    'overflow: hidden',
    'padding-bottom: 15px',
    'transition: transform 0.25s ease, opacity 0.25s ease',
    'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
    'font-size: 13px'
  ].join('; ');
  panel.style.opacity = '0';
  panel.style.transform = 'translateY(-20px) scale(0.98)';
  setTimeout(() => {
    panel.style.opacity = '1';
    panel.style.transform = 'translateY(0) scale(1)';
  }, 30);

  panel.innerHTML = `
    <div id="fk-floating-header" style="background: linear-gradient(135deg,#667eea 0%,#764ba2 100%); color: white; padding: 12px; display: flex; justify-content: space-between; align-items: center; cursor: move; user-select: none; position: relative; border-bottom: 1px solid rgba(255,255,255,0.35); backdrop-filter: blur(8px);">
      <div>
        <div style="font-size: 20px; font-weight: 700; line-height: 1;">Shield Form Killer</div>
        <div style="font-size: 12px; opacity: 0.95;">Privacy First • v2.0</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button id="fk-floating-theme" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: rgba(255,255,255,0.3); color: #fff; font-size: 14px; cursor: pointer; transition: transform 0.15s ease, background 0.15s ease;">🌙</button>
        <button id="fk-floating-copy" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: rgba(255,255,255,0.3); color: #fff; font-size: 14px; cursor: pointer; transition: transform 0.15s ease, background 0.15s ease;">📋</button>
        <button id="fk-floating-close" style="width: 28px; height: 28px; border: none; border-radius: 50%; background: rgba(255,255,255,0.3); color: #fff; font-size: 16px; cursor: pointer; transition: transform 0.15s ease, background 0.15s ease;">×</button>
      </div>
    </div>
    <div id="fk-floating-content" style="flex: 1; overflow: auto; padding: 12px; background: transparent; color: #333; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);">
      <div id="fk-floating-dynamic" style="width:100%; height:100%;"></div>
    </div>
  `;

  document.body.appendChild(panel);

  const header = document.getElementById('fk-floating-header');
  const closeBtn = document.getElementById('fk-floating-close');
  const copyBtn = document.getElementById('fk-floating-copy');
  const themeBtn = document.getElementById('fk-floating-theme');

  // Initialize theme
  const savedTheme = localStorage.getItem('formKillerTheme') || 'light';
  if (savedTheme === 'dark') {
    panel.classList.add('fk-dark-theme');
    themeBtn.innerHTML = '☀️';
    themeBtn.title = 'Switch to light theme';
  } else {
    panel.classList.remove('fk-dark-theme');
    themeBtn.innerHTML = '🌙';
    themeBtn.title = 'Switch to dark theme';
  }

  applyThemeStyles();

  let dragging = false;
  let resizing = false;
  let resizeMode = '';
  let offsetX = 0;
  let offsetY = 0;
  let startWidth = 0;
  let startHeight = 0;
  let startX = 0;
  let startY = 0;

  closeBtn.addEventListener('click', () => {
    panel.style.display = 'none';
    const state = getFloatingState();
    state.closed = true;
    localStorage.setItem('formKillerFloatingState', JSON.stringify(state));
  });

  copyBtn.addEventListener('click', () => {
    const contentDiv = document.getElementById('fk-floating-dynamic');
    const textToCopy = contentDiv.innerText || contentDiv.textContent;
    navigator.clipboard.writeText(textToCopy).then(() => {
      // Show temporary feedback
      const originalText = copyBtn.innerHTML;
      copyBtn.innerHTML = '✓';
      copyBtn.style.background = 'rgba(76, 175, 80, 0.25)';
      setTimeout(() => {
        copyBtn.innerHTML = originalText;
        copyBtn.style.background = 'rgba(255,255,255,0.25)';
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  });

  themeBtn.addEventListener('click', () => {
    const panel = document.getElementById('fk-floating-panel');
    const isDark = panel.classList.contains('fk-dark-theme');

    if (isDark) {
      panel.classList.remove('fk-dark-theme');
      themeBtn.innerHTML = '🌙';
      themeBtn.title = 'Switch to dark theme';
      localStorage.setItem('formKillerTheme', 'light');
    } else {
      panel.classList.add('fk-dark-theme');
      themeBtn.innerHTML = '☀️';
      themeBtn.title = 'Switch to light theme';
      localStorage.setItem('formKillerTheme', 'dark');
    }

    applyThemeStyles();
    updateFloatingPanelContent();
  });

  function getFloatingState() {
    return {
      width: panel.offsetWidth,
      height: panel.offsetHeight,
      left: panel.offsetLeft,
      top: panel.offsetTop,
      closed: false
    };
  }

  header.addEventListener('mousedown', (e) => {
    dragging = true;
    offsetX = e.clientX - panel.offsetLeft;
    offsetY = e.clientY - panel.offsetTop;
    panel.style.userSelect = 'none';
  });

  // Invisible resize detection
  panel.addEventListener('mousemove', (e) => {
    const rect = panel.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const edgeThreshold = 10;

    if (x >= rect.width - edgeThreshold && y >= rect.height - edgeThreshold) {
      panel.style.cursor = 'se-resize';
    } else if (x >= rect.width - edgeThreshold) {
      panel.style.cursor = 'e-resize';
    } else if (y >= rect.height - edgeThreshold) {
      panel.style.cursor = 's-resize';
    } else {
      panel.style.cursor = 'default';
    }
  });

  panel.addEventListener('mousedown', (e) => {
    if (e.target === header || e.target.parentElement === header) return; // Don't resize if clicking header

    const rect = panel.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const edgeThreshold = 10;

    if (x >= rect.width - edgeThreshold && y >= rect.height - edgeThreshold) {
      resizing = true;
      resizeMode = 'corner';
      startWidth = panel.offsetWidth;
      startHeight = panel.offsetHeight;
      startX = e.clientX;
      startY = e.clientY;
    } else if (x >= rect.width - edgeThreshold) {
      resizing = true;
      resizeMode = 'right';
      startWidth = panel.offsetWidth;
      startX = e.clientX;
    } else if (y >= rect.height - edgeThreshold) {
      resizing = true;
      resizeMode = 'bottom';
      startHeight = panel.offsetHeight;
      startY = e.clientY;
    }
    e.stopPropagation();
  });

  window.addEventListener('mousemove', (e) => {
    if (dragging) {
      let x = e.clientX - offsetX;
      let y = e.clientY - offsetY;
      const maxX = window.innerWidth - panel.offsetWidth;
      const maxY = window.innerHeight - panel.offsetHeight;
      panel.style.left = Math.max(0, Math.min(maxX, x)) + 'px';
      panel.style.top = Math.max(0, Math.min(maxY, y)) + 'px';
    }
    if (resizing) {
      if (resizeMode === 'bottom') {
        const newH = Math.max(320, startHeight + (e.clientY - startY));
        panel.style.height = newH + 'px';
      } else if (resizeMode === 'right') {
        const newW = Math.max(340, startWidth + (e.clientX - startX));
        panel.style.width = newW + 'px';
      } else if (resizeMode === 'corner') {
        const newW = Math.max(340, startWidth + (e.clientX - startX));
        const newH = Math.max(320, startHeight + (e.clientY - startY));
        panel.style.width = newW + 'px';
        panel.style.height = newH + 'px';
      }
    }
  });

  window.addEventListener('mouseup', () => {
    if (dragging || resizing) {
      dragging = false;
      resizing = false;
      const state = getFloatingState();
      localStorage.setItem('formKillerFloatingState', JSON.stringify(state));
    }
  });

  const initialState = JSON.parse(localStorage.getItem('formKillerFloatingState') || '{}');
  if (initialState.closed) {
    panel.style.display = 'none';
  }

  panel.addEventListener('mousedown', (e) => {
    e.stopPropagation();
  });

  addFloatingToggleButton();
  updateFloatingPanelContent();
}

function addFloatingToggleButton() {
  if (document.getElementById('fk-floating-toggle')) return;

  const btn = document.createElement('button');
  btn.id = 'fk-floating-toggle';
  btn.innerHTML = '🔍 <span>Form Killer</span>';
  btn.style.cssText = [
    'position: fixed',
    'bottom: 20px',
    'right: 20px',
    'z-index: 2147483647',
    'padding: 8px 12px',
    'background: linear-gradient(135deg, rgba(255, 107, 107, 0.85), rgba(238, 90, 36, 0.85))',
    'color: #fff',
    'border: 2px solid rgba(255, 255, 255, 0.3)',
    'border-radius: 20px',
    'box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
    'cursor: move',
    'font-size: 11px',
    'font-weight: 600',
    'min-width: 100px',
    'display: flex',
    'align-items: center',
    'gap: 4px',
    'transition: all 0.3s ease',
    'user-select: none',
    'backdrop-filter: blur(8px)',
    'webkit-backdrop-filter: blur(8px)'
  ].join('; ');

  // Add hover effects
  btn.addEventListener('mouseenter', () => {
    btn.style.transform = 'scale(1.05)';
    btn.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.5), 0 0 0 2px rgba(255, 255, 255, 0.2)';
    btn.style.background = 'linear-gradient(135deg, rgba(255, 107, 107, 0.95), rgba(238, 90, 36, 0.95))';
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'scale(1)';
    btn.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)';
    btn.style.background = 'linear-gradient(135deg, rgba(255, 107, 107, 0.85), rgba(238, 90, 36, 0.85))';
  });

  // Load saved position
  const savedPos = JSON.parse(localStorage.getItem('formKillerTogglePos') || '{"bottom": 20, "right": 20}');
  btn.style.bottom = savedPos.bottom + 'px';
  btn.style.right = savedPos.right + 'px';

  // Dragging functionality
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  btn.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'SPAN') return; // Don't drag if clicking on text
    
    isDragging = true;
    dragOffsetX = e.clientX - btn.offsetLeft;
    dragOffsetY = e.clientY - btn.offsetTop;
    btn.style.cursor = 'grabbing';
    btn.style.transform = 'scale(1.1)';
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;

    let newX = e.clientX - dragOffsetX;
    let newY = e.clientY - dragOffsetY;

    // Keep button within viewport bounds
    const btnRect = btn.getBoundingClientRect();
    newX = Math.max(0, Math.min(window.innerWidth - btnRect.width, newX));
    newY = Math.max(0, Math.min(window.innerHeight - btnRect.height, newY));

    btn.style.left = newX + 'px';
    btn.style.right = 'auto';
    btn.style.top = newY + 'px';
    btn.style.bottom = 'auto';
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      btn.style.cursor = 'move';
      btn.style.transform = 'scale(1)';

      // Save position
      const btnRect = btn.getBoundingClientRect();
      const pos = {
        bottom: window.innerHeight - btnRect.bottom,
        right: window.innerWidth - btnRect.right
      };
      localStorage.setItem('formKillerTogglePos', JSON.stringify(pos));
    }
  });

  btn.addEventListener('click', (e) => {
    if (isDragging) return; // Don't toggle if we were dragging

    const panel = document.getElementById('fk-floating-panel');
    if (!panel) return;

    const span = btn.querySelector('span');
    if (panel.style.display === 'none') {
      panel.style.display = 'flex';
      span.textContent = 'Hide Panel';
      btn.style.background = 'linear-gradient(135deg, rgba(255, 107, 107, 0.85), rgba(238, 90, 36, 0.85))';
      const state = JSON.parse(localStorage.getItem('formKillerFloatingState') || '{}');
      state.closed = false;
      localStorage.setItem('formKillerFloatingState', JSON.stringify(state));
    } else {
      panel.style.display = 'none';
      span.textContent = 'Show Panel';
      btn.style.background = 'linear-gradient(135deg, rgba(78, 205, 196, 0.85), rgba(68, 160, 141, 0.85))';
      const state = JSON.parse(localStorage.getItem('formKillerFloatingState') || '{}');
      state.closed = true;
      localStorage.setItem('formKillerFloatingState', JSON.stringify(state));
    }
  });

  document.body.appendChild(btn);

  // Sync button state on load
  const state = JSON.parse(localStorage.getItem('formKillerFloatingState') || '{}');
  const span = btn.querySelector('span');
  if (state.closed) {
    span.textContent = 'Show Panel';
    btn.style.background = 'linear-gradient(135deg, rgba(78, 205, 196, 0.85), rgba(68, 160, 141, 0.85))';
  } else {
    span.textContent = 'Hide Panel';
    btn.style.background = 'linear-gradient(135deg, rgba(255, 107, 107, 0.85), rgba(238, 90, 36, 0.85))';
  }
}

