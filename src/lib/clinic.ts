export const clinic = {
  name: "Kartikey Physiotherapy & Rehabilitation Clinic",
  hindiName: "कार्तिकेय फिजियोथेरेपी एंड रिहैबिलिटेशन क्लिनिक",
  address: "Near Railway Station, Opposite to Nainital Bank, Lalkuan, District Nainital (Uttarakhand) – 262402",
  physiotherapist: "Dr. Vinod Sharma (Physiotherapist, BPT)",
  qualification: "Bachelor of Physiotherapy (BPT)",
  registrationAuthority: "Uttarakhand Paramedical Council, Dehradun",
  registrationNumber: "BPT/029",
  mobile: "9761230211"
} as const;

export const navigation = [
  { href: "/dashboard", label: "Dashboard", labelHi: "डैशबोर्ड" },
  { href: "/patients", label: "Patients", labelHi: "मरीज" },
  { href: "/opd", label: "OPD Sessions", labelHi: "ओपीडी सेशन" },
  { href: "/billing", label: "Billing", labelHi: "बिलिंग" },
  { href: "/payments", label: "Payments", labelHi: "भुगतान" },
  { href: "/packages", label: "Packages", labelHi: "पैकेज" },
  { href: "/home-visits", label: "Home Visits", labelHi: "होम विजिट" },
  { href: "/appointments", label: "Appointments", labelHi: "अपॉइंटमेंट" },
  { href: "/exercises", label: "Exercise Library", labelHi: "व्यायाम लाइब्रेरी" },
  { href: "/reports", label: "Reports", labelHi: "रिपोर्ट" },
  { href: "/settings", label: "Settings", labelHi: "सेटिंग्स" }
] as const;
