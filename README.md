# Zduńskie Rzemiosło — Landing Page

Pure HTML + CSS + JS landing page, deploy ready na Vercel.

## Struktura plików

```
zdunskie-rzemioslo/
├── index.html              # Główna strona, 9 sekcji
├── styles.css              # Design system + responsive
├── script.js               # Formy, modale, tracking, scroll reveal
├── google-apps-script.gs   # Webhook → Google Sheets (deploy osobno w script.google.com)
├── vercel.json             # Konfiguracja Vercel (clean URLs, cache, security headers)
└── README.md
```

## ⚡ Quick start — deploy na Vercel

```bash
cd zdunskie-rzemioslo
npx vercel
# albo: git push do repo + import w Vercel UI
```

Custom domain podłączasz w Vercel UI po deploycie.

---

## 🔧 Co podmienić przed launchem

### A. Placeholdery w `index.html` (find & replace w VSCode)

| Placeholder | Co wpisać |
|---|---|
| `[TELEFON]` | Numer telefonu, np. `+48 600 000 000` (kilka miejsc — Ctrl+H w VSCode) |
| `[EMAIL]` | Adres e-mail kontaktowy |
| `[DOMENA]` | Pełna domena bez `https://`, np. `zdunskierzemioslo.pl` |
| `[LATA]` | Liczba lat doświadczenia zdunu |
| `[KRAJ]` | Kraj, w którym zdun pracował wcześniej (USP sekcja) |
| `[X]+` | Liczba zrealizowanych projektów (hero stamp) |
| `[X-LETNIEJ]` | Okres gwarancji, np. `5-letniej` (FAQ + sekcja gwarancji) |
| `[X–Y]` | Widełki czasu realizacji (FAQ #2 — np. `5–10` i `10–20`) |
| `[NAZWA FIRMY]` | Pełna nazwa JDG |
| `[NIP]` | Numer NIP |
| `[REGON]` | Numer REGON |
| `[FOTO/*.jpg]` | Ścieżki do zdjęć (patrz sekcja B niżej) |

### B. Zdjęcia

Wgraj do folderu `/public/images/` (Vercel domyślnie serwuje stąd) i zaktualizuj ścieżki w `index.html`. Schemat nazw:

| Plik | Wymiary (sugestia) | Gdzie |
|---|---|---|
| `hero-main.jpg` | 800×1000 (4:5) | Główne foto w hero |
| `hero-accent.jpg` | 400×400 | Mniejsze foto nakładające się w hero |
| `og.jpg` | 1200×630 | Open Graph (FB/LinkedIn share preview) |
| `piec-kaflowy-1.jpg`, `piec-kaflowy-2.jpg` | 800×800 / 600×600 | Sekcja Piec kaflowy |
| `kominek-1.jpg`, `kominek-2.jpg` | jw | Sekcja Kominek |
| `serwis-1.jpg`, `serwis-2.jpg` | jw | Sekcja Przemurowanie |
| `kuchnia-ogrodowa-1.jpg`, `kuchnia-ogrodowa-2.jpg` | jw | Sekcja Kuchnia ogrodowa |
| `piec-chlebowy-1.jpg`, `piec-chlebowy-2.jpg` | jw | Sekcja Piec chlebowy |
| `wedzarnia-1.jpg`, `wedzarnia-2.jpg` | jw | Sekcja Wędzarnia |
| `favicon.svg` lub `favicon.ico` | 32×32 / SVG | Favicon |

**Optymalizacja**: użyj `.webp` zamiast `.jpg` jeśli możesz — mniejsze o 30-50%. Vercel obsłuży kompresję automatycznie, ale lepiej dać im już zoptymalizowane.

### C. Tracking — GTM + Meta Pixel

W `<head>` w `index.html`:

1. **Google Tag Manager** — podmień `GTM-XXXXXXX` (2 miejsca: w skrypcie + w noscript)
2. **Meta Pixel** — dodaj do GTM jako tag (nie inline, dla porządku), albo wklej w `<head>` ręcznie

Eventy które wysyła frontend do dataLayer (gotowe pod GTM triggery):

| Event | Kiedy | Parametry |
|---|---|---|
| `phone_click` | Każde kliknięcie w telefon (header, hero, sticky, footer, segment) | `source` |
| `email_click` | Kliknięcie w mailto | — |
| `segment_click` | Klik na tile w segment pickerze | `segment`, `source` |
| `modal_open` | Otwarcie modala | `modal`, `source` |
| `form_step_1_complete` | Przejście z kroku 1 → 2 (multi-step) | `form_id`, `form_type` |
| `form_step_2_complete` | jw, krok 2 → 3 | jw |
| `form_step_3_complete` | jw, krok 3 → 4 | jw |
| `form_submit` | **Główna konwersja** — wysłany formularz (każdy typ) | `form_type`, `source`, `segment` |
| `scroll_25/50/75/90` | Próg scroll-depth | `depth` |
| `time_30s/60s/120s` | Próg czasu na stronie | `seconds` |
| `exit_intent_shown` | Pokazanie popupu exit-intent | — |

**Google Ads — co importować jako konwersję:**
- `form_submit` → primary (Business goal, dla raportowania)
- `form_step_2_complete` → secondary, bidding signal (większa wolumetria pod algorytm)
- `phone_click` → secondary (bidding signal)

**Meta Pixel:**
- `form_submit` → `Lead` event
- `segment_click` → `ViewContent` event z `content_name = segment`

### D. Endpoint formularzy — Google Apps Script

1. Otwórz https://script.google.com → New project
2. Wklej zawartość `google-apps-script.gs`
3. Podmień:
   - `SHEET_ID` — ID arkusza z URL Google Sheets (np. z `docs.google.com/spreadsheets/d/[TO]/edit`)
   - `NOTIFY_EMAIL` — adres do natychmiastowych powiadomień mailowych (opcjonalne)
4. Deploy → **New deployment** → Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** (must)
5. Skopiuj URL deployment (`https://script.google.com/macros/s/AKfycb.../exec`)
6. Wklej do `WEBHOOK_URL` w `script.js`

Test: otwórz URL w przeglądarce — powinieneś zobaczyć `{"ok":true,"message":"..."}`. Potem prześlij testowy form na stronie i sprawdź arkusz.

**Update kodu Apps Script po deployu**: zawsze rób "Deploy → Manage deployments → Edit (ołówek) → New version". Stara URL zostaje aktywna.

### E. Domyślne strony prawne (do dorobienia)

LP linkuje do:
- `/polityka-prywatnosci`
- `/regulamin`

Stwórz `polityka-prywatnosci.html` i `regulamin.html` w root, albo wskaż linki na inny adres. **Polityka prywatności jest wymagana** przez Meta Pixel i Google Ads (review reklam).

---

## 🎨 Design system reference

| Token | Wartość |
|---|---|
| `--clay` | `#B5472C` — primary brand |
| `--ember` | `#E07A3B` — accents |
| `--bone` | `#F5EFE6` — main background |
| `--smoke` | `#1F1B17` — text + dark sections |
| `--ash` | `#5C544A` — secondary text |
| Display font | Fraunces (Google Fonts) |
| Body font | Plus Jakarta Sans (Google Fonts) |

Wszystkie kolory są CSS variables w `:root` w `styles.css` — zmień raz, zmienia się wszędzie.

---

## 🚀 Po deploycie — checklist QA

- [ ] Wszystkie `[PLACEHOLDERY]` podmienione
- [ ] Zdjęcia wgrane w `/public/images/` i ścieżki działają
- [ ] GTM container ID podmieniony (2 miejsca)
- [ ] Apps Script deployowany, URL w `script.js`
- [ ] Test formularzy — wszystkie 4 sposoby:
  - [ ] Hero CTA → quick modal
  - [ ] Segment picker tile → multi-step modal
  - [ ] Sekcja kontakt inline form (multi-step)
  - [ ] Sticky mobile bar → quick modal
- [ ] Lead pojawia się w Google Sheet
- [ ] E-mail powiadomienie przychodzi (jeśli ustawione)
- [ ] GTM Preview Mode pokazuje wszystkie eventy
- [ ] Google Ads conversion `form_submit` importowany
- [ ] Meta Pixel events widać w Test Events
- [ ] Polityka prywatności + regulamin dostępne
- [ ] OG image (1200×630) działa — sprawdź w https://www.opengraph.xyz/
- [ ] Lighthouse: Performance > 90, Accessibility > 95
- [ ] Test mobile na realnym urządzeniu (iOS Safari + Android Chrome)

---

## 📝 Roadmapa (po launchu)

**Faza 2 — opcjonalnie, później:**

1. **Migracja do Astro** — jeśli zaczniemy robić blog/case studies, pure HTML staje się trudny. Astro zachowa te same metryki performance i pozwoli zarządzać contentem przez markdown.
2. **A/B testing** — pierwszy test: hero CTA copy ("Umów bezpłatny pomiar" vs "Sprawdź wycenę w 24h"). Vercel ma Edge Config, GTM ma Optimize fallbacki, można też przez prosty JS variant split.
3. **WhatsApp Click-to-Chat** — Polska coraz częściej używa WA do biznesu, dorobić obok telefonu.
4. **Galerie z lightboxem** — kiedy będzie więcej zdjęć, podmiana 2-foto grida na pełną galerię per segment.
5. **Czyste Powietrze sekcja** — gdy zarejestrujecie się jako wykonawca, dorobić dedykowaną sekcję z kalkulatorem dotacji.

---

## 🆘 Troubleshooting

**Form się wysyła, ale brak danych w Sheet**
→ Sprawdź uprawnienia Apps Script (musi być "Anyone" access). Sprawdź `SHEET_ID` (ma być sam ID, bez `/edit`).

**`no-cors` mode w fetch — dlaczego?**
→ Apps Script web app nie wysyła odpowiednich CORS headerów. `no-cors` pozwala POST przejść (z `text/plain` content type), tracąc dostęp do response. To OK — i tak nic nie potrzebujemy z odpowiedzi.

**Modal nie otwiera się w Safari**
→ Stare wersje Safari nie wspierają `<dialog>`. Script ma fallback (`element.style.display`). Jeśli problem nadal — wymień `<dialog>` na `<div class="modal">` i odpalaj klasę `.is-open`.

**Fonts blokują render**
→ Google Fonts z `display=swap` powinno działać OK. Jeśli wolisz selfhost — pobierz z google-webfonts-helper i wstaw lokalnie.
