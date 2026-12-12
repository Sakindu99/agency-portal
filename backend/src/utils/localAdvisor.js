import { OFF_TOPIC_REFUSAL } from './chatGuard.js';

/**
 * Built-in Smart Website Blueprint Advisor (Fallback Engine).
 * Ensures the chatbot stays helpful and strictly scoped even if an external AI
 * provider is temporarily unreachable or rate-limited.
 */
export function generateLocalWebsiteAdvice(message) {
  const text = String(message || '').toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|good\s+(morning|afternoon|evening)|yo|bro)\b[!.\s]*$/i.test(text.trim())) {
    return (
      "Hi there! I'm **Studio Trio's Website Planning Assistant**.\n\n" +
      "Tell me about your business or website idea (for example: a **barber shop**, **food city / grocery store**, **restaurant**, **clothing store**, or **custom web app**), and I'll help you plan:\n" +
      '- Recommended pages & core features\n' +
      '- The best tech stack for your goals\n' +
      '- Rough timeline & next steps with our 3-member studio'
    );
  }

  // Barber Shop / Salon / Spa
  if (/\b(barber|salon|haircut|hair\s*cut|grooming|spa|beauty)\b/i.test(text)) {
    return (
      '### Barber Shop / Salon Website Blueprint\n\n' +
      '**Core Pages & Features:**\n' +
      '- **Home & Style Gallery:** Showcase cuts, beard styling, shop vibe, and opening hours.\n' +
      '- **Services & Pricing Menu:** Haircut, fade, beard trim, combo packages with duration & price.\n' +
      '- **Online Appointment Booking:** Clients pick a barber, service, date, and available time slot.\n' +
      '- **Barber Profiles & Reviews:** Build trust with photos, specialties, and customer testimonials.\n' +
      '- **Admin Schedule Dashboard:** Manage bookings, block off-days, and view daily appointments.\n\n' +
      '**Recommended Tech Stacks:**\n' +
      '- **MERN Stack (MongoDB, Express, React, Node.js) — Best for custom booking:** Full control over barber slots, client login/booking history, and zero monthly SaaS commissions.\n' +
      '- **Next.js + Tailwind:** Great if local Google SEO (*"barber shop near me"*) is your #1 priority.\n\n' +
      '**Estimated Timeline:** 2–4 weeks. Click **"Send Plan to Studio"** below to get a tailored quote from our team!'
    );
  }

  // Food City / Supermarket / Grocery
  if (/\b(food\s*city|supermarket|grocery|groceries|mart|mini\s*mart|vegetables|delivery\s*store)\b/i.test(text)) {
    return (
      '### Food City / Online Grocery Website Blueprint\n\n' +
      '**Core Pages & Features:**\n' +
      '- **Categorized Product Catalog:** Fresh produce, dairy, beverages, household essentials, plus instant search & filters.\n' +
      '- **Smart Cart & Delivery Slots:** Weight/quantity selectors, promo/discount badges, and delivery time-slot selection.\n' +
      '- **Customer Accounts & Reorder:** Save delivery addresses, track order status, and 1-click reorder weekly baskets.\n' +
      '- **Inventory & Order Admin Panel:** Update stock levels, prices, daily deals, and mark orders *Packed → Out for Delivery → Delivered*.\n\n' +
      '**Recommended Tech Stacks:**\n' +
      '- **MERN Stack (MongoDB, Express, React, Node.js) — Recommended:** Handles thousands of SKUs, flexible product attributes (grams/packs/brands), real-time order status, and custom admin inventory.\n' +
      '- **WooCommerce / Shopify:** Faster launch for basic catalogs, though custom delivery-slot rules and local payment flows are easier to tailor in MERN.\n\n' +
      '**Estimated Timeline:** 4–6 weeks. Want to refine delivery zones or payment options?'
    );
  }

  // Restaurant / Cafe / Bakery
  if (/\b(restaurant|cafe|coffee|bakery|cake|food\s*order|pizza|kitchen|catering)\b/i.test(text)) {
    return (
      '### Restaurant / Cafe Website Blueprint\n\n' +
      '**Core Pages & Features:**\n' +
      '- **Interactive Digital Menu:** Categorized dishes, dietary tags, photos, and add-ons.\n' +
      '- **Online Ordering / Table Reservation:** Pickup or delivery checkout plus table booking.\n' +
      '- **Specials & Location Map:** Daily offers, opening hours, Google Maps embed, and WhatsApp quick-contact.\n' +
      '- **Kitchen / Admin Order Board:** Live incoming orders with status updates.\n\n' +
      '**Recommended Tech Stack:** **MERN Stack (MongoDB, Express, React, Node.js)** for custom ordering & admin dashboard, with Tailwind CSS for a fast mobile-first menu.\n\n' +
      '**Estimated Timeline:** 3–5 weeks.'
    );
  }

  // Tech Stacks question
  if (/\b(stack|tech\s*stack|mern|next\.?js|wordpress|shopify|react|node|mongodb|database|framework)\b/i.test(text)) {
    return (
      '### Available Tech Stacks for Your Website\n\n' +
      '1. **MERN Stack (MongoDB, Express.js, React, Node.js) — Our Studio Specialty:**\n' +
      '   - Best for custom web apps, client portals, booking systems (barber shops, clinics), and custom e-commerce (food cities, stores) with full admin dashboards and strict role-based security.\n' +
      '2. **React + Tailwind CSS (Static / Landing Site):**\n' +
      '   - Best for ultra-fast company profiles, portfolios, and brochure websites on a lean budget.\n' +
      '3. **Next.js (React Full-Stack):**\n' +
      '   - Best when heavy Google SEO + server-side rendering + blog/content speed are top priorities.\n' +
      '4. **Shopify / WooCommerce:**\n' +
      '   - Best if you want pre-built plug-and-play retail templates and don\'t need custom backend workflows.\n\n' +
      'Tell me what kind of business you\'re building for, and I\'ll recommend the exact best fit!'
    );
  }

  // Pricing / Budget / Timeline
  if (/\b(price|pricing|cost|budget|how\s*much|timeline|how\s*long|weeks|months)\b/i.test(text)) {
    return (
      '### Typical Website Scopes & Timelines\n\n' +
      '- **Starter Business / Portfolio Website (1–2 weeks):** Home, About, Services, Gallery, Contact form, mobile-responsive design.\n' +
      '- **Booking / Service Platform (2–4 weeks):** Everything above + online appointments (e.g., barber shop, salon, clinic) + Admin Dashboard.\n' +
      '- **Full-Stack E-Commerce / Custom Web App (4–6+ weeks):** Product catalog, cart, user accounts, order tracking, inventory management (e.g., Food City, multi-role SaaS).\n\n' +
      'Share your exact features and I can narrow down the best build plan—then click **"Send Plan to Studio"** to get an exact quote!'
    );
  }

  // Generic business/website idea catch-all
  if (/\b(build|website|site|web\s*app|store|shop|business|portal|app|idea|page|feature|design|host|deploy|client)\b/i.test(text)) {
    return (
      '### Custom Website Plan — Let\'s Scope It Out\n\n' +
      'We can build a tailored site for your exact business using a modern, mobile-first architecture:\n' +
      '- **Essential Public Pages:** Home, About Us, Services/Catalog, Gallery/Reviews, and Contact/Booking.\n' +
      '- **Interactive Functionality:** Online bookings, shopping cart, customer accounts, or custom calculators depending on your workflow.\n' +
      '- **Admin Control Panel:** So you can easily update prices, items, schedules, and track customer requests.\n' +
      '- **Recommended Stack:** **MERN Stack (MongoDB, Express, React, Node.js)** + Tailwind CSS for speed, clean Dark/Light design, and room to grow.\n\n' +
      'Could you tell me **what type of business** it is and the **top 2–3 actions** you want visitors to take on the site?'
    );
  }

  return OFF_TOPIC_REFUSAL;
}
