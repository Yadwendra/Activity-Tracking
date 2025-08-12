/* eslint-disable react/prop-types */
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./adminheader.css";
import { BsPersonCircle } from "react-icons/bs";
import { getUserDetails } from "../../store/Utils";

function AdminHeader({ toggleSidebar, dashboardData, domain }) {
  const navigate = useNavigate();
  const [selectedOrg, setSelectedOrg] = useState(null);
  const userDetails = getUserDetails();



  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.clear();
    // Clear all cookies
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.trim().split("=")[0];

      // Delete the cookie for the current path
      document.cookie = `${name}=;expires=${new Date(0).toUTCString()};path=/`;

      // Attempt to delete the cookie for the root domain
      const domainParts = window.location.hostname.split(".");
      if (domainParts.length > 1) {
        const rootDomain = domainParts.slice(-2).join(".");
        document.cookie = `${name}=;expires=${new Date(0).toUTCString()};path=/;domain=.${rootDomain}`;
      }
    });
    navigate("/login");

  };


  useEffect(() => {
    const SelectedOrg = JSON.parse(localStorage.getItem("dashboardData"));
    setSelectedOrg(SelectedOrg);
  }, [])




  const handleViewClick = () => {
    const protocol = window.location.protocol; // Gets the current protocol (http: or https:)
    const currentDomain = window.location.hostname.split(".").slice(1).join("."); // Gets the main domain, e.g., "skybix.in"
    const port = window.location.port ? `:${window.location.port}` : ""; // Checks if a port is set, otherwise returns an empty string
    const dynamicUrl = `${protocol}//root.${currentDomain}${port}`;
    window.location.href = dynamicUrl;
  };





  return (
    <>
      <header
        id="header"
        className="dashboard-header fixed-top d-flex align-items-center"
      >
        <div className="d-flex align-items-center justify-content-between">
          <i
            className="bi bi-list toggle-sidebar-btn "
            onClick={toggleSidebar}
          ></i>
          {
            userDetails?.role === 'root' && domain !== 'root' ? (<>

              <NavLink
                onClick={handleViewClick}
                className="logo d-flex align-items-center text-decoration-none "
              >
                <span className=" d-lg-block mx-2">Activity Tracking</span>
              </NavLink>
            </>
            ) : (
              <>
                <NavLink
                  to="/"
                  className="logo d-flex align-items-center text-decoration-none "
                >
                  <span className=" d-lg-block mx-2">Activity Tracking</span>
                </NavLink>
              </>
            )
          }

          <span className=" toggle-sidebar-btn fs-5  custom-gap">
            {userDetails?.orgname || "Super Admin"}
          </span>
        </div>
        {/* Center the dashboardData */}
        {dashboardData && document.cookie && (
          <div className="d-flex justify-content-start m-auto toggle-sidebar-btn fs-5">
            <span className="dashboard-data">{dashboardData?.subdomain} Dashboard</span>
          </div>
        )}

        <nav className="header-nav ms-auto">
          <ul className="d-flex align-items-center">
            {/* <li className="nav-item d-block d-lg-none">
              <a className="nav-link nav-icon search-bar-toggle " href="#">
                <i className="bi bi-search"></i>
              </a>
            </li> */}

            <li className="nav-item dropdown pe-3">
              <a
                className="nav-link nav-profile d-flex align-items-center pe-0"
                href="#"
                data-bs-toggle="dropdown"
              >
                {/* <img src={profile} alt="Profile" className="rounded-circle" /> */}
                <BsPersonCircle
                  style={{ fontSize: "25px", marginRight: "10px" }}
                />
                <span className="d-none d-md-block dropdown-toggle ps-2">
                  {userDetails?.name}
                </span>
              </a>

              <ul className="dropdown-menu dropdown-menu-end dropdown-menu-arrow profile">
                <li className="dropdown-header">
                  <h6> {userDetails?.name}</h6>
                  <span>{userDetails?.role}</span>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>

                <li>
                  <NavLink
                    className="dropdown-item d-flex align-items-center profile-hover"
                    to="/dashboard/profile"
                  >
                    <i className="bi bi-person "></i>
                    <span>My Profile</span>
                  </NavLink>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>

                <li>
                  <a
                    className="dropdown-item d-flex align-items-center"
                    href="#"
                  >
                    <i className="bi bi-question-circle"></i>
                    <span>Need Help?</span>
                  </a>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>

                <li>
                  <button
                    className="dropdown-item d-flex align-items-center"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right"></i>
                    <span>Sign Out</span>
                  </button>
                </li>

              </ul>
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}

export default AdminHeader;
