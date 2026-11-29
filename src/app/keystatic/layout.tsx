// Separate root layout: the admin UI ships its own styles and must not load the site's CSS or theme.
export default function KeystaticLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
