import { lazy, Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import AOS from "aos";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./App.css";
import Loader from "./utils/loader/Loader";
import ProtectRoute from "./ProtectedRoute";
import { TopScrollButton } from "./utils/ScrollHandler";
import LeaveList from "./admin/organization/leave/LeaveList";

const Home = lazy(() => import("./pages/home/Home"));
const Login = lazy(() => import("./pages/login/Login"));

const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const PolicyList = lazy(() =>
  import("./admin/organization/policy/Policy_List")
);
const PolicyCreate = lazy(() =>
  import("./admin/organization/policy/Create_Policy")
);
const PolicyUpdate = lazy(() =>
  import("./admin/organization/policy/Update_Policy")
);

const ShiftManagementCreate = lazy(() =>
  import("./admin/shift_management/ShiftManagementCreate")
);
const ShiftManagementUpdate = lazy(() =>
  import("./admin/shift_management/ShiftManagementUpdate")
);
const ShiftManagementList = lazy(() =>
  import("./admin/shift_management/ShiftManagementList")
);

const HolidayCreate = lazy(() =>
  import("./admin/shift_management/holiday/HolidayCreate")
);
const HolidayUpdate = lazy(() =>
  import("./admin/shift_management/holiday/HolidayUpdate")
);
const HolidayList = lazy(() =>
  import("./admin/shift_management/holiday/HolidayList")
);

const Create_Branch = lazy(() =>
  import("./admin/branch_dashboard/Create_Branch")
);
const BranchList = lazy(() => import("./admin/branch_dashboard/Branch_List"));
const Update_User = lazy(() => import("./admin/user_dashboard/Update_User"));

const TeamList = lazy(() => import("./admin/team_dashboard/Team_List"));
const CreateTeam = lazy(() => import("./admin/team_dashboard/Create_Team"));
const Update_Team = lazy(() => import("./admin/team_dashboard/Update_Team"));


const User_List = lazy(() => import("./admin/user_dashboard/User_List"));
const Create_User = lazy(() => import("./admin/user_dashboard/Create_User"));
const ManageLeave = lazy(() => import("./admin/user_dashboard/Manage_Leave"));
const Update_Branch = lazy(() =>
  import("./admin/branch_dashboard/update_Branch")
);
const UserActivityReport = lazy(() =>
  import("./admin/organization/UserActivityReport")
);
const ApplicationReport = lazy(() =>
  import("./admin/organization/ApplicationReport")
);
const UserTimesheetReport = lazy(() =>
  import("./admin/organization/UserTimesheetReport")
);
const UserMonthlyReport = lazy(() =>
  import("./admin/organization/UseMonthlyReport")
);
const ProfanityReport = lazy(() =>
  import("./admin/organization/ProfanityReport")
);
const UserProductivityReport = lazy(() =>
  import("./admin/organization/UserProductivityReport")
);
const ScreenRecordReport = lazy(() =>
  import("./admin/organization/ScreenRecordReport")
);

const My_Organization = lazy(() =>
  import("./admin/organization/My_Organization")
);
const Organization_List = lazy(() =>
  import("./admin/super_admin_dashboard/Organization_List")
);
const Create_Organization = lazy(() =>
  import("./admin/super_admin_dashboard/Create_Organization")
);
const Update_Organization = lazy(() =>
  import("./admin/super_admin_dashboard/Update_Organizatin")
);
const Organization_User_List = lazy(() =>
  import("./admin/super_admin_dashboard/Organization_User_List")
);
const Organization_Create_User = lazy(() =>
  import("./admin/super_admin_dashboard/Organization_Create_User")
);
const Organization_Update_User = lazy(() =>
  import("./admin/super_admin_dashboard/Organization_Update_User")
);
const Profile = lazy(() => import("./pages/profile/Profile"));
const DatabaseList = lazy(() =>
  import("./admin/super_admin_dashboard/DatabaseList")
);
const Add_Database = lazy(() =>
  import("./admin/super_admin_dashboard/Add_Database")
);
const Update_Database = lazy(() =>
  import("./admin/super_admin_dashboard/Update_Database")
);
const OrgActive = lazy(() => import("./admin/super_admin_dashboard/OrgActive"));

function App() {
  useEffect(() => {
    AOS.init({
      once: true,
      duration: 1000,
      easing: "ease-in-out",
    });
  }, []);

  return (
    <>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          {/* <Route path="/forgot-password" element={<ForgotPassword />} /> */}

          {/*start organization */}
          <Route
            path="/dashboard"
            element={
              <ProtectRoute>
                <Dashboard />
              </ProtectRoute>
            }
          >
            <Route path="profile" element={<Profile />} />
            <Route path="organization/list" element={<Organization_List />} />
            <Route
              path="create/organization"
              element={<Create_Organization />}
            />
            <Route
              path="update/organization/:org"
              element={<Update_Organization />}
            />
            <Route path="database/list" element={<DatabaseList />} />
            <Route path="add/database" element={<Add_Database />} />
            <Route path="update/database/:org" element={<Update_Database />} />
            <Route
              path="organization/user/list"
              element={<Organization_User_List />}
            />
            <Route
              path="create/organization/user"
              element={<Organization_Create_User />}
            />
            <Route
              path="update/organization/user/:name"
              element={<Organization_Update_User />}
            />
            <Route path="report" element={<OrgActive />} />

            <Route path="my/organization" element={<My_Organization />} />
            <Route path="policy/list" element={<PolicyList />} />
            <Route path="policy/create" element={<PolicyCreate />} />
            <Route path="policy/update/:policyId" element={<PolicyUpdate />} />

            <Route path="shift/create" element={<ShiftManagementCreate />} />
            <Route
              path="shift/update/:name"
              element={<ShiftManagementUpdate />}
            />
            <Route path="shift/list" element={<ShiftManagementList />} />
            <Route path="create/holiday" element={<HolidayCreate />} />
            <Route path="list/holiday" element={<HolidayList />} />
            <Route path="update/holiday/:name" element={<HolidayUpdate />} />
            <Route path="user/leave" element={<ManageLeave />} />

            <Route path="branch/list" element={<BranchList />} />
            <Route path="create/branch" element={<Create_Branch />} />
            <Route path="update/branch/:branch" element={<Update_Branch />} />

            <Route path="team/list" element={<TeamList />} />
            <Route path="create/team" element={<CreateTeam />} />
            <Route path="update/team/:team" element={<Update_Team />} />
            <Route path="list/leave" element={<LeaveList />} />

            <Route path="userlist" element={<User_List />} />
            <Route path="create/user" element={<Create_User />} />
            <Route path="update/user/:email" element={<Update_User />} />

            <Route path="activity/report" element={<UserActivityReport />} />
            <Route
              path="application/usage/report"
              element={<ApplicationReport />}
            />
            <Route path="timesheet/report" element={<UserTimesheetReport />} />
            <Route
              path="productivity/report"
              element={<UserProductivityReport />}
            />
            <Route path="monthly/report" element={<UserMonthlyReport />} />
            <Route path="profanity/report" element={<ProfanityReport />} />
            <Route path="screen/report" element={<ScreenRecordReport />} />
          </Route>
        </Routes>
      </Suspense>
      <TopScrollButton />
      <ToastContainer />
    </>
  );
}

export default App;
