import React, { useEffect, useState } from "react";
import "./header.css";
import { NavLink, useLocation } from "react-router-dom";
import { getSubdomain, getUserDetails } from "../../store/Utils";

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeLink, setActiveLink] = useState("home");

  const location = useLocation();

  const domain = getSubdomain();
  const role = getUserDetails();
  const isSubdomain = window.location.host.split(".").length === 3;



  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);


  const handleRefresh = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveLink("home");
  };

  const toggleMenu = () => {
    setMenuVisible((prev) => !prev);
  };

  const handleMenuClick = (link) => {
    setActiveLink(link);
    setMenuVisible(false);
  };



  return (
    <>
      <header
        id="header"
        className={`header d-flex align-items-center fixed-top ${scrolled ? "scrolled" : ""
          }`}
      >
        <div className="container-fluid container-xl position-relative d-flex align-items-center">
          <NavLink
            to="/"
            className="logo d-flex align-items-center me-auto no-underline"
          >
            <h1 className="sitename" onClick={handleRefresh}>
              Activity Tracking
            </h1>
          </NavLink>

          <nav id="navmenu" className="navmenu">
            <ul className={menuVisible ? "visible" : ""}>
              <li
                className={activeLink === "home" ? "active" : ""}
                id="mobile-home"
              >
                <a to="/" onClick={handleRefresh}>
                  Home
                </a>
              </li>
              <li className={activeLink === "about" ? "active" : ""}>
                <a href="#about" onClick={() => handleMenuClick("about")}>
                  About
                </a>
              </li>
              <li className={activeLink === "services" ? "active" : ""}>
                <a href="#services" onClick={() => handleMenuClick("services")}>
                  Services
                </a>
              </li>
              <li className={activeLink === "contact" ? "active" : ""}>
                <a href="#contact" onClick={() => handleMenuClick("contact")}>
                  Contact
                </a>
              </li>
            </ul>
            <i
              className={`mobile-nav-toggle d-xl-none bi ${menuVisible ? "bi-x" : "bi-list"
                }`}
              onClick={toggleMenu}
            ></i>
          </nav>

          {/* Conditional rendering for role-based navigation */}

          {(role?.role === "root" && domain === 'root') && (
            <NavLink className="btn-getstarted" to="/dashboard">
              Super Admin
            </NavLink>
          )}

          {(role?.role && domain !== 'root') && (
            <NavLink className="btn-getstarted" to="/dashboard">
              Dashboard
            </NavLink>
          )}


          {(!role?.role && isSubdomain) && (
            <NavLink
              className={`btn-getstarted ${location.pathname === "/login"
                ? "bg-light text-dark border"
                : ""
                }`}
              to="/login"
            >
              Login
            </NavLink>
          )}
        </div>
      </header>
    </>
  );
}

export default Header;
