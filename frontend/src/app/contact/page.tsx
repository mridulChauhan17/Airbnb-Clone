import InfoPage from "../../components/InfoPage";

export default function ContactPage() {
  return (
    <InfoPage
      title="Contact Staybnb"
      description="We're glad you're using Staybnb. Choose the relevant section below to find information."
      sections={[
        { title: "Guest questions", body: "For help with finding a property or reviewing a reservation, start with the Help Center or your Trips page." },
        { title: "Host questions", body: "For property-management guidance, visit Hosting Resources or your Host Dashboard." },
        { title: "Direct contact", body: "A verified public support email address or contact form has not been configured on this website yet." }
      ]}
      links={[
        { label: "Help Center", href: "/help" },
        { label: "My trips", href: "/trips" },
        { label: "Hosting resources", href: "/host/resources" }
      ]}
    />
  );
}