# Sanjay Project Hub

> Official project catalog and showcase for **Sanjay Project Hub**, founded and developed by **Sanjay G L**. Featuring 97 production-ready software, AI/ML, computer vision, cybersecurity, C/systems, and full-stack software projects.

🌐 **Project Hub**: [https://sanjay-project-hub.vercel.app/](https://sanjay-project-hub.vercel.app/)  
📍 **Location**: Shimoga (Shivamogga), Karnataka, India  
💬 **WhatsApp Direct**: [+91 8123981877](https://wa.me/918123981877)  
✉️ **Email Direct**: [sanjaygl3006@gmail.com](mailto:sanjaygl3006@gmail.com)  

---

## 🚀 Key Features

- **97 Categorized Projects**: Complete source code, schemas, and documentation.
- **Static Pre-Rendering (SSR)**: All 97 project cards pre-rendered in HTML for instant search engine indexing.
- **Zero Duplicate Files**: All client-facing assets live exclusively in `public/`.
- **Instant Search & Filter**: Real-time keyword filtering across project names, descriptions, and technology stacks.
- **Category Filter Pills**: Fast filtering by `All Projects`, `Full-Stack Development`, `AI & Machine Learning`, `Cybersecurity & Forensics`, `C & Systems Programming`, `React & TypeScript`, `Python & FastAPI`, `Mobile App`, `Business & Automation`, and `Tools & Utilities`.
- **Flexible Sorting**: Sort by Project ID (1 → 97, 97 → 1) or Alphabetical (A → Z, Z → A).
- **Dark & Light Mode**: Accessible theme toggle with local storage persistence.
- **Copy Project Title**: 1-click clipboard copy with instant feedback.
- **Direct Inquiries**: Pre-filled WhatsApp and Gmail inquiry buttons.
- **Delivery**: Delivery is provided within minutes after inquiry verification through a secure ZIP transfer or private download link.
- **Security**: Strict Content Security Policy, HSTS, X-Content-Type-Options, X-Frame-Options DENY, and XSS sanitization.

---

## 📁 Project Structure

```
spvm3-projects/
├── api/
│   ├── contact.js          # Serverless contact handler
│   └── projects.js         # Serverless API returning 97 projects from public/
├── public/
│   ├── 404.html            # Standalone theme-matching 404 error page
│   ├── app.js              # Client UI interactivity & filters
│   ├── index.html          # Main HTML with SSR static 97 project cards
│   ├── logo.webp           # Modern high-performance WebP brand logo
│   ├── logo.png            # PNG fallback brand logo
│   ├── projects-data.js    # Universal 97-project dataset
│   ├── robots.txt          # Search engine crawl rules
│   └── sitemap.xml         # SEO XML sitemap with all projects
├── test/
│   └── suite.js            # Automated verification test suite
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── package.json            # Project manifest & test/run scripts
├── README.md               # Project documentation
├── schema.sql              # Database schema & 97 project records
├── server-local.js         # Local dev server (zero external database required)
├── server.js               # Express + MySQL production server option
└── vercel.json             # Deployment config & security headers
```

---

## 🛠️ Local Development & Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Automated QA Tests
```bash
npm test
```

### 3. Start Local Development Server
```bash
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🚢 Deployment to Vercel

1. Test locally to verify all checks pass:
   ```bash
   npm test
   ```
2. Deploy using Vercel CLI or Git connection:
   ```bash
   vercel --prod
   ```

---

## 🔒 Security & Performance Features

- **Content Security Policy (CSP)**: Strict script-src and object-src protections.
- **Strict Transport Security (HSTS)**: `max-age=63072000; includeSubDomains; preload`.
- **Frame Protection**: `X-Frame-Options: DENY` and `frame-ancestors 'none'`.
- **XSS Protection**: HTML escaping applied to all dynamic content rendering.
- **Cache Optimization**: Immutable caching headers on images and static assets.
- **Zero Secrets**: No private credentials or API keys in client-side code.

---

## 📄 License & Attribution

© 2026 **Sanjay Project Hub**. All rights reserved.  
Founded and developed by **Sanjay G L**, Shimoga, Karnataka, India.
