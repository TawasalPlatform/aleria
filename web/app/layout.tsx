import { getAgentsList } from "@/app/actions";
import { auth } from "@/auth";
import CustomDndProvider from "@/components/dnd-provider";
import { Sidebar } from "@/components/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { TriggerProvider } from "@trigger.dev/react";
import { Toaster } from "sonner";
import "./globals.css";

// import { Inter } from "next/font/google";
// const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Aleria",
  cacheControl: "no-cache, no-store, must-revalidate",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // I guess moving user dependent component (sidebar) to root layout is not good idea after all
  const agents = await getAgentsList();
  const user = (await auth())?.user;
  return (
    <html lang="en" suppressHydrationWarning>
      <PWAMetas />
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TriggerProvider
            publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
            apiUrl={process.env.NEXT_PUBLIC_TRIGGER_API_URL!}
          >
            <CustomDndProvider>
              <div className="flex">
                {user?.id && agents && (
                  <div className="h-dvh absolute md:static w-full md:max-w-64 bg-background md:bg-card top-0 bottom-0 right-0 left-0">
                    <Sidebar agents={agents} email={user.email} />
                  </div>
                )}
                {children}
              </div>
              <Toaster />
            </CustomDndProvider>
          </TriggerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

const PWAMetas = () => (
  <>
    <meta name="application-name" content="Aleria" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta
      name="apple-mobile-web-app-status-bar-style"
      content="black-translucent"
    />
    <meta name="apple-mobile-web-app-title" content="Aleria" />
    <meta name="description" content="Best Aleria in the world" />
    <meta name="format-detection" content="telephone=no" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="msapplication-config" content="/icons/browserconfig.xml" />
    <meta name="msapplication-TileColor" content="#2B5797" />
    <meta name="msapplication-tap-highlight" content="no" />
    <meta name="theme-color" content="#000000" />

    <link rel="apple-touch-icon" href="/icons/touch-icon-iphone.png" />
    <link
      rel="apple-touch-icon"
      sizes="152x152"
      href="/icons/touch-icon-ipad.png"
    />
    <link
      rel="apple-touch-icon"
      sizes="180x180"
      href="/icons/touch-icon-iphone-retina.png"
    />
    <link
      rel="apple-touch-icon"
      sizes="167x167"
      href="/icons/touch-icon-ipad-retina.png"
    />

    <link
      rel="icon"
      type="image/png"
      sizes="32x32"
      href="/icons/favicon-32x32.png"
    />
    <link
      rel="icon"
      type="image/png"
      sizes="16x16"
      href="/icons/favicon-16x16.png"
    />
    <link rel="manifest" href="/manifest.json" />
    <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#5bbad5" />
    <link rel="shortcut icon" href="/favicon.ico" />

    <meta name="twitter:card" content="summary" />
    <meta name="twitter:url" content="https://yourdomain.com" />
    <meta name="twitter:title" content="Aleria" />
    <meta name="twitter:description" content="Best Aleria in the world" />
    <meta
      name="twitter:image"
      content="https://yourdomain.com/icons/android-chrome-192x192.png"
    />
    <meta name="twitter:creator" content="@DavidWShadow" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Aleria" />
    <meta property="og:description" content="Best Aleria in the world" />
    <meta property="og:site_name" content="Aleria" />
    <meta property="og:url" content="https://aleria.cloud" />
    {/* <meta
      property="og:image"
      content="https://aleria.cloud/icons/apple-touch-icon.png"
    /> */}

    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover"
    ></meta>

    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_2048.png"
      sizes="2048x2732"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_1668.png"
      sizes="1668x2224"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_1536.png"
      sizes="1536x2048"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_1125.png"
      sizes="1125x2436"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_1242.png"
      sizes="1242x2208"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_750.png"
      sizes="750x1334"
    />
    <link
      rel="apple-touch-startup-image"
      href="/images/apple_splash_640.png"
      sizes="640x1136"
    />
  </>
);
