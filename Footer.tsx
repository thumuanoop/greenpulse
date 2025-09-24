export default function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="container py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} GreenPulse. All rights reserved.</p>
        <p className="text-xs">Smart India Hackathon • Civic Reporting • Transparency First</p>
      </div>
    </footer>
  );
}
