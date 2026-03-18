# T&C Summarizer Feature - Complete Guide

## What is This New Feature?

**Problem:** Terms & Conditions and Privacy Policy pages are usually **1000+ words long** and people don't read them, leading to unexpected data collection, surprise charges, or account terminations.

**Solution:** Form Killer now automatically detects T&C/Privacy pages and extracts the **most important clauses** you NEED to know, displayed as **bullet points** in a side panel.

---

## How It Works

### Automatic Detection
When you visit:
- `/terms` or `/terms-and-conditions`
- `/privacy` or `/privacy-policy`
- Any page with title containing "Terms", "Privacy", "Legal", etc.

The extension automatically activates T&C summarizer mode.

### Automatic Extraction
Searches the page for important keywords:
- **Liability** - What the company is NOT responsible for
- **Warranty** - What they guarantee (usually "NONE")
- **Data Collection** - What personal info they gather
- **Data Sharing** - Who else can see your data
- **Termination** - How they can delete your account
- **Payment/Fees** - Hidden charges or subscription terms
- **User Conduct** - What you're not allowed to do
- **IP Rights** - Copyright and patent stuff
- **Jurisdiction** - Which country's laws apply
- **Security** - How they protect your data

### Display Format
A **side panel appears on the right** showing:
- 📋 Title "Terms & Conditions Summary"
- ⚠️ Important sections found
- 📊 Page statistics (word count, reading time)
- 💡 Tips for what to look for
- ⚖️ Warning to always read full document

---

## What You See on Screen

### When a T&C Page is Detected

```
┌─ Your Browser ─────────────────────────────────────┬─ Form Killer Summary ─┐
│                                                     │                       │
│  GitHub Terms of Service                           │  📋 Summary           │ 
│  (Main page content here)                          │  ✕                    │
│                                                     │                       │
│  ..........................................          │  ⚠️ LIABILITY LIMITS   │
│  ..........................................          │  Our service provided│
│  ..........................................          │  "as is" without...  │
│                                                     │                       │
│                                                     │  ©️ INTELLECTUAL...   │
│                                                     │  All content remains │
│                                                     │  our property...     │
│                                                     │                       │
│                                                     │  🔐 DATA COLLECTION   │
│                                                     │  We collect your...  │
│                                                     │                       │
│                                                     │  ⚖️ JURISDICTION      │
│                                                     │  These terms governed │
│                                                     │  by California law... │
│                                                     │                       │
│                                                     │  ⚠️ See full doc...   │
└─────────────────────────────────────────────────────┴───────────────────────┘
```

### Five Key Sections Extracted

| Icon | Section | Why It Matters | Example |
|------|---------|---|---|
| ⚠️ | LIABILITY LIMITS | Company can't be sued for damage | "Not liable for data loss" |
| 🔐 | DATA COLLECTION | What personal info they gather | "Email, IP address, cookies" |
| 👥 | DATA SHARING | Who else sees your data | "Third-party analytics services" |
| 🛑 | TERMINATION | How they can delete your account | "Ban without notice for violations" |
| ⚖️ | JURISDICTION | Which country's laws apply | "Governed by California law" |

---

## Examples: What Gets Highlighted

### On GitHub Terms
```
⚠️ LIABILITY LIMITS
- GitHub and its suppliers make no warranties
- Not liable for indirect or consequential damages
- Maximum liability limited to amount paid

©️ INTELLECTUAL PROPERTY  
- All content on GitHub belongs to GitHub
- You grant GitHub license to use your content
- Trademarks and logos protected

🔐 DATA COLLECTION
- Collects authentication info, usage analytics
- Stores IP addresses and browser details
- Uses cookies and tracking pixels

🛑 TERMINATION RULES
- Violating terms can result in account suspension
- Illegal content results in immediate removal
- Takes effect immediately without notice
```

### On Google Privacy Policy
```
🔐 DATA COLLECTION
- Name, email, phone number
- Location, device ID, cookies
- Search history, viewing patterns
- Calendar, contacts, Drive files

👥 DATA SHARING  
- With service providers (YouTube, Analytics)
- With law enforcement when required
- During company acquisition/merger
- For legal claims and disputes

💰 PAYMENT & FEES
- Free services may change to paid
- In-app purchases charged immediately
- No refunds for purchased content

🍪 COOKIES
- Persistent cookies track user behavior
- Cross-site tracking enabled
- Cannot opt-out of certain cookies
```

---

## How to Read the Summary

### The Green Path (Safe)
Look for:
- "We don't sell your data" ✓
- "Unencrypted data storage" (bad) ✗
- "User's data is private" ✓
- "No third-party access" ✓

### The Red Flags (Dangerous)
Watch for:
- 🚨 "We can change these terms anytime" = They can suddenly monetize
- 🚨 "Data shared with partners" = Ads/marketing companies see everything
- 🚨 "Maximum liability = $0" = Can't sue for breach
- 🚨 "Account terminated without notice" = Can lose access instantly
- 🚨 "Cookies cannot be disabled" = Tracking is mandatory

### The Yellow Flags (Neutral)
These are normal:
- "Location data used for services" (reasonable)
- "IP address logged" (standard)
- "Account recovery requires verification" (necessary)

---

## Step-by-Step Example: Reading GitHub T&C

