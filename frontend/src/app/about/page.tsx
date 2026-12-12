import InfoPage from "../../components/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage
      title="About Staybnb"
      description="Staybnb helps people discover places to stay and gives property owners a place to present their listings."
      sections={[
        { title: "Discover places", body: "Explore property listings, compare details and find a stay that suits your plans." },
        { title: "Host with Staybnb", body: "Property owners can create and manage listings through the hosting experience." },
        { title: "Our goal", body: "We aim to make discovering stays and managing property listings straightforward." }
      ]}
      links={[
        { label: "Explore stays", href: "/" },
        { label: "Become a host", href: "/host" }
      ]}
    />
  );
}