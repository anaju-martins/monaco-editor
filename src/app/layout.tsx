import ThemeRegistry from "./ThemeRegistry";

export const metadata = {
  title: "Monaco Editor"
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}