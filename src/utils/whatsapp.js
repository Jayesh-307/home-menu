/**
 * Formats the order message for WhatsApp:
 * *Dinner for 4, ready by 8:30 PM*
 * - Dal tadka x1
 * - Jeera rice x1
 * Note: less spicy
 */
export function formatOrderMessage({
  mealType,
  headcount,
  readyBy,
  items,
  orderNote,
}) {
  const timePart = readyBy && readyBy.trim() ? `, ready by ${readyBy.trim()}` : '';
  const header = `*${mealType} for ${headcount}${timePart}*`;

  const lines = items.map((item) => {
    const notePart = item.note && item.note.trim() ? ` (${item.note.trim()})` : '';
    return `- ${item.name} x${item.qty}${notePart}`;
  });

  if (orderNote && orderNote.trim()) {
    lines.push(`Note: ${orderNote.trim()}`);
  }

  return [header, ...lines].join('\n');
}

/**
 * Builds a wa.me URL with properly encoded text (preserving line breaks and special characters).
 */
export function buildWhatsAppUrl({ countryCode = '+91', phone = '', message }) {
  const digits = `${countryCode}${phone}`.replace(/[^\d]/g, '');
  const encodedText = encodeURIComponent(message);
  if (digits.length > 0 && phone.trim().length > 0) {
    return `https://api.whatsapp.com/send?phone=${digits}&text=${encodedText}`;
  }
  return `https://api.whatsapp.com/send?text=${encodedText}`;
}
