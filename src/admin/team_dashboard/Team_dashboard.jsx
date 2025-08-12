import {
  useTeamDashboarListQuery,
  useUserActivityMutation,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { useEffect, useState } from "react";
import { FaChartLine } from "react-icons/fa";

function Team_dashboard() {
  const org = getSubdomain();
  const userDetail = getUserDetails();

  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [tableData, setTableData] = useState([]);
  const [isDataEmpty, setIsDataEmpty] = useState(false); // Track if no data
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // Track selected month

  const [userActivity] = useUserActivityMutation();
  const { data: teamDashboard, isLoading } =
    useTeamDashboarListQuery(userDetail);

  useEffect(() => {
    const fetchData = async () => {
      // Calculate the first day of the selected month
      const firstDay = new Date(selectedYear, selectedMonth, 1);
      firstDay.setHours(0, 0, 0, 0); // Set time to 00:00:00

      // Calculate the last day of the selected month
      const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
      lastDay.setHours(23, 59, 59, 999); // Set time to 23:59:59.999

      // Format dates in 'YYYY-MM-DD' format, adjusted for the desired timezone (+0530)
      const formattedFirstDay = formatDateForTimezone(firstDay, "+0530");
      const formattedLastDay = formatDateForTimezone(lastDay, "+0530");

      // Constructing the query with formatted dates and timezone
      const query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        user: userDetail?.user,
        from: `${formattedFirstDay} 00:00:00 +0530`,
        to: `${formattedLastDay} 23:59:59 +0530`,
        s: "year, month, day, name, email,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, status, year, month, day, branch, team",
        o: "year, month, day, branch, team",
      };

      try {
        const response = await userActivity(query);
        if (response?.data) {
          setTableData(response.data);
          setIsDataEmpty(false); // Data found
        } else {
          setIsDataEmpty(true); // No data found
        }
      } catch (error) {
        console.error("Data fetch failed:", error);
        setIsDataEmpty(true); // No data found
      }
    };

    fetchData();
  }, [selectedMonth, selectedYear]); // Ensure the selectedYear and selectedMonth are used as dependencies

  // Helper function to format dates for a specific timezone
  const formatDateForTimezone = (date, timezoneOffset) => {
    const offset = timezoneOffset === "+0530" ? 5.5 : 0; // Adjust for IST (+0530)
    const localTime = date.getTime() + offset * 60 * 60 * 1000;
    const adjustedDate = new Date(localTime);

    const year = adjustedDate.getFullYear();
    const month = String(adjustedDate.getMonth() + 1).padStart(2, "0");
    const day = String(adjustedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  if (isLoading) {
    return <Loader />;
  }

  const columns = [
    { field: "id", headerName: "S.N", flex: 0 },
    { field: "date", headerName: "Date", flex: 0.2 },
    {
      field: "branch",
      headerName: "Branch",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "team",
      headerName: "Team",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "name",
      headerName: "Name",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "activehrs",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math.floor(params.row.activemins / 60);
        const minutes = params.row.activemins % 60;
        return (
          <Tooltip title={`${params.row.activemins} (${hours} ${minutes})`}>
            <div
              className="d-flex  cursor-pointer"
              style={{ cursor: "pointer" }}
            >
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      field: "idlehrs",
      headerName: "Idle Duration",
      headerClassName: "header_bg",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math.floor(params.row.idlemins / 60);
        const minutes = params.row.idlemins % 60;
        return (
          <Tooltip title={`${params.row.idlemins} (${hours} ${minutes})`}>
            <div
              className="d-flex cursor-pointer"
              style={{ cursor: "pointer" }}
            >
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      field: "totalHrs",
      headerName: "Total Duration",
      headerClassName: "header_bg",
      flex: 0.2,
      renderCell: (params) => {
        const totalMins = params.row.totalMins || 0;
        const hours = Math.floor(totalMins / 60);
        const minutes = totalMins % 60;
        return (
          <Tooltip title={`${totalMins} (${hours} ${minutes})`}>
            <div className="d-flex ">{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
  ];
  const aggregatedData = Object.values(
    tableData.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0") || "00"}/${
        item?.month?.toString().padStart(2, "0") || "00"
      }/${item?.year || "0000"}`;

      // Combine email and date as the key
      const key = `${item?.email}-${date}`;

      if (!acc[key]) {
        acc[key] = {
          ...item,
          activemins: item?.activemins || 0,
          idlemins: item?.idlemins || 0,
        };
      } else {
        acc[key].activemins += item?.activemins || 0;
        acc[key].idlemins += item?.idlemins || 0;
      }

      return acc;
    }, {})
  );

  const rows = aggregatedData?.map((item, index) => ({
    id: index + 1,
    date: `${item?.day ? item?.day?.toString()?.padStart(2, "0") : ""}/${
      item?.month ? item?.month?.toString()?.padStart(2, "0") : ""
    }/${item?.year || ""}`.replace(/\/+$/, ""),
    branch:item?.branch,
    team:item?.team,
    name: item?.name,
    app: item?.app || "",
    tsk: item?.tsk || "",
    activemins: item?.activemins,
    idlemins: item?.idlemins,
    totalMins: (item?.activemins || 0) + (item?.idlemins || 0),
  }));

  console.log('rows',rows)

  return (
    <>
      <section className="section dashboard">
        <div className="row card_wrapper">
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card branch"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-diagram-3"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Branch</h5>
                  <h6 className="fw-bold">{teamDashboard[0]?.branchname}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
          {/* Team Card */}
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card team"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-people"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Team</h5>
                  <h6 className="fw-bold">{userDetail?.teamname}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
          {/* Users Card */}
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card user"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-person"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Users</h5>
                  <h6 className="fw-bold">{teamDashboard[0]?.users}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title"> Timesheet Report</h5>

                {/* Month Selector */}

                <div className="mb-3" style={{ width: "20%" }}>
                  <label htmlFor="monthSelector" className="form-label">
                    Select Month
                  </label>
                  <input
                    id="monthSelector"
                    type="month"
                    className="form-control"
                    value={`${selectedYear}-${String(
                      selectedMonth + 1
                    ).padStart(2, "0")}`}
                    onChange={(e) => {
                      const [year, month] = e.target.value.split("-");
                      setSelectedYear(parseInt(year, 10));
                      setSelectedMonth(parseInt(month, 10) - 1);
                    }}
                  />
                </div>

                {isDataEmpty ? (
                  <p>No data found for this month.</p>
                ) : (
                  <DataGrid rows={rows} columns={columns} autoHeight />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Team_dashboard;
