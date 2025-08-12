import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  useUserActivityMutation,
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import createPlotlyComponent from "react-plotly.js/factory";
import Plotly from "plotly.js-basic-dist";
import * as XLSX from "xlsx";

function UserMonthlyReport() {
  const Plot = createPlotlyComponent(Plotly);
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [viewType, setViewType] = useState("table");

  const isBranchSelectVisible = ["root", "org"].includes(userDetail?.role);
  const isTeamSelectVisible = ["root", "org", "branch"].includes(userDetail?.role);
  const isUserSelectVisible = ["root", "org", "branch", "team"].includes(userDetail?.role);
  const [selectedBranch, setSelectedBranch] = useState(
    isBranchSelectVisible ? "" : userDetail?.branch
  );
  const [selectedTeam, setSelectedTeam] = useState(
    isTeamSelectVisible ? "" : userDetail?.team
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const branch = watch("branch");
  const team = watch("team");
  const user = watch("user");

  const { data: branchlist } = useGetAllBranchListQuery(`org=${org}`, {
    skip: !isBranchSelectVisible,
  });

  const { data: teamlist, refetch: branchRefetch } = useGetSingleBranchListQuery(
    { org: org, branch: selectedBranch || userDetail?.branch },
    { skip: !selectedBranch || !isTeamSelectVisible }
  );

  const { data: userlist, refetch: userRefetch } = useAllTeamUserQuery(
    {
      org: org,
      branch: selectedBranch || userDetail?.branch,
      team: selectedTeam || userDetail?.team,
    },
    { skip: userDetail?.role === "user" }
  );

  const [userActivity, { isLoading }] = useUserActivityMutation();

  const onSubmit = async (formData) => {
    const fromMonth = new Date(formData?.fromMonth);
    const toMonth = new Date(formData?.toMonth);

    const fromDate = new Date(fromMonth.getFullYear(), fromMonth.getMonth(), 1);
    fromDate.setHours(0, 0, 0, 0);

    const toDate = new Date(toMonth.getFullYear(), toMonth.getMonth() + 1, 0);
    toDate.setHours(23, 59, 59, 999);

    function formatDateWithOffset(date) {
      const offsetMinutes = 330; // IST is UTC +5:30
      const offsetSign = offsetMinutes > 0 ? "+" : "-";
      const hoursOffset = Math.floor(Math.abs(offsetMinutes) / 60);
      const minutesOffset = Math.abs(offsetMinutes) % 60;
      const offsetString = `${offsetSign}${String(hoursOffset).padStart(2, "0")}${String(minutesOffset).padStart(2, "0")}`;
      const localDateString = new Date(date.getTime() + offsetMinutes * 60 * 1000).toISOString();
      return localDateString.replace("Z", offsetString);
    }

    const fromDateUTC = formatDateWithOffset(fromDate);
    const toDateUTC = formatDateWithOffset(toDate);

    setTableData([]);
    let query;
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      query = {
        org: org,
        ...(formData?.branch ? { branch: formData?.branch } : {}),
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: fromDateUTC,
        to: toDateUTC,
        s: "name, email, year, month, branch, team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, year, month, branch, team",
        o: "name, year, month, branch, team",
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: fromDateUTC,
        to: toDateUTC,
        s: "name, email, year, month, branch, team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, year, month, branch, team",
        o: "name, year, month, branch, team",
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(formData?.user ? { email: formData?.user } : {}),
        from: fromDateUTC,
        to: toDateUTC,
        s: "name, email, year, month, branch, team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, year, month, branch, team",
        o: "name, year, month, branch, team",
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: fromDateUTC,
        to: toDateUTC,
        s: "name, email, year, month, branch, team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, year, month, branch, team",
        o: "name, year, month, branch, team",
      };
    }

    try {
      const response = await userActivity(query);
      // console.log("Raw API Response:", response?.data); // Debug raw data

      if (response?.data) {
        setTableData(response?.data);
        // console.log("Set tableData:", response?.data); // Debug state update
      } else {
        console.error("Error in response:", response?.error);
      }
    } catch (error) {
      console.error("Mutation failed:", error);
    }
  };

  useEffect(() => {
    if (selectedBranch && branchlist) {
      branchRefetch();
    }
  }, [selectedBranch, branchRefetch, branchlist]);

  useEffect(() => {
    if (selectedTeam && teamlist) {
      userRefetch();
    }
  }, [selectedTeam, userRefetch, teamlist]);

  const columns = [
    { field: "id", headerName: "S.N", headerClassName: "header_bg", flex: 0.1 },
    { field: "branch", headerName: "Branch", headerClassName: "header_bg", flex: 0.4 },
    { field: "team", headerName: "Team", headerClassName: "header_bg", flex: 0.4 },
    { field: "name", headerName: "Name", headerClassName: "header_bg", flex: 0.4 },
    { field: "month", headerName: "Months", headerClassName: "header_bg", flex: 0.4 },
    {
      field: "activemins",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.4,
      renderCell: (params) => {
        const hours = Math.floor(params.row.activemins / 60);
        const minutes = params.row.activemins % 60;
        return (
          <Tooltip title={`${params.row.activemins} (${hours}h ${minutes}m)`}>
            <div className="d-flex cursor-pointer" style={{ cursor: "pointer" }}>
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      field: "idlemins",
      headerName: "Idle Duration",
      headerClassName: "header_bg",
      flex: 0.4,
      renderCell: (params) => {
        const hours = Math.floor(params.row.idlemins / 60);
        const minutes = params.row.idlemins % 60;
        return (
          <Tooltip title={`${params.row.idlemins} (${hours}h ${minutes}m)`}>
            <div className="d-flex cursor-pointer" style={{ cursor: "pointer" }}>
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
    {
      field: "totalMins",
      headerName: "Total Duration",
      headerClassName: "header_bg",
      flex: 0.4,
      renderCell: (params) => {
        const hours = Math.floor(params.row.totalMins / 60);
        const minutes = params.row.totalMins % 60;
        return (
          <Tooltip title={`${params.row.totalMins} (${hours}h ${minutes}m)`}>
            <div className="d-flex cursor-pointer" style={{ cursor: "pointer" }}>
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
  ];

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const rows = Object.values(
    tableData?.reduce((acc, item) => {
      const branch = item?.branch || userDetail?.branch;
      const team = item?.team || userDetail?.team;
      const name = item?.name || userDetail?.name;
      const email = item?.email || userDetail?.email;
      const month = item?.month && item?.year ? `${monthNames[item.month - 1]} ${item?.year}` : " ";
      const key = `${email}-${month}`;

      if (!acc[key]) {
        acc[key] = {
          id: Object.keys(acc).length + 1,
          branch,
          team,
          name,
          month,
          activemins: 0,
          idlemins: 0,
          totalMins: 0,
        };
      }

      // Add minutes regardless of status (since backend should aggregate)
      acc[key].activemins += item?.activemins || 0;
      acc[key].idlemins += item?.idlemins || 0;
      acc[key].totalMins = acc[key].activemins + acc[key].idlemins;

      return acc;
    }, {})
  );

  // Chart Data
  const Chartrows = Object.values(
    tableData?.reduce((acc, item) => {
      const month = item?.month || "Unknown";
      if (!acc[month]) {
        acc[month] = {
          month: `${monthNames[item.month - 1]} ${item?.year}`,
          activemins: item?.activemins || 0,
          idlemins: item?.idlemins || 0,
        };
      } else {
        acc[month].activemins += item?.activemins || 0;
        acc[month].idlemins += item?.idlemins || 0;
      }
      return acc;
    }, {})
  );

  const convertMinutesToDecimalHours = (minutes) => {
    const hours = minutes / 60;
    return parseFloat(hours.toFixed(2));
  };

  const month = Chartrows.map((item) => item.month);
  const avgActiveMinutes = Chartrows.map((item) => convertMinutesToDecimalHours(item.activemins));
  const idleMinutes = Chartrows.map((item) => convertMinutesToDecimalHours(item.idlemins));

  const trace1 = {
    x: month,
    y: avgActiveMinutes,
    name: "Active Hours",
    type: "bar",
    width: 0.2,
    text: avgActiveMinutes,
    hoverinfo: "text",
    marker: { color: "#228b22" },
  };

  const trace2 = {
    x: month,
    y: idleMinutes,
    name: "Idle Hours",
    type: "bar",
    width: 0.2,
    text: idleMinutes,
    hoverinfo: "text",
    marker: { color: "rgba(255, 69, 0, 0.8)" },
  };

  const data = [trace1, trace2];
  const layout = {
    barmode: "stack",
    title: "Month Reports",
    xaxis: { title: "Month", tickangle: rows.length > 10 ? -45 : 0, type: "category" },
  };

  const handleDownloadExcel = () => {
    const branchesInRows = [...new Set(rows.map((row) => row.branch).filter(Boolean))].join(", ");
    const teamsInRows = [...new Set(rows.map((row) => row.team).filter(Boolean))].join(", ");
    let selectedData = {
      Organization: org || "",
      Branch: branch || branchesInRows || userDetail?.branch || "0",
      Team: team || teamsInRows || userDetail?.team || "0",
      User: user || userDetail?.name || "0",
    };

    const headers = ["S.N", "Months", "Organization", "Branch", "Team", "Name", "Active Duration", "Idle Duration", "Total Duration"];

    const tableData = rows.map((row, index) => ({
      "S.N": index + 1,
      Months: row.month || "",
      Organization: selectedData.Organization,
      Branch: row.branch || selectedData.Branch,
      Team: row.team || selectedData.Team,
      Name: row.name || "N/A",
      "Active Duration": `${Math.floor(row.activemins) || 0}`,
      "Idle Duration": `${Math.floor(row.idlemins) || 0}`,
      "Total Duration": `${Math.floor(row.activemins + row.idlemins) || 0}`,
    }));

    const worksheet = XLSX.utils.json_to_sheet(tableData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Monthly Report");
    XLSX.writeFile(workbook, "Monthly_Report.xlsx");
  };

  const handleBranchChange = (event) => {
    const selectedBranch = event.target.value;
    setSelectedBranch(selectedBranch);
    setValue("team", "");
    setValue("user", "");
    branchRefetch();
  };

  const handleTeamChange = (event) => {
    const selectedTeam = event.target.value;
    setSelectedTeam(selectedTeam);
    setValue("user", "");
    userRefetch();
  };

  const handleCheckboxClick = (type) => {
    setValue("fromMonth", "");
    setValue("toMonth", "");
    document.querySelectorAll(".form-check-input").forEach((checkbox) => (checkbox.checked = false));
    document.getElementById(type).checked = true;

    const today = new Date();
    let from, to;

    switch (type) {
      case "CurrentMonth":
        from = new Date(today.getFullYear(), today.getMonth(), 1);
        to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case "LastMonth":
        from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        to = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case "CurrentQuarter":{
        
        const currentQuarter = Math.floor(today.getMonth() / 3);
        from = new Date(today.getFullYear(), currentQuarter * 3, 1);
        to = new Date(today.getFullYear(), currentQuarter * 3 + 3, 0);
        break;
      }
      case "LastQuarter":{
        
        const lastQuarter = Math.floor(today.getMonth() / 3) - 1;
        from = new Date(today.getFullYear(), lastQuarter * 3, 1);
        to = new Date(today.getFullYear(), lastQuarter * 3 + 3, 0);
        break;
      }
      case "CurrentSemester":
        if (today.getMonth() < 6) {
          from = new Date(today.getFullYear(), 0, 1);
          to = new Date(today.getFullYear(), 5, 30);
        } else {
          from = new Date(today.getFullYear(), 6, 1);
          to = new Date(today.getFullYear(), 11, 31);
        }
        break;
      case "LastSemester":
        if (today.getMonth() < 6) {
          from = new Date(today.getFullYear() - 1, 6, 1);
          to = new Date(today.getFullYear() - 1, 11, 31);
        } else {
          from = new Date(today.getFullYear(), 0, 1);
          to = new Date(today.getFullYear(), 5, 30);
        }
        break;
      case "ThisYear":
        from = new Date(today.getFullYear(), 0, 1);
        to = new Date(today.getFullYear(), 11, 31);
        break;
      case "LastYear":
        from = new Date(today.getFullYear() - 1, 0, 1);
        to = new Date(today.getFullYear() - 1, 11, 31);
        break;
      default:
        return;
    }

    const options = { month: "long" };
    const fromMonthName = new Intl.DateTimeFormat("en-US", options).format(from);
    const toMonthName = new Intl.DateTimeFormat("en-US", options).format(to);
    const fromMonthYear = `${fromMonthName} ${from.getFullYear()}`;
    const toMonthYear = `${toMonthName} ${to.getFullYear()}`;
    setValue("fromMonth", fromMonthYear);
    setValue("toMonth", toMonthYear);
  };

  return (
    <>
      <div className="pagetitle">
        <h1>User Monthly Report</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {isBranchSelectVisible && (
                  <>
                    <div className="form-group row mb-1 ms-0">
                      <label htmlFor="org" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                        Organization
                      </label>
                      {userDetail?.role === "root" ? (
                        <div className="col-sm-4">
                          <select className="form-select" value={org} id="select_org" disabled>
                            <option value={org}>{org}</option>
                          </select>
                        </div>
                      ) : (
                        <div className="col-sm-4">
                          <select className="form-select custom-update-input" value={userDetail?.orgname} id="select_org" disabled>
                            <option value={userDetail?.orgname}>{userDetail?.orgname}</option>
                          </select>
                        </div>
                      )}
                    </div>
                    <div className="form-group row mb-1 ms-0">
                      <label htmlFor="branch" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                        Branch
                      </label>
                      <div className="col-sm-4">
                        <select className="form-select" value={selectedBranch} id="select_branch" {...register("branch", { onChange: handleBranchChange })}>
                          <option value="">Select Branch</option>
                          {branchlist?.filter((branch) => !branch?.deleted).map((branch, i) => (
                            <option key={i} value={branch?.branch}>{branch?.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {isTeamSelectVisible && (
                  <>
                    {["branch"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-0">
                        <label htmlFor="org" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                          Branch
                        </label>
                        <div className="col-sm-4">
                          <select className="form-select custom-update-input" value={userDetail?.branchname} id="select_org" disabled>
                            <option value={userDetail?.branchname}>{userDetail?.branchname}</option>
                          </select>
                        </div>
                      </div>
                    )}
                    <div className="form-group row mb-1 ms-0">
                      <label htmlFor="team" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                        Team
                      </label>
                      <div className="col-sm-4">
                        <select className="form-select" id="select_team" {...register("team", { onChange: handleTeamChange })}>
                          <option value="">Select Team</option>
                          {teamlist?.filter((team) => team?.branch === selectedBranch).map((team, i) => (
                            <option key={i} value={team?.team}>{team?.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {isUserSelectVisible && (
                  <>
                    {["team"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-0">
                        <label htmlFor="org" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                          Team
                        </label>
                        <div className="col-sm-4">
                          <select className="form-select custom-update-input" value={userDetail?.teamname} id="select_org" disabled>
                            <option value={userDetail?.teamname}>{userDetail?.teamname}</option>
                          </select>
                        </div>
                      </div>
                    )}
                    <div className="form-group row mb-1 ms-0">
                      <label htmlFor="user" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                        User
                      </label>
                      <div className="col-sm-4">
                        <select className="form-select" aria-label="Select User" {...register("user")}>
                          <option value="">Please Select User</option>
                          {userlist?.filter((user) => user?.team === selectedTeam && user?.branch === selectedBranch).map((user, i) => (
                            <option key={i} value={user?.email}>{user?.name || "N/A"}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                <div className="form-group row mb-1 ms-0">
                  <label htmlFor="org" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                    Duration
                  </label>
                  <div className="col-sm-10 d-flex flex-wrap gap-2 mt-2">
                    {[
                      { id: "CurrentMonth", label: "Current Month" },
                      { id: "LastMonth", label: "Last Month" },
                      { id: "CurrentQuarter", label: "Current Quarter" },
                      { id: "LastQuarter", label: "Last Quarter" },
                      { id: "CurrentSemester", label: "Current Semester" },
                      { id: "LastSemester", label: "Last Semester" },
                      { id: "ThisYear", label: "Current Year" },
                      { id: "LastYear", label: "Last Year" },
                    ].map((item) => (
                      <div className="form-check" key={item.id}>
                        <input
                          type="checkbox"
                          className="form-check-input border border-secondary"
                          id={item.id}
                          onClick={() => handleCheckboxClick(item.id)}
                        />
                        <label className="form-check-label" htmlFor={item.id}>
                          {item.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="form-group row mb-4 ms-0">
                  <label htmlFor="fromMonth" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                    From Month
                  </label>
                  <div className="col-sm-4">
                    <input type="text" className="form-control" id="fromMonth" {...register("fromMonth")} />
                  </div>
                  <label htmlFor="toMonth" className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2">
                    To Month
                  </label>
                  <div className="col-sm-4">
                    <input type="text" className="form-control" id="toMonth" {...register("toMonth")} />
                  </div>
                </div>
                <div className="text-center pb-3">
                  <button className="btn btn-primary" onClick={handleSubmit(onSubmit)}>
                    {isLoading ? "...loading" : "Submit"}
                  </button>
                </div>
                {rows?.length >= 1 && (
                  <>
                    <div className="btn-group mb-2" role="group" aria-label="View toggle">
                      <button
                        type="button"
                        className={`btn ${viewType === "chart" ? "btn-primary" : "btn-outline-primary"}`}
                        style={{ minWidth: "100px", fontWeight: "500" }}
                        onClick={() => setViewType("chart")}
                      >
                        Chart
                      </button>
                      <button
                        type="button"
                        className={`btn ${viewType === "table" ? "btn-primary" : "btn-outline-primary"}`}
                        style={{ minWidth: "100px", fontWeight: "500" }}
                        onClick={() => setViewType("table")}
                      >
                        Table
                      </button>
                    </div>
                    <div>
                      {viewType === "chart" && (
                        <div>
                          <Plot data={data} layout={layout} style={{ width: "100%", height: "100%" }} />
                        </div>
                      )}
                      {viewType === "table" && (
                        <div>
                          <div className="d-flex right-align-download-icon">
                            <span className="me-3 text-dark pt-2 text-uppercase text-dark">Download</span>
                            <button className="btn btn-outline-secondary d-flex align-items-center me-2" onClick={handleDownloadExcel}>
                              <i className="bi bi-file-earmark-excel text-success" title="EXCEL"></i>
                            </button>
                          </div>
                          <DataGrid
                            rows={rows}
                            columns={columns}
                            rowsPerPageOptions={[20, 50, 100]}
                            disableRowSelectionOnClick
                            autoHeight
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default UserMonthlyReport;
















