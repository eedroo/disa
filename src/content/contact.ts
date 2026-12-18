/**
 * Contact — copy V1 (05 Contact) + messages from the Contact & CRM functional spec V1 (2.4).
 * Editable in Backoffice → Texts → Contact. Enquiry types: src/config/site.ts.
 */
export const contact = {
  seo: {
    title: "Contact — Disa",
    description: "Get in touch with Disa about a painting, an exhibition, a collaboration or anything else.",
  },
  hero: {
    eyebrow: "Contact",
    title: "Get in touch",
    text: "Whether you have a question about a painting, an idea to share or simply wish to connect, Disa would love to hear from you.",
  },
  artwork: {
    title: "Interested in a particular work?",
    paragraphs: ["If a painting caught your attention, send an enquiry.", "Disa will personally get back to you and share more about the story behind the piece."],
    cta: { label: "Enquire about an artwork" },
  },
  general: {
    title: "Other conversations are welcome.",
    text: "For collaborations, exhibitions, press enquiries or anything else you'd like to discuss, feel free to reach out.",
    cta: { label: "Send an email" },
  },
  form: {
    eyebrow: "A letter to the studio",
    title: "Leave a message",
    note: "Every message is read by Disa herself. Choose what you would like to talk about, and she will reply as soon as she can.",
    name: "Name",
    email: "Email",
    topic: "What would you like to talk about?",
    artwork: "Artwork",
    artworkOptional: "(optional)",
    message: "Message",
    privacy: "I agree that my details are used only to reply to this message.",
    privacyLink: "Read the Privacy Policy",
    submit: "Send message",
    sending: "Sending",
    successTitle: "Thank you for reaching out.",
    successText: "Your message has been received. Disa will be in touch as soon as possible.",
    successCta: "Explore the works",
    errors: {
      validation: "Please check the information provided and try again.",
      submission: "Something went wrong while sending your message. Please try again later.",
      name: "Please add your name.",
      email: "Please add a valid email address.",
      message: "Please write a short message.",
      privacy: "Please confirm you have read the Privacy Policy.",
    },
  },
  social: {
    title: "Stay connected",
    text: "Follow Disa on Instagram for glimpses of her work and creative world.",
    handle: "@auntiegriselda",
    cta: { label: "Follow @auntiegriselda" },
  },
  closing: {
    title: "Looking forward to hearing from you.",
    emailPending: "Contact email to be confirmed.",
  },
};
