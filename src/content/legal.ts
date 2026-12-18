import { site } from "@/config/site";

/**
 * Privacy policy — DRAFT for review, based on the decisions in the Contact & CRM
 * functional spec V1 (12-month retention, backoffice access only for Disa, no
 * tracking). Must be completed (data controller's full name and address) and
 * validated before launch. Not editable in the backoffice on purpose.
 */
export const privacyPolicy = {
  path: "/privacy-policy",
  title: "Privacy Policy",
  seoTitle: `Privacy Policy — ${site.name}`,
  description: `How ${site.name} handles the personal data sent through this website.`,
  updated: "Draft — to be validated before launch.",
  sections: [
    {
      title: "Who is responsible",
      paragraphs: [
        "This website presents the work of the artist Disa, based in Portugal, who is responsible for the personal data described here. [Full name and contact address to be added.]",
      ],
    },
    {
      title: "What we collect and why",
      paragraphs: [
        "When you use the contact form we receive your name, your email address, the type of enquiry, the artwork it refers to (if any) and your message. They are used only to reply to you and to continue the conversation you started.",
        "The legal basis is your request and your consent, given when you send the form. Your details are never used for marketing or newsletters, and never shared with unrelated third parties.",
      ],
    },
    {
      title: "Where it is kept",
      paragraphs: [
        "Messages are stored in the website's private database, which only Disa can access through a password-protected backoffice. An email notification is sent to Disa when a message arrives. The website is hosted by Vercel and the database by Neon.",
      ],
    },
    {
      title: "How long",
      paragraphs: ["Messages are kept for 12 months and then deleted or reviewed, unless a longer period is needed to complete an acquisition you asked for."],
    },
    {
      title: "Cookies",
      paragraphs: ["The public website uses no tracking, advertising or analytics cookies."],
    },
    {
      title: "Your rights",
      paragraphs: [
        "You can ask at any time to access, correct or delete your data, or withdraw your consent, by writing through the contact form or to the email address on the Contact page. You can also complain to the Portuguese data protection authority (CNPD).",
      ],
    },
  ],
};
