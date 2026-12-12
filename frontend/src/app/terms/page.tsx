import InfoPage from "../../components/InfoPage";

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of use"
      description="This page provides general website information and is not a complete legal agreement."
      sections={[
        { title: "Using the platform", body: "Users should provide accurate account and listing information and use the website lawfully." },
        { title: "Bookings and listings", body: "Review the details and applicable conditions shown for each property and reservation before proceeding." },
        { title: "Official terms", body: "A complete agreement must specify the platform operator, user responsibilities, payment and cancellation rules, dispute process, liability terms and governing law. These details require review and approval by the platform operator." },
        { title: "Policy status", body: "This is a placeholder and should not be treated as the official legal terms of Staybnb." }
      ]}
      links={[
        { label: "Privacy information", href: "/privacy" },
        { label: "Help Center", href: "/help" }
      ]}
    />
  );
}