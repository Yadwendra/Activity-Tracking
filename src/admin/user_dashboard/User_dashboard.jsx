import { useEffect, useState } from "react";
import { useUserActivityMutation } from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import { FaChartLine } from "react-icons/fa";

function User_dashboard() {
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [isDataEmpty, setIsDataEmpty] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  // Mutation to fetch user activity data
  const [userActivity] = useUserActivityMutation();

  // Fetch data based on selected month
  useEffect(() => {
    const fetchData = async () => {
      const firstDay = new Date(selectedYear, selectedMonth, 1)
        .toISOString()
        .split("T")[0];
      const lastDay = new Date(selectedYear, selectedMonth + 1, 0)
        .toISOString()
        .split("T")[0];

      const query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: firstDay,
        to: lastDay,
        s: "year, month, day, email,name,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "email, status, year, month, day, name,branch,team",
        o: "year, month, day,name,branch,team",
      };

      try {
        const response = await userActivity(query);
        if (response?.data) {
          setTableData(response.data);
          setIsDataEmpty(false);
        } else {
          setIsDataEmpty(true);
        }
      } catch (error) {
        console.error("Data fetch failed:", error);
        setIsDataEmpty(true);
      }
    };

    fetchData();
  }, [selectedMonth, selectedYear]); // Add selectedYear as dependency

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.1 },
    { field: "date", headerName: "Date", flex: 0.2 },
    { field: "branch", headerName: "Branch", flex: 0.2 },
    { field: "team", headerName: "Team", flex: 0.2 },
    { field: "name", headerName: "Name", flex: 0.2 },
    {
      field: "activehrs",
      headerName: "Active Duration",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math.floor(params.row.activemins / 60);
        const minutes = params.row.activemins % 60;
        return (
          <Tooltip title={`${params.row.activemins} (${hours} ${minutes})`}>
            <div>{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
    {
      field: "idlehrs",
      headerName: "Idle Duration",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math.floor(params.row.idlemins / 60);
        const minutes = params.row.idlemins % 60;
        return (
          <Tooltip title={`${params.row.idlemins} (${hours} ${minutes})`}>
            <div>{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
    {
      field: "totalHrs",
      headerName: "Total Duration",
      flex: 0.2,
      renderCell: (params) => {
        const totalMins = params.row.totalMins || 0;
        const hours = Math.floor(totalMins / 60);
        const minutes = totalMins % 60;
        return (
          <Tooltip title={`${totalMins} (${hours} ${minutes})`}>
            <div>{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
  ];

  // Aggregate data by day
  const aggregatedData = Object.values(
    tableData.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0")}/${item?.month
        ?.toString()
        .padStart(2, "0")}/${item?.year}`;
      const key = `${item?.app}-${date}`;
      if (!acc[key]) {
        acc[key] = { ...item };
      } else {
        acc[key].activemins += item?.activemins;
        acc[key].idlemins += item?.idlemins;
      }
      return acc;
    }, {})
  );

  const rows = aggregatedData.map((item, index) => ({
    id: index + 1,
    date: `${item.day?.toString().padStart(2, "0") || ""}/${
      item.month?.toString().padStart(2, "0") || ""
    }/${item.year || ""}`,
    branch:item?.branch,
    team:item?.team,
    name: item?.name,
    activemins: item.activemins,
    idlemins: item.idlemins,
    totalMins: (item.activemins || 0) + (item.idlemins || 0),
  }));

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
                  <h6 className="fw-bold">{userDetail?.branchname}</h6>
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
                  <h6 className="fw-bold">{userDetail?.name}</h6>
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

export default User_dashboard;
