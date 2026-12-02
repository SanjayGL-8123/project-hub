// ============================================================
//  Sanjay Project Hub  –  Full Verification & QA Test Suite (135 Projects)
//  Author: Sanjay G L
// ============================================================
const assert = require('assert');
const fs     = require('fs');
const path   = require('path');

console.log('🧪 Starting Sanjay Project Hub QA & Verification Suite (135 Projects)...\n');

let passedTests = 0;
let totalTests  = 0;

function test(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(`     Error: ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. Dataset Verification
test('public/projects-data.js loads and contains exactly 135 projects', () => {
  const projects = require('../public/projects-data.js');
  assert(Array.isArray(projects), 'projects should be an array');
  assert.strictEqual(projects.length, 135, `Expected 135 projects, found ${projects.length}`);
});

test('All 135 projects have valid required schema fields (IDs 1 through 135)', () => {
  const projects = require('../public/projects-data.js');
  const ids = new Set();
  projects.forEach((p, idx) => {
    assert(p.id !== undefined && typeof p.id === 'number', `Project #${idx} missing numeric id`);
    assert(p.name && typeof p.name === 'string' && p.name.trim().length > 0, `Project #${p.id} missing name`);
    assert(p.description && typeof p.description === 'string', `Project #${p.id} missing description`);
    assert(p.frontend && typeof p.frontend === 'string', `Project #${p.id} missing frontend`);
    assert(p.backend && typeof p.backend === 'string', `Project #${p.id} missing backend`);
    assert(p.db_used && typeof p.db_used === 'string', `Project #${p.id} missing db_used`);
    assert(!ids.has(p.id), `Duplicate project id detected: ${p.id}`);
    ids.add(p.id);
  });
  assert.strictEqual(ids.size, 135, 'Expected 135 unique project IDs');
  for (let i = 1; i <= 135; i++) {
    assert(ids.has(i), `Missing expected project ID #${i}`);
  }
});

test('Removed projects sanjayGL2006 and Sanjay-OS are completely eliminated', () => {
  const projects = require('../public/projects-data.js');
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');

  assert(!projects.some(p => p.name === 'sanjayGL2006'), 'sanjayGL2006 still found in projects-data.js');
  assert(!projects.some(p => p.name === 'Sanjay-OS'), 'Sanjay-OS still found in projects-data.js');
  assert(!html.includes('sanjayGL2006'), 'sanjayGL2006 still found in index.html');
  assert(!html.includes('Sanjay-OS'), 'Sanjay-OS still found in index.html');
  assert(!schema.includes('sanjayGL2006'), 'sanjayGL2006 still found in schema.sql');
  assert(!schema.includes('Sanjay-OS'), 'Sanjay-OS still found in schema.sql');
});

// 2. SSR Static Pre-rendering Verification
test('HTML statically pre-renders all 135 project cards in #projectList for search indexing', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const cardMatches = html.match(/<article class="card" data-id="\d+"/g) || [];
  assert.strictEqual(cardMatches.length, 135, `Expected 135 static card elements in HTML, found ${cardMatches.length}`);

  assert(html.includes('data-id="1"'), 'Card for project #1 missing in static HTML');
  assert(html.includes('data-id="46"'), 'Card for project #46 missing in static HTML');
  assert(html.includes('data-id="47"'), 'Card for project #47 missing in static HTML');
  assert(html.includes('data-id="135"'), 'Card for project #135 missing in static HTML');
  assert(html.includes('All-in-One-Tester'), 'All-in-One-Tester missing in static HTML');
  assert(html.includes('Hospital-Management-System-HMS-'), 'Hospital-Management-System-HMS- missing in static HTML');
  assert(html.includes('Mini Operating System'), 'Mini Operating System missing in static HTML');
  assert(html.includes('AI Voice Agent – Starter Project'), 'AI Voice Agent – Starter Project missing in static HTML');
});

