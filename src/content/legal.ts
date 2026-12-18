import { site } from "@/config/site";

/**
 * Privacy policy — PLACEHOLDER. Replace with the client's approved text
 * before launch (not editable in the backoffice on purpose).
 */
export const privacyPolicy = {
  path: "/privacy-policy",
  title: "Privacy Policy",
  seoTitle: `Privacy Policy — ${site.name}`,
  description: `How ${site.name} handles personal data.`,
  updated: "Last updated: —",
  sections: [
    {
      title: "Who we are",
      paragraphs: [`This website is operated by ${site.name}. Contact details are on the Contact page.`],
    },
    {
      title: "What we collect",
      paragraphs: [
        "When you use the contact form we store your name, email address and message so we can reply. We do not use tracking or advertising cookies.",
      ],
    },
    {
      title: "How long we keep it",
      paragraphs: ["Messages are kept only as long as needed to answer and follow up on your enquiry."],
    },
    {
      title: "Your rights",
      paragraphs: ["You can ask to access, correct or delete your data at any time by writing to the email address on the Contact page."],
    },
  ],
};
