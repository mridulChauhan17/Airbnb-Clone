import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <section className="mx-auto flex min-h-[62vh] max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-6 grid size-20 place-items-center rounded-full bg-rose-50 text-4xl">🔔</div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#FF385C]">Staybnb</p>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">Services</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-gray-500">Find helpful services that make every stay more comfortable.</p>
        <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-5">
          <p className="font-semibold text-gray-800">Coming soon</p>
          <p className="mt-1 text-sm text-gray-500">Service discovery and reservations are coming in a future version.</p>
        </div>
        <Link href="/" className="mt-8 rounded-full bg-[#FF385C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f]">Explore homes</Link>
      </section>
      <Footer />
    </main>
  );
}
