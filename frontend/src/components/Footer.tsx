import Link from "next/link";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-[#f7f7f7]">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <h3 className="mb-4 font-bold">Support</h3>
          <ul className="space-y-3 text-sm text-gray-600">
            <li><Link href="/help" className="hover:underline">Help Center</Link></li>
            <li><Link href="/safety" className="hover:underline">Safety information</Link></li>
            <li><Link href="/cancellation" className="hover:underline">Cancellation options</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-bold">Hosting</h3>
          <ul className="space-y-3 text-sm text-gray-600">
            <li><Link href="/host" className="hover:underline">Start hosting</Link></li>
            <li><Link href="/host/resources" className="hover:underline">Hosting resources</Link></li>
            <li><Link href="/host/community" className="hover:underline">Community forum</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-bold">Staybnb</h3>
          <ul className="space-y-3 text-sm text-gray-600">
            <li><Link href="/about" className="hover:underline">About us</Link></li>
            <li><Link href="/careers" className="hover:underline">Careers</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2 text-[#FF385C]">
            <Heart size={23} />
            <span className="text-xl font-bold">staybnb</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-gray-600">
            Find your place. Discover new experiences. Make every journey memorable.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 px-6 py-6">
        <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-3 text-sm text-gray-600 sm:flex-row lg:px-4">
          <p>© 2026 Staybnb, Inc. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
            <Link href="/sitemap" className="hover:underline">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
