"use client"

import { useCallback, useState } from "react"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import Script from "next/script"
import ThemeProvider from "./components/ThemeProvider"
import Sidebar from "./components/Sidebar"
import TopBar from "./components/TopBar"
import ContentArea from "./components/ContentArea"
import MobileNav from "./components/MobileNav"
import CommandPalette from "./components/CommandPalette"
import "./globals.css"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [navOpen, setNavOpen] = useState(false)
  const closeNav = useCallback(() => setNavOpen(false), [])

  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <title>Get Jobs — 求职自动化工作台</title>
        <meta
          name="description"
          content="Get Jobs 求职自动化工作台：统一管理 Boss直聘、猎聘、51job、智联招聘的岗位搜索与自动打招呼。"
        />
        <meta name="theme-color" content="#0e110e" />
        <Script id="getjobs-theme-init" strategy="beforeInteractive">{`
          try {
            var stored = localStorage.getItem("getjobs-theme");
            if (stored === "dark") document.documentElement.classList.add("dark");
          } catch (e) {}
        `}</Script>
        <link
          rel="icon"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23c6f24e'/%3E%3Ccircle cx='16' cy='16' r='7.25' fill='none' stroke='%2310130f' stroke-width='1.5'/%3E%3Ccircle cx='16' cy='16' r='2.1' fill='%2310130f'/%3E%3Cpath d='M16 3.75v4.5M16 23.75v4.5M3.75 16h4.5M23.75 16h4.5' stroke='%2310130f' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E"
          type="image/svg+xml"
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="relative flex min-w-0 flex-1 flex-col lg:pl-[248px]">
              <TopBar onOpenNav={() => setNavOpen(true)} />
              <ContentArea>{children}</ContentArea>
            </div>
          </div>
          <MobileNav open={navOpen} onClose={closeNav} />
          <CommandPalette />
        </ThemeProvider>
      </body>
    </html>
  )
}
