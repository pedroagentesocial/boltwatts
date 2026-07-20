export const siteConfig = {
  COMPANY_LEGAL_NAME: "COMPANY_LEGAL_NAME",
  CONTACT_EMAIL: "CONTACT_EMAIL",
  CONTACT_PHONE: "CONTACT_PHONE",
  BUSINESS_ADDRESS: "BUSINESS_ADDRESS",
  EFFECTIVE_DATE: "EFFECTIVE_DATE",
  LAST_UPDATED: "LAST_UPDATED",
  WEBSITE_URL: "WEBSITE_URL",
  JURISDICTION: "JURISDICTION",
  phoneDisplay: "PHONE_PLACEHOLDER",
  // Sin teléfono aún: dejamos el href indefinido para que los botones "Llamar"
  // queden inertes (no marcan a un placeholder) hasta tener el número real.
  phoneHref: undefined as string | undefined,
  phoneNumber: "PHONE_PLACEHOLDER",
  email: "EMAIL_PLACEHOLDER",
  hoursDisplay: "HOURS_PLACEHOLDER",
  address: {
    street: "ADDRESS_STREET_PLACEHOLDER",
    locality: "LOCALITY_PLACEHOLDER",
    region: "REGION_PLACEHOLDER",
    postalCode: "POSTAL_PLACEHOLDER",
    country: "COUNTRY_PLACEHOLDER",
  },
  socialLinks: {
    instagram: "SOCIAL_INSTAGRAM",
    facebook: "SOCIAL_FACEBOOK",
    linkedin: "SOCIAL_LINKEDIN",
    youtube: "SOCIAL_YOUTUBE",
  },
  GOOGLE_REVIEWS_URL: "GOOGLE_REVIEWS_URL",
  licensedAndInsured: false,
} as const;