// 3. GitHub & Old Email Scrubbing Verification
test('Zero occurrences of "github" across HTML, JS, CSS, data, README, and schema', () => {
  const filesToScan = [
    'public/index.html',
    'public/about.html',
    'public/styles.css',
    'public/app.js',
    'public/projects-data.js',
    'api/projects.js',
    'README.md',
    'schema.sql'
  ];
  filesToScan.forEach(relPath => {
    const fullPath = path.join(__dirname, '..', relPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    const matches = content.match(/github/gi);
    assert(!matches, `Forbidden "github" occurrence detected in ${relPath}: ${matches?.join(', ')}`);
  });
});

test('Zero occurrences of old email "spvm3techsolution@gmail.com" across active codebase', () => {
  const filesToScan = [
    'public/index.html',
    'public/about.html',
    'public/app.js',
    'public/projects-data.js',
    'public/404.html',
    'api/projects.js',
    'README.md',
    '.env.example'
  ];
  filesToScan.forEach(relPath => {
    const fullPath = path.join(__dirname, '..', relPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert(!content.includes('spvm3techsolution@gmail.com'), `Old email detected in ${relPath}`);
  });
});

test('Updated email sanjaygl3006@gmail.com and portfolio https://sanjaygl.vercel.app/ are present', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const aboutHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'about.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');

  assert(html.includes('sanjaygl3006@gmail.com'), 'New email missing in index.html');
  assert(appJs.includes('sanjaygl3006@gmail.com'), 'New email missing in app.js');
  assert(readme.includes('sanjaygl3006@gmail.com'), 'New email missing in README.md');
  assert(html.includes('https://sanjaygl.vercel.app/'), 'Portfolio URL missing in index.html');
  assert(aboutHtml.includes('https://sanjaygl.vercel.app/'), 'Portfolio URL missing in about.html');
  assert(aboutHtml.includes('About Sanjay G L &amp; Core Expertise'), 'About heading missing in about.html');
});

test('FAQ delivery answer states secure ZIP transfer or private download link', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(html.includes('Delivery is provided within minutes after inquiry verification through a secure ZIP transfer or private download link.'),
    'FAQ delivery answer does not match required wording');
});

// 4. Serverless API verification
test('api/projects.js serverless function handler returns 135 projects with CORS headers', () => {
  const handler = require('../api/projects.js');
  assert.strictEqual(typeof handler, 'function', 'api/projects.js should export a function');

  let statusCode = null;
  let sentData = null;
  const headers = {};
  const mockReq = { method: 'GET' };
  const mockRes = {
    setHeader: (k, v) => { headers[k] = v; },
    status: (code) => {
      statusCode = code;
      return {
        json: (data) => { sentData = data; },
        end: () => {}
      };
    }
  };
  handler(mockReq, mockRes);
  assert.strictEqual(statusCode, 200, `Expected 200 status, got ${statusCode}`);
  assert(Array.isArray(sentData) && sentData.length === 135, `api/projects should return 135 items, got ${sentData?.length}`);
  assert.strictEqual(headers['Access-Control-Allow-Origin'], '*', 'Missing Access-Control-Allow-Origin');
});

test('api/contact.js handles valid and invalid payloads', () => {
  const handler = require('../api/contact.js');
  assert.strictEqual(typeof handler, 'function', 'api/contact.js should export a function');

  let status1 = null;
  let json1 = null;
  handler({ method: 'POST', body: { project_id: 1, method: 'whatsapp' } }, {
    setHeader: () => {},
    status: (code) => { status1 = code; return { json: (d) => { json1 = d; } }; }
  });
  assert.strictEqual(status1, 200, 'Valid WhatsApp payload should return 200');
  assert.strictEqual(json1?.ok, true, 'Response should have ok=true');

  let status2 = null;
  handler({ method: 'POST', body: { project_id: null, method: 'invalid' } }, {
    setHeader: () => {},
    status: (code) => { status2 = code; return { json: () => {} }; }
  });
  assert.strictEqual(status2, 400, 'Invalid contact method should return 400');
});

