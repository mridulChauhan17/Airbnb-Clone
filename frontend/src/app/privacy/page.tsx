import InfoPage from "../../components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy information"
      description="This page is a privacy-information placeholder for the Staybnb website, not a complete legal privacy notice."
      sections={[
        { title: "Before using Staybnb", body: "A complete privacy notice should identify the legal operator, the personal information collected, the purposes and legal bases for processing, retention periods, service providers, user rights and contact details." },
        { title: "Account and booking information", body: "Staybnb includes account and booking functionality. The exact data practices and retention details must be documented by the platform operator before this page can serve as the official privacy policy." },
        { title: "Policy status", body: "The official privacy policy requires review and approval by the platform operator. Do not treat this placeholder as legal advice or a complete statement of data practices." }
      ]}
      links={[
        { label: "Terms", href: "/terms" },
        { label: "Contact information", href: "/contact" }
      ]}
    />
  );
}