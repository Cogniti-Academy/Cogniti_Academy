import "./globals.css";
import AuthProvider from "./AuthProvider";

export const metadata = {
  title: "Cogniti Academy",
  description: "Plataforma de E-learning para desarrolladores de software.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