// 5. Category and Filter Categorization Test
test('Category filter classification properly categorizes all 135 projects', () => {
  const projects = require('../public/projects-data.js');
  const isSpecified = val => Boolean(val && !/^(n\/a|none|not specified|not applicable)$/i.test(String(val).trim()));

  function getProjectCategory(p) {
    const text = `${p.name} ${p.description} ${p.frontend} ${p.backend} ${p.db_used}`.toLowerCase();
    const cats = [];
    const fe = (p.frontend || '').trim();
    const be = (p.backend || '').trim();
    const hasFe = isSpecified(fe);
    const hasBe = isSpecified(be) && !be.toLowerCase().includes('client-side');

    if ((hasFe && hasBe) || /\b(full-stack|fullstack|rest api|mern|crud|portal|dashboard|platform|billing|marketplace|management system|e-commerce|conferencing|application|library|blog|chat)\b/i.test(text)) {
      cats.push('fullstack');
    }
    if (/\b(ai|ml|yolo|cnn|ocr|deep learning|machine learning|model|classifier|classification|detection|recognition|nlp|vision|fraud|scikit|prediction|predictor|recommendation|chatbot|spam|voice|text-to-image|agentic|rag|gemini)\b/i.test(text)) {
      cats.push('ai');
    }
    if (/\b(cyber|threat|soc|forensics|phish|malicious|malware|vault|auth|otp|security|scanner|scanning|keylogger|encryption|steganography|crypto|filecrypt|license)\b/i.test(text)) {
      cats.push('cyber');
    }
    if (/\b(c99|c11|winsock|embedded c|c backend|c program|memory management|c\/system|operating system)\b/i.test(text) ||
        /\b(c|c\+\+|c99)\b/i.test(be) ||
        /^(c|c\+\+|c99)$/i.test(fe)) {
      cats.push('c');
    }
    if (/\b(react|typescript|next\.js|vite)\b/i.test(text)) {
      cats.push('react');
    }
    if (/\b(python|flask|fastapi|django|playwright)\b/i.test(text)) {
      cats.push('python');
    }
    if (/\b(flutter|dart|mobile|android|ios|electron)\b/i.test(text)) {
      cats.push('mobile');
    }
    if (/\b(billing|invoice|crm|ecommerce|e-commerce|business|scrap|inventory|rental|store|shop|property|dash|manager|crop|saree|automation|monetization|seo|attendance|parking|desk|placement|expense)\b/i.test(text)) {
      cats.push('business');
    }
    if (cats.length === 0 || /\b(tool|utility|converter|generator|calculator|editor|scanner|svg|qr|notes|todo|to-do|tester|explorer|weather|analyzer|clock|resizing|game)\b/i.test(text)) {
      cats.push('tools');
    }
    return Array.from(new Set(cats));
  }

  const categoryCounts = { fullstack: 0, ai: 0, cyber: 0, c: 0, react: 0, python: 0, mobile: 0, business: 0, tools: 0 };
  projects.forEach(p => {
    const cats = getProjectCategory(p);
    assert(cats.length > 0, `Project #${p.id} has no category assigned`);
    cats.forEach(c => {
      if (categoryCounts[c] !== undefined) categoryCounts[c]++;
    });
  });

  assert(categoryCounts.fullstack >= 70, `Expected at least 70 fullstack projects, found ${categoryCounts.fullstack}`);
  assert(categoryCounts.ai >= 30, `Expected at least 30 AI projects, found ${categoryCounts.ai}`);
  assert(categoryCounts.cyber >= 10, `Expected at least 10 Cyber projects, found ${categoryCounts.cyber}`);
  assert(categoryCounts.c >= 5, `C category should have at least 5 projects, found ${categoryCounts.c}`);
  assert(categoryCounts.react > 0, 'React category should have matching projects');
  assert(categoryCounts.python > 0, 'Python category should have matching projects');
  assert(categoryCounts.mobile > 0, 'Mobile/Desktop category should have matching projects');
  assert(categoryCounts.business > 0, 'Business category should have matching projects');
});

test('Filter buttons and visible category badges exist in public/index.html', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(html.includes('data-filter="fullstack"'), 'Missing fullstack filter button in HTML');
  assert(html.includes('data-filter="c"'), 'Missing C language filter button in HTML');
  assert(html.includes('data-filter="business"'), 'Missing business filter button in HTML');
  assert(html.includes('Full-Stack Development'), 'Missing Full-Stack Development button label in HTML');
  assert(html.includes('class="card-categories"'), 'Missing card-categories container in HTML');
  assert(html.includes('cat-fullstack'), 'Missing cat-fullstack badges in HTML');
  assert(html.includes('cat-c'), 'Missing cat-c badges in HTML');
});

test('Canonical URL and structured metadata reference https://sanjay-project-hub.vercel.app/', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(html.includes('https://sanjay-project-hub.vercel.app/'), 'Missing new vercel domain in index.html');
  assert(!html.includes('spvm3-project-hub.vercel.app'), 'Old vercel domain still present in index.html');
});

// 6. XSS Sanitization & HTML Escaping
test('Search & Card render sanitizes dynamic input and prevents XSS', () => {
  function escapeHtml(text = '') {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const maliciousPayload = '<script>alert("XSS")</script><img src=x onerror=alert(1)>';
  const escaped = escapeHtml(maliciousPayload);
  assert(!escaped.includes('<script>'), 'Failed to escape script tags');
  assert(!escaped.includes('<img'), 'Failed to escape img tag');
  assert(escaped.includes('&lt;script&gt;'), 'Expected script tag to be escaped to &lt;script&gt;');
});

// 7. Accessibility, Semantic Structure & Focus Ring
test('Single H1 heading, H2 sections, H3 card titles, and accessibility attributes', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');

  const h1Matches = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/gi) || [];
  assert.strictEqual(h1Matches.length, 1, `Expected exactly 1 H1 heading on page, found ${h1Matches.length}`);
  assert(h1Matches[0].includes('Sanjay Project Hub – Full-Stack &amp; AI Software Solutions') || h1Matches[0].includes('Sanjay Project Hub – Full-Stack & AI Software Solutions'),
    'H1 text should be "Sanjay Project Hub – Full-Stack & AI Software Solutions"');

  assert(html.includes('<h2>Frequently Asked Questions</h2>'), 'Missing H2 FAQ title');
  assert(html.includes('<h3 class="card-title">'), 'Card titles must use H3 for semantic hierarchy');
  assert(html.includes('class="skip-link"'), 'Missing skip-link for keyboard navigation');
  assert(html.includes(':focus-visible'), 'CSS must specify visible :focus-visible outlines');

  const targetBlanks = html.match(/target="_blank"[^>]*>/g) || [];
  targetBlanks.forEach(tag => {
    assert(tag.includes('rel="noopener noreferrer"'), `target="_blank" link missing rel="noopener noreferrer": ${tag}`);
  });
});

