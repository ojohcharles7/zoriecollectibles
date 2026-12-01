import { STORE } from "@/lib/config";

export function WhatsAppFloat({ whatsapp }: { whatsapp?: string }) {
  return (
    <a
      href={`https://wa.me/${whatsapp || STORE.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 bg-[#25D366] w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition storefront-only"
      aria-label="Chat on WhatsApp"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="white" aria-hidden>
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.87.5 3.7 1.44 5.3L2 22l4.9-1.53a9.9 9.9 0 0 0 5.14 1.43h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.87 9.87 0 0 0 12.04 2zm5.8 14.14c-.24.68-1.4 1.3-1.93 1.35-.5.06-1.1.08-1.78-.11-.41-.12-.94-.3-1.6-.6-2.83-1.22-4.67-4.07-4.81-4.26-.14-.19-1.15-1.53-1.15-2.92s.73-2.07.98-2.35c.25-.28.55-.35.73-.35h.53c.17 0 .4-.06.63.48.24.56.8 1.95.87 2.09.07.14.11.31.02.5-.09.19-.14.31-.28.48-.14.16-.29.36-.42.48-.14.14-.29.29-.12.57.17.28.75 1.24 1.61 2 1.11.99 2.04 1.3 2.32 1.44.28.14.44.12.6-.07.17-.19.71-.83.9-1.11.19-.28.38-.23.63-.14.26.09 1.63.77 1.9.91.28.14.46.21.53.33.07.12.07.68-.16 1.36z" />
      </svg>
    </a>
  );
}
