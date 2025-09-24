import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Home" },
  { to: "/submit", label: "Submit Report" },
  { to: "/citizen", label: "Citizen" },
  { to: "/employee", label: "Employee" },
  { to: "/admin", label: "Admin" },
];

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white font-bold">GP</span>
          <span className="font-bold text-lg">GreenPulse</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="rounded-md">
              <Button variant={pathname === n.to ? "default" : "ghost"}>{n.label}</Button>
            </Link>
          ))}
        </nav>
        <div className="md:hidden">
          <Link to="/submit">
            <Button>Report</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
