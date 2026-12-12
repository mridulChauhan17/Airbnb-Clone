"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  CalendarDays,
  Heart,
  Menu,
  Search,
  User,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthProvider";

const navigation = [
  { label: "All", href: "/", icon: "🌍", match: (path: string) => path === "/" },
  { label: "Homes", href: "/", icon: "🏡", match: (path: string) => path === "/" },
  { label: "Experiences", href: "/experiences", icon: "🎈", match: (path: string) => path.startsWith("/experiences") },
  { label: "Services", href: "/services", icon: "🔔", match: (path: string) => path.startsWith("/services") },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [homeTab, setHomeTab] = useState<"All" | "Homes">("All");
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  function handleLogout() {
    logout();
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto grid h-[88px] max-w-[1800px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 text-[#FF385C]"
          aria-label="Staybnb home"
        >
          <Heart size={34} strokeWidth={2.5} />
          <span className="hidden text-[27px] font-bold tracking-tight sm:inline">staybnb</span>
        </Link>

        <nav aria-label="Main navigation" className="flex h-full items-center justify-center gap-2 sm:gap-5 md:gap-8">
          {navigation.map((item) => {
            const active =
              pathname === "/"
                ? (item.label === "All" || item.label === "Homes") && homeTab === item.label
                : item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (item.label === "All" || item.label === "Homes") setHomeTab(item.label);
                }}
                className={`group flex h-full min-w-[64px] flex-col items-center justify-center gap-1 border-b-[3px] px-2 pt-2 text-xs font-semibold transition sm:min-w-[88px] sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${
                  active
                    ? "border-[#222222] text-[#222222]"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-900"
                }`}
              >
                <span className="text-[24px] leading-none sm:text-[27px]" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <Link
            href="/host"
            className="hidden rounded-full px-4 py-3 text-sm font-semibold transition hover:bg-gray-100 lg:block"
          >
            {user?.role === "host" ? "Host dashboard" : "Become a host"}
          </Link>

          <button
            type="button"
            aria-label="Language and region"
            className="hidden size-10 place-items-center rounded-full transition hover:bg-gray-100 sm:grid"
          >
            <Globe size={20} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-expanded={menuOpen}
              aria-label="Open user menu"
              className="flex items-center gap-3 rounded-full border border-gray-300 p-2 pl-3 shadow-sm transition hover:shadow-md"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
              <span className="grid size-8 place-items-center rounded-full bg-gray-500 text-white">
                {user ? (
                  <span className="text-sm font-bold">{user.full_name.charAt(0).toUpperCase()}</span>
                ) : (
                  <User size={18} />
                )}
              </span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-14 z-[70] w-64 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl">
                {loading ? (
                  <p className="px-4 py-3 text-sm text-gray-500">Loading account...</p>
                ) : user ? (
                  <>
                    <div className="px-4 py-3">
                      <p className="font-semibold text-gray-900">{user.full_name}</p>
                      <p className="mt-1 truncate text-xs text-gray-500">{user.email}</p>
                      <span className="mt-2 inline-block rounded-full bg-green-50 px-2 py-1 text-xs font-semibold capitalize text-green-700">{user.role} account</span>
                    </div>
                    <div className="my-1 border-t border-gray-200" />
                    <Link href="/trips" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"><CalendarDays size={17} />My Trips</Link>
                    <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"><Heart size={17} className="text-[#FF385C]" />Wishlist</Link>
                    <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={17} />Log out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm font-semibold hover:bg-gray-50">Log in</Link>
                    <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">Sign up</Link>
                    <div className="my-1 border-t border-gray-200" />
                    <Link href="/trips" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"><CalendarDays size={17} />My Trips</Link>
                    <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50"><Heart size={17} className="text-[#FF385C]" />Wishlist</Link>
                  </>
                )}
                <div className="my-1 border-t border-gray-200" />
                <Link href="/host" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">{user?.role === "host" ? "Host dashboard" : "Become a host"}</Link>
                <Link href="/coming-soon/messaging" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">Messages <span className="ml-1 text-xs text-[#FF385C]">Coming soon</span></Link>
<Link href="/coming-soon/map" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">Explore map <span className="ml-1 text-xs text-[#FF385C]">Coming soon</span></Link>
<Link href="/coming-soon/verification" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">Identity verification <span className="ml-1 text-xs text-[#FF385C]">Coming soon</span></Link>
<Link href="/coming-soon/payments" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm hover:bg-gray-50">Payment methods <span className="ml-1 text-xs text-[#FF385C]">Coming soon</span></Link>
<div className="my-1 border-t border-gray-200" />
<Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-50"><Search size={16} />Explore homes</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
