import React from 'react';
import { getWhatsAppLink } from '../../utils/helpers';
import { FiMessageCircle } from 'react-icons/fi';

export default function WhatsAppFloat() {
  const msg = 'Hi StyleCart! I need help with ordering.';
  return (
    <a
      href={getWhatsAppLink(msg)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-40 w-14 h-14 bg-green-500 text-white rounded-full shadow-xl hover:bg-green-600 hover:shadow-green-500/40 hover:scale-105 transition-all duration-300 flex items-center justify-center"
      title="Order via WhatsApp"
    >
      <FiMessageCircle size={24} />
    </a>
  );
}
