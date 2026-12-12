import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { robots: { index: false } };

/** A página da curva de rating saiu do site; quem ainda tem o endereço antigo cai na página inicial. */
export default function PaginaDaCurva() {
  redirect("/");
}
