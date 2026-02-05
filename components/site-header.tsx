"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ChefHat, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import dishPointIcon from "@/assets/img/dish_point.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User as SupabaseUser } from "@supabase/supabase-js";

interface SiteHeaderProps {
  user: SupabaseUser | null;
}

export function SiteHeader({ user: initialUser }: SiteHeaderProps) {
  const [user, setUser] = useState<SupabaseUser | null>(initialUser);
  const [dishPoints, setDishPoints] = useState<number | null>(null);
  const supabase = createClient();

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    if (!user) {
      setDishPoints(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("dish_points")
          .eq("id", user.id)
          .single();
        if (cancelled) return;
        setDishPoints(typeof data?.dish_points === "number" ? data.dish_points : 0);
      } catch {
        if (cancelled) return;
        setDishPoints(0);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [supabase, user]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.reload(); // Force reload to clear server state
  };

  const getInitials = (email: string | undefined) => {
    if (!email) return "U";
    return email.charAt(0).toUpperCase();
  };

  const getColorFromEmail = (email: string | undefined) => {
    if (!email) return "hsl(var(--primary))";
    const colors = [
      "hsl(var(--chart-1))",
      "hsl(var(--chart-2))",
      "hsl(var(--chart-3))",
      "hsl(var(--chart-4))",
      "hsl(var(--chart-5))",
    ];
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center">
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2">
            <ChefHat className="h-6 w-6 text-primary" />
            <span className="font-heading font-bold text-xl inline-block">StudyCook</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/#about" className="transition-colors hover:text-foreground/80 text-foreground/60">
              Home
            </Link>
            <Link href="/#pricing" className="transition-colors hover:text-foreground/80 text-foreground/60">
              Pricing
            </Link>
            <Link href="/#faq" className="transition-colors hover:text-foreground/80 text-foreground/60">
              FAQs
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <div className="flex items-center space-x-2">
            {user ? (
              <>
                <Link
                  href="/my/billing"
                  className="hidden sm:inline-flex items-center gap-2 rounded-full border bg-background/70 px-2.5 py-1.5 text-sm shadow-sm transition-colors hover:bg-background"
                  aria-label="查看 Dish Points"
                >
                  <span className="h-6 w-6 rounded-md bg-primary/10 p-0.5">
                    <Image src={dishPointIcon} alt="" className="h-full w-full object-contain" />
                  </span>
                  <span className="min-w-[2ch] text-right font-semibold tabular-nums">
                    {dishPoints ?? "—"}
                  </span>
                </Link>

                <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full focus-visible:ring-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" alt={user.email} />
                      <AvatarFallback 
                        className="text-white font-medium"
                        style={{ backgroundColor: getColorFromEmail(user.email) }}
                      >
                        {getInitials(user.email)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {user.email && (
                        <p className="font-medium text-sm text-muted-foreground truncate w-48">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/my">个人中心</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link href="/my/dish">我的菜品</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-red-500 focus:text-red-500">
                    退出登录
                  </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">登录</Button>
                </Link>
                <Link href="/auth/sign-up">
                   <Button size="sm">注册</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
