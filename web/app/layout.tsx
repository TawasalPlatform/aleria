import "ag-grid-enterprise";

import Providers from "@/app/providers";
import { auth } from "@/auth";
import { getTranslation } from "@/i18n";
import { getTawasal } from "@/twl/tawasal-cookie";
import { getUserSettings, getUserSubscription } from "@aleria/db";
import "@xyflow/react/dist/style.css";
import { ModuleRegistry, provideGlobalGridOptions } from "ag-grid-community";
import { AllEnterpriseModule, LicenseManager } from "ag-grid-enterprise";
import "katex/dist/katex.min.css";
import { Cinzel } from "next/font/google";
import { redirect } from "next/navigation";
import "./ag-theme.css";
import "./globals.css";

const key =
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b";

LicenseManager.setLicenseKey(key);
ModuleRegistry.registerModules([AllEnterpriseModule]);
provideGlobalGridOptions({ theme: "legacy" });

export const metadata = {
  title: {
    default: "aleria",
    template: "%s @ aleria",
  },
};

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  const settings = await getUserSettings(session.user?.id);
  const subscription = await getUserSubscription(session.user?.id);
  const translations = await getTranslation(settings?.lang ?? "en");

  const { userId } = await getTawasal();

  if (!session.session && userId) {
    await redirect("/api/twl");
  }

  return (
    <html
      lang={settings?.lang ?? "en"}
      dir={settings?.lang == "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <head>
        <meta name="application-name" content="aleria" />

        <meta name="robots" content="noindex" />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:url" content="https://aleria.com" />
        <meta name="twitter:title" content="aleria" />
        <meta name="twitter:description" content="curious ai" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="aleria" />
        <meta property="og:description" content="curious ai" />
        <meta property="og:site_name" content="aleria" />
        <meta property="og:url" content="https://aleria.com" />

        <meta
          name="apple-itunes-app"
          content="app-id=6738992687, app-argument=aleria://feed"
        ></meta>
      </head>
      <body className={`${cinzel.variable}`}>
        <Providers
          auth={session}
          settings={settings}
          translations={translations}
          subscription={subscription}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
