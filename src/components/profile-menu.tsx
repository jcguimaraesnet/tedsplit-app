"use client";

import {
  LogOut,
  ScrollText,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PersonColor } from "@/lib/format";

/** The user's avatar on the home screen opens this menu: feed, friends, account, privacy, sign out. */
export function ProfileMenu({
  name,
  color,
  emoji,
}: {
  name: string;
  color: PersonColor;
  emoji: string | null;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Abrir o menu da sua conta"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar name={name} color={color} emoji={emoji} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel className="font-bold text-graphite">
          {name}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-11 text-base">
          <Link href="/activity">
            <ScrollText />
            Feed
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11 text-base">
          <Link href="/friends">
            <Users />
            Amigos
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11 text-base">
          <Link href="/account">
            <UserRound />
            Sua conta
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11 text-base">
          <Link href="/privacy">
            <ShieldCheck />
            Privacidade e termos
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="min-h-11 text-base text-correction focus:text-correction"
          onSelect={() => signOut()}
        >
          <LogOut className="text-correction" />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
