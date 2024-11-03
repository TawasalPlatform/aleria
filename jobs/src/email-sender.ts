import { google } from "googleapis";
import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URL = process.env.GOOGLE_REDIRECT_URL;

interface SendEmailPayload {
  from: string;
  to: string[];
  subject: string;
  text?: string;
  html?: string;
}

interface GoogleApiEmailPayload extends SendEmailPayload {
  accessToken: string;
}

interface SendWithResend {
  service: "resend";
  payload: {
    from: string;
    to: string[];
    subject: string;
    text?: string;
    html?: string;
  };
}

interface SendWithGoogle {
  service: "google";
  payload: {
    accessToken: string;
    from: string;
    to: string[];
    subject: string;
    text?: string;
    html?: string;
  };
}

type SendEmailOptions = SendWithResend | SendWithGoogle;

class EmailClient {
  private resend: Resend;
  private oauth2Client: any;

  constructor() {
    this.resend = new Resend(
      RESEND_API_KEY || "re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV",
    );
    this.oauth2Client = new google.auth.OAuth2(
      GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET,
      GOOGLE_REDIRECT_URL,
    );
  }

  private async sendResendEmail(
    payload: SendEmailPayload,
    isMock: boolean = false,
  ): Promise<void> {
    const emailData = {
      from: payload.from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    };

    try {
      console.log("Sending email via Resend...");
      if (isMock) {
        console.log("Mock email data:", emailData);
        return;
      }
      const { data, error } = await this.resend.emails.send({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text || "",
        html: payload.html || "",
      });
      if (error) throw error;
      console.log("Email sent successfully via Resend:", data);
    } catch (error) {
      console.error("Error sending email via Resend:", error);
      throw error;
    }
  }

  private async sendGoogleEmail(
    payload: GoogleApiEmailPayload,
    isMock: boolean = false,
  ): Promise<void> {
    try {
      console.log("Sending email via Google API...");
      if (isMock) {
        console.log("Mock email data:", payload);
        return;
      }

      this.oauth2Client.setCredentials(JSON.parse(payload.accessToken));

      const gmail = google.gmail({ version: "v1", auth: this.oauth2Client });

      const emailContent = [
        `From: ${payload.from}`,
        `To: ${payload.to.join(", ")}`,
        `Subject: ${payload.subject}`,
        "",
        payload.text || payload.html,
      ].join("\n");

      const encodedEmail = Buffer.from(emailContent)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const res = await gmail.users.messages.send({
        userId: "me",
        requestBody: {
          raw: encodedEmail,
        },
      });

      console.log("Email sent successfully via Google API:", res.data);
    } catch (error) {
      console.error("Error sending email via Google API:", error);
      throw error;
    }
  }

  public async sendEmail(options: SendEmailOptions): Promise<void> {
    if (options.service === "resend") {
      await this.sendResendEmail(options.payload as SendEmailPayload);
    } else if (options.service === "google") {
      await this.sendGoogleEmail(options.payload as GoogleApiEmailPayload);
    } else {
      throw new Error("Invalid email service specified");
    }
  }
}

const emailClient = new EmailClient();

export const sendEmail = (options: SendEmailOptions): Promise<void> => {
  return emailClient.sendEmail(options);
};
