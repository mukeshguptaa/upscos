import Link from "next/link";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/upload", label: "Upload Chapter" },
  { href: "/revision", label: "Revision Log" },
];

export default function Nav() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-brand">
          UPSC&nbsp;OS
        </Link>
        <nav className="flex gap-4 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-slate-600 hover:text-brand"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
