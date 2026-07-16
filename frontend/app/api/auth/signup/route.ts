import { NextRequest, NextResponse } from "next/server";
import { expressApi, getErrorMessage, getErrorStatus } from "@/lib/http";

export async function POST(req: NextRequest) {
  const { firstName, lastName, email, password } = await req.json();

  try {
    const { data } = await expressApi.post("/auth/register", {
      name: `${firstName} ${lastName}`.trim(),
      email,
      password,
      role: "manager",
    });
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { message: getErrorMessage(err) },
      { status: getErrorStatus(err) },
    );
  }
}
