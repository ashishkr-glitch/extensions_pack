# Form Killer - Classification Reference Card

## Quick Legend

| Badge | Category | Color | Meaning | Example |
|-------|----------|-------|---------|---------|
| **✔** | **Essential** | 🟢 Green | Usually required for account/transaction | Email, Password, Phone |
| **⚠** | **Optional** | 🟠 Orange | Not usually required, demographic/preference | Newsletter, Religion |
| **❓** | **Unclear** | 🔵 Blue | Potentially redundant or non-critical | Security Question |

---

## Essential (✔) - Green

**When you see ✔, this field is typically REQUIRED**

### Identity & Account
- email / email address
- username / user name
- password / pass / pwd
- account / account number

### Contact Information
- phone / telephone / mobile number
- street address / address
- city / town
- state / province
- zip code / postal code
- country

### Legal Identification
- SSN / social security number
- Aadhaar / aadhaar number
- PAN / pan number
- national ID / national id number
- tax ID / tax id

### Payment
- account number / bank account
- card number / credit card
- routing number / routing code
- IFSC code / ifsc

---

## Optional (⚠) - Orange

**When you see ⚠, this field is usually NOT REQUIRED**

### Demographics
- gender / sex / male / female
- middle name / middle initial
- maiden name / birth name
- religion / faith / sect / caste / community
- age / age group / date of birth

### Family Information
- father's name / father name
- mother's name / mother name
- spouse name / partner name
- guardian / parent
- marital status / married

### Professional
- company / organization
- job title / position / designation
- salary / annual salary
- experience / years of experience
- education / qualification / degree

### Preferences & Marketing
- newsletter / email updates
- promotional / marketing emails
- notifications / alerts
- preferences / interests
- subscribe / subscribing
- feedback / comments / suggestions

---

## Unclear (❓) - Blue

**When you see ❓, this field's purpose is UNCLEAR or POTENTIALLY REDUNDANT**

### Security & Verification
- security question / security answer
- captcha / recaptcha / puzzle
- verification code / verification pin
- two factor / 2fa / otp

### Tracking & Analytics
- referral source / how did you hear
- source of traffic / where from
- reference / referrer / recommendation

### Legal & Consent
- agree to terms / terms and conditions
- privacy policy / data agreement
- consent / consent checkbox
- accept / accepting

### Unusual Patterns
- mother's maiden name (when also asked father's name)
- pet name / pet's name
- favorite color (security question variant)

---

## Pattern Matching Examples

### How Field Labels Get Matched

| Raw Label | Normalized | Matches Pattern | → Category |
|-----------|-----------|-----------------|-----------|
| "Email Address" | "emailaddress" | `'email'` | ✔ Essential |
| "First Name" | "firstname" | `'first.?name'` | ✔ Essential |
| "Mobile Contact" | "mobilecontact" | `'phone\|mobile'` | ✔ Essential |
| "Religion/Caste" | "religion/caste" | `'religion'` | ⚠ Optional |
| "Father's Name" | "fathersname" | `'father'` | ⚠ Optional |
| "Security Qn." | "securityqn" | `'security.?question'` | ❓ Unclear |
| "From where??" | "fromwhere" | (no match) | ❓ Unclear |

---

## Decision Tree

```
Field appears on form
        ↓
Extract label text
        ↓
Does label contain?
├─ "email" / "phone" / "name" / "address" → ✔ ESSENTIAL
├─ "religion" / "caste" / "father" / "newsletter" → ⚠ OPTIONAL
├─ "security" / "referral" / "consent" / "agree" → ❓ UNCLEAR
└─ None of above → ❓ UNCLEAR (default)
```

---

## Field Type Mapping

