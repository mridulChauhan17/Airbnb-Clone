import InfoPage from "../../components/InfoPage";

export default function HelpPage() {
  return (
    <InfoPage
      title="Help Center"
      description="Find guidance for using Staybnb as a guest or host."
      sections={[
        { title: "Finding a stay", body: "Browse available properties, use the search and filters, and open a property to review its details before booking." },
        { title: "Your bookings", body: "Sign in and visit Trips to review your reservations and available booking actions." },
        { title: "Hosting", body: "Hosts can manage their properties through the Host Dashboard." },
        { title: "Account access", body: "Use the login and registration pages to access or create your Staybnb account." }
      ]}
      links={[
        { label: "Browse stays", href: "/" },
        { label: "My trips", href: "/trips" },
        { label: "Host dashboard", href: "/host" }
      ]}
    />
  );
}