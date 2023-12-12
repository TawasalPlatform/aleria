import { NextResponse } from "next/server";

export async function POST(req: Request) {

    const res = await fetch('http://localhost:8001/v1/ingest', {
        method: 'POST',
        body: await req.formData(),
        headers: {
            Accept: "application/json",
        },
    })

    const data = await res.json()

    return Response.json(data)
}