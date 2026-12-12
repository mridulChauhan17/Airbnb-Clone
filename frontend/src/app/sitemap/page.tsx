import InfoPage from "../../components/InfoPage";

export default function SitemapPage() {
  return (
    <InfoPage
      title="Sitemap"
      description="Quick links to the main areas of Staybnb."
      sections={[
        { title: "Discover", body: "Browse stays, experiences and services." },
        { title: "Your account", body: "Sign in, register, view your trips and manage your wishlist." },
        { title: "Hosting", body: "Open the host dashboard, create a property or review hosting resources." },
        { title: "Information", body: "Find help, safety, cancellation, privacy and terms information." }
      ]}
      links={[
        { label: "Home", href: "/" },
        { label: "Experiences", href: "/experiences" },
        { label: "Services", href: "/services" },
        { label: "Login", href: "/login" },
        { label: "Register", href: "/register" },
        { label: "My trips", href: "/trips" },
        { label: "Wishlist", href: "/wishlist" },
        { label: "Host dashboard", href: "/host" },
        { label: "Hosting resources", href: "/host/resources" },
        { label: "Help Center", href: "/help" },
        { label: "Safety", href: "/safety" },
        { label: "Cancellation", href: "/cancellation" },
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Contact", href: "/contact" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" }
      ]}
    />
  );
}