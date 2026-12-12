import Link from "next/link";

type InfoPageProps = {
  title: string;
  description: string;
  sections: { title: string; body: string }[];
  links?: { label: string; href: string }[];
};

export default function InfoPage({
  title,
  description,
  sections,
  links = [],
}: InfoPageProps) {
  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl px-6 py-14">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#FF385C]">
        Staybnb
      </p>
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-3xl leading-7 text-gray-600">{description}</p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-semibold text-gray-900">
              {section.title}
            </h2>
            <p className="mt-2 leading-7 text-gray-600">{section.body}</p>
          </section>
        ))}
      </div>

      {links.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-[#FF385C] hover:text-[#FF385C]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-14 border-t border-gray-200 pt-6">
        <Link href="/" className="text-sm font-semibold text-[#FF385C] hover:underline">
          ← Back to Staybnb
        </Link>
      </div>
    </main>
  );
}