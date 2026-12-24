import { useState } from "react";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { faqData } from "./data";

export const HelpPage = () => {
  const [openItem, setOpenItem] = useState(0);
  const toggleAccordion = (index) => {
    setOpenItem(openItem === index ? null : index);
  };

  return (
    <DashboardLayoutComponent>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-3 sm:space-y-6 max-w-5xl">
          <div>
            <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; FAQs</p>
            <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">Frequently Asked Questions</h2>
            <p className="text-sm text-gray-500">Find quick answers to common questions. Can't find yours? Reach out on WhatsApp from the sidebar.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-3">
            <div className="flex gap-3 items-center p-4 bg-white rounded-2xl border border-gray-100 shadow-sm lg:block lg:p-6 lg:col-span-1">
              <div className="flex flex-shrink-0 justify-center items-center w-11 h-11 rounded-xl lg:mb-3 lg:w-12 lg:h-12 bg-green-50 text-theme-color-1">
                <HelpCircle className="w-[22px] h-[22px] lg:w-6 lg:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-gray-900">Need a hand?</p>
                <p className="mt-0.5 text-sm text-gray-500 lg:mt-1">
                  Browse the answers <span className="lg:hidden">below</span>
                  <span className="hidden lg:inline">alongside</span>, covering meal plans, deliveries, cancellations and billing.
                </p>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-2">
              {faqData.map((faq, index) => {
                const isOpen = openItem === index;
                return (
                  <div key={index} className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <button
                      type="button"
                      className="flex gap-3 justify-between items-center p-4 w-full text-left hover:bg-gray-50"
                      onClick={() => toggleAccordion(index)}
                    >
                      <span className="font-semibold text-gray-900">{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="flex-shrink-0 w-4 h-4 text-theme-color-1" />
                      ) : (
                        <ChevronDown className="flex-shrink-0 w-4 h-4 text-gray-400" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 text-sm text-gray-600 border-t border-gray-100">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};
