import { APP_NAME } from "../config/env"

export const LEGAL_EFFECTIVE_DATE = "30 November 2026"
export const LEGAL_CONTACT_EMAIL = "hello@jamatconnect.com"

export const PRIVACY_POLICY_SECTIONS = [
    {
        title: "Introduction",
        paragraphs: [
            `This Privacy Policy explains how ${APP_NAME} ("we", "us", or "our") collects, uses, stores, and shares personal information when you use our mobile application and related services.`,
            `${APP_NAME} is a community platform that helps members discover trusted local businesses, specials, jobs, and marketplace listings. By using the app, you agree to this Privacy Policy.`,
        ],
    },
    {
        title: "Information we collect",
        paragraphs: [
            "Account information: name, email address, phone number, profile photo, password (stored securely in hashed form), and referral or invite details.",
            "Profile and activity information: saved businesses and jobs, marketplace listings you create, job applications, business reviews, deal redemptions, and in-app preferences.",
            "Business information: if you list a business, we collect business name, description, category, contact details, address, opening hours, logos, cover images, jobs, and specials.",
            "Location information: with your permission, approximate or precise location so we can show nearby businesses, specials, and related content. You can deny or withdraw location permission in your device settings.",
            "Device and technical information: device type, operating system, app version, push notification tokens, and basic diagnostics needed to keep the service reliable and secure.",
            "Communications: messages you send through Contact Us or other support channels.",
        ],
    },
    {
        title: "How we use your information",
        paragraphs: [
            "To create and manage your account, verify community access through invites, and personalise your experience.",
            "To operate core features such as business discovery, reviews, specials redemption, job applications, marketplace listings, referrals, and notifications.",
            "To communicate with you about account activity, approvals, applications, reviews, redemptions, reminders, and important service updates.",
            "To improve safety, prevent abuse, enforce our Terms, and protect members, businesses, and the platform.",
            "To analyse aggregated usage trends so we can improve the app. We do not sell your personal information.",
        ],
    },
    {
        title: "How we share information",
        paragraphs: [
            "With other members and businesses as needed to operate the product. For example, businesses may see your name and relevant details when you leave a review, redeem a deal, or apply for a job; marketplace sellers may see contact details needed to complete a transaction.",
            "With service providers who help us host, store, send push notifications, process media, or support operations, under appropriate confidentiality and security obligations.",
            `When required by law, regulation, legal process, or to protect the rights, safety, and integrity of ${APP_NAME}, our users, or the public.`,
            "If the business is transferred or reorganised, personal information may be transferred as part of that process, subject to ongoing privacy protections.",
        ],
    },
    {
        title: "Location data",
        paragraphs: [
            "Location is used to sort and display nearby content. If you decline location access, some features may fall back to a default area or show limited proximity results.",
            "We do not continuously track your movements for advertising. Location permission remains under your control on your device.",
        ],
    },
    {
        title: "Push notifications",
        paragraphs: [
            "With your permission, we may send push notifications about reviews, applications, business status, marketplace reminders, referrals, and other relevant activity.",
            "You can turn notifications off in your device settings at any time. Doing so may limit timely updates from the app.",
        ],
    },
    {
        title: "Data retention and security",
        paragraphs: [
            "We keep personal information for as long as your account remains active and as needed to provide the service, meet legal obligations, resolve disputes, and enforce our agreements.",
            "We use reasonable technical and organisational measures to protect information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
        ],
    },
    {
        title: "Your choices and rights",
        paragraphs: [
            "You can update profile details from within the app. You may request correction of inaccurate information or ask about the personal data we hold about you.",
            "You may request account deletion by contacting us. Some information may be retained where required for legal, security, fraud-prevention, or operational reasons.",
            "Depending on where you live, you may have additional rights under applicable privacy laws. Contact us to exercise those rights.",
        ],
    },
    {
        title: "Children",
        paragraphs: [
            `${APP_NAME} is intended for adults in the community. We do not knowingly collect personal information from children under 16. If you believe a child has provided information to us, contact us and we will take appropriate steps.`,
        ],
    },
    {
        title: "Changes to this policy",
        paragraphs: [
            "We may update this Privacy Policy from time to time. The effective date above will change when we do. Continued use of the app after an update means you accept the revised policy.",
        ],
    },
    {
        title: "Contact us",
        paragraphs: [
            `If you have privacy questions or requests, contact us at ${LEGAL_CONTACT_EMAIL} or through More → Contact Us in the app.`,
        ],
    },
]

