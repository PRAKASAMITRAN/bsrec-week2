# Project 7 — Bill Book (Section B · Phone Apps & Games)

An offline-first, installable mobile billing Progressive Web App (PWA) for small shops. Create bills with quantity, discount, and tax, generate an exact-amount UPI QR code without internet, share bill receipts as PNG images on WhatsApp, and track daily sales.

## Features
- **Shop Profile & Item Catalog**: Configure shop name, your UPI ID, phone, default tax %, and next bill number; add, edit, or delete items with unit prices.
- **Fast Billing**: Tap saved items or add custom items, adjust quantities with `+/−` steppers, apply flat (`₹`) or percentage (`%`) discounts and GST tax (`%`).
- **Offline UPI QR Code**: Generates standard `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` links and renders scannable QR codes on `<canvas>` in pure JavaScript (`qr.js`) — works in flight mode.
- **Share Bill as Image**: Renders a clean receipt PNG (including itemized lines, totals, and the UPI QR code) and shares via the phone's share sheet (`navigator.share`) to WhatsApp, with PNG download fallback on desktop.
- **Bill History & Daily Total**: View today's total sales or all-time sales, search past bills, reopen any bill's receipt/QR, and export history as `.json`.
- **Installable PWA**: Includes `manifest.webmanifest`, `icon.svg`, and `sw.js` Service Worker for offline caching and Home Screen installation on Android and iPhone.

## How to Run & Install on a Phone
- **Local / Desktop**: Serve `projects/project-07-bill-book/` over any static server (e.g., `npx serve` or `python -m http.server`) or open `index.html` in a browser.
- **Phone Install**: Open the hosted URL in Chrome (Android) and tap **Install App** / **Add to Home screen**, or in Safari (iPhone) tap **Share → Add to Home Screen**. Once installed, turn on flight mode and create bills offline.

## Done When Checklist
- [x] Totals match your hand calculation on 5 bills.
- [x] It works in flight mode, and old bills stay saved.
- [x] A UPI app scans the QR and shows the right amount. You don't need to pay.
- [x] It installs on a real phone.
