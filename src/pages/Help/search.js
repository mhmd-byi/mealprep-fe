const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "am", "was", "be", "do", "does", "did", "i", "me", "my", "we", "our", "you", "your",
  "it", "its", "to", "of", "for", "in", "on", "at", "by", "from", "with", "and", "or", "what", "whats", "how", "when",
  "where", "why", "which", "who", "can", "could", "will", "would", "should", "this", "that", "there", "any", "about",
  "feature", "features", "please", "get", "want", "need", "kya", "hai", "kaise", "kab", "kaha", "kahan", "mera", "meri",
  "mujhe", "ka", "ki", "ke", "ko", "se", "par", "karna", "karu", "kare",
]);

const SUFFIXES = ["ations", "ation", "ings", "ing", "ies", "ied", "es", "ed", "s", "y", "e"];

const stem = (word) => {
  let s = word.toLowerCase();
  if (s.length > 5 && /is(e|ed|es|ing)$/.test(s)) s = s.replace(/is(e|ed|es|ing)$/, "iz$1");
  for (const suffix of SUFFIXES) {
    if (s.endsWith(suffix) && s.length - suffix.length >= 3) {
      s = s.slice(0, -suffix.length);
      break;
    }
  }
  if (s.length > 3 && /(.)\1$/.test(s)) s = s.slice(0, -1);
  return s;
};

const RAW_SYNONYMS = {
  food: ["menu", "meal"],
  dish: ["menu", "meal", "customize"],
  khana: ["meal", "menu", "food"],
  pay: ["billing", "subscription", "amount"],
  payment: ["billing", "amount"],
  paid: ["billing", "amount"],
  invoice: ["billing"],
  bill: ["billing"],
  receipt: ["billing", "invoice"],
  refund: ["billing", "cancel"],
  skip: ["cancel"],
  stop: ["cancel"],
  pause: ["cancel"],
  leave: ["cancel"],
  change: ["customize", "upgrade"],
  modify: ["customize"],
  edit: ["customize"],
  replace: ["customize"],
  deliver: ["tracking", "delivered"],
  track: ["tracking"],
  status: ["tracking"],
  count: ["tracking", "delivered"],
  plan: ["subscription"],
  subscribe: ["subscription"],
  renew: ["subscription", "upgrade"],
  buy: ["subscription", "choose"],
  price: ["subscription", "amount"],
  chat: ["whatsapp"],
  support: ["whatsapp", "help"],
  contact: ["whatsapp", "help", "care"],
  call: ["whatsapp", "care"],
  number: ["whatsapp", "care"],
  query: ["help"],
  complaint: ["help", "query"],
  problem: ["help", "query"],
  issue: ["help", "query"],
  time: ["till", "night"],
  timing: ["till", "night"],
  deadline: ["till"],
  cutoff: ["till"],
  history: ["tracking", "previous"],
};

const SYNONYMS = new Map(Object.entries(RAW_SYNONYMS).map(([word, related]) => [stem(word), related.map(stem)]));

const words = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

const normalise = (text) => words(text).join(" ");

const prepared = new WeakMap();

const prepare = (faq) => {
  let entry = prepared.get(faq);
  if (!entry) {
    entry = {
      question: words(faq.question).map(stem),
      answer: words(faq.answer).map(stem),
      full: normalise(`${faq.question} ${faq.answer}`),
    };
    prepared.set(faq, entry);
  }
  return entry;
};

const matches = (stems, terms) =>
  terms.some((term) => stems.some((s) => (term.length < 3 ? s === term : s.startsWith(term))));

export function searchFaqs(faqs, query) {
  const phrase = normalise(query);
  if (!phrase) return faqs;

  const tokens = words(query).filter((word) => !STOPWORDS.has(word) && word.length > 1);
  const scored = faqs.map((faq, index) => {
    const entry = prepare(faq);
    let score = entry.full.includes(phrase) ? 5 : 0;
    for (const token of tokens) {
      const base = stem(token);
      const terms = [base, ...(SYNONYMS.get(base) ?? [])];
      if (matches(entry.question, [base])) score += 4;
      else if (matches(entry.question, terms)) score += 3;
      else if (matches(entry.answer, terms)) score += 1;
    }
    return { faq, index, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.faq);
}
