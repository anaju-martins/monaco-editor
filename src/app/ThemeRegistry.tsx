"use client";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Poppins } from "next/font/google";
import React from "react";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const theme = createTheme({
  typography: {
    fontFamily: poppins.style.fontFamily,
  },
});

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <div className={poppins.className}>{children}</div>
    </ThemeProvider>
  );
}