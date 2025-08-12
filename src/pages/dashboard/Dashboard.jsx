
import { lazy, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { getSubdomain, getUserDetails } from "@/store/Utils";
import './dashboard.scss'
import AdminHeader from "@/layout/adminHeader/AdminHeader";
import AdminSidebar from "../../admin/adminSidebar/AdminSidebar";
const Super_Admin_dashboard = lazy(() => import("../../admin/super_admin_dashboard/Super_Admin_dashboard"));
const Organization_dashboard = lazy(() => import("../../admin/organization/Organization_dashboard"));
const Branch_dashboard = lazy(() => import("../../admin/branch_dashboard/Branch_dashboard"));
const Team_dashboard = lazy(() => import("../../admin/team_dashboard/Team_dashboard"));
const User_dashboard = lazy(() => import("../../admin/user_dashboard/User_dashboard"));


function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const { pathname } = useLocation()

  const userDetails = getUserDetails();
  const domain = getSubdomain();




  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("dashboardData"));
    setDashboardData(data);
  }, []);
  return (
    <>
      <AdminHeader
        toggleSidebar={() => { setIsSidebarVisible(!isSidebarVisible) }}
        dashboardData={dashboardData}
        domain={domain}
      />
      {isSidebarVisible && <AdminSidebar />}


      <main id="main" className={`main ${isSidebarVisible ? "" : "full-screen"}`}>
        {pathname === '/dashboard' ? (<>
          {userDetails?.role === 'org' && <Organization_dashboard userDetails={userDetails} />}
          {userDetails?.role === 'root' && domain !== 'root' && <Organization_dashboard userDetails={userDetails} domain={domain} />}
          {userDetails?.role === 'branch' && <Branch_dashboard />}
          {userDetails?.role === 'team' && <Team_dashboard />}
          {userDetails?.role === 'user' && <User_dashboard />}

          {userDetails?.role === 'root' && domain === 'root' && <Super_Admin_dashboard />}
        </>) :
          (<Outlet />)}
      </main>



    </>
  );
}

export default Dashboard;
