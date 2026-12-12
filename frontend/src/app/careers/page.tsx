import InfoPage from "../../components/InfoPage";

export default function CareersPage() {
  return (
    <InfoPage
      title="Careers at Staybnb"
      description="Thanks for your interest in being part of Staybnb."
      sections={[
        { title: "Opportunities", body: "There are currently no verified job vacancies published on this website. Please check this page again for future updates." },
        { title: "Get in touch", body: "For general information about the platform, visit the Help Center. We do not currently provide a careers application form here." }
      ]}
      links={[
        { label: "Help Center", href: "/help" },
        { label: "About Staybnb", href: "/about" }
      ]}
    />
  );
}