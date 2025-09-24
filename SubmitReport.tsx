import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

function useGeo() {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    const id = navigator.geolocation.getCurrentPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => setError(e.message),
      { enableHighAccuracy: true, timeout: 8000 }
    );
    return () => {
      // no-op
    };
  }, []);
  return { pos, error };
}

async function computePHash(file: File): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const url = URL.createObjectURL(file);
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = (e) => rej(e);
    i.src = url;
  });
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const gray: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2];
    gray.push(0.299*r + 0.587*g + 0.114*b);
  }
  const avg = gray.reduce((a, b) => a + b, 0) / gray.length;
  return gray.map(v => (v > avg ? "1" : "0")).join("");
}

export default function SubmitReport() {
  const { pos } = useGeo();
  const [user, setUser] = useState<any>(() => {
    const raw = localStorage.getItem("gp_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [photoHash, setPhotoHash] = useState<string | null>(null);
  const [dupInfo, setDupInfo] = useState<{ duplicate: boolean; distance?: number } | null>(null);

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      setImageDataUrl(result);
      const hash = await computePHash(file);
      setPhotoHash(hash);
      try {
        const resp = await fetch("/api/reports/check-duplicate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ photoHash: hash }) });
        const data = await resp.json();
        setDupInfo(data);
      } catch {}
    };
    reader.readAsDataURL(file);
  }, [file]);

  const onSubmit = async () => {
    if (!user) return toast.error("Please log in first");
    if (!pos) return toast.error("Location not available yet");
    if (!imageDataUrl || !photoHash) return toast.error("Please attach a photo");
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, description, lat: pos.lat, lng: pos.lng, imageDataUrl, photoHash }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("Report submitted");
      setDescription("");
      setFile(null);
    } else {
      toast.error(data?.error || "Failed to submit");
    }
  };

  return (
    <div className="container py-8">
      {!user ? (
        <Login onLoggedIn={setUser} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Submit a Report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-medium">Description</label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the issue..." />
                <div className="space-y-2">
                  <label className="text-sm font-medium">Attach Photo</label>
                  <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                  {dupInfo?.duplicate && (
                    <p className="text-sm text-red-600">This looks similar to an existing report (distance {dupInfo.distance}). Submitting is still allowed.</p>
                  )}
                  {imageDataUrl && (
                    <img src={imageDataUrl} alt="preview" className="mt-2 h-40 w-auto rounded-md border" />
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium">Location</label>
                <MapBox lat={pos?.lat} lng={pos?.lng} />
                <p className="text-xs text-muted-foreground">Automatically GPS‑tagged and timestamped.</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={onSubmit}>Submit</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Login({ onLoggedIn }: { onLoggedIn: (u: any) => void }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const doOtp = async (role: "citizen" | "employee") => {
    // Accept any OTP as per requirements
    const res = await fetch("/api/auth/otp-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, role }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("gp_user", JSON.stringify(data.user));
      onLoggedIn(data.user);
      toast.success("Logged in");
    } else {
      toast.error(data?.error || "Login failed");
    }
  };

  const doAdmin = async () => {
    const res = await fetch("/api/auth/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("gp_user", JSON.stringify(data.user));
      onLoggedIn(data.user);
      toast.success("Logged in as admin");
    } else {
      toast.error(data?.error || "Login failed");
    }
  };

  return (
    <Tabs defaultValue="citizen" className="max-w-xl mx-auto">
      <TabsList className="grid grid-cols-3 w-full">
        <TabsTrigger value="citizen">Citizen</TabsTrigger>
        <TabsTrigger value="employee">Employee</TabsTrigger>
        <TabsTrigger value="admin">Admin</TabsTrigger>
      </TabsList>
      <TabsContent value="citizen">
        <Card>
          <CardHeader><CardTitle>Citizen Login</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input placeholder="OTP (any)" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <Button onClick={() => doOtp("citizen")}>Continue</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="employee">
        <Card>
          <CardHeader><CardTitle>Employee Login</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input placeholder="OTP (any)" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <Button onClick={() => doOtp("employee")}>Continue</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="admin">
        <Card>
          <CardHeader><CardTitle>Admin Login</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button onClick={doAdmin}>Login</Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function MapBox({ lat, lng }: { lat?: number | null; lng?: number | null }) {
  const [leafletModules, setLeafletModules] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    import('react-leaflet').then((mod) => { if (mounted) setLeafletModules(mod); }).catch(() => {});
    if (!document.querySelector('#leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    return () => { mounted = false; };
  }, [lat, lng]);

  if (!leafletModules) {
    return <div className="h-64 rounded-md overflow-hidden border flex items-center justify-center text-sm text-muted-foreground">Loading map...</div>;
  }

  const center = lat && lng ? { lat, lng } : { lat: 20.5937, lng: 78.9629 };
  const marker = `${center.lat}%2C${center.lng}`;
  const bbox = `${center.lng-0.01}%2C${center.lat-0.01}%2C${center.lng+0.01}%2C${center.lat+0.01}`;

  return (
    <div className="h-64 rounded-md overflow-hidden border">
      <iframe
        title="location-map"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`}
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </div>
  );
}
