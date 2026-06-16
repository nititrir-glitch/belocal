// Site-wide configuration.

// Online booking + payment. OFF for now → the site is a browsable catalog and
// customers enquire via phone/email. Flip on later (set
// NEXT_PUBLIC_COMMERCE_ENABLED=true) once the 2C2P gateway is configured to
// enable cart, checkout and online payment.
export const COMMERCE_ENABLED = process.env.NEXT_PUBLIC_COMMERCE_ENABLED === "true";

// Contact details (shown on the Contact page and booking CTAs).
export const CONTACT = {
  office: "Số 22 ngõ 15 Bùi Ngọc Dương, Bạch Mai, Hà Nội, Việt Nam",
  phoneDisplay: "0936 355 009",
  phoneTel: "+84936355009",
  email: "travel.belocal@gmail.com",
};