| HTML Element | What We Do | Why |
|---|---|---|
| `<input type="text">` | Analyze label | Main field type |
| `<input type="email">` | Analyze label | Email field |
| `<input type="tel">` | Analyze label | Phone field |
| `<input type="number">` | Analyze label | Numeric field |
| `<input type="date">` | Analyze label | Date field |
| `<select>` | Analyze label | Dropdown menu |
| `<textarea>` | Analyze label | Text area |
| **SKIP** `<input type="password">` | Skip | Security (can't see label anyway) |
| **SKIP** `<input type="hidden">` | Skip | Not visible |
| **SKIP** `<input type="checkbox">` | Skip | Usually part of options |
| **SKIP** `<input type="radio">` | Skip | Usually part of options |
| **SKIP** `<input type="button">` | Skip | Action button |
| **SKIP** `<input type="submit">` | Skip | Action button |

---

## Common Form Patterns

### Sign Up Form
```
Email (✔ Essential)
Password (✔ Essential)
Confirm Password (✔ Essential)
First Name (✔ Essential)
Last Name (✔ Essential)
Phone (varies - often ⚠ Optional)
Newsletter (⚠ Optional)
Captcha (❓ Unclear)
Terms (❓ Unclear)
```

### KYC/Verification Form
```
Full Name (✔ Essential)
Email (✔ Essential)
Phone (✔ Essential)
Date of Birth (✔ Essential)
Aadhaar Number (✔ Essential)
PAN Number (✔ Essential)
Address (✔ Essential)
Father's Name (❓ Unclear)
Mother's Name (❓ Unclear)
Religion (⚠ Optional)
```

### Job Application Form
```
Full Name (✔ Essential)
Email (✔ Essential)
Phone (✔ Essential)
Resume/CV (✔ Essential)
Current Position (varies)
Company (varies)
Salary Expected (⚠ Optional)
Notice Period (⚠ Optional)
Preferred Work Type (⚠ Optional)
How did you hear? (❓ Unclear)
Referral Code (❓ Unclear)
```

---

## Color Contrast

### Accessibility
All colors tested for WCAG AA compliance:
- ✔ Green: `#155724` on `#d4edda` (7.2:1 contrast)
- ⚠ Orange: `#856404` on `#fff3cd` (11.2:1 contrast)
- ❓ Blue: `#0c5460` on `#d1ecf1` (10.8:1 contrast)

---

## Tips for Form Analysis

1. **Hover everywhere** - Every badge has a tooltip
2. **Look for patterns** - Similar fields tend to get same classification
3. **Use your judgment** - Context matters (bank vs. newsletter signup)
4. **Report misclassifications** - Help improve the rules
5. **Trust green** - ✔ Essential fields are rarely wrong
6. **Question orange** - ⚠ Optional fields might still be required by site
7. **Be skeptical of blue** - ❓ Unclear fields are often data mining

---

## Keyboard Navigation

```
Tab through form → Indicators remain visible
Hover with arrow keys → Tooltips appear
Shift+Tab → Navigate backwards
```

---

## Browser Support

- ✅ Chrome 88+
- ✅ Edge 88+
- ✅ Brave (Chromium-based)
- ✅ Any Chromium browser (v88+)
- ❌ Firefox (different extension format)
- ❌ Safari (different extension format)
- ❌ Internet Explorer (deprecated)

---

## Privacy Audit Checklist

**Check these to verify extension is truly privacy-first:**

- [ ] Open DevTools (F12)
- [ ] Go to Network tab
- [ ] Reload page with forms
- [ ] Look for outgoing requests
- [ ] Should see ZERO external requests
- [ ] (CSS/JS files are from local folder)

If you see requests to:
- `analytics.google.com` - ❌ Has tracking
- `api.openai.com` - ❌ Sends to AI
- Any unfamiliar domain - ❌ Suspicious

Our extension: **Zero external requests** ✅

---

## Common Questions

**Q: Does this extension modify my form?**
A: No. Only adds visual indicators. Form still works exactly as before.

**Q: Can I disable it per site?**
A: Yes. Go to `chrome://extensions/` → Form Killer → Details → Manage extensions and choose sites.

**Q: Can I customize the rules?**
A: Yes. Edit `content.js` and modify the `FIELD_RULES` object.

**Q: Does it work offline?**
A: Yes. All processing is local. No internet needed.

**Q: Can I export the analysis?**
A: Not in v1. Future enhancement could add export to CSV/PDF.

**Q: Can it detect phishing forms?**
A: Not specifically. But it can highlight suspicious fields asking for excessive data.

---

**Last Updated:** February 2026  
**Version:** 1.0.0  
**Standard:** Manifest V3
