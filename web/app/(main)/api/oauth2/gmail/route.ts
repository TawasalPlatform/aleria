import { getMe } from "@/app/actions";
import { db, emailIntegrations } from "@aleria/db";
import { google } from "googleapis";
import { NextRequest, NextResponse } from "next/server";

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL,
  );
}

export async function GET(req: NextRequest) {
  try {
    const code = req.nextUrl.searchParams.get("code");
    const userId = (await getMe()).id;

    if (!userId) {
      return new NextResponse("missing userId parameter", { status: 400 });
    }

    if (!code) {
      return new NextResponse("missing code parameter", { status: 400 });
    }

    // setup oauth client
    const oAuth2Client = createOAuthClient();

    const getCredentialsAsync = () => {
      return new Promise((resolve, reject) => {
        oAuth2Client.getToken(code, (err, token) => {
          if (err) reject(err);
          else resolve(token);
        });
      });
    };

    const credentials = await getCredentialsAsync();
    if (credentials) {
      oAuth2Client.setCredentials(credentials);
    }

    // get email address
    const gmail = google.gmail({ version: "v1", auth: oAuth2Client });
    const { data } = await gmail.users.getProfile({ userId: "me" });
    const email = data.emailAddress;

    if (!email) {
      return new NextResponse("missing email address", { status: 400 });
    }

    const token = JSON.stringify(credentials);

    const [{ id }] = await db
      .insert(emailIntegrations)
      .values({
        userId,
        service: "gmail",
        token,
        email: email,
      })
      .onConflictDoUpdate({
        target: emailIntegrations.id,
        set: {
          token,
        },
      })
      .returning({ id: emailIntegrations.id });

    await fetch(`${process.env.NEXT_PUBLIC_JOBS_API_URL!}/email/${id}`, {
      method: "POST",
    });

    return new NextResponse("auth successful", { status: 200 });
  } catch (error) {
    console.error("error: ", error);

    return new NextResponse(`auth failed: ${(error as any)?.message}`, {
      status: 500,
    });
  }
}
