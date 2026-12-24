import { useLocation } from "react-router-dom";
import { useLayoutEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CommandPalette from "../command/CommandPalette";

export default function Layout() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="noise"
        style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
      >
        <Navbar />
        <CommandPalette />
        <main
          className="route"
          key={pathname}
          style={{ flex: 1, paddingTop: 76 }}
        >
          <Outlet />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
