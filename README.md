# SmartCalc 🧮

A sleek, dark-themed web calculator with three powerful modes.

---

## 📁 Folder Structure

```
smart-calculator/
├── index.html       ← App shell, tab layout, all HTML markup
├── style.css        ← Dark theme, animations, responsive styles
├── app.js           ← All logic: calculator, unit converter, currency
└── README.md        ← This file
```

---

## 🚀 How to Run

Just open `index.html` in any browser — no build step, no server needed.

For live currency rates, you need an internet connection (uses the free `open.er-api.com` API — no API key required). If offline, it falls back to approximate hardcoded rates automatically.

---

## ✨ Features

### 1. Calculator
- Full arithmetic with keyboard support
- Live preview of result while typing
- Scrollable calculation history (last 10)
- AC to clear, ⌫ to delete, % support

### 2. Unit Converter
- **6 categories:** Length, Weight, Temperature, Speed, Area, Volume
- Shows conversion formula below the inputs
- Swap button to reverse direction

### 3. Currency Calculator
- **16 currencies** including USD, EUR, GBP, INR, JPY, and more
- **Live exchange rates** via `open.er-api.com` (free, no key)
- Auto-falls back to approximate rates if offline
- Quick-view rate grid for 8 popular currencies
- Swap currencies with one click

---

## 🛠 Tech Stack

| Layer       | Technology          |
|-------------|---------------------|
| Markup      | HTML5               |
| Styling     | CSS3 (variables, grid, transitions) |
| Logic       | Vanilla JavaScript (ES6+) |
| Fonts       | Google Fonts (Space Mono + DM Sans) |
| Rates API   | open.er-api.com (free, no key) |

---

## 📦 No dependencies. No build tools. Zero setup.