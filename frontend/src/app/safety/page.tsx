import InfoPage from "../../components/InfoPage";

export default function SafetyPage() {
  return (
    <InfoPage
      title="Safety information"
      description="A few practical steps can help guests and hosts have a safer experience."
      sections={[
        { title: "Before booking", body: "Review the property description, photos, location and house details. Ask questions before making a reservation if something is unclear." },
        { title: "During your stay", body: "Follow the property's stated house rules and use reasonable care when accessing the property and its facilities." },
        { title: "Protect your account", body: "Keep your password private and sign out when using a shared device." },
        { title: "If something goes wrong", body: "If you encounter an urgent safety issue, contact local emergency services. Do not rely on this website as an emergency response service." }
      ]}
      links={[
        { label: "Help Center", href: "/help" },
        { label: "Browse stays", href: "/" }
      ]}
    />
  );
}