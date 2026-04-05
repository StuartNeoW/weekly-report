import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { auth, signIn, signOut } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Weekly Report",
  description: "Weekly GitHub activity summarized by Claude",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50">
        <nav className="border-b border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
          <span className="font-semibold text-gray-900">AI Weekly Report</span>
          {session?.user ? (
            <form
              action={async () => {
                "use server";
                await signOut();
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{session.user.name}</span>
                <button
                  type="submit"
                  className="text-sm text-gray-500 hover:text-gray-900"
                >
                  Sign out
                </button>
              </div>
            </form>
          ) : (
            <form
              action={async () => {
                "use server";
                await signIn("github");
              }}
            >
              <button
                type="submit"
                className="rounded-md bg-gray-900 px-4 py-1.5 text-sm text-white hover:bg-gray-700"
              >
                Sign in with GitHub
              </button>
            </form>
          )}
        </nav>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
