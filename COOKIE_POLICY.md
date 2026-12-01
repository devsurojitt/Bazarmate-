# Cookie Policy for BazarMate

**Last Updated: March 2026**

This Cookie Policy explains how **BazarMate** (the "App") utilizes browser storage technologies to provide an interactive and responsive user experience.

---

## 1. Does BazarMate Use Cookies?
**No. BazarMate does not write or use traditional HTTP cookies.**
We do not use tracking cookies, advertising cookies, behavioral cookies, or performance analytics cookies on your device.

## 2. Use of HTML5 Local Storage
To make the App responsive and preserve your layout state, we utilize HTML5 **Local Storage** (`localStorage`).

Unlike cookies, which are transmitted back and forth with every server request, Local Storage is a modern web standard that resides entirely inside your browser on your physical machine. This keeps the application incredibly fast, fully secure, and strictly private.

## 3. Storage Keys & Why We Use Them
BazarMate writes only the following keys to your browser's Local Storage. All of these are categorized as **Strictly Necessary** to deliver the exact utility features you request:

| Local Storage Key | Operational Purpose | Retention Class |
| :--- | :--- | :--- |
| `weight_price_calculator_items` | Retains your saved grocery logs and shopping totals in the Shopping Receipt Ledger so you can assemble a cumulative list. | Strictly Necessary |
| `weight_price_calculator_theme` | Remembers your visual preference (Light, Dark, or System mode) so the App doesn't cause screen flicker on next load. | Strictly Necessary |
| `weight_price_calculator_lang` | Remembers your interface language (English, Bengali, Hindi) so you don't have to change it every session. | Strictly Necessary |

## 4. Legal Compliance & Cookie Banner Exemption
Under privacy laws like the European Union's ePrivacy Directive (frequently referred to as the "EU Cookie Law") and the GDPR:
* Websites and apps are exempt from displaying intrusive "Cookie Consent Banners" if the storage mechanisms used are **strictly necessary** to deliver a service explicitly requested by the user.
* Because BazarMate only uses Local Storage to retain lists and configurations that you manually interact with, it is fully exempt from consent banners. This design choice keeps BazarMate fast, clean, and free from intrusive popups.

## 5. Managing Your Local Storage
You can manage, audit, or block Local Storage entries through your web browser's privacy options:
* **Manual Inspection:** Press `F12` or right-click to choose "Inspect", select the "Application" or "Storage" tab, and click "Local Storage" to view the exact keys.
* **Disabling Storage:** You can instruct your browser to refuse all local storage and cookies in your browser settings.
* *Note:* If you block Local Storage, BazarMate will still function inside your active tab, but all saved lists, language choices, and theme preferences will revert to defaults the moment you refresh or close the page.

---

*For additional information about how your privacy is protected, please read our companion [Privacy Policy](./PRIVACY_POLICY.md).*
