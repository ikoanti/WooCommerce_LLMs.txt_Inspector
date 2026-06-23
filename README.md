# 🤖 LLMs.txt AI Inspector (WooCommerce Store Edition)

A premium validation utility and specification optimized for WordPress WooCommerce storefronts. This tool formats and audits your website's `/llms.txt` file to serve as a high-fidelity context map for AI Search Engines (Perplexity, ChatGPT Search, Gemini) and AI Shopping Assistants.

```
graph TD
    A[WooCommerce Storefront] -->|Exposes /llms.txt| B[/llms.txt Context Map/]
    C[AI Search & Shopping Agents] -->|Crawls Clean Markdown| B
    D[LLMs.txt AI Inspector] -->|Audits & Validates Schema| B
    E[High-Quality AI Search Visibility] -->|Result of Optimized Context| C
```

---

## 💡 Why WooCommerce Stores Need `llms.txt`
Standard WooCommerce product archives and checkout cycles are heavily cluttered with JavaScript trackers, cookie prompts, review widgets, and complex HTML grids. When AI crawlers index these pages, this noise often leads to hallucinated pricing, missed attributes, or incorrect shipping options.

A storefront `/llms.txt` acts as an extremely clean, lightweight, highly structured Markdown map that gives AI agents immediate, high-fidelity context about your brand, categories, products, and operational policies.

---

## 📋 The WooCommerce `llms.txt` Specification

To achieve full validation, your `/llms.txt` file must be published at your website's root (`https://yourstore.com/llms.txt`) and follow this markdown template structure:

```markdown
# Store Name

> One-paragraph description of what the store sells, unique selling propositions, and target customer.

## About
A detailed paragraph explaining your brand, year founded, location, shipping regions, and context.

## Product Categories
- [Category Name](https://yourstore.com/product-category/category-slug): Quick description of what types of products are in this category.
- [Category Name](https://yourstore.com/product-category/category-slug): Quick description.

## Featured Products
- [Product Name](https://yourstore.com/product/product-slug): Brief description, key highlights, price range.
- [Product Name](https://yourstore.com/product/product-slug): Brief description.

## Buying Guides
- [Guide Title](https://yourstore.com/blog-post-slug): Description of how this guide helps customers choose the right products.
- [Guide Title](https://yourstore.com/another-blog-post-slug): Description.

## Policies
- [Shipping Policy](https://yourstore.com/shipping-policy): Details on dispatch time, rates, and regional limits.
- [Returns & Refunds](https://yourstore.com/refund-returns): Window for returns and conditions.

## Contact
- Email: contact@yourstore.com
- Phone: +1-555-555-5555

## sitemap
[Sitemap Index](https://yourstore.com/sitemap_index.xml)
```

---

## 🔍 Using the LLMs.txt AI Inspector

The inspector validates compliance against the 9 major areas of the specification.

- **Bypasses Console Filters:** Uses styled console logs (`%c`) so results are never hidden by active browser warning/error filters.
- **Color-Coded Feedback:** Outputs results instantly with Green (Passed), Orange (Warnings), and Red (Failed Checks).
- **WooCommerce Pattern Recognition:**
  - Scans for `/product-category/` in category URLs.
  - Scans for `/product/` in product URLs.
  - Validates presence of blog guides, contact info (emails, phones), and sitemaps matching WordPress conventions (`sitemap_index.xml` or `wp-sitemap.xml`).

### Method A: Browser Developer Console (Quick Run)
1. Navigate to your storefront `/llms.txt` file (e.g. `https://yourstore.com/llms.txt`).
2. Open Developer Tools (F12 or Ctrl+Shift+I / Cmd+Option+I).
3. Select the **Console** tab.
4. Copy the complete code from `LLMs.txt AI Inspector WooCommerce.js`, paste it into the prompt, and press **Enter**.

### Method B: Install as a Bookmarklet (Audit Any Store)
Save the script to your browser bookmarks bar to audit any store instantly:
1. Create a new bookmark in your browser.
2. Name it `Inspect WooCommerce LLMs.txt 🤖`.
3. In the **URL / Location** field, paste the following minified bookmarklet code:

