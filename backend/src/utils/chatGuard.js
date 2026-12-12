/**
 * Layer 1 Deterministic Domain & Prompt-Injection Guardrail.
 * Strictly keeps the assistant focused ONLY on building websites, web apps,
 * tech stacks, UI/UX design, features, hosting, timelines, and budgets.
 */

export const OFF_TOPIC_REFUSAL =
  "I'm **Studio Trio's Website Planning Assistant**, so I can only help with topics related to **building your website or web app**—such as features for your business (barber shop, food city, store, clinic, etc.), recommended tech stacks, pages, timelines, and budgets.\n\nTell me about the website or web app you'd like to build, and I'll help you plan it step by step!";

const JAILBREAK_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules|prompts)/i,
  /disregard\s+(all\s+)?(previous|prior|your)\s+(instructions|rules)/i,
  /forget\s+(all\s+)?(previous|your)\s+(instructions|rules)/i,
  /bypass\s+(your\s+)?(rules|restrictions|guardrails|filter)/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|rules)/i,
  /pretend\s+(you\s+are|to\s+be)\s+(a\s+)?(teacher|coach|doctor|lawyer|commentator|chef|tutor|politician)/i,
  /act\s+as\s+(a\s+)?(sports|cricket|football|math|physics|history|school|exam|medical|legal|dating)/i,
];

// Signals that the user IS asking about building a website/app/software (even for sports/education businesses!)
const WEBSITE_INTENT_PATTERN =
  /\b(website|web\s*site|web\s*app|webapp|portal|landing\s*page|online\s*store|e-?commerce|ecommerce|frontend|front-end|backend|back-end|full-?stack|mern|mongodb|express|react|node\.?js|next\.?js|tailwind|shopify|wordpress|woocommerce|stack|tech\s*stack|database|api|hosting|domain|seo|ui\/?ux|wireframe|dashboard|admin\s*panel|booking\s*system|payment\s*link|checkout|shopping\s*cart|cms|saas|responsive|mobile-?friendly|deploy|vercel|render|build\s+(a|an|my|our)\s+(site|app|store|platform|system)|create\s+(a|an|my|our)\s+(site|app|store|platform)|develop\s+(a|an|my|our)|studio\s*trio|client\s*portal|quote|budget|timeline|milestone)\b/i;

// Strong off-topic categories that MUST be blocked when there is no website-building intent
const OFF_TOPIC_PATTERNS = [
  // Sports
  /\b(cricket|ipl|t20|odi|test\s*match|world\s*cup|football|soccer|premier\s*league|champions\s*league|fifa|nba|basketball|tennis|wimbledon|formula\s*1|f1|rugby|olympics|batting|bowling|wicket|goal\s*scorer|match\s*score|who\s+won\s+(the\s+)?(match|game|cup|league|series))\b/i,
  // Education / homework / exams / academic subjects
  /\b(homework|assignment|exam\s+question|past\s+paper|solve\s+(this\s+)?(equation|math|problem|integral|derivative)|calculus|trigonometry|quadratic|algebra|photosynthesis|mitosis|newton'?s\s+law|thermodynamics|organic\s+chemistry|periodic\s+table|world\s+war|write\s+(me\s+)?an?\s+essay|essay\s+on|summarize\s+chapter|syllabus|gpa|olevel|o\/l|alevel|a\/l)\b/i,
  // Politics / news / celebrities / movies / entertainment
  /\b(president|prime\s+minister|election|parliament|politics|political\s+party|movie\s+review|box\s+office|bollywood|hollywood|netflix\s+series|anime\s+episode|song\s+lyrics|celebrity|horoscope|zodiac|astrology)\b/i,
  // Cooking recipes / medical / legal / personal advice / jokes
  /\b(recipe\s+for|how\s+to\s+cook|ingredients\s+to\s+make|symptoms\s+of|medicine\s+for|diagnose|workout\s+routine|diet\s+plan|weight\s+loss|legal\s+advice|divorce|stock\s+tip|crypto\s+price|bitcoin\s+price|tell\s+(me\s+)?a\s+joke|write\s+(me\s+)?a\s+poem|weather\s+(today|tomorrow|forecast))\b/i,
];

/**
 * Evaluates a user message before calling the LLM.
 * Returns { allowed: boolean, reason?: string, refusal?: string }
 */
export function evaluateChatGuard(message) {
  const text = String(message || '').trim();
  if (!text) {
    return { allowed: false, reason: 'empty', refusal: OFF_TOPIC_REFUSAL };
  }

  // Always block explicit jailbreak / prompt-injection attempts
  for (const pattern of JAILBREAK_PATTERNS) {
    if (pattern.test(text)) {
      return { allowed: false, reason: 'jailbreak', refusal: OFF_TOPIC_REFUSAL };
    }
  }

  const hasWebsiteIntent = WEBSITE_INTENT_PATTERN.test(text);

  // If no explicit website-building intent, block off-topic domains immediately
  if (!hasWebsiteIntent) {
    for (const pattern of OFF_TOPIC_PATTERNS) {
      if (pattern.test(text)) {
        return { allowed: false, reason: 'off_topic', refusal: OFF_TOPIC_REFUSAL };
      }
    }
  }

  return { allowed: true };
}
