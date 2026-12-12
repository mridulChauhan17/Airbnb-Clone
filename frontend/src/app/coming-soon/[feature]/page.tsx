export const instant = false;

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPinned,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const features: Record<string, {
  title: string;
  description: string;
  detail: string;
  icon: typeof CreditCard;
}> = {
  payments: {
    title: "Seamless payments are on the way",
    description: "A simpler and more secure way to pay for your stays.",
    detail: "Online payment processing is currently under development. You can still explore properties and review your booking details.",
    icon: CreditCard,
  },
  messaging: {
    title: "Stay connected with your host",
    description: "Your conversations will soon have a home on Staybnb.",
    detail: "Guest and host messaging is coming soon. Soon you will be able to ask questions, share details and coordinate your stay.",
    icon: MessageCircle,
  },
  map: {
    title: "Explore destinations on the map",
    description: "Discover stays and find the perfect location.",
    detail: "Our interactive map experience is being prepared. Location-based discovery and map pricing will be available soon.",
    icon: MapPinned,
  },
  verification: {
    title: "Your trust and safety matter",
    description: "Identity verification is coming to Staybnb.",
    detail: "We are preparing a secure identity verification experience to help build trust between guests and hosts.",
    icon: ShieldCheck,
  },
};

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ feature: string }>;
}) {
  const { feature } = await params;
  const item = features[feature];

  if (!item) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fafafa] p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Feature not found</h1>
          <Link href="/" className="mt-5 inline-block text-[#FF385C]">
            Return to Staybnb
          </Link>
        </div>
      </main>
    );
  }

  const Icon = item.icon;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <Link
          href="/"
          className="mb-12 flex w-fit items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to Staybnb
        </Link>

        <div className="mx-auto grid size-24 place-items-center rounded-full bg-[#fff0f2]">
          <Icon size={42} className="text-[#FF385C]" />
        </div>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#fff0f2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FF385C]">
          <Sparkles size={14} />
          Coming soon
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
          {item.title}
        </h1>

        <p className="mt-4 text-lg text-gray-600">
          {item.description}
        </p>

        <p className="mt-5 text-sm leading-7 text-gray-500">
          {item.detail}
        </p>

        <div className="mt-8 rounded-2xl bg-gray-50 p-5 text-left">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-600" />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                You can continue exploring
              </p>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                This feature is not available yet. Your existing Staybnb account and bookings remain accessible.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF385C] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#e31c5f]"
        >
          Proceed to Staybnb
          <ArrowRight size={18} />
        </Link>
      </div>
    </main>
  );
}