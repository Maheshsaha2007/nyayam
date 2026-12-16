import type { Language } from "./types";

export const TRANSLATIONS = {
  en: {
    topNotice: "Citizen Legal Access Portal — Bar Council Verified Advocates • Aadhaar e-KYC Protected",
    brandName: "NYAYAM",
    brandTagline: "Justice Within Reach",
    nav: {
      home: "Home",
      findLawyer: "Find a Lawyer",
      howItWorks: "How It Works",
      subscription: "Subscription",
      about: "About",
      help: "Help",
      lawyerPortal: "Lawyer Portal",
      profile: "My Profile",
      login: "Login / Verify",
      logout: "Sign Out",
    },
    hero: {
      eyebrow: "Verified Legal Aid & Citizen Consultation",
      headline: "Reliable Legal Counsel for Every Citizen of India.",
      subtext:
        "Connect directly with Bar Council–verified advocates at transparent fixed fees, or receive structured preliminary guidance under Indian law before you take your next step.",
      primaryCta: "Schedule a Meeting with a Lawyer",
      secondaryCta: "Browse Practice Areas",
      trustLine: "12+ Practice Areas • Fixed Session Fees • Recorded Evidence & Signed Consultation PDF",
    },
    emergency: {
      badge: "Immediate Preliminary Guidance",
      headline: "In case of emergency, we've got you.",
      subtext:
        "Unsure about your rights, an FIR, a legal notice, or an urgent dispute? Describe your situation to NYAY AI for step-by-step guidance under Indian statutes and required documents.",
      cta: "Talk to NYAY AI Now",
    },
    howItWorks: {
      title: "How NYAYAM Works",
      subtitle: "A transparent, four-stage process built around citizen clarity and legal accountability.",
      steps: [
        {
          num: "01",
          title: "Verify Identity (18+)",
          desc: "Sign in securely using Aadhaar OTP verification. Only a cryptographic hash and last 4 digits are stored.",
        },
        {
          num: "02",
          title: "Consult NYAY AI or Choose a Practice Area",
          desc: "Get plain-language Indian legal guidance first, or directly select from 12 specialized legal categories.",
        },
        {
          num: "03",
          title: "Pay Once, Consult Until Resolved",
          desc: "Book a verified advocate at a fixed session fee (up to 60 minutes fair-use) with mutual recording consent.",
        },
        {
          num: "04",
          title: "Receive Signed PDF & Recording",
          desc: "Download an official Consultation Record with your advocate's Bar Council ID, digital signature, advice, and recording link.",
        },
      ],
    },
    trust: {
      title: "Institutional Standards of Trust",
      items: [
        {
          title: "Bar Council Verified Advocates",
          desc: "Every advocate's State Bar Council enrollment number and court affiliation are verified prior to listing.",
        },
        {
          title: "Confidential & Consent-Driven",
          desc: "Video consultations begin only after explicit recording consent from both citizen and advocate.",
        },
        {
          title: "Zero Full-Aadhaar Storage",
          desc: "We never store your 12-digit Aadhaar number. Only a salted SHA-256 reference and last 4 digits are retained.",
        },
      ],
    },
    subscriptionTeaser: {
      eyebrow: "Retainer Plan",
      title: "Lawyer for You — Continuous Legal Protection",
      desc: "Keep a dedicated advocate on retainer for priority calls, unlimited legal chat, document review, and one free consultation every month.",
      cta: "View Retainer Plans",
    },
    faq: {
      title: "Frequently Asked Questions",
      items: [
        {
          q: "Is my 12-digit Aadhaar number stored on NYAYAM?",
          a: "No. Your full 12-digit Aadhaar number is never stored in our database. After OTP verification, we retain only an irreversible cryptographic hash and the last 4 digits for verification display.",
        },
        {
          q: "What does 'One session = one payment' mean?",
          a: "You pay the listed fixed consultation fee once for your issue and remain on the call until your immediate legal questions are addressed (subject to a 60-minute fair-use cap per session).",
        },
        {
          q: "Is NYAY AI a replacement for a human lawyer?",
          a: "No. NYAY AI provides informational guidance on Indian laws and required documents. You can escalate to a verified advocate at any point with one click.",
        },
        {
          q: "Are consultation calls recorded?",
          a: "Recordings occur only after both you and the advocate explicitly grant consent before the call begins. The recording reference is included in your downloadable PDF record.",
        },
      ],
    },
    charter: {
      title: "Citizen Legal Charter",
      subtitle: "Transparent • Fixed Fee • Recorded",
      verificationLabel: "Verification",
      verificationValue: "Aadhaar e-KYC (18+)",
      credentialLabel: "Advocate Credential",
      credentialValue: "State Bar Council ID",
      policyLabel: "Session Policy",
      policyValue: "1 Payment / Up to 60 min",
      outputLabel: "Post-Call Output",
      outputValue: "Signed PDF + Recording",
    },
    footer: {
      helplinesTitle: "National Emergency & Legal Helplines",
      nalsa: "NALSA Legal Aid",
      women: "Women Helpline",
      police: "Emergency Police",
      cyber: "Cyber Crime",
      platformTitle: "Platform",
      institutionalTitle: "Institutional",
      practiceAreas: "Practice Areas",
      verifiedAdvocates: "Verified Advocates",
      nyayAi: "NYAY AI Assistant",
      howItWorks: "How It Works",
      lawyerForYou: "Lawyer for You",
      about: "About NYAYAM",
      help: "Citizen Help & FAQs",
      aadhaarLogin: "Aadhaar e-KYC Login",
      advocatePortal: "Advocate Portal",
      copyright: "NYAYAM Citizen Legal Access Initiative. For informational & advocate consultation purposes.",
      disclaimer:
        "NYAYAM facilitates access to independent Bar Council-enrolled advocates and informational AI guidance. Nothing on this portal constitutes solicitation or advertisement under Bar Council of India rules.",
    },
  },
  hi: {
    topNotice: "नागरिक कानूनी सहायता पोर्टल — बार काउंसिल सत्यापित अधिवक्ता • आधार ई-केवाईसी सुरक्षित",
    brandName: "न्यायम्",
    brandTagline: "न्याय सबकी पहुँच में",
    nav: {
      home: "मुख्य पृष्ठ",
      findLawyer: "वकील खोजें",
      howItWorks: "कैसे काम करता है",
      subscription: "सदस्यता",
      about: "हमारे बारे में",
      help: "सहायता",
      lawyerPortal: "अधिवक्ता पोर्टल",
      profile: "मेरी प्रोफ़ाइल",
      login: "लॉगिन / सत्यापन",
      logout: "लॉग आउट",
    },
    hero: {
      eyebrow: "सत्यापित कानूनी सहायता और नागरिक परामर्श",
      headline: "भारत के हर नागरिक के लिए विश्वसनीय कानूनी परामर्श।",
      subtext:
        "पारदर्शी निश्चित शुल्क पर बार काउंसिल से सत्यापित अधिवक्ताओं से सीधे जुड़ें, या अगला कदम उठाने से पहले भारतीय कानून के अंतर्गत प्रारंभिक मार्गदर्शन प्राप्त करें।",
      primaryCta: "वकील के साथ मीटिंग शेड्यूल करें",
      secondaryCta: "कानूनी क्षेत्र देखें",
      trustLine: "12+ कानूनी क्षेत्र • निश्चित सत्र शुल्क • रिकॉर्ड किया गया साक्ष्य और हस्ताक्षरित PDF",
    },
    emergency: {
      badge: "तत्काल प्रारंभिक मार्गदर्शन",
      headline: "आपात स्थिति में, हम आपके साथ हैं।",
      subtext:
        "अधिकारों, एफआईआर, कानूनी नोटिस या किसी तात्कालिक विवाद को लेकर असमंजस में हैं? भारतीय कानूनों के तहत चरण-दर-चरण मार्गदर्शन के लिए NYAY AI से बात करें।",
      cta: "अभी NYAY AI से बात करें",
    },
    howItWorks: {
      title: "न्यायम् कैसे काम करता है",
      subtitle: "नागरिक स्पष्टता और कानूनी जवाबदेही पर आधारित चार चरणों की पारदर्शी प्रक्रिया।",
      steps: [
        {
          num: "01",
          title: "पहचान सत्यापित करें (18+)",
          desc: "आधार ओटीपी सत्यापन के साथ सुरक्षित लॉगिन करें। केवल क्रिप्टोग्राफ़िक हैश और अंतिम 4 अंक ही सहेजे जाते हैं।",
        },
        {
          num: "02",
          title: "NYAY AI से पूछें या क्षेत्र चुनें",
          desc: "सरल भाषा में भारतीय कानूनी जानकारी प्राप्त करें, या सीधे 12 विशेष कानूनी श्रेणियों में से चुनें।",
        },
        {
          num: "03",
          title: "एक बार भुगतान, समाधान तक परामर्श",
          desc: "आपसी रिकॉर्डिंग सहमति के साथ निश्चित शुल्क पर सत्यापित अधिवक्ता से परामर्श करें (60 मिनट तक उचित उपयोग सीमा)।",
        },
        {
          num: "04",
          title: "हस्ताक्षरित PDF और रिकॉर्डिंग प्राप्त करें",
          desc: "अधिवक्ता के बार काउंसिल आईडी, डिजिटल हस्ताक्षर, सलाह और रिकॉर्डिंग लिंक के साथ आधिकारिक परामर्श रिकॉर्ड डाउनलोड करें।",
        },
      ],
    },
    trust: {
      title: "विश्वास के संस्थागत मानक",
      items: [
        {
          title: "बार काउंसिल सत्यापित अधिवक्ता",
          desc: "सूचीबद्ध होने से पहले प्रत्येक अधिवक्ता के राज्य बार काउंसिल नामांकन नंबर और न्यायालय संबद्धता की जांच की जाती है।",
        },
        {
          title: "गोपनीय और सहमति-आधारित",
          desc: "वीडियो परामर्श तभी शुरू होता है जब नागरिक और अधिवक्ता दोनों रिकॉर्डिंग के लिए स्पष्ट सहमति देते हैं।",
        },
        {
          title: "पूर्ण आधार संख्या का कोई संग्रह नहीं",
          desc: "हम आपका 12 अंकों का आधार नंबर कभी संग्रहीत नहीं करते। केवल SHA-256 संदर्भ और अंतिम 4 अंक रखे जाते हैं।",
        },
      ],
    },
    subscriptionTeaser: {
      eyebrow: "रिटेनर योजना",
      title: "आपके लिए वकील — निरंतर कानूनी सुरक्षा",
      desc: "प्राथमिकता कॉल, असीमित चैट, दस्तावेज़ समीक्षा और हर महीने एक निःशुल्क परामर्श के लिए एक समर्पित अधिवक्ता रखें।",
      cta: "रिटेनर योजनाएं देखें",
    },
    faq: {
      title: "अक्सर पूछे जाने वाले प्रश्न",
      items: [
        {
          q: "क्या मेरा 12 अंकों का आधार नंबर न्यायम् पर सहेजा जाता है?",
          a: "नहीं। आपका पूरा 12 अंकों का आधार नंबर कभी संग्रहीत नहीं किया जाता। ओटीपी सत्यापन के बाद केवल एक हैश संदर्भ और अंतिम 4 अंक सहेजे जाते हैं।",
        },
        {
          q: "'एक सत्र = एक भुगतान' का क्या अर्थ है?",
          a: "आप अपनी समस्या के लिए एक बार निश्चित शुल्क का भुगतान करते हैं और समाधान होने तक बात कर सकते हैं (प्रति सत्र 60 मिनट की उचित उपयोग सीमा)।",
        },
        {
          q: "क्या NYAY AI मानव वकील का विकल्प है?",
          a: "नहीं। NYAY AI भारतीय कानूनों और आवश्यक दस्तावेज़ों पर सूचनात्मक मार्गदर्शन देता है। आप किसी भी समय एक क्लिक से सत्यापित वकील से जुड़ सकते हैं।",
        },
        {
          q: "क्या परामर्श कॉल रिकॉर्ड की जाती हैं?",
          a: "कॉल शुरू होने से पहले आपके और अधिवक्ता दोनों की स्पष्ट सहमति के बाद ही रिकॉर्डिंग होती है। रिकॉर्डिंग लिंक आपकी डाउनलोड करने योग्य PDF में शामिल होता है।",
        },
      ],
    },
    charter: {
      title: "नागरिक कानूनी चार्टर",
      subtitle: "पारदर्शी • निश्चित शुल्क • रिकॉर्डेड",
      verificationLabel: "सत्यापन",
      verificationValue: "आधार ई-केवाईसी (18+)",
      credentialLabel: "अधिवक्ता प्रमाण",
      credentialValue: "राज्य बार काउंसिल आईडी",
      policyLabel: "सत्र नीति",
      policyValue: "1 भुगतान / 60 मिनट तक",
      outputLabel: "कॉल के बाद",
      outputValue: "हस्ताक्षरित PDF + रिकॉर्डिंग",
    },
    footer: {
      helplinesTitle: "राष्ट्रीय आपातकालीन और कानूनी हेल्पलाइन",
      nalsa: "नालसा कानूनी सहायता",
      women: "महिला हेल्पलाइन",
      police: "आपातकालीन पुलिस",
      cyber: "साइबर अपराध",
      platformTitle: "मंच",
      institutionalTitle: "संस्थागत",
      practiceAreas: "कानूनी क्षेत्र",
      verifiedAdvocates: "सत्यापित अधिवक्ता",
      nyayAi: "NYAY AI सहायक",
      howItWorks: "कैसे काम करता है",
      lawyerForYou: "आपके लिए वकील",
      about: "न्यायम् के बारे में",
      help: "नागरिक सहायता और प्रश्न",
      aadhaarLogin: "आधार ई-केवाईसी लॉगिन",
      advocatePortal: "अधिवक्ता पोर्टल",
      copyright: "न्यायम् नागरिक कानूनी सहायता पहल। सूचनात्मक और अधिवक्ता परामर्श उद्देश्यों के लिए।",
      disclaimer:
        "न्यायम् स्वतंत्र बार काउंसिल-नामांकित अधिवक्ताओं और सूचनात्मक एआई मार्गदर्शन तक पहुँच सुगम बनाता है।",
    },
  },
} as const;

export function t(lang: Language) {
  return TRANSLATIONS[lang];
}
