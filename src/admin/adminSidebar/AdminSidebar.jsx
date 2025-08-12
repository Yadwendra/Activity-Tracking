import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getSubdomain, getUserDetails } from "@/store/Utils";
import { Accordion } from "react-bootstrap";
import "./adminSidebar.scss";

function AdminSidebar() {
  // const [isOpen, setIsOpen] = useState(false);

  // const toggleAccordion = () => {
  //   setIsOpen(!isOpen);
  // };

  const role = getUserDetails();
  const [selectedOrg, setSelectedOrg] = useState(null);
  const domain = getSubdomain();

  const [collapseState, setCollapseState] = useState({
    componentsNav: false,
    formsNav: false,
    tablesNav: false,
    chartsNav: false,
  });

  useEffect(() => {
    const fetchData = () => {
      const dashboardData = localStorage.getItem("dashboardData");
      if (dashboardData) {
        setSelectedOrg(JSON.parse(dashboardData));
      } else {
        setTimeout(fetchData, 100); // Retry after 100ms
      }
    };

    fetchData();
    const savedCollapseState = JSON.parse(
      localStorage.getItem("collapseState")
    );
    if (savedCollapseState) {
      setCollapseState(savedCollapseState);
    } else {
      setCollapseState({
        componentsNav: false,
        formsNav: false,
        tablesNav: false,
        chartsNav: false,
        listactive: false,
      });
    }
  }, []);

  const toggleActive = (nav) => {
    setCollapseState((prevState) => ({
      ...prevState,
      [nav]: !prevState[nav], // Toggle the collapse state for the specific menu
    }));
  };

  return (
    <aside id="sidebar" className="sidebar">
      <ul className="sidebar-nav" id="sidebar-nav">
        {/* Render  Dashboard */}
        {(role?.role === "org" || selectedOrg) && (
          <>
            <li className="nav-item first">
              <NavLink className="nav-link dashboard" to="/dashboard">
                <i className="bi bi-grid " id="dash"></i>
                <span>Organization Dashboard</span>
              </NavLink>
            </li>
            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-menu-button-wide"></i>
                    <span>Organization </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/my/organization">
                        <i className="bi bi-circle"></i>

                        <span>My Organization</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/branch/list">
                        <i className="bi bi-circle"></i>

                        <span>Manage Branch </span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/policy/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Policies</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/shift/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Shift</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/list/holiday">
                        <i className="bi bi-circle"></i>
                        <span>Holiday Calendar</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/list/leave">
                        <i className="bi bi-circle"></i>
                        <span>Manage Leave Type</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="1">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi-bank2"></i>
                    <span>Branch </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/team/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Team</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="2">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="material-symbols-outlined fs-5">groups</i>
                    <span>Team </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/userlist">
                        <i className="bi bi-circle"></i>
                        <span>Manage User</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/user/leave">
                        <i className="bi bi-circle"></i>
                        <span>Manage Leave</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="3">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-people"></i>
                    <span>Report</span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/activity/report">
                        <i className="bi bi-circle"></i>
                        <span>Activity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/application/usage/report">
                        <i className="bi bi-circle"></i>
                        <span>Application Report</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/timesheet/report">
                        <i className="bi bi-circle"></i>
                        <span> Timesheet report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/productivity/report">
                        <i className="bi bi-circle"></i>
                        <span>Productivity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/monthly/report">
                        <i className="bi bi-circle"></i>
                        <span>Monthly Report</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/profanity/report">
                        <i className="bi bi-circle"></i>
                        <span>Profanity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/screen/report">
                        <i className="bi bi-circle"></i>
                        <span>Screenshort Report</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </>
        )}

        {role?.role === "branch" && (
          <>
            <li className="nav-item first">
              <NavLink className="nav-link dashboard" to="/dashboard">
                <i className="bi bi-grid " id="dash"></i>
                <span>Branch Dashboard</span>
              </NavLink>
            </li>
            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi-bank2"></i>
                    <span>Branch </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/team/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Team</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="1">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="material-symbols-outlined fs-5">groups</i>
                    <span>Team </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/userlist">
                        <i className="bi bi-circle"></i>
                        <span>Manage User</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/user/leave">
                        <i className="bi bi-circle"></i>
                        <span>Manage Leave</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="2">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-people"></i>
                    <span>Report </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/activity/report">
                        <i className="bi bi-circle"></i>
                        <span>Activity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/application/usage/report">
                        <i className="bi bi-circle"></i>
                        <span>Application Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/timesheet/report">
                        <i className="bi bi-circle"></i>
                        <span> Timesheet report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/productivity/report">
                        <i className="bi bi-circle"></i>
                        <span>Productivity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/monthly/report">
                        <i className="bi bi-circle"></i>
                        <span>Monthly Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/profanity/report">
                        <i className="bi bi-circle"></i>
                        <span>Profanity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/screen/report">
                        <i className="bi bi-circle"></i>
                        <span>Screen Record Report</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </>
        )}

        {role?.role === "team" && (
          <>
            <li className="nav-item first">
              <NavLink className="nav-link dashboard" to="/dashboard">
                <i className="bi bi-grid " id="dash"></i>
                <span>Team Dashboard</span>
              </NavLink>
            </li>
            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="material-symbols-outlined fs-5">groups</i>
                    <span>Team </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/userlist">
                        <i className="bi bi-circle"></i>
                        <span>Manage User</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/user/leave">
                        <i className="bi bi-circle"></i>
                        <span>Manage Leave</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
              <Accordion.Item eventKey="1">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-people"></i>
                    <span>Report </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/activity/report">
                        <i className="bi bi-circle"></i>
                        <span>Activity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/application/usage/report">
                        <i className="bi bi-circle"></i>
                        <span>Application Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/timesheet/report">
                        <i className="bi bi-circle"></i>
                        <span> Timesheet report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/productivity/report">
                        <i className="bi bi-circle"></i>
                        <span>Productivity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/monthly/report">
                        <i className="bi bi-circle"></i>
                        <span>Monthly Report</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/profanity/report">
                        <i className="bi bi-circle"></i>
                        <span>Profanity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/screen/report">
                        <i className="bi bi-circle"></i>
                        <span>Screen Record Report</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </>
        )}

        {role?.role === "user" && (
          <>
            <li className="nav-item first">
              <NavLink className="nav-link dashboard" to="/dashboard">
                <i className="bi bi-grid " id="dash"></i>
                <span>User Dashboard</span>
              </NavLink>
            </li>

            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-people"></i>
                    <span>Report </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/activity/report">
                        <i className="bi bi-circle"></i>
                        <span>Activity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/application/usage/report">
                        <i className="bi bi-circle"></i>
                        <span>Application Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/timesheet/report">
                        <i className="bi bi-circle"></i>
                        <span> Timesheet report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/productivity/report">
                        <i className="bi bi-circle"></i>
                        <span>Productivity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/monthly/report">
                        <i className="bi bi-circle"></i>
                        <span>Monthly Report</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/profanity/report">
                        <i className="bi bi-circle"></i>
                        <span>Profanity Report</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/screen/report">
                        <i className="bi bi-circle"></i>
                        <span>Screenshot Report</span>
                      </NavLink>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </>
        )}

        {/* If no role is specified */}
        {role?.role === "root" && domain === "root" && (
          <>
            <li className="nav-item first">
              <NavLink className="nav-link root-dashboard" to="/dashboard">
                <i className="bi bi-grid " id="dash"></i>
                <span className="dash"> Super Admin Dasbhoard</span>
              </NavLink>
            </li>

            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header style={{ padding: "0px" }}>
                  <li className="nav-item nav-link">
                    <i className="bi bi-people"></i>
                    <span>Super Admin </span>
                  </li>
                </Accordion.Header>
                <Accordion.Body>
                  <ul
                    id="components-nav"
                    className={`nav-content show `}
                    data-bs-parent="#sidebar-nav"
                    style={{ paddingLeft: "10px" }}
                  >
                    <li>
                      <NavLink to="/dashboard/organization/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Organization</span>
                      </NavLink>
                    </li>

                    <li>
                      <NavLink to="/dashboard/database/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Database</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/dashboard/organization/user/list">
                        <i className="bi bi-circle"></i>
                        <span>Manage Users</span>
                      </NavLink>
                    </li>
                    <li className="nav-item">
                      <a
                        href="#"
                        onClick={() => toggleActive("listactive")} // Toggle "Org List" menu
                      >
                        <i className="bi bi-circle"></i>
                        <span>Reports</span>
                        <i
                          className={`${
                            //bi bi-chevron-
                            collapseState.listactive ? "up" : "down"
                          } ms-auto`}
                        ></i>
                      </a>
                      <ul
                        id="components-nav"
                        className={`nav-content ${
                          collapseState.listactive ? "show" : "collapse"
                        }`}
                        data-bs-parent="sidebar-nav"
                      >
                        <li className="mx-3">
                          <NavLink to="/dashboard/report">
                            <i className="bi bi-circle"></i>
                            <span>Organization report</span>
                          </NavLink>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </>
        )}
      </ul>
    </aside>
  );
}

export default AdminSidebar;
