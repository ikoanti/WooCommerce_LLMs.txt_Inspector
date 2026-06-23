/**
 * LLMs.txt WooCommerce AI Inspector
 * 
 * An automated browser developer console utility and bookmarklet designed to audit
 * and validate /llms.txt specifications for WordPress WooCommerce storefronts.
 * 
 * Instructions:
 * 1. Navigate to your WooCommerce store landing page (or visit /llms.txt directly).
 * 2. Open Developer Tools Console (F12 or Ctrl+Shift+I / Cmd+Option+I).
 * 3. Paste this script and press Enter.
 */

(async () => {
  'use strict';

  console.log("--- LLMS.TXT WOOCOMMERCE ANALYZER ---");
  const origin = window.location.origin;
  let targetUrl = origin.endsWith("llms.txt") ? window.location.href : `${origin}/llms.txt`;
  console.log(`Checking target: ${targetUrl}...`);

  try {
    const response = await fetch(targetUrl);
    
    // Check 404 Status
    if (response.status === 404) {
      return void console.log("%c[✗] llms.txt NOT FOUND (404). This site is not optimized for AI Context.", "color: #ff4757; font-weight: bold;");
    }
    
    // Check Non-OK Status
    if (!response.ok) {
      return void console.log("%c[⚠] Could not access llms.txt. Status: " + response.status, "color: #ffa502; font-weight: bold;");
    }
    
    // Check Soft 404 (Returned HTML redirect instead of text)
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("text/html")) {
      return void console.log("%c[✗] llms.txt NOT FOUND (Soft 404). Returned HTML instead of plain text.", "color: #ff4757; font-weight: bold;");
    }

    const content = await response.text();
    const passed = [];
    const warnings = [];
    const failed = [];

    // Helper to get section blocks based on headers
    const getSectionContent = (headerName) => {
      const regex = new RegExp(`^##\\s+${headerName}\\b[\\s\\S]*?(?=(?:^##?\\s+)|$)`, "mi");
      const match = content.match(regex);
      return match ? match[0] : null;
    };

    // 1. Store H1 Title Check
    const titleMatch = content.match(/^#\s+(.+)$/m);
    if (titleMatch && titleMatch[1].trim()) {
      passed.push(`Store Name H1: Found "# ${titleMatch[1].trim()}"`);
    } else {
      failed.push("Store Name H1: Missing \"# Store Name\" heading at the top of the file.");
    }

    // 2. Blockquote Description Check
    const descMatch = content.match(/^>\s+(.+)$/m);
    if (descMatch && descMatch[1].trim()) {
      passed.push(`Description: Found blockquote summary: "${descMatch[1].trim()}"`);
    } else {
      failed.push("Description: Missing one-paragraph blockquote summary (e.g. \"> One-paragraph description...\")");
    }

    // 3. About Section Check
    const aboutBlock = getSectionContent("About");
    if (aboutBlock) {
      const aboutText = aboutBlock.replace(/^##\s+About\b/i, "").trim();
      if (aboutText.length > 20) {
        passed.push("About Section: Found \"## About\" with descriptive brand context.");
      } else {
        warnings.push("About Section: \"## About\" heading found, but brand details are too short or empty.");
      }
    } else {
      failed.push("About Section: Missing \"## About\" section.");
    }

    // 4. Product Categories Section Check (WooCommerce URL routing)
    const categoriesBlock = getSectionContent("Product Categories") || getSectionContent("Top Collections");
    if (categoriesBlock) {
      // Matches standard markdown links containing "/product-category/"
      const specificLinks = categoriesBlock.match(/\[([^\]]+)\]\(([^)]*\/product-category\/[^)]*)\)/gi) || [];
      const genericLinks = categoriesBlock.match(/\[([^\]]+)\]\(([^)]*)\)/gi) || [];
      
      if (specificLinks.length > 0) {
        passed.push(`Product Categories: Found "## Product Categories" with ${specificLinks.length} category link(s) matching WooCommerce default "/product-category/".`);
      } else if (genericLinks.length > 0) {
        warnings.push(`Product Categories: Found category links, but none use the default WooCommerce "/product-category/" routing structure.`);
      } else {
        warnings.push("Product Categories: Section found, but contains no valid markdown links.");
      }
    } else {
      failed.push("Product Categories: Missing \"## Product Categories\" section.");
    }

    // 5. Featured Products Section Check (WooCommerce single product routing)
    const productsBlock = getSectionContent("Featured Products");
    if (productsBlock) {
      // Matches standard markdown links containing "/product/"
      const specificLinks = productsBlock.match(/\[([^\]]+)\]\(([^)]*\/product\/[^)]*)\)/gi) || [];
      const genericLinks = productsBlock.match(/\[([^\]]+)\]\(([^)]*)\)/gi) || [];
      
      if (specificLinks.length > 0) {
        passed.push(`Featured Products: Found "## Featured Products" with ${specificLinks.length} product link(s) matching WooCommerce default "/product/".`);
      } else if (genericLinks.length > 0) {
        warnings.push(`Featured Products: Found product links, but none use the default WooCommerce "/product/" routing structure.`);
      } else {
        warnings.push("Featured Products: Section found, but contains no valid product links.");
      }
    } else {
      failed.push("Featured Products: Missing \"## Featured Products\" section.");
    }

    // 6. Blog / Resources Section Check
    const blogBlock = getSectionContent("Buying Guides") || getSectionContent("Resources") || getSectionContent("Blog");
    if (blogBlock) {
      const blogLinks = blogBlock.match(/\[([^\]]+)\]\(([^)]*)\)/gi) || [];
      if (blogLinks.length > 0) {
        passed.push(`Blog/Guides: Found blog section with ${blogLinks.length} link(s) to resources.`);
      } else {
        warnings.push("Blog/Guides: Section found, but contains no resource links.");
      }
    } else {
      failed.push("Blog/Guides: Missing \"## Buying Guides\" or \"## Blog\" section.");
    }

    // 7. Policies Section Check
    const policiesBlock = getSectionContent("Policies");
    if (policiesBlock) {
      const links = policiesBlock.match(/\[([^\]]+)\]\(([^)]*)\)/gi) || [];
      const hasShipping = /shipping/i.test(policiesBlock);
      const hasReturns = /(return|refund)/i.test(policiesBlock);
      let statusStr = `Policies: Found "## Policies" with ${links.length} policy links.`;
      
      if (hasShipping && hasReturns) {
        passed.push(`${statusStr} References to both Shipping and Returns are present.`);
      } else {
        warnings.push(`${statusStr} Missing references for: ${[hasShipping ? "" : "Shipping", hasReturns ? "" : "Returns/Refund"].filter(Boolean).join(", ")}.`);
      }
    } else {
      failed.push("Policies: Missing \"## Policies\" section.");
    }

    // 8. Contact Details Check
    const contactBlock = getSectionContent("Contact");
    if (contactBlock) {
      const hasEmail = /Email\s*:\s*\S+/i.test(contactBlock) || /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/i.test(contactBlock);
      const hasPhone = /Phone\s*:\s*\S+/i.test(contactBlock) || /\+?[0-9\s-]{7,20}/.test(contactBlock);
      
      if (hasEmail && hasPhone) {
        passed.push("Contact: Found \"## Contact\" with both Email and Phone details.");
      } else {
        warnings.push(`Contact: Section found, but missing details: ${[hasEmail ? "" : "Email", hasPhone ? "" : "Phone"].filter(Boolean).join(", ")}.`);
      }
    } else {
      failed.push("Contact: Missing \"## Contact\" section.");
    }

    // 9. Sitemap Check
    const sitemapMatch = content.match(/sitemap/i);
    const hasWordpressSitemap = content.match(/sitemap(_index)?\.xml/i) || content.match(/wp-sitemap\.xml/i);
    if (sitemapMatch) {
      if (hasWordpressSitemap) {
        passed.push(`Sitemap: Found WordPress-compatible sitemap XML reference.`);
      } else {
        warnings.push(`Sitemap: Sitemap reference found, but does not match standard WordPress patterns (sitemap_index.xml or wp-sitemap.xml).`);
      }
    } else {
      failed.push("Sitemap: Missing \"## sitemap\" section or XML sitemap links.");
    }

    // --- Output Results to Developer Console ---
    console.log("\n--- INSPECTION RESULTS (WooCommerce Spec Validation) ---");
    
    if (passed.length > 0) {
      console.log(`\n%c[✓] PASSED CHECKS (${passed.length}):`, "color: #2ed573; font-weight: bold;");
      passed.forEach(msg => console.log(" ✓ " + msg));
    }
    
    if (warnings.length > 0) {
      console.log(`\n%c[⚠] WARNINGS (${warnings.length}):`, "color: #ffa502; font-weight: bold;");
      warnings.forEach(msg => console.log(" ⚠ " + msg));
    }
    
    if (failed.length > 0) {
      console.log(`\n%c[✗] FAILED CHECKS (${failed.length}):`, "color: #ff4757; font-weight: bold;");
      failed.forEach(msg => console.log(" ✗ " + msg));
    }
    
    console.log("\n-------------------------------------------");
    console.log("RAW PREVIEW (First 200 characters):");
    console.log(content.length > 200 ? content.substring(0, 200) + "..." : content);

  } catch (err) {
    console.log("%c[✗] llms.txt NOT FOUND (Network Error or CORS issue): " + err.message, "color: #ff4757; font-weight: bold;");
  }
})();
