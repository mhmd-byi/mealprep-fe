import { useMemo, useState } from "react";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { ChevronDown, ChevronRight, ChevronUp, Search, X } from "lucide-react";
import { WHATSAPP_URL } from "../../navTones";
import { faqData } from "./data";
import { searchFaqs } from "./search";

const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z";

const WhatsAppGlyph = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d={WHATSAPP_PATH} fill="currentColor" />
  </svg>
);

export const HelpPage = () => {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState({ query: "", question: faqData[0]?.question ?? null });

  const results = useMemo(() => searchFaqs(faqData, query), [query]);
  const searching = query.trim().length > 0;
  const openQuestion = picked.query === query ? picked.question : results[0]?.question ?? null;

  const toggle = (question) => {
    setPicked({ query, question: openQuestion === question ? null : question });
  };

  return (
    <DashboardLayoutComponent>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-3 sm:space-y-6 max-w-5xl">
          <div>
            <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; FAQs</p>
            <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">Frequently Asked Questions</h2>
            <p className="text-sm text-gray-500">Search or browse quick answers to common questions.</p>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 w-[18px] h-[18px] text-gray-400 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search, e.g. cancel meal or invoice"
                aria-label="Search FAQs"
                className="py-2.5 pr-10 pl-10 w-full text-base text-gray-900 bg-white rounded-xl border border-gray-200 shadow-sm outline-none sm:text-sm focus:border-theme-color-1 focus:ring-1 focus:ring-theme-color-1 placeholder:text-gray-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="flex absolute right-2 top-1/2 justify-center items-center w-6 h-6 text-gray-600 bg-gray-100 rounded-full -translate-y-1/2 hover:bg-gray-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {searching && (
              <p className="text-xs text-gray-500">
                {results.length === 0
                  ? "No matching questions"
                  : `${results.length} matching ${results.length === 1 ? "question" : "questions"}`}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-3">
            <div className="order-last lg:order-first lg:col-span-1">
              <div className="flex flex-col gap-3 p-4 bg-green-50 rounded-2xl border border-green-100 sm:flex-row sm:items-center lg:flex-col lg:items-stretch lg:sticky lg:top-6">
                <div className="flex flex-1 gap-3 items-center min-w-0">
                  <div className="flex flex-shrink-0 justify-center items-center w-11 h-11 text-green-600 bg-green-100 rounded-full">
                    <WhatsAppGlyph className="w-[22px] h-[22px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold text-gray-900">Still need help?</p>
                    <p className="text-sm text-gray-600">Chat with our support team on WhatsApp for quick assistance.</p>
                  </div>
                </div>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-shrink-0 gap-2 justify-center items-center px-4 py-2.5 text-sm font-semibold text-white rounded-full bg-theme-color-1 hover:opacity-90"
                >
                  <WhatsAppGlyph className="w-4 h-4" />
                  Chat on WhatsApp
                  <ChevronRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-2">
              {results.length === 0 ? (
                <div className="flex flex-col gap-1 items-center px-4 py-5 text-center bg-white rounded-2xl border border-gray-100">
                  <div className="flex justify-center items-center mb-1 w-10 h-10 text-gray-400 bg-gray-100 rounded-full">
                    <Search className="w-5 h-5" />
                  </div>
                  <p className="font-semibold text-gray-900">No answers found</p>
                  <p className="text-sm text-gray-500">
                    Try different words, or chat with us on WhatsApp <span className="lg:hidden">below</span>
                    <span className="hidden lg:inline">alongside</span>.
                  </p>
                </div>
              ) : (
                results.map((faq) => {
                  const isOpen = openQuestion === faq.question;
                  return (
                    <div key={faq.question} className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        className="flex gap-3 justify-between items-center p-4 w-full text-left hover:bg-gray-50"
                        onClick={() => toggle(faq.question)}
                      >
                        <span className="font-semibold text-gray-900">{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="flex-shrink-0 w-4 h-4 text-theme-color-1" />
                        ) : (
                          <ChevronDown className="flex-shrink-0 w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      {isOpen && <div className="p-4 text-sm text-gray-600 border-t border-gray-100">{faq.answer}</div>}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};
