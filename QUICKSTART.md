# Quick Start Guide - Form Killer

## Installation in Chrome

### Step 1: Open Chrome Extensions Page
1. Open Google Chrome
2. Click the three dots menu (top-right) → **Extensions** → **Manage extensions**
   - OR go directly to: `chrome://extensions/`

### Step 2: Enable Developer Mode
- Toggle **Developer mode** (top-right corner)

### Step 3: Load the Extension
1. Click **Load unpacked**
2. Navigate to: `C:\Users\Ashish Kumar\OneDrive\Desktop\form_killer`
3. Select the folder and click **Select Folder**

✓ **Done!** The extension is now installed and active.

---

## Testing the Extension

### Test Sites (Forms with various field types)

1. **GitHub Sign Up**
   - URL: https://github.com/join
   - Expected: email → ✔, username → ✔, password → ✔, (optional fields) → ⚠

2. **Google Account Creation**
   - URL: https://accounts.google.com/lifecycle/steps_signup
   - Expected: name → ✔, email → ✔, phone (optional) → ⚠

3. **LinkedIn Sign Up**
   - URL: https://www.linkedin.com/register
   - Expected: email → ✔, password → ✔, first/last name → ✔

4. **Any Contact Form**
   - Most sites have a "Contact Us" form
   - Look for: name → ✔, email → ✔, message → depends on context

### Verification Checklist
- [ ] Indicators appear automatically (no clicking needed)
- [ ] Green (✔) indicators for essential fields
- [ ] Orange (⚠) for optional fields
- [ ] Blue (❓) for unclear fields
- [ ] Hover shows tooltip with explanation
- [ ] Indicators don't break form layout
- [ ] Forms submit normally (no interference)

---

## Troubleshooting

### Extension Not Appearing
- **Fix 1:** Reload the page (hard refresh: Ctrl+Shift+R)
- **Fix 2:** Check extension is enabled in `chrome://extensions/`
- **Fix 3:** Check browser console (F12 → Console) for errors

### Indicators Not Showing
- Some forms might use non-standard HTML
- Try different forms to verify extension is working
- Indicators should appear within 1 second of page load

### Extension Keeps Disabling
- Chrome may disable unsigned extensions after restart
- Keep the folder in original location: `C:\Users\Ashish Kumar\OneDrive\Desktop\form_killer`
- For permanent installation, submit to Chrome Web Store (future)

### Form Doesn't Work After Installing
- This extension is **non-intrusive** - it should not affect form functionality at all
- If a form breaks, please report with the URL

---

## Understanding the Classification

### Essential (✔) - Green
**Should always be filled:**
- Account identifier: email, username, account number
- Authentication: password
- Contact: phone, mobile number
- Identity: name, address, id number
- Payment: bank account, card number

### Optional (⚠) - Orange
**Usually not required:**
- Demographics: religion, caste, gender
- Family: father's name, mother's name
- Professional: job title, company, salary
- Marketing: newsletter signup, preferences
- Feedback: comments, suggestions

### Unclear (❓) - Blue
**Unclear purpose or potentially redundant:**
- Security: security questions
- Verification: captcha, verification codes
- Tracking: source of traffic, referral link
- Legal: consent checkboxes (unclear if mandatory)

---

## How the Extension Works (15 Second Overview)

1. **Detect** → Finds all form fields on the page
2. **Extract** → Gets the field label from HTML
3. **Match** → Compares label against 70+ keyword patterns
4. **Classify** → Returns essential/optional/unclear
5. **Display** → Shows colored indicator next to field
6. **Watch** → Monitors for new forms and re-analyzes

**No AI. No APIs. Pure rule matching.**

---

## More Information

- Full documentation: See [README.md](README.md)
- Code walkthrough: See inline comments in [content.js](../content.js)
- Architecture: See [manifest.json](../manifest.json)

---

## Support

If you encounter issues:
1. Check the Console (F12 → Console tab)
2. Verify extension is loaded in `chrome://extensions/`
3. Try on different websites
4. Hard refresh the page (Ctrl+Shift+R)

Enjoy analyzing forms with confidence! 🎉
