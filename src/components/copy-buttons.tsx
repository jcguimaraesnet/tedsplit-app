"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { firstName } from "@/lib/format";

async function copy(text: string, notice: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(notice);
  } catch {
    toast.error(
      "O navegador não deixou copiar. Selecione o texto e copie à mão.",
    );
  }
}

export function CopyPixKey({
  name,
  pixKey,
  variant = "outline",
}: {
  name: string;
  pixKey: string;
  variant?: "default" | "outline";
}) {
  return (
    <Button
      type="button"
      variant={variant}
      onClick={() => copy(pixKey, `Chave Pix de ${firstName(name)} copiada`)}
    >
      <Copy />
      Copiar chave Pix
    </Button>
  );
}
