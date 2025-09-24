import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Index() {
  return (
    <div>
      <Hero />
      <Features />
      <CallToAction />
    </div>
  );
}

function Hero() {
  return (
    <section className="container py-12 md:py-16">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary">
            GreenPulse
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            An intelligent civic issue reporting system for transparent, faster and greener cities. Mobile‑first, GPS‑aware, AI‑assisted and built for citizens, employees and municipal admins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/submit">
              <Button size="lg">Submit a Report</Button>
            </Link>
            <Link to="/citizen">
              <Button size="lg" variant="outline">View Dashboards</Button>
            </Link>
          </div>
        </div>
        <div>
          <MapPreview />
        </div>
      </div>
    </section>
  );
}

function MapPreview() {
  const [reports, setReports] = useState<{ id: string; lat: number; lng: number }[]>([]);

  useEffect(() => {
    fetch("/api/reports").then((r) => r.json()).then((d) => {
      const items = (d.reports || []).filter((x: any) => x.lat && x.lng).slice(0, 10);
      setReports(items);
    }).catch(() => {});
  }, []);

  const center = reports[0] ? { lat: reports[0].lat, lng: reports[0].lng } : { lat: 20.5937, lng: 78.9629 };
  const marker = reports[0] ? `${center.lat}%2C${center.lng}` : "";
  const bbox = `${center.lng-0.05}%2C${center.lat-0.03}%2C${center.lng+0.05}%2C${center.lat+0.03}`;

  return (
    <div className="h-64 rounded-xl overflow-hidden border">
      <iframe
        title="GreenPulse map"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${marker ? `&marker=${marker}` : ""}`}
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </div>
  );
}

function Features() {
  const items = [
    {
      title: "Phone + OTP Login",
      desc: "Citizens and employees log in with mobile OTP. Admins use username and password.",
    },
    {
      title: "GPS + OpenStreetMap",
      desc: "Automatic GPS tagging with Leaflet + OpenStreetMap for precise location reporting.",
    },
    {
      title: "Photo Evidence",
      desc: "Upload timestamped photos. Near-duplicate detection prevents spam and redundancy.",
    },
    {
      title: "Dashboards",
      desc: "Citizen, Employee & Admin views for full transparency and faster resolution.",
    },
  ];
  return (
    <section className="container py-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((it) => (
          <Card key={it.title}>
            <CardContent className="pt-6">
              <h3 className="font-semibold text-foreground">{it.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{it.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="container py-12">
      <div className="rounded-2xl border bg-gradient-to-r from-primary to-accent p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Report an issue in seconds</h2>
          <p className="text-white/90 mt-2">Your report is GPS‑tagged, timestamped and tracked for accountability.</p>
        </div>
        <Link to="/submit">
          <Button size="lg" variant="secondary">Start Reporting</Button>
        </Link>
      </div>
    </section>
  );
}
