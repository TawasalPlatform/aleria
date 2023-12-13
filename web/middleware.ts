import { NextRequest, NextResponse } from "next/server";

export const config = {
    matcher: ["/", "/create", "/chat", "/chat/:id*"],
};

export function middleware(req: NextRequest) {
    const basicAuth = req.headers.get("authorization");
    const url = req.nextUrl;

    if (basicAuth) {
        const authValue = basicAuth.split(" ")[1];
        const [user, pwd] = atob(authValue).split(":");

        const validUser = "IHC";
        const validPassWord = "ChiAbuDhabi2023!";

        if (user === validUser && pwd === validPassWord) {
            return NextResponse.next();
        }
    }

    url.pathname = "/api/auth";

    return NextResponse.rewrite(url);
}