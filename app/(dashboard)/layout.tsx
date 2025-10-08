import AppNav from "@/components/app-nav";
import React from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <AppNav />
      </header>
      {children}
    </div>
  );
};

export default layout;
