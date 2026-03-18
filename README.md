# Form Killer - Privacy-First Chrome Extension

A lightweight, rule-based Chrome extension (Manifest V3) that **analyzes online forms** and **summarizes Terms & Conditions pages**. Understand what data companies are collecting and what you're actually agreeing to.

**No APIs. No tracking. No AI. No backend. 100% client-side.**

## Two-in-One Features

### 1️⃣ Form Field Analyzer
Classifies each form field as Essential, Optional, or Unclear with inline indicators and tooltips.

### 2️⃣ Terms & Conditions Summarizer  
Automatically detects and summarizes Privacy Policies and Terms pages, extracting key clauses like:
- Liability limitations
- Data collection practices
- Data sharing with third parties
- Account termination rules
- Jurisdiction and dispute handling

## How It Works

### Form Feature
1. **Detect** form fields on any webpage
2. **Extract** human-readable labels
3. **Match** against keyword patterns
4. **Classify** as essential/optional/unclear
5. **Display** colored inline indicators

### T&C Feature
1. **Detect** Terms, Privacy, and Legal pages
2. **Extract** page content (removing nav/footer)
3. **Identify** important clauses and sections
4. **Summarize** key points as bullet lists
5. **Display** in a side panel with explanations

## Project Structure

```
form_killer/
├── manifest.json           # Extension configuration (Manifest V3)
├── content.js              # Main analysis & detection logic
├── popup/
│   ├── popup.html          # Popup window UI
│   └── popup.css           # Popup styles
├── styles/
│   └── indicator.css       # Indicator styling & tooltips
├── images/
│   ├── icon16.png          # Extension icon (16x16)
│   ├── icon48.png          # Extension icon (48x48)
│   └── icon128.png         # Extension icon (128x128)
└── README.md               # This file
```

## Installation

### For Development

1. Clone or download this repository
2. Open Chrome and go to: `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `form_killer` folder
6. The extension will appear in your extension list

### To Use
- Open any webpage with a form
- Colored indicators appear automatically next to form fields
- Hover over indicators to see explanations
- No setup, login, or configuration required

## Code Explanation

### content.js - The Brain

**Key Functions:**

1. **`classifyField(fieldElement)`**
   - Takes a form field element
   - Extracts the label text
   - Matches against `FIELD_RULES`
   - Returns category (essential/optional/unclear) and confidence

2. **`getFieldLabel(fieldElement)`**
   - Extracts human-readable label
   - Uses priority order: label → placeholder → aria-label → name → id
   - Returns normalized text or null

3. **`attachIndicator(fieldElement)`**
   - Creates colored span with icon
   - Inserts it next to the field
   - Adds tooltip with explanation

4. **`analyzePageForms()`**
   - Queries all form fields on page
   - Filters out invisible elements
   - Calls `attachIndicator()` for each field

5. **`observeDOMChanges()`**
   - Uses `MutationObserver` to watch for new forms
   - Re-analyzes when new fields are added
   - Debounced to avoid excessive processing

### Classification Rules

Rules are stored in `FIELD_RULES` object with three categories. Each category has an array of regex patterns. The extension:
1. Normalizes the field label (lowercase, remove special chars)
2. Tests against each pattern
3. Returns the first matching category

**Example matching:**
- "Email Address" → matches `'email'` pattern → **essential**
- "Religion" → matches `'religion'` pattern → **optional**
- "Security Question" → matches `'security.?question'` pattern → **unclear**

## Privacy & Security

**What this extension DOES:**
- Analyzes form field text locally in your browser
- Stores field classifications in memory only (no persistence)
- Generates visual indicators based on classification

**What this extension DOES NOT:**
- ✗ Modify form data or values
- ✗ Block or intercept form submission
- ✗ Send data to any server
- ✗ Make any API calls
- ✗ Collect or store user data
- ✗ Use tracking or analytics
- ✗ Read actual form values being entered
- ✗ Require any login or account

**No Dependencies:**
- No external libraries
- No background services
- No cloud APIs
- No data persistence (except memory)

## Performance

- **Execution time**: ~5-50ms per page (depending on form complexity)
- **Memory overhead**: ~100-200KB
- **No impact on form functionality**

## Limitations (By Design)

1. **Classification is rule-based, not AI**
   - Cannot understand context-specific meanings
   - Works best for common field patterns
   - May misclassify unusual or regional terminology

2. **Label extraction depends on HTML quality**
   - Works best when labels are properly associated
   - May fail on poorly-structured forms

3. **No multilingual support** (v1)
   - Rules optimized for English
   - Can be extended for other languages

4. **No country-specific legal mapping**
   - Rules are general, not jurisdiction-specific

## Future Enhancements (Not Implemented)

- [ ] Multiple language support
- [ ] Country-specific rules
- [ ] User feedback mechanism
- [ ] Custom rule editor
- [ ] Export form analysis as CSV/PDF
- [ ] Better detection for form sections/groups
- [ ] Settings panel for rule customization

## Testing

### Manual Testing Steps

1. **Email signup form:**
   - email → ✔ essential
   - password → ✔ essential
   - newsletter → ⚠ optional

2. **KYC/verification form:**
   - aadhaar → ✔ essential
   - pan → ✔ essential
   - father's name → ❓ unclear

3. **Job application:**
   - name, email → ✔ essential
   - experience, salary expectations → ⚠ optional
   - referral source → ❓ unclear

## Contributing

This is a working prototype. To extend it:

1. **Add more rules** in `FIELD_RULES` object
2. **Improve label extraction** in `getFieldLabel()`
3. **Enhance UI** in popup or styles
4. **Add language support** by creating localized rule arrays

## License

Open source - use, modify, and distribute freely.

## Disclaimer

This extension provides **informational indicators only**. Actual field requirements depend on the specific website's business logic. Always review privacy policies and terms when submitting forms.

---

Built with ❤ for privacy-conscious users.
