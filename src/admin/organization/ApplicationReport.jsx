import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useUserActivityMutation,
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
  useUserActivityDetailMutation,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import createPlotlyComponent from "react-plotly.js/factory";
import Plotly from "plotly.js-basic-dist";
import { Modal, Box, Skeleton, Tooltip } from "@mui/material";
import * as XLSX from "xlsx";

function ApplicationReport() {
  const style = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "100%",
    minWidth: "80%",
    maxWidth: "80%",
    maxHeight: "80vh",
    bgcolor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    padding: "24px",
    boxSizing: "border-box",
    overflowY: "auto",
    zIndex: 1000,
    transition: "all 0.3s ease",
  };

  const Plot = createPlotlyComponent(Plotly);

  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [viewType, setViewType] = useState("table");
  const isBranchSelectVisible = ["root", "org"].includes(userDetail?.role);
  const isTeamSelectVisible = ["root", "org", "branch"].includes(
    userDetail?.role
  );
  const isUserSelectVisible = ["root", "org", "branch", "team"].includes(
    userDetail?.role
  );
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

  const fromDate = watch("fromDate");
  const toDate = watch("toDate");

  const { data: branchlist } = useGetAllBranchListQuery(`org=${org}`, {
    skip: !isBranchSelectVisible,
  });

  const { data: teamlist, refetch: branchRefetch } =
    useGetSingleBranchListQuery(
      { org: org, branch: selectedBranch || userDetail?.branch },
      {
        skip: !selectedBranch || !isTeamSelectVisible,
      }
    );

  const { data: userlist, refetch: userRefetch } = useAllTeamUserQuery(
    {
      org: org,
      branch: selectedBranch || userDetail?.branch,
      team: selectedTeam || userDetail?.team,
    },
    {
      skip: userDetail?.role === "user",
    }
  );

  const [userActivity, { isLoading }] = useUserActivityMutation();
  const [
    userActivityDetails,
    { data: detail_data, isLoading: detail_loading },
  ] = useUserActivityDetailMutation();

  const onSubmit = async (formData) => {
    setTableData([]);
    let query;
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      query = {
        org: org,
        ...(formData?.branch ? { branch: formData.branch } : {}),
        ...(formData?.team ? { team: formData.team } : {}),
        ...(formData?.user ? { email: formData.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        ...(() => {
          if (formData?.user || formData?.team) {
            // Group by user (when user or team is selected)
            return {
              s: "email,name, app, SUM(mins) AS mins",
              g: "email,name, app",
              o: "email, name,app",
            };
          } else if (formData?.branch) {
            // Group by team (when branch is selected or logged in via branch)
            return {
              s: "team, app, SUM(mins) AS mins",
              g: "team, app",
              o: "team, app",
            };
          } else {
            // Group by branch (fallback when no user or team is selected)
            return {
              s: "branch, app, SUM(mins) AS mins",
              g: "branch, app",
              o: "branch, app",
            };
          }
        })(),
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData.team } : {}),
        ...(formData?.user ? { email: formData.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        ...(() => {
          if (formData?.user || formData?.team) {
            // Group by user (when user or team is selected)
            return {
              s: "email,name, app, SUM(mins) AS mins",
              g: "email,name, app",
              o: "email,name, app",
            };
          } else if (formData?.branch || userDetail?.branch) {
            // Group by team (when branch is selected or logged in via branch)
            return {
              s: "team, app, SUM(mins) AS mins",
              g: "team, app",
              o: "team, app",
            };
          } else {
            // Group by branch (fallback when no user or team is selected)
            return {
              s: "branch, app, SUM(mins) AS mins",
              g: "branch, app",
              o: "branch, app",
            };
          }
        })(),
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(formData?.user ? { email: formData.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        ...(() => {
          if (formData?.user || formData?.team) {
            // Group by user (when user or team is selected)
            return {
              s: "email,name, app, SUM(mins) AS mins",
              g: "email,name, app",
              o: "email,name, app",
            };
          } else if (formData?.branch || userDetail?.branch) {
            // Group by team (when branch is selected or logged in via branch)
            return {
              s: "team, app, SUM(mins) AS mins",
              g: "team, app",
              o: "team, app",
            };
          } else {
            // Group by branch (fallback when no user or team is selected)
            return {
              s: "branch, app, SUM(mins) AS mins",
              g: "branch, app",
              o: "branch, app",
            };
          }
        })(),
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        ...(() => {
          if (userDetail?.email || userDetail?.team) {
            // Group by user (when user or team is selected)
            return {
              s: "email, name,app, SUM(mins) AS mins",
              g: "email,name, app",
              o: "email,name, app",
            };
          } else if (formData?.branch || userDetail?.branch) {
            // Group by team (when branch is selected or logged in via branch)
            return {
              s: "team, app, SUM(mins) AS mins",
              g: "team, app",
              o: "team, app",
            };
          }
        })(),
      };
    }

    try {
      const response = await userActivity(query);

      if (response?.data) {
        setTableData(response.data);
      } else {
        // console.error("Error in response:", response.error);
      }
    } catch (error) {
      console.error("Mutation failed:", error);
    }
  };

  const [open, setOpen] = useState(false);

  const onSubmitDetail = async (item) => {
    let queryDetails;
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      queryDetails = {
        org: org,
        ...(item?.branch ? { branch: item?.branch } : {}),
        ...(item?.team ? { team: item?.team } : {}),
        ...(item?.user ? { email: item?.email } : {}),
        from: `${fromDate} 00:00:00 +0530`,
        to: `${toDate} 23:59:59 +0530`,
        s: "branch,team, app, email, ts",
        w: `and app='${item?.app}'`,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "branch") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        ...(item?.team ? { team: item.team } : {}),
        ...(item?.user ? { email: item.email } : {}),
        from: `${fromDate} 00:00:00 +0530`,
        to: `${toDate} 23:59:59 +0530`,
        s: " team, email, app, ts",
        w: `AND app='${item?.app}'`,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "team") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(item?.user ? { email: item.email } : {}),
        from: `${fromDate} 00:00:00 +0530`,
        to: `${toDate} 23:59:59 +0530`,
        s: "branch,team, email, app, ts",
        w: `AND app='${item?.app}'`,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "user") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${fromDate} 00:00:00 +0530`,
        to: `${toDate} 23:59:59 +0530`,
        s: "branch,team, email, app, ts",
        w: `AND app='${item?.app}'`,
        o: "year, month, day",
      };
    }

    try {
      setOpen(true); // Show modal
      const response = await userActivityDetails(queryDetails);
      if (response?.data) {
        // setDetailData(response.data);
      } else {
        console.error("Error in detail response:", response.error);
      }
    } catch (error) {
      console.error("Error fetching details:", error);
    }
  };

  const handleClose = () => setOpen(false);

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.1,
    },
    {
      field: "email",
      headerName: tableData?.[0]?.branch
        ? "Branch"
        : tableData?.[0]?.team
        ? "Team"
        : "User",
      headerClassName: "header_bg",
      flex: 0.4,
    },
    {
      field: "app",
      headerName: "Application",
      headerClassName: "header_bg",
      flex: 0.5,
    },
    {
      field: "totalMins",
      headerName: "Duration",
      headerClassName: "header_bg",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math.floor(params.row.totalMins / 60);
        const minutes = params.row.totalMins % 60;
        return (
          <Tooltip title={`${params.row.totalMins} (${hours} ${minutes})`}>
            <div
              className="d-flex cursor-pointer"
              style={{ cursor: "pointer" }}
              onClick={() => onSubmitDetail(params?.row, "duration")}
            >
              {`${hours}h ${minutes}m`}
            </div>
          </Tooltip>
        );
      },
    },
  ];
  const rows = tableData?.map((item, index) => ({
    id: index + 1,
    date: `${item?.day ? item?.day?.toString()?.padStart(2, "0") : ""}/${
      item?.month ? item?.month?.toString()?.padStart(2, "0") : ""
    }/${item?.year || ""}`.replace(/\/+$/, ""),
    email: item?.email || item?.branch || item?.team,
    name: item?.name,
    branch: item?.branch,
    team: item?.team,
    user: item?.name,
    app: item?.app || "",
    totalMins: item?.mins || 0,
  }));

  // download Excle
  const handleDownloadExcel = () => {
    const tableData = rows.map((row, index) => {
      const rowData = {};

      // Add Serial Number
      rowData["S.N"] = index + 1; // Adding Serial Number starting from 1

      // Add organization first
      if (org) rowData["Organization"] = org;

      // Add Branch and Team just after Organization
      if (row.branch || selectedBranch)
        rowData["Branch"] = row.branch || selectedBranch;
      if (row.team || selectedTeam) rowData["Team"] = row.team || selectedTeam;

      // Add User details
      if (row.user) rowData["User"] = row.user;

      // Add other data fields from columns
      columns.forEach((col) => {
        rowData[col.headerName] = row[col.field] || "";
      });

      return rowData;
    });

    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Application Usage Report"
    );

    XLSX.writeFile(workbook, "Application Usage Report.xlsx");
  };

  // Chart start
  const mins = rows.map((item) => item.totalMins); // y-axis: email
  const app = rows.map((item) => item.app); // x-axis: app
  const hours = mins.map((minute) => (minute / 60).toFixed(2));

  // Assuming app is a list of multiple values for each entry and we need different colors for each app
  const uniqueApps = [...new Set(app)]; // Get unique app names for color mapping
  const colors = uniqueApps.map(
    (appName, index) =>
      `rgba(${(index * 50) % 255}, ${(index * 100) % 255}, ${
        (index * 150) % 255
      }, 0.7)`
  ); // Create some distinct colors

  var data = [
    {
      x: app,
      y: hours,
      type: "bar",
      marker: {
        color: app.map((appValue) => {
          return colors[uniqueApps.indexOf(appValue)]; // Map each app to its corresponding color
        }),
      },
    },
  ];
  var layout = {
    title: "Application Usage Report",
    xaxis: {
      tickangle: -100, // If needed, adjust the angle to prevent overlap
    },
    height: 500,
  };

  // Chart End

  const handleBranchChange = (event) => {
    const selectedBranch = event.target.value;
    setSelectedBranch(selectedBranch);
    setValue("team", ""); // Reset team field
    setValue("user", ""); // Reset user field
    branchRefetch(); // Trigger refetch for teams
  };

  const handleTeamChange = (event) => {
    const selectedTeam = event.target.value;
    setSelectedTeam(selectedTeam);
    setValue("user", ""); // Reset user field
    userRefetch(); // Trigger refetch for users
  };

  // duration checkbox

  function handleCheckboxClick(id) {
    // Uncheck all checkboxes
    setValue("fromDate", "");
    setValue("toDate", "");
    const checkboxes = document.querySelectorAll(".form-check-input");
    checkboxes.forEach((checkbox) => {
      checkbox.checked = false;
    });

    // Check the clicked checkbox
    const clickedCheckbox = document.getElementById(id);
    clickedCheckbox.checked = true;

    // Clear previous fromDate and toDate input values
    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";

    // Get current date
    const currentDate = new Date();
    const today = formatDate(currentDate);

    // Declare variables before switch block
    let fromDate, toDate;
    let yesterday,
      firstDayOfWeek,
      lastDayOfWeek,
      lastWeekFirstDay,
      lastWeekLastDay;
    let lastMonthDate, lastYearDate;

    // Set fromDate and toDate based on the clicked checkbox
    switch (id) {
      case "today":
        fromDate = today;
        toDate = today;
        break;
      case "yesterday":
        yesterday = new Date(currentDate);
        yesterday.setDate(currentDate.getDate() - 1);
        fromDate = toDate = formatDate(yesterday);
        break;
      case "thisweek":
        firstDayOfWeek = getFirstDayOfWeek(currentDate);
        lastDayOfWeek = getLastDayOfWeek(currentDate);
        fromDate = formatDate(firstDayOfWeek);
        toDate = formatDate(lastDayOfWeek);
        break;
      case "lastweek":
        lastWeekFirstDay = getFirstDayOfLastWeek(currentDate);
        lastWeekLastDay = getLastDayOfLastWeek(currentDate);
        fromDate = formatDate(lastWeekFirstDay);
        toDate = formatDate(lastWeekLastDay);
        break;
      case "thismonth":
        fromDate = formatDate(
          new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
        );
        toDate = formatDate(
          new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
        );
        break;
      case "lastmonth":
        lastMonthDate = new Date(currentDate);
        lastMonthDate.setMonth(currentDate.getMonth() - 1);
        fromDate = formatDate(
          new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth(), 1)
        );
        toDate = formatDate(
          new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0)
        );
        break;
      case "thisyear":
        fromDate = formatDate(new Date(currentDate.getFullYear(), 0, 1));
        toDate = formatDate(new Date(currentDate.getFullYear(), 11, 31));
        break;
      case "lastyear":
        lastYearDate = new Date(currentDate);
        lastYearDate.setFullYear(currentDate.getFullYear() - 1);
        fromDate = formatDate(new Date(lastYearDate.getFullYear(), 0, 1));
        toDate = formatDate(new Date(lastYearDate.getFullYear(), 11, 31));
        break;
      default:
        return;
    }

    // Set the fromDate and toDate values
    setValue("fromDate", fromDate);
    setValue("toDate", toDate);
  }

  function formatDate(date) {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0"); // January is 0!
    const yyyy = date.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  }

  function getFirstDayOfWeek(date) {
    const firstDay = new Date(date);
    const dayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // If it's Sunday (0), subtract 6; for other days, subtract (1 - dayOfWeek)
    firstDay.setDate(firstDay.getDate() + diff);
    return firstDay;
  }

  function getLastDayOfWeek(date) {
    const firstDayOfWeek = getFirstDayOfWeek(date);
    const lastDay = new Date(firstDayOfWeek);
    lastDay.setDate(lastDay.getDate() + 6); // 6 days ahead of Monday is Sunday.
    return lastDay;
  }

  function getFirstDayOfLastWeek(date) {
    const firstDayOfThisWeek = getFirstDayOfWeek(date);
    const firstDayOfLastWeek = new Date(firstDayOfThisWeek);
    firstDayOfLastWeek.setDate(firstDayOfThisWeek.getDate() - 7);
    return firstDayOfLastWeek;
  }

  function getLastDayOfLastWeek(date) {
    const firstDayOfLastWeek = getFirstDayOfLastWeek(date);
    const lastDayOfLastWeek = new Date(firstDayOfLastWeek);
    lastDayOfLastWeek.setDate(firstDayOfLastWeek.getDate() + 6);
    return lastDayOfLastWeek;
  }

  return (
    <>
      <div className="pagetitle">
        <h1>Application Usage Report</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {/* <h5 className="card-title"> Application Usage Report</h5> */}
                {isBranchSelectVisible && (
                  <div className="">
                    <div className="form-group row mb-1 ms-1">
                      <label
                        htmlFor="org"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                      >
                        Organization
                      </label>
                      {userDetail.role === "root" ? (
                        <div className="col-sm-4">
                          <select
                            className="form-select "
                            value={org}
                            id="select_org"
                            disabled
                          >
                            <option value={org}>{org}</option>{" "}
                          </select>
                        </div>
                      ) : (
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.orgname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.orgname}>
                              {userDetail?.orgname}
                            </option>{" "}
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="form-group row mb-1 ms-1">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                      >
                        Branch
                      </label>
                      <div className="col-sm-4">
                        <select
                          className="form-select"
                          value={selectedBranch}
                          id="select_branch"
                          {...register("branch", {
                            onChange: handleBranchChange,
                          })}
                        >
                          <option value="">Select Branch</option>
                          {branchlist
                            ?.filter((branch) => !branch?.deleted)
                            .map((branch, i) => (
                              <option key={i} value={branch?.branch}>
                                {branch?.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
                {isTeamSelectVisible && (
                  <>
                    {["branch"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-1">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                        >
                          Branch
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.branchname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.branchname}>
                              {userDetail?.branchname}
                            </option>{" "}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-group row mb-1 ms-1">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                      >
                        Team
                      </label>
                      <div className="col-sm-4">
                        <select
                          className="form-select"
                          id="select_team"
                          {...register("team", {
                            onChange: handleTeamChange,
                          })}
                        >
                          <option value="">Select Team</option>
                          {teamlist
                            ?.filter((team) => team?.branch === selectedBranch)
                            .map((team, i) => (
                              <option key={i} value={team?.team}>
                                {team?.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {isUserSelectVisible && (
                  <>
                    {["team"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-1">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                        >
                          Team
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.teamname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.teamname}>
                              {userDetail?.teamname}
                            </option>
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-group row mb-1 ms-1">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                      >
                        User
                      </label>
                      <div className="col-sm-4">
                        <select
                          className="form-select"
                          aria-label="Select User"
                          {...register("user")}
                        >
                          <option value="">Please Select User</option>
                          {userlist
                            ?.filter(
                              (user) =>
                                user?.team === selectedTeam &&
                                user?.branch === selectedBranch
                            )
                            .map((user, i) => (
                              <option key={i} value={user?.email}>
                                {user?.name || "N/A"}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="form-group row mb-1 ms-0">
                  <label
                    htmlFor="org"
                    className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                  >
                    Duration
                  </label>
                  <div className="col-sm-10 d-flex flex-wrap gap-2 mt-2">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="today"
                        onClick={() => handleCheckboxClick("today")}
                      />
                      <label className="form-check-label" htmlFor="today">
                        Today
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="yesterday"
                        onClick={() => handleCheckboxClick("yesterday")}
                      />
                      <label className="form-check-label" htmlFor="yesterday">
                        Yesterday
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="thisweek"
                        onClick={() => handleCheckboxClick("thisweek")}
                      />
                      <label className="form-check-label" htmlFor="thisweek">
                        This Week
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="lastweek"
                        onClick={() => handleCheckboxClick("lastweek")}
                      />
                      <label className="form-check-label" htmlFor="lastweek">
                        Last Week
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="thismonth"
                        onClick={() => handleCheckboxClick("thismonth")}
                      />
                      <label className="form-check-label" htmlFor="thismonth">
                        This Month
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="lastmonth"
                        onClick={() => handleCheckboxClick("lastmonth")}
                      />
                      <label className="form-check-label" htmlFor="lastmonth">
                        Last Month
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="thisyear"
                        onClick={() => handleCheckboxClick("thisyear")}
                      />
                      <label className="form-check-label" htmlFor="thisyear">
                        This Year
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input border border-secondary"
                        id="lastyear"
                        onClick={() => handleCheckboxClick("lastyear")}
                      />
                      <label className="form-check-label" htmlFor="lastyear">
                        Last Year
                      </label>
                    </div>
                  </div>
                </div>
                <div className="mx-1">
                  <div className="form-group row mb-4 ms-0">
                    <label
                      htmlFor="date"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      From Date
                    </label>
                    <div className="col-sm-4">
                      <input
                        type="date"
                        className="form-control"
                        id="fromDate"
                        {...register("fromDate", {
                          required: "Please select From Date",
                        })}
                      />
                    </div>

                    <label
                      htmlFor="date"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      To Date
                    </label>
                    <div className="col-sm-4">
                      <input
                        type="date"
                        className="form-control"
                        id="toDate"
                        {...register("toDate", {
                          required: "Please select To Date",
                        })}
                      />
                    </div>
                  </div>
                </div>
                <div className="text-center pb-3">
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmit(onSubmit)}
                  >
                    {isLoading ? "...loading" : "Submit"}
                  </button>
                </div>
                {rows?.length >= 1 && (
                  <>
                    <div
                      className="btn-group ms-1"
                      role="group"
                      aria-label="View toggle"
                    >
                      <button
                        type="button"
                        className={`btn ${
                          viewType === "chart"
                            ? "btn-primary"
                            : "btn-outline-primary"
                        }`}
                        style={{ minWidth: "100px", fontWeight: "500" }}
                        onClick={() => setViewType("chart")}
                      >
                        Chart
                      </button>
                      <button
                        type="button"
                        className={`btn ${
                          viewType === "table"
                            ? "btn-primary"
                            : "btn-outline-primary"
                        }`}
                        style={{ minWidth: "100px", fontWeight: "500" }}
                        onClick={() => setViewType("table")}
                      >
                        Table
                      </button>
                    </div>
                    <div className=" mt-2">
                      {viewType === "chart" && (
                        <div className="card p-0">
                          <div className="card-body p-0">
                            <Plot
                              data={data}
                              layout={layout}
                              style={{ width: "100%", height: "800px" }}
                            />
                          </div>
                        </div>
                      )}

                      {viewType === "table" && (
                        <div className="card">
                          <div className="card-body p-0">
                            <div className="d-flex right-align-download-icon ">
                              {/* Download Text */}
                              <span className="me-3 text-dark pt-2  text-uppercase text-dark">
                                Download
                              </span>

                              {/* Excel Button */}

                              <button
                                className="btn btn-outline-secondary d-flex align-items-center me-2"
                                onClick={handleDownloadExcel}
                              >
                                <i
                                  className="bi bi-file-earmark-excel text-success"
                                  title=" EXCEL"
                                ></i>
                              </button>
                            </div>
                            <div className="mx-1">
                              <DataGrid
                                rows={rows}
                                columns={columns}
                                rowsPerPageOptions={[20, 50, 100]}
                                disableRowSelectionOnClick
                                autoHeight
                              />
                            </div>
                          </div>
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

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <div className="mx-3">
            <h6 className="mb-4 text-center fw-bolder text-muted">
              Application Usage Details
            </h6>

            {/* User Info Table */}
            {detail_loading ? (
              // Skeleton loading state
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th>App Name</th>
                    <th>Email</th>
                    <th>Date</th>
                    {/* <th style={{ width: "20%" }}>Task</th> */}
                  </tr>
                </thead>
                <tbody>
                  {Array(5)
                    .fill()
                    .map((_, index) => (
                      <tr key={index}>
                        <td>
                          <Skeleton variant="text" width="80%" height={30} />
                        </td>
                        <td>
                          <Skeleton variant="text" width="80%" height={30} />
                        </td>
                        <td>
                          <Skeleton variant="text" width="60%" height={30} />
                        </td>
                        <td>
                          <Skeleton variant="text" width="60%" height={30} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              // Render data in table format

              <table className="table table-bordered">
                <thead className="table-custom">
                  <tr>
                    <th>S.N</th>
                    <th>Date</th>
                    <th>
                      {tableData?.[0]?.branch
                        ? "Branch"
                        : tableData?.[0]?.team
                        ? "Team"
                        : "User"}
                    </th>
                    <th style={{ width: "30%" }}>Application</th>
                  </tr>
                </thead>
                <tbody>
                  {detail_data?.length &&
                    detail_data?.map((item, i) => (
                      <Fragment key={i}>
                        <tr>
                          <td style={{ whiteSpace: "nowrap" }}>{i + 1}</td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {new Date(item?.ts).toLocaleString()}
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {tableData?.[0]?.branch
                              ? item?.branch
                              : tableData?.[1]?.team
                              ? item?.team
                              : tableData?.[2]?.email
                              ? item?.email
                              : tableData?.[1]?.email}
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>{item?.app}</td>
                        </tr>
                      </Fragment>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </Box>
      </Modal>
    </>
  );
}

export default ApplicationReport;
