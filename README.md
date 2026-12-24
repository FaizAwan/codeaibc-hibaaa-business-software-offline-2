# Complete Business Software Suite — Offline Version

78 business apps, 9 categories. **No Python, no internet, no install.**
Ye version sirf browser mein chalta hai.

## Kaise kholein (beginner steps)

1. ZIP file par right-click karein → **Extract All** → Extract.
2. Extract hue folder mein jayein.
3. **`index.html`** par double-click karein.
4. Software browser mein khul jayega. Bas!

> Internet ki zaroorat nahi. Data isi browser mein save rehta hai
> (localStorage), is liye wohi browser use karein aur kabhi kabhi
> Backup download kar liya karein (Backup / Restore screen se).

## Kya kya hai

- **Main Launcher:** 9 categories, search + filter, kul **78 apps**
  (Restaurant POS, Pharmacy, Salon, School, Kiryana Store, Gym...)
- Har app ka apna workspace, data alag:
  - **Dashboard** — aaj ki sale, kul sale, munafa, kam stock (sab live hisab)
  - **POS Billing** — product click, cart, discount, Cash/Card/JazzCash/EasyPaisa,
    bill banta hai, stock khud kam hota hai, receipt print
  - **Products / Inventory** — add, edit, delete, search, sort, pages
  - **Customers, Suppliers, Employees** (+ rozana hazri/attendance)
  - **Accounting** — kharche (expenses), sale income, munafa
  - **Invoices** — bill cancel wajah ke saath (stock wapas, total se bahar);
    money record kabhi delete nahi hota
  - **Reports** — rozana sale, top products, CSV download, print
  - **Settings** — business name, PKR, Dark/Light theme, English/Urdu
  - **Backup / Restore** — poora data JSON file mein download / wapas load,
    sample data reset
  - **Audit Log** — har action khud likha jata hai, edit/delete nahi hota
- **Demo login:** oopar se role chunein (Admin/Manager/Employee).
  Asal password kabhi na likhein — ye demo hai.
- **"Do you want to make this DYNAMIC?"** button Python + PostgreSQL
  upgrade plan kholta hai (real login, bohat se users, live server).

Sample data pehle se loaded hai (label laga hai) — edit ya delete karke
apna asal data daal dein.

## Files

| File | Kaam |
|---|---|
| `index.html` | Software kholne wali file (double-click) |
| `styles.css` | Design / dark theme |
| `data.js` | Sara data aur hisab (localStorage, har app alag) |
| `images.js` | Pictures (hero, 9 categories, har app card ki alag picture — code ke andar embedded) |
| `app.js` | Screens (launcher, dashboard, POS, modules) |
| `test.js` | Automated tests (`node test.js`) |
| `README.md` | Ye file |

## Try karein

1. Launcher se **Kiryana Store** kholein.
2. **POS Billing** mein Atta 10kg par 2 dafa click karein, discount 100 likhein,
   Checkout karein — bill **PKR 2,800** banna chahiye.
3. **Products** mein dekhein Atta ka stock 2 kam ho gaya.
4. **Invoices** mein woh bill wajah likh kar cancel karein — stock wapas.
5. **Dashboard** par totals badalte dekhein.
