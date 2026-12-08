import Link from "next/link";
import { ShieldCheck, Truck, RefreshCw } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="border-b border-stone-800/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-amber-500">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Cash on Delivery</p>
              <p className="text-xs text-stone-400">Pay securely upon doorstep arrival</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-amber-500">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">7-Day Returns</p>
              <p className="text-xs text-stone-400">Hassle-free returns after delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-amber-500">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Verified Quality</p>
              <p className="text-xs text-stone-400">Authentic brands &amp; verified reviews</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-baseline gap-1.5">
            <span className="font-serif text-2xl tracking-tight text-white">VALEN</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-500">
              &amp; Co.
            </span>
          </Link>
          <p className="mt-4 text-xs leading-relaxed text-stone-400">
            Curated electronics, tailored menswear, architectural home objects, and
            endurance gear engineered for daily ritual.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
            Catalog
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/products" className="text-stone-400 hover:text-white">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/categories/electronics" className="text-stone-400 hover:text-white">
                Electronics
              </Link>
            </li>
            <li>
              <Link href="/categories/fashion" className="text-stone-400 hover:text-white">
                Fashion
              </Link>
            </li>
            <li>
              <Link href="/categories/home-and-living" className="text-stone-400 hover:text-white">
                Home &amp; Living
              </Link>
            </li>
            <li>
              <Link href="/categories/sports-and-outdoors" className="text-stone-400 hover:text-white">
                Sports &amp; Outdoors
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
            Customer Care
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/orders" className="text-stone-400 hover:text-white">
                Track My Orders
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="text-stone-400 hover:text-white">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link href="/cart" className="text-stone-400 hover:text-white">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-stone-400 hover:text-white">
                Contact Support
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
            Company
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="text-stone-400 hover:text-white">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-stone-400 hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/login" className="text-stone-400 hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="text-stone-400 hover:text-white">
                Create Account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800/80 px-4 py-6 text-center text-xs text-stone-500">
        &copy; {new Date().getFullYear()} VALEN &amp; CO. All rights reserved. Cash on
        Delivery Orders Only.
      </div>
    </footer>
  );
}
