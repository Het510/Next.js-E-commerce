import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FAF9F6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="inline-flex items-baseline gap-1.5">
          <span className="font-serif text-2xl tracking-tight text-stone-900">
            VALEN
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-700">
            &amp; Co.
          </span>
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md">{children}</main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-stone-400">
        &copy; {new Date().getFullYear()} VALEN &amp; CO. &middot;{" "}
        <Link href="/terms" className="hover:text-stone-700">
          Terms
        </Link>
      </footer>
    </div>
  );
}
