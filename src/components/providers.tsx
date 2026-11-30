"use client";

import { Provider } from "jotai";
import dynamic from "next/dynamic";

const DevTools = dynamic(() => import("./jotai-devtools"), { ssr: false });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider>
      {children}
      {process.env.NODE_ENV === "development" && <DevTools />}
    </Provider>
  );
}
