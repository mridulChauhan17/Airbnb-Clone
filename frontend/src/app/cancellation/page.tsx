import InfoPage from "../../components/InfoPage";

export default function CancellationPage() {
  return (
    <InfoPage
      title="Cancellation options"
      description="Review the reservation details carefully before making a booking."
      sections={[
        { title: "Before you book", body: "Check the cancellation terms shown for the specific property and reservation. Cancellation conditions may differ between bookings." },
        { title: "Review an existing reservation", body: "Sign in and visit My Trips to view your booking details and any cancellation actions available for that reservation." },
        { title: "Refunds", body: "Any refund depends on the applicable booking terms and the payment process used for the reservation. Check the booking details before assuming a refund amount or timeline." }
      ]}
      links={[
        { label: "My trips", href: "/trips" },
        { label: "Help Center", href: "/help" }
      ]}
    />
  );
}