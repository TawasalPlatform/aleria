import { getAgentsList } from "@/app/actions";
import { auth } from "@/auth";
import CustomDndProvider from "@/components/dnd-provider";
import { Sidebar } from "@/components/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { TriggerProvider } from "@trigger.dev/react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import "./globals.css";

import { LicenseManager } from "ag-grid-charts-enterprise";
LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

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
  const session = await auth();
  const user = session?.user;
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
              <SessionProvider session={session}>
                <div className="flex">
                  {user?.id && agents && (
                    <div className="h-dvh absolute md:static w-full md:max-w-64 bg-background md:bg-card top-0 bottom-0 right-0 left-0">
                      <Sidebar agents={agents} email={user.email} />
                    </div>
                  )}
                  {children}
                </div>
                <Toaster />
              </SessionProvider>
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
