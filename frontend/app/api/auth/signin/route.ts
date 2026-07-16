import { NextRequest, NextResponse } from "next/server";
import { expressApi, getErrorMessage, getErrorStatus } from "@/lib/http";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  try {
    const { data } = await expressApi.post("/auth/login", { email, password });

    const res = NextResponse.json(data, { status: 200 });
    res.cookies.set("token", data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { message: getErrorMessage(err) },
      { status: getErrorStatus(err) },
    );
  }
}