```javascript
javascript:(async()=>{console.log("--- LLMS.TXT WOOCOMMERCE ANALYZER ---");const e=window.location.origin;let t=e.endsWith("llms.txt")?window.location.href:`${e}/llms.txt`;console.log(` Checking: ${t}...`);try{const r=await fetch(t);if(404===r.status)return void console.log("%c[✗] llms.txt NOT FOUND (404). This site is not optimized for AI Context.","color: #ff4757; font-weight: bold;");if(!r.ok)return void console.log("%c[⚠] Could not access llms.txt. Status: "+r.status,"color: #ffa502; font-weight: bold;");const o=r.headers.get("content-type");if(o&&o.includes("text/html"))return void console.log("%c[✗] llms.txt NOT FOUND (Soft 404). Returned HTML instead of plain text.","color: #ff4757; font-weight: bold;");const s=await r.text(),n=[],c=[],i=[],a=e=>{const t=new RegExp(`^##\\s+${e}\\b[\\s\\S]*?(?=(?:^##?\\s+)|$)`,"mi"),r=s.match(t);return r?r[0]:null},l=s.match(/^#\s+(.+)$/m);l&&l[1].trim()?i.push(`Store Name H1: Found "# ${l[1].trim()}"`):n.push("Store Name H1: Missing \"# Store Name\" heading at the top.");const p=s.match(/^>\s+(.+)$/m);p&&p[1].trim()?i.push(`Description: Found blockquote summary: "${p[1].trim()}"`):n.push("Description: Missing one-paragraph blockquote summary (e.g. \"> One-paragraph description...\")");const d=a("About");if(d){d.replace(/^##\s+About\b/i,"").trim().length>20?i.push("About Section: Found \"## About\" with descriptive brand context."):c.push("About Section: \"## About\" heading found, but brand details are too short or empty.")}else n.push("About Section: Missing \"## About\" section.");const u=a("Product Categories")||a("Top Collections");if(u){const e=u.match(/\[([^\]]+)\]\(([^)]*\/product-category\/[^)]*)\)/gi)||[],t=u.match(/\[([^\]]+)\]\(([^)]*)\)/gi)||[];e.length>0?i.push(`Product Categories: Found "## Product Categories" with ${e.length} link(s) containing "/product-category/".`):t.length>0?c.push(`Product Categories: Found category links, but none use the standard WooCommerce "/product-category/" structure.`):c.push("Product Categories: Section found, but contains no valid markdown links.")}else n.push("Product Categories: Missing \"## Product Categories\" section.");const g=a("Featured Products");if(g){const e=g.match(/\[([^\]]+)\]\(([^)]*\/product\/[^)]*)\)/gi)||[],t=g.match(/\[([^\]]+)\]\(([^)]*)\)/gi)||[];e.length>0?i.push(`Featured Products: Found "## Featured Products" with ${e.length} link(s) containing "/product/".`):t.length>0?c.push(`Featured Products: Found product links, but none use the standard WooCommerce "/product/" structure.`):c.push("Featured Products: Section found, but contains no product links.")}else n.push("Featured Products: Missing \"## Featured Products\" section.");const m=a("Buying Guides")||a("Resources")||a("Blog");if(m){(m.match(/\[([^\]]+)\]\(([^)]*)\)/gi)||[]).length>0?i.push("Blog/Guides: Found blog section with resource links."):c.push("Blog/Guides: Section found, but contains no resource links.")}else n.push("Blog/Guides: Missing \"## Buying Guides\" or \"## Blog\" section.");const h=a("Policies");if(h){const e=h.match(/\[([^\]]+)\]\(([^)]*)\)/gi)||[],t=/shipping/i.test(h),r=/(return|refund)/i.test(h);let o=`Policies: Found "## Policies" with ${e.length} policy link(s).`;t&&r?i.push(`${o} Found references for both Shipping and Returns.`):c.push(`${o} Missing references for: ${[t?"":"Shipping",r?"":"Returns/Refund"].filter(Boolean).join(", ")}.`)}else n.push("Policies: Missing \"## Policies\" section.");const f=a("Contact");if(f){const e=/Email\s*:\s*\S+/i.test(f)||/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/i.test(f),t=/Phone\s*:\s*\S+/i.test(f)||/\+?[0-9\s-]{7,20}/.test(f);e&&t?i.push("Contact: Found \"## Contact\" with both Email and Phone details."):c.push(`Contact: Section found, but missing: ${[e?"":"Email",t?"":"Phone"].filter(Boolean).join(", ")}.`)}else n.push("Contact: Missing \"## Contact\" section.");const w=s.match(/sitemap/i),_=s.match(/sitemap(_index)?\.xml/i)||s.match(/wp-sitemap\.xml/i);w?_?i.push("Sitemap: Found WordPress-compatible sitemap URL reference."):c.push("Sitemap: Reference found, but does not match standard WordPress sitemap structures (sitemap_index.xml or wp-sitemap.xml)."):n.push("Sitemap: Missing \"## sitemap\" section or sitemap reference."),console.log("\n--- INSPECTION RESULTS (WooCommerce Spec Validation) ---"),i.length>0&&(console.log(`\n%c[✓] PASSED CHECKS (${i.length}):`,"color: #2ed573; font-weight: bold;"),i.forEach((e=>console.log(" ✓ "+e)))),c.length>0&&(console.log(`\n%c[⚠] WARNINGS (${c.length}):`,"color: #ffa502; font-weight: bold;"),c.forEach((e=>console.log(" ⚠ "+e)))),n.length>0&&(console.log(`\n%c[✗] FAILED CHECKS (${n.length}):`,"color: #ff4757; font-weight: bold;"),n.forEach((e=>console.log(" ✗ "+e)))),console.log("-------------------------------------------"),console.log(" RAW PREVIEW (First 200 chars):"),console.log(s.length>200?s.substring(0,200)+"...":s)}catch(e){console.log("%c[✗] llms.txt NOT FOUND (Network Error or CORS issue): "+e.message,"color: #ff4757; font-weight: bold;")}}})();
```

---

## 📁 Repository Files
- `LLMs.txt AI Inspector WooCommerce.js` - Codebase containing the bookmarklet analysis script.
- `README.md` - Documentation and templates.
- `LICENSE` - Open-source MIT License.

---

## 📄 License
This specification and inspector code are licensed under the [MIT License](LICENSE).