### What Extension Shows
```
⚠️ LIABILITY LIMITS
GitHub not liable for indirect damages or data loss

📝 MODIFICATIONS
GitHub can change terms with 30 days notice

🛑 TERMINATION
Illegal content = immediate account suspension

👥 DATA SHARING
Shared with subsidiaries and service providers

⚖️ JURISDICTION
US law applies, San Francisco courts have jurisdiction
```

### What You Should Do
1. ✓ Notice: "We can change terms with notice" = **ACCEPTABLE**
2. ✓ Notice: "Liability limited but clear terms" = **NORMAL**
3. ⚠️ Warning: "Illegal content banned" = **EXPECTED, GET INFORMED**
4. ✓ Check: "Data shared with Google" = **UNDERSTAND: Google sees your code**
5. ✓ Know: "California law" = **IF disputed, lawsuit in California only**

---

## Real-World Scenarios

### Scenario 1: Finding Hidden Charges
**Page:** Spotify T&C Summary
```
💰 PAYMENT & FEES
- Subscription renews automatically 
- Can cancel anytime in account settings
- Free trial converts to paid automatically
- Price increases after 3 years (check email)
```
**Action:** Set reminder to check price next year, enable email notifications

---

### Scenario 2: Discovering Data Selling
**Page:** Facebook/Meta Privacy Policy
```
👥 DATA SHARING
- Shared with business partners globally
- Advertisers receive targeting data
- Data brokers can request your info
- Law enforcement gets data without warrant
```
**Action:** Review privacy settings, disable personalization, consider limiting activity

---

### Scenario 3: Understanding Account Deletion Policy
**Page:** Instagram T&C Summary
```
🗑️ DATA DELETION
- Account deletion takes 30 days to process
- Some data retained for legal compliance
- Photos remain in followers' devices
- Archived messages may be recoverable
```
**Action:** If deleting account, use backup tools first

---

## What the Summary Does NOT Include

- The extension doesn't read "very behind the scenes" terms
- Doesn't fetch external data or API documentation
- Doesn't rate the service as "good" or "bad"
- Doesn't make legal judgments
- Doesn't guarantee finding ALL important clauses
- **ALWAYS read the full document yourself before agreeing**

---

## How to Close the Summary Panel

Click the **✕** button in top-right corner of the panel, or:
- Press **Escape** key (might be implemented in future)
- Navigate away from the page
- Panel remembers your choice temporarily

---

## Tips for Using This Feature

### ✅ DO's
- ✓ Use this as **starting point**, not final authority
- ✓ Read the full document for anything important
- ✓ Take notes on worrying clauses
- ✓ Compare with competitors' T&C
- ✓ Use browser's find feature (Ctrl+F) to search within T&C

### ❌ DON'Ts
- ✗ Don't accept based solely on this summary
- ✗ Don't ignore sections the extension misses
- ✗ Don't assume meaning is same as legal interpretation
- ✗ Don't skip reading entirely even with summary

---

## Common Questions

### Q: Will this prevent me from getting hacked?
A: No. This shows what the company DOES with your data, not how secure they are.

### Q: Can I trust this summary?
A: It's a starting point. Always read the full legal document. This just highlights key sections.

### Q: Does this work offline?
A: Yes. All processing is local.

### Q: Can companies block this extension from working?
A: Unlikely. They can't prevent you from reading their own website.

### Q: Why isn't everything highlighted?
A: Pages are long and we extract most important clauses. Use browser search (Ctrl+F) to find specific terms.

---

## What Gets Extracted: Complete Keyword List

### Data & Privacy Keywords
- personal data, personal information, collect, gather, tracking
- cookie, pixel, analytics, google analytics
- share, disclose, third party, partner
- delete, retention period, data retention

### Legal Keywords  
- liability, warrant, guarantee, indemnif
- intellectual property, copyright, patent, trademark
- modification, change, reserve right
- termination, suspension, disable

### Financial Keywords
- payment, billing, subscription, fee
- charge, purchase, refund, price increase

### Security Keywords
- encrypt, secure, password, access control
- breach, vulnerability, security incident

### User Conduct Keywords
- prohibited, illegal, abuse, harassment
- violation, abuse, misuse, unauthorized

---

## Future Enhancements (Planned)

- [ ] Comparison: Show how site A's T&C differs from site B
- [ ] Risk Score: Rate T&C as high/medium/low risk
- [ ] Translation: Summarize in simpler language
- [ ] Export: Save summary as PDF
- [ ] Legal Analysis: Flag potentially unfair clauses
- [ ] Video Content: Summarize T&C from YouTube videos

---

## Why This Matters

### The Problem
- Average T&C: **5,000 words** (20+ minute read)
- Average person reads: **0 words** (doesn't read at all)
- Result: **Unexpected data collection, charges, and deletion**

### The Solution
- Extension time: **5 seconds** to show summary
- You understand: **Key points** immediately  
- Better decisions: **Know what you're agreeing to**

---

## Support & Feedback

If the summary misses important clauses on a specific site:
1. Note the missing clause
2. The extension can be updated with new keyword patterns
3. Report with URL and missing clause details

---

## Version Info

- **Feature Added:** Version 2.0.0 (February 2026)
- **Status:** Production Ready
- **Supported Browsers:** Chrome 88+, Edge 88+, Brave
- **Data Required:** None (all processing local)
- **External Services:** None

---

**Remember:** This extension helps you understand the rules BEFORE you agree to them. Always read important T&C documents in full! 📖✨
