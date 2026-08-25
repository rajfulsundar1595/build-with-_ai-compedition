import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { Landmark, LayoutDashboard, Menu, Send, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "wouter";

const links = [
  { href: "/submit", label: "Share a need", icon: Send },
  { href: "/governance", label: "Public safeguards", icon: ShieldCheck },
  { href: "/dashboard", label: "Planning workspace", icon: LayoutDashboard },
];

export function AppHeader() {
  const [location] = useLocation();
  const { isAuthenticated } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#f8f8f3]/80 backdrop-blur-xl">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3 no-underline">
          <span className="grid h-10 w-10 place-items-center rounded-[15px] bg-[#0b3b39] text-[#f4cb71] shadow-[0_8px_24px_rgba(11,59,57,0.16)] transition-transform duration-200 group-hover:-rotate-3">
            <Landmark className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-lg font-semibold leading-none tracking-tight text-[#123938]">JanSutra</span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-[#68817b]">Public signal infrastructure</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium no-underline transition ${location === href ? "bg-[#e5eeea] text-[#0b3b39]" : "text-[#516761] hover:bg-white hover:text-[#0b3b39]"}`}>
              <Icon className="h-3.5 w-3.5" />{label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href={isAuthenticated ? "/dashboard" : "/submit"}>
            <Button className="rounded-full bg-[#0b3b39] px-4 text-white hover:bg-[#14514e] sm:px-5">
              {isAuthenticated ? "Open workspace" : "Contribute"}
            </Button>
          </Link>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-[#47635c] lg:hidden" aria-label="Navigation available below">
            <Menu className="h-4 w-4" />
          </span>
        </div>
      </div>
      <nav className="container flex gap-2 overflow-x-auto pb-3 lg:hidden" aria-label="Compact navigation">
        {links.map(({ href, label }) => <Link key={href} href={href} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#4f6761] no-underline">{label}</Link>)}
      </nav>
    </header>
  );
}
