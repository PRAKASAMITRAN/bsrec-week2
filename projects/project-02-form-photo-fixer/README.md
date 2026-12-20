# Project 2 — Form Photo Fixer (Section A · Web Tools)

An offline browser tool to crop, align, and compress passport photos and signatures to exact exam & job application form requirements. Zero uploads, zero external dependencies.

## Features
- **Photo & Signature uploads** (plus a built-in **Load Harmless Sample** generator).
- **4 Built-in Real Form Presets**:
  1. **UPSC CSE — Passport Photo**: 3.5 × 4.5 cm (200 DPI), 20–300 KB
  2. **SSC CGL — Photo**: 3.5 × 4.5 cm (200 DPI), 20–50 KB
  3. **NTA NEET UG — Passport Photo**: 3.5 × 4.5 cm (250 DPI), 10–200 KB
  4. **SSC / UPSC — Signature**: 4.0 × 2.0 cm (200 DPI), 10–20 KB
- **Interactive Cropper & Face Guide**: Drag to pan, zoom slider, rotate slider, and toggleable oval face/shoulder guide (or signature box).
- **Automatic KB Compression**: Binary-search JPEG quality compression targets just under the KB limit.
- **Custom Presets**: Add and persist custom dimensions, DPI, and KB limits in `localStorage`.

## Official Exam Notices Referenced
1. **UPSC CSE**: https://upsc.gov.in/examinations (Civil Services Examination Notice — Photograph & Signature upload guidelines: 20–300 KB)
2. **SSC CGL**: https://ssc.gov.in/ (Combined Graduate Level Examination Notice — Photo 3.5 × 4.5 cm, 20–50 KB; Signature 4.0 × 2.0 cm, 10–20 KB)
3. **NTA NEET UG**: https://exams.nta.ac.in/NEET/ (NEET UG Information Bulletin — Passport size photograph 10–200 KB)

## How to Run
Open `index.html` directly in any browser (works completely offline with Wi-Fi off).

## Done When Checklist
- [ ] Output meets the rules of 3 real forms (UPSC CSE, SSC CGL, NTA NEET UG).
- [ ] Your computer's file details confirm the downloaded JPEG size in KB.
- [ ] A large phone photo works with Wi-Fi off.
