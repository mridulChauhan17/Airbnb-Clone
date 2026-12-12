import InfoPage from "../../../components/InfoPage";

export default function HostingResourcesPage() {
  return (
    <InfoPage
      title="Hosting resources"
      description="Useful starting points for managing a property on Staybnb."
      sections={[
        { title: "Create a property listing", body: "Prepare an accurate title, description, location, nightly price, guest capacity and clear property photos." },
        { title: "Keep information accurate", body: "Review your listing details and amenities so guests can make informed decisions." },
        { title: "Manage your properties", body: "Use the Host Dashboard to access the property-management features available to your account." }
      ]}
      links={[
        { label: "Host dashboard", href: "/host" },
        { label: "Create a listing", href: "/host/new" },
        { label: "Help Center", href: "/help" }
      ]}
    />
  );
}