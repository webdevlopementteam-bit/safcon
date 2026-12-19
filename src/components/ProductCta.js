"use client";

import Icon from "@/components/Icon";
import { openEnquiry } from "@/components/EnquiryPopup";
import { contact, siteUrl } from "@/data/site";

// "Get Quote" (opens the enquiry popup for this product) + WhatsApp chat with a pre-filled message.
export default function ProductCta({ product, path }) {
  const whatsappText = `Hi Safcon, I am interested in the ${product}. Please share the price and details.\n${siteUrl}${path}`;

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => openEnquiry(product)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-7 py-3 text-[16px] font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-navy"
      >
        Get Quote
        <Icon name="long-arrow-alt-right" className="h-4 w-4" />
      </button>
      <a
        href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(whatsappText)}`}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3 text-[16px] font-semibold text-white shadow-lg shadow-[#25D366]/25 transition-colors hover:bg-[#1da851]"
      >
        <Icon name="whatsapp" className="h-5 w-5" />
        WhatsApp
      </a>
    </div>
  );
}
