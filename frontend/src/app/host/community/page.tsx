import InfoPage from "../../../components/InfoPage";

export default function CommunityPage() {
  return (
    <InfoPage
      title="Staybnb host community"
      description="A place to find hosting guidance and learn about the Staybnb hosting experience."
      sections={[
        { title: "Share a great stay", body: "Keep your property information clear, your photos accurate and your house rules easy to understand." },
        { title: "Learn as you host", body: "Review your listing regularly and use guest feedback to identify improvements." },
        { title: "Community discussions", body: "An interactive discussion forum is not currently available on this website. This page provides hosting information rather than a live message board." }
      ]}
      links={[
        { label: "Hosting resources", href: "/host/resources" },
        { label: "Host dashboard", href: "/host" }
      ]}
    />
  );
}