export const TERMS_AND_CONDITIONS_SECTIONS = [
    {
        title: "Agreement to these terms",
        paragraphs: [
            `These Terms & Conditions ("Terms") govern your use of ${APP_NAME}. By creating an account or using the app, you agree to these Terms and our Privacy Policy.`,
            "If you do not agree, do not use the app.",
        ],
    },
    {
        title: "Who may use the app",
        paragraphs: [
            `${APP_NAME} is an invite-based community platform. Access may require a valid referral or invite code from an existing member.`,
            "You must provide accurate information, keep your login details secure, and be responsible for activity under your account.",
            "You must be legally able to enter into these Terms in your place of residence.",
        ],
    },
    {
        title: "Our service",
        paragraphs: [
            `${APP_NAME} helps members discover community businesses, specials, jobs, and marketplace listings. Features may change over time as we improve the product.`,
            "Browsing may be available more broadly than certain actions. Some actions may require membership, approval, or other eligibility rules communicated in the app.",
        ],
    },
    {
        title: "Membership and payments",
        paragraphs: [
            "If paid membership, business plans, ad credits, or sponsored placements are offered, pricing, inclusions, renewal, and cancellation details will be shown at the point of purchase.",
            "Fees already charged for completed periods or consumed credits are generally non-refundable except where required by law or expressly stated by us.",
        ],
    },
    {
        title: "Business listings",
        paragraphs: [
            "Business owners are responsible for the accuracy of their listing, contact details, hours, images, jobs, and specials.",
            "We may review, approve, reject, suspend, or remove business content that is inaccurate, misleading, harmful, or inconsistent with community standards.",
            "Appearing in the directory does not mean we endorse a business beyond providing the platform.",
        ],
    },
    {
        title: "Reviews",
        paragraphs: [
            "Members may leave one review per business. Reviews must be honest, respectful, and based on genuine experience.",
            "You may delete your own review. You may not leave fake reviews, manipulate ratings, impersonate others, or harass businesses or members.",
            "We may remove reviews that violate these Terms or applicable law.",
        ],
    },
    {
        title: "Specials and redemptions",
        paragraphs: [
            "Specials are offered by businesses. Availability, terms, and validity are set by the business and may change or end.",
            "Redemption codes are typically one-time use and may expire. Misuse, resale, or fraudulent redemption may result in account action.",
            `${APP_NAME} is not responsible for the quality of goods or services redeemed at a business.`,
        ],
    },
    {
        title: "Jobs",
        paragraphs: [
            `Job posts are created by businesses or employers. ${APP_NAME} does not guarantee employment outcomes.`,
            "Applicants are responsible for the accuracy of application information. Employers are responsible for lawful hiring practices and how they handle applicant data.",
        ],
    },
    {
        title: "Marketplace",
        paragraphs: [
            `Marketplace listings and transactions are between buyers and sellers. ${APP_NAME} is not a party to those transactions and does not guarantee item condition, payment, delivery, or safety.`,
            "Do not list prohibited, illegal, counterfeit, unsafe, or misleading items. Contact between users should remain respectful and lawful.",
        ],
    },
    {
        title: "Acceptable use",
        paragraphs: [
            "You agree not to misuse the app, including by attempting unauthorised access, scraping, spamming, harassment, fraud, impersonation, or posting unlawful or harmful content.",
            `You agree not to interfere with the integrity or performance of the service or to use it in a way that harms the community trust that ${APP_NAME} is built on.`,
        ],
    },
    {
        title: "Content and intellectual property",
        paragraphs: [
            `You retain ownership of content you submit, but grant ${APP_NAME} a non-exclusive licence to host, display, and use that content as needed to operate and promote the service.`,
            `The ${APP_NAME} name, branding, design, and software are owned by us or our licensors and may not be copied or used without permission.`,
        ],
    },
    {
        title: "Disclaimers",
        paragraphs: [
            `The app is provided on an "as is" and "as available" basis. To the fullest extent permitted by law, we disclaim warranties of uninterrupted availability, fitness for a particular purpose, and error-free operation.`,
            "Community content, business offers, jobs, and marketplace listings are provided by users and third parties. Verify important details yourself before relying on them.",
        ],
    },
    {
        title: "Limitation of liability",
        paragraphs: [
            `To the maximum extent permitted by law, ${APP_NAME} and its operators are not liable for indirect, incidental, special, consequential, or punitive damages, or for loss of profits, data, goodwill, or business opportunities.`,
            "Where liability cannot be excluded, it is limited to the amount you paid us in the 12 months before the claim, or AUD $100 if you have not paid us, to the extent permitted by law.",
        ],
    },
    {
        title: "Suspension and termination",
        paragraphs: [
            "We may suspend or terminate access if you breach these Terms, misuse the platform, or create risk for the community.",
            "You may stop using the app at any time. Provisions that by nature should survive termination will continue to apply.",
        ],
    },
    {
        title: "Governing law",
        paragraphs: [
            "These Terms are governed by the laws of Victoria, Australia. Courts in Victoria will have non-exclusive jurisdiction, without limiting any non-waivable consumer protections that apply to you.",
        ],
    },
    {
        title: "Contact",
        paragraphs: [
            `Questions about these Terms can be sent to ${LEGAL_CONTACT_EMAIL} or submitted through More → Contact Us in the app.`,
        ],
    },
]
