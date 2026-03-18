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
  // Find all form inputs
  const formFields = document.querySelectorAll(
    'input:not([type="password"]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), ' +
    'select, ' +
    'textarea'
  );

  formFields.forEach(field => {
    // Skip if field is not visible
    if (!isVisible(field)) return;
    
    attachIndicator(field);
  });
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

/**
 * Create and display T&C summary panel
 */
function displayTCsummary() {
  if (document.getElementById('fk-tc-summary')) return; // Already exists

  const summary = summarizeLegalPage();
  if (Object.keys(summary).length === 0) {
    // No important sections found, create generic message
    createGenericTCSummary();
    return;
  }

  // Create panel
  const panel = document.createElement('div');
  panel.id = 'fk-tc-summary';
  panel.className = 'fk-tc-panel';

  let html = `
    <div class="fk-tc-header">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 24px;">📋</span>
        <div>
          <h2 style="margin: 0;">Terms & Conditions Summary</h2>
          <p style="margin: 0; font-size: 11px; opacity: 0.7;">Key points extracted from this page</p>
        </div>
      </div>
      <button class="fk-tc-close" onclick="this.closest('#fk-tc-summary').remove()">✕</button>
    </div>
    <div class="fk-tc-content">
  `;

  Object.entries(summary).forEach(([label, points]) => {
    html += `
      <div class="fk-tc-section">
        <h3>${label}</h3>
        <ul>
    `;
    points.slice(0, 3).forEach(point => {
      html += `<li>${point}</li>`;
    });
    html += `
        </ul>
      </div>
    `;
  });

  html += `
    </div>
    <div class="fk-tc-footer">
      <p>⚠️ This is a summary. Always read the full document before agreeing.</p>
    </div>
  `;

  panel.innerHTML = html;
  document.body.insertBefore(panel, document.body.firstChild);
}

/**
 * If no specific sections found, show generic T&C analysis
 */
function createGenericTCSummary() {
  const panel = document.createElement('div');
  panel.id = 'fk-tc-summary';
  panel.className = 'fk-tc-panel';

  const fullText = extractMainContent();
  const wordCount = fullText.split(/\s+/).length;
  const sections = fullText.split(/\n\n+/).filter(s => s.trim().length > 50);

  panel.innerHTML = `
    <div class="fk-tc-header">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 24px;">📄</span>
        <div>
          <h2 style="margin: 0;">Page Analysis</h2>
          <p style="margin: 0; font-size: 11px; opacity: 0.7;">This page structure</p>
        </div>
      </div>
      <button class="fk-tc-close" onclick="this.closest('#fk-tc-summary').remove()">✕</button>
    </div>
    <div class="fk-tc-content">
      <div class="fk-tc-section">
        <h3>📊 Page Statistics</h3>
        <ul>
          <li><strong>Total words:</strong> ${wordCount.toLocaleString()}</li>
          <li><strong>Main sections:</strong> ${sections.length}</li>
          <li><strong>Reading time:</strong> ~${Math.ceil(wordCount / 200)} minutes</li>
        </ul>
      </div>
      <div class="fk-tc-section">
        <h3>💡 Tips to Read This Page</h3>
        <ul>
          <li>Look for "Limitation of Liability" - protects the company</li>
          <li>Check "Data & Privacy" section - how your info is used</li>
          <li>Find "Termination" clause - how they can disable your account</li>
          <li>Search "User Conduct" - what you're not allowed to do</li>
          <li>Review "Third-Party" content - who else can see your data</li>
        </ul>
      </div>
    </div>
    <div class="fk-tc-footer">
      <p>⚠️ Terms pages are long by design. Take time to understand key sections.</p>
    </div>
  `;

  document.body.insertBefore(panel, document.body.firstChild);
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Check if this is a T&C page
    if (isLegalPage()) {
      displayTCsummary();
    } else {
      // Regular form analysis
      analyzePageForms();
      observeDOMChanges();
    }
  });
} else {
  if (isLegalPage()) {
    displayTCsummary();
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
});
