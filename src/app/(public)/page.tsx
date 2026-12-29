import { redirect } from "next/navigation";

// The landing page takes this place in Part 2.
export default function Home() {
  redirect("/login");
}
