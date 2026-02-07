import React from "react";
import { Link } from "react-router-dom";

function NavbarMinimal() {
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1rem 2rem",
        backgroundColor: "#fff",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <Link to="/" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#333", textDecoration: "none" }}>
        SwapeCircle
      </Link>

    </nav>
  );
}

export default NavbarMinimal;
