import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { parseQuery, queryTickets, ValidationError } from "@/lib/tickets";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    const query = parseQuery(new URL(req.url).searchParams);
    // Authorization is enforced inside queryTickets: agents only receive their own tickets.
    return NextResponse.json(queryTickets(query, session));
  } catch (e) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message }, { status: 400 });
    return NextResponse.json({ error: "Something went wrong loading tickets." }, { status: 500 });
  }
}
