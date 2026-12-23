# Prompts Log — Project 7: Bill Book

1. **Plan & Clarify**
   > "Build Project 7 (Bill Book) from Section B of the Week 2 syllabus. Make it an offline-first mobile Progressive Web App (installable on Android and iPhone) with a shop profile, saved item list with prices, bills with quantity, discount, and tax, an offline UPI QR code for the exact total, receipt image sharing for WhatsApp, and bill history with daily sales totals."

2. **Build Pure-JS Offline QR Encoder**
   > "Create `qr.js` implementing ISO/IEC 18004 QR Code generation (Byte mode, Error Correction Level M, Reed-Solomon ECC, all 8 mask patterns) with zero external APIs or CDNs so UPI QR codes generate in flight mode."

3. **Build Billing UI, Receipt PNG & Service Worker**
   > "Create `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `icon.svg`, and `sw.js` with 4 mobile tabs (New Bill, History, Items, Shop), `localStorage` persistence, harmless sample shop/item/bill data, an offscreen canvas receipt PNG renderer with the embedded UPI QR, and Web Share API image sharing for WhatsApp."

4. **Verify Billing Math, QR & Offline Caching**
   > "Verify totals across 5 sample bills with quantities, flat/percentage discounts, and GST tax; verify UPI URI formatting and QR matrix generation; and confirm all DOM IDs and syntax checks pass."
