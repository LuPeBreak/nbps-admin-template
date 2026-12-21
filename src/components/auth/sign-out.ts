"use client";

import { toast } from "sonner";
import { signOut } from "@/lib/auth";

export async function signOutAndRedirect() {
  const result = await signOut().catch(() => null);
  if (!result?.data?.success) {
    toast.error("Não foi possível encerrar a sessão. Tente sair novamente.");
    return;
  }

  // Leave the App Router document and its in-memory history after logout.
  window.location.replace("/sign-in");
}