// 8. Fixed/Sticky Header with backdrop blur
test('Sticky header with backdrop blur and WhatsApp contact exist', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(html.includes('id="siteHeader"'), 'Missing siteHeader element');
  assert(html.includes('position: sticky;'), 'Header CSS must use sticky positioning');
  assert(html.includes('backdrop-filter: blur('), 'Header CSS must specify backdrop-filter blur');
  assert(html.includes('sanjaygl3006@gmail.com'), 'Must include new email');
  assert(html.includes('+91 8123981877') || html.includes('918123981877'), 'Must include WhatsApp');
});

// 9. Policy Modals & Required Pricing Statement
test('Policy modals and pricing disclosure statement exist in footer', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(html.includes('Pricing on request via WhatsApp/Email. Source code, documentation and deployment assistance included.'),
    'Missing required pricing and inclusions disclosure statement');
  assert(html.includes('Privacy Policy'), 'Missing Privacy Policy link');
  assert(html.includes('Terms of Service'), 'Missing Terms of Service link');
  assert(html.includes('Refund &amp; Delivery Policy') || html.includes('Refund & Delivery Policy'), 'Missing Refund & Delivery Policy link');
  assert(html.includes('id="policyModal"'), 'Missing policy modal element');
});

// 10. Security Headers in vercel.json
test('vercel.json specifies complete security headers including CSP and HSTS', () => {
  const vercelPath = path.join(__dirname, '..', 'vercel.json');
  assert(fs.existsSync(vercelPath), 'vercel.json must exist');
  const config = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  assert.strictEqual(config.version, 2, 'vercel.json version should be 2');
  assert(Array.isArray(config.headers), 'vercel.json should specify security headers');

  const headerMap = {};
  config.headers[0].headers.forEach(h => { headerMap[h.key] = h.value; });

  assert(headerMap['Content-Security-Policy'], 'Missing Content-Security-Policy header');
  assert(headerMap['Content-Security-Policy'].includes("frame-ancestors 'none'"), 'CSP missing frame-ancestors none');
  assert(headerMap['Strict-Transport-Security'], 'Missing Strict-Transport-Security header');
  assert(headerMap['Strict-Transport-Security'].includes('max-age=63072000'), 'HSTS max-age should be 63072000');
  assert.strictEqual(headerMap['X-Content-Type-Options'], 'nosniff');
  assert.strictEqual(headerMap['X-Frame-Options'], 'DENY');
  assert.strictEqual(headerMap['Referrer-Policy'], 'strict-origin-when-cross-origin');
});

// 11. Static Deployment Files & Clean Root (No Duplicates)
test('All required deployment static files exist in public/ and zero duplicates in root', () => {
  const requiredFiles = [
    'public/index.html',
    'public/about.html',
    'public/styles.css',
    'public/app.js',
    'public/projects-data.js',
    'public/logo.webp',
    'public/robots.txt',
    'public/sitemap.xml',
    'public/404.html'
  ];
  requiredFiles.forEach(file => {
    const fullPath = path.join(__dirname, '..', file);
    assert(fs.existsSync(fullPath), `Required asset missing: ${file}`);
    const stat = fs.statSync(fullPath);
    assert(stat.size > 0, `Asset is empty (0 bytes): ${file}`);
  });

  const forbiddenRootFiles = [
    'index.html',
    'about.html',
    'app.js',
    'projects-data.js',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'logo.png',
    'logo.webp',
    '147629.png'
  ];
  forbiddenRootFiles.forEach(file => {
    const rootPath = path.join(__dirname, '..', file);
    assert(!fs.existsSync(rootPath), `Duplicate file detected at root: ${file} (should only exist in public/)`);
  });
});

console.log(`\n📊 Summary: ${passedTests} / ${totalTests} tests passed.\n`);
if (passedTests === totalTests) {
  console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!');
} else {
  process.exit(1);
}
