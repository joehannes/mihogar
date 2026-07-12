// Site-wide contact settings.
//
// ⚠️ Replace these placeholders with the agency's real contact points before
// going live. The WhatsApp number must be digits only, in international
// format without "+" or spaces (e.g. Dominican Republic: 1809XXXXXXX).
export const CONTACT = {
  whatsappNumber: '18095550123', // TODO: real WhatsApp business number
  email: 'hola@mihogar-demo.com', // TODO: real enquiries inbox
}

// Build a wa.me deep link with a prefilled message.
export function waLink(message) {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`
}

// Build a mailto: link with subject + body.
export function mailtoLink(subject, body) {
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
