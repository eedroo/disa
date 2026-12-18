import { photo } from "@/lib/images";

/** Contact page and form. Editable in Texts → Contact. Topics: src/config/site.ts. */
export const contact = {
  seo: {
    title: "Contact — Studio Name",
    description: "Get in touch with Studio Name for enquiries, commissions and collaborations.",
  },
  hero: {
    eyebrow: "Contact",
    title: "Get in touch",
    text: "Fill in the form and you will receive a reply as soon as possible.",
    image: photo("contact-side", "Studio detail"),
  },
  form: {
    name: "Name",
    email: "Email",
    topic: "Subject",
    message: "Message",
    about: "About",
    submit: "Send message",
    sending: "Sending…",
    success: "Thank you. Your message has been sent.",
    error: "Your message could not be sent. Please try again or write by email.",
    consent: "Your details are only used to answer your message.",
  },
  channels: {
    title: "Elsewhere",
  },
};
