import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

/**
 * Landing page (Server Component). Sends authenticated users straight to the
 * flow, everyone else to login. Keeping the entry point thin avoids a flash
 * of the wrong UI.
 */
export default async function Home() {
  const session = await getSession();
  if (session.userId) redirect("/flow");
  redirect("/login");
}
