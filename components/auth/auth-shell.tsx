"use client";

import type React from "react";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  sideTitle?: string;
  sideDesc?: string;
  children: React.ReactNode;
};

export default function AuthShell({
  title,
  subtitle,
  sideTitle,
  sideDesc,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto grid min-h-dvh max-w-6xl grid-cols-1 md:grid-cols-2">
        {/* Side Panel */}
        <aside
          className={cn(
            "hidden md:flex flex-col justify-between p-8 border-r border-border",
            "bg-secondary text-secondary-foreground"
          )}
          aria-label="Brand introduction"
        >
          <div className="space-y-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-semibold"
            >
              <span
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-md",
                  "bg-primary text-primary-foreground"
                )}
                aria-hidden="true"
              >
                E
              </span>
              <span className="text-balance">EV Charge</span>
              <span className="sr-only">Go to homepage</span>
            </Link>

            <div className="space-y-3">
              {sideTitle ? (
                <h2 className="text-pretty text-2xl font-medium leading-snug">
                  {sideTitle}
                </h2>
              ) : null}
              {sideDesc ? (
                <p className="text-muted-foreground leading-relaxed">
                  {sideDesc}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-8">
            <img
              src="/onboarding4.png"
              alt="Illustration of a calm, focused workspace"
              className="h-auto w-full rounded-lg border border-border"
            />
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Crafted with care — focused on clarity and speed.
          </p>
        </aside>

        {/* Form Card */}
        <section className="flex items-center justify-center p-6 md:p-10">
          <Card className="w-full max-w-md bg-card text-card-foreground">
            <CardHeader className="space-y-2">
              <CardTitle className="text-balance text-2xl">{title}</CardTitle>
              {subtitle ? (
                <CardDescription className="text-muted-foreground">
                  {subtitle}
                </CardDescription>
              ) : null}
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
