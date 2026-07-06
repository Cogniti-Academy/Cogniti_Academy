import "./globals.css";

export const metadata = {
  title: "Cogniti Academy",
  description: "Plataforma de E-learning para desarrolladores de software.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
