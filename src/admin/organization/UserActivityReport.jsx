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

import {
  Tooltip,
  DialogActions,
  Dialog,
  DialogTitle,
  DialogContent,
  Modal,
  Box,
  Skeleton,
} from "@mui/material";
import * as XLSX from "xlsx";

function UserActivityReport() {
  const style = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "100%",
    minWidth: "500px",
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
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [modalTitle, setModalTitle] = useState("Active List"); // Default title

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

  const branch = watch("branch");
  const team = watch("team");
  const user = watch("user");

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
        ...(formData?.branch ? { branch: formData?.branch } : {}),
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, app,tsk,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, app, tsk, status, year, month, day,branch, team",
        o: "year, month, day,branch, team",
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, app,tsk,branch,team,SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, app, tsk, status, year, month, day ,branch,team",
        o: "year, month, day, branch,team",
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        // email: formData?.user,
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, app,tsk,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, app, tsk, status, year, month, day,branch,team",
        o: "year, month, day,branch,team",
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, app,tsk,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email, app, tsk, status, year, month, day,branch,team",
        o: "year, month, day ,branch,team",
      };
    }

    try {
      const response = await userActivity(query);

      if (response?.data) {
        setTableData(response.data);
      } else {
        console.error("Error in response:", response.error);
      }
    } catch (error) {
      console.error("Mutation failed:", error);
    }
  };

  const [open, setOpen] = useState(false);
  const onSubmitDetail = async (item, status) => {
    setModalTitle(
      status === "active" ? "Active Activity List" : "Inactive Activity List"
    );
    const formatDateFromAPI = (apiDate) => {
      const [day, month, year] = apiDate.split("/");
      return `${year}-${month}-${day}`;
    };

    let queryDetails;
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      queryDetails = {
        org: org,
        branch: team?.branch,
        team: team?.team,
        email: item?.email,
        from: `${formatDateFromAPI(item?.date)} 00:00:00 +0530`,
        to: `${formatDateFromAPI(item?.date)} 23:59:59 +0530`,
        s: "name,email, app, tsk, ts",
        w: `and email='${item?.email}' and name='${item?.name}' and status='${status}' and app='${item?.app}' and tsk='${item?.tsk}' `,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "branch") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        team: item?.team,
        name: item?.name,
        from: `${formatDateFromAPI(item?.date)} 00:00:00 +0530`,
        to: `${formatDateFromAPI(item?.date)} 23:59:59 +0530`,
        s: "name, app, tsk, ts",
        w: `and name='${item?.name}' and status='${status}' and app='${item?.app}' and tsk='${item?.tsk}' `,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "team") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        name: item?.name,
        from: `${formatDateFromAPI(item?.date)} 00:00:00 +0530`,
        to: `${formatDateFromAPI(item?.date)} 23:59:59 +0530`,
        s: "name, app, tsk, ts",
        w: `and name='${item?.name}' and status='${status}' and app='${item?.app}' and tsk='${item?.tsk}' `,
        o: "year, month, day",
      };
    } else if (userDetail?.role === "user") {
      queryDetails = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${formatDateFromAPI(item?.date)} 00:00:00 +0530`,
        to: `${formatDateFromAPI(item?.date)} 23:59:59 +0530`,
        s: "name,email, app, tsk, ts",
        w: `and email='${item?.email}' and name='${item?.name}' and status='${status}' and app='${item?.app}' and tsk='${item?.tsk}' `,
        o: "year, month, day",
      };
    }

    setOpen(true);

    try {
      // Fetch the detailed activity data
      const response = await userActivityDetails(queryDetails);

      if (response?.data) {
        //
      } else {
        console.error("Error in response:", response.error);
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
      field: "date",
      headerName: "Date",
      headerClassName: "header_bg",
      flex: 0.2,
    },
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
      field: "app",
      headerName: "Application",
      headerClassName: "header_bg",
      flex: 0.4,
      renderCell: (params) => {
        const handleClick = () => {
          if (params.value) {
            setSelectedRow(params.row);
          }
        };
        return (
          <span
            className="cursor-pointer fw-medium"
            // !params.value ? "disabled" : ""

            onClick={handleClick}
            style={{ cursor: "pointer" }}
          >
            {params.value}
          </span>
        );
      },
    },
    {
      field: "tsk",
      headerName: "Task",
      headerClassName: "header_bg",
      flex: 0.5,
      renderCell: (params) => {
        const handleClick = () => {
          if (params.value) {
            setSelectedRow(params.row);
          }
        };
        return (
          <span
            className={`cursor-pointer fw-medium ${
              !params.value ? "disabled" : ""
            }`}
            onClick={handleClick}
            style={{ cursor: "pointer" }}
          >
            {params.value}
          </span>
        );
      },
    },
    {
      field: "activemins",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math?.floor(params?.row?.activemins / 60); //
        const minutes = params?.row?.activemins % 60; // from remender multiplay with 60 to get mins
        return (
          <Tooltip title={`${params?.row?.activemins} (${hours} ${minutes} )`}>
            <div
              className="d-flex cursor-pointer"
              onClick={() =>
                params?.row?.activemins !== 0
                  ? onSubmitDetail(params?.row, "active")
                  : null
              }
              style={{ cursor: "pointer" }}
            >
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
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math?.floor(params?.row?.idlemins / 60);
        const minutes = params?.row?.idlemins % 60;
        return (
          <Tooltip title={`${params?.row?.idlemins} (${hours} ${minutes})`}>
            <div
              className="d-flex cursor-pointer"
              onClick={() =>
                params?.row?.idlemins !== 0
                  ? onSubmitDetail(params?.row, "idle")
                  : null
              }
              style={{ cursor: "pointer" }}
            >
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
      flex: 0.2,
      renderCell: (params) => {
        const hours = Math?.floor(params?.row?.totalMins / 60);
        const minutes = params?.row?.totalMins % 60;
        return (
          <Tooltip title={`${params?.row?.totalMins} (${hours}h ${minutes}m)`}>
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
  ];

  const aggregatedData = Object.values(
    tableData.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0") || "N/A"}/${
        item?.month?.toString().padStart(2, "0") || "N/A"
      }/${item?.year || "N/A"}`;
      const key = `${item?.app}-${date}-${item?.tsk}-${item?.name}`;
      // const key = `${item?.app}-${date}`;
      if (!acc[key]) {
        acc[key] = { ...item };
      } else {
        acc[key].activemins += item?.activemins;
        acc[key].idlemins += item?.idlemins;
      }
      return acc;
    }, {})
  );
  const rows = aggregatedData?.map((item, index) => ({
    id: index + 1,
    date: `${item?.day ? item?.day?.toString()?.padStart(2, "0") : ""}/${
      item?.month ? item?.month?.toString()?.padStart(2, "0") : ""
    }/${item?.year || ""}`.replace(/\/+$/, ""),
    branch: item.branch,
    team: item?.team,
    name: item?.name,
    email: item?.email,
    app: item?.app || "",
    tsk: item?.tsk || "",
    activemins: item?.activemins,
    idlemins: item?.idlemins,
    totalMins: (item?.activemins || 0) + (item?.idlemins || 0),
  }));

  // Download Excel File
  const handleDownloadExcel = () => {
    let selectedData = {
      Organization: org || "",
      Branch: branch || userDetail?.branch || "",
      Team: team || userDetail?.team || "",
      User: user || (userDetail?.role === "user" ? userDetail?.name : ""),
    };

    // If Branch/Team is not selected, use the data available in the rows.
    const branchesInRows = [...new Set(rows.map((row) => row.branch))].join(
      ", "
    );
    const teamsInRows = [...new Set(rows.map((row) => row.team))].join(", ");

    if (!branch) selectedData.Branch = branchesInRows || "";
    if (!team) selectedData.Team = teamsInRows || "";

    // **Headers Dynamic **
    const headers = [
      "S.N",
      "Date",
      "Organization",
      "Branch",
      "Team",
      "Name",
      ,
      "Application",
      "Task",
      "Active Duration",
      "Idle Duration",
      "Total Duration",
    ];

    // **Data Role-Based Map
    const tableData = rows.map((row, index) => ({
      "S.N": index + 1,
      Date: row.date || "",
      Organization: selectedData.Organization,
      Branch: branch || row.branch || "N/A", //
      Team: team || row.team || "N/A",
      Name: row.name || "",
      Application: row.app || "",
      Task: row.tsk || "",
      "Active Duration": row.activemins || "",
      "Idle Duration": row.idlemins || "",
      "Total Duration": row.totalMins || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(tableData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Activity Report");

    // **Excel File Save **
    XLSX.writeFile(workbook, "Activity_Report.xlsx");
  };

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
        <h1>User Activity Report</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {/* <h5 className="card-title">User Daily Activity Report</h5> */}

                {isBranchSelectVisible && (
                  <>
                    <div className="form-group row mb-1 ms-0">
                      <label
                        htmlFor="org"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                      >
                        Organization
                      </label>
                      {userDetail?.role === "root" ? (
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            value={org}
                            id="select_org"
                            disabled
                          >
                            <option value={org}>{org}</option>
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
                            </option>
                          </select>
                        </div>
                      )}
                    </div>
                    <div className="form-group row mb-1 ms-0">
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
                  </>
                )}
                {isTeamSelectVisible && (
                  <>
                    {["branch"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-0">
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

                    <div className="form-group row mb-1 ms-0">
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
                      <div className="form-group row mb-1 ms-0">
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
                            </option>{" "}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-group row mb-1 ms-0">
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
                        // required: "Please select From Date",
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
                        // required: "Please select To Date",
                      })}
                    />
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
                {rows && rows.length > 0 ? (
                  <div>
                    {/* Action Buttons and Header Section */}
                    <div className="d-flex justify-content-end align-items-center mb-3">
                      {/* Download Label */}
                      <span className="me-3 text-dark text-uppercase">
                        Download
                      </span>

                      {/* Excel Download Button */}
                      <button
                        className="btn btn-outline-secondary d-flex align-items-center"
                        onClick={handleDownloadExcel}
                      >
                        <i
                          className="bi bi-file-earmark-excel text-success"
                          title="Download Excel"
                        ></i>
                      </button>
                    </div>

                    {/* Data Grid */}
                    <DataGrid
                      className="gridheid"
                      rows={rows}
                      columns={columns}
                      headerHeight={70}
                      rowsPerPageOptions={[20, 50, 100]}
                      disableRowSelectionOnClick
                      autoHeight
                    />
                  </div>
                ) : (
                  <p></p>
                )}
                <Dialog
                  open={selectedRow !== null}
                  onClose={() => setSelectedRow(null)}
                  maxWidth="md"
                  fullWidth
                  className="dialog-root"
                >
                  <DialogTitle className="MuiDialogTitle-root p-1 mb-3">
                    Activity Details
                  </DialogTitle>
                  <DialogContent className="MuiDialogContent-root">
                    {selectedRow && (
                      <div className="dialog-content">
                        <div className="dialog-row">
                          <strong>Date</strong>
                          <span className="mx-3">:</span>
                          <span>{selectedRow?.date}</span>
                        </div>
                        <div className="dialog-row">
                          <strong>Name</strong>
                          <span className="mx-3">:</span>
                          <span>{selectedRow?.name}</span>
                        </div>
                        <div className="dialog-row">
                          <strong>Application</strong>
                          <span className="mx-3">:</span>
                          <span>{selectedRow?.app || "Not Available"}</span>
                        </div>
                        <div className="dialog-row">
                          <strong>Task</strong>
                          <span className="mx-3">:</span>
                          <span>{selectedRow?.tsk || "Not Available"}</span>
                        </div>
                        <div className="dialog-row">
                          <strong>Active Duration</strong>
                          <span className="mx-3">:</span>
                          <span>
                            {`${Math.floor(selectedRow?.activemins / 60)}h ${
                              selectedRow.activemins % 60
                            }m`}
                          </span>
                        </div>
                        <div className="dialog-row">
                          <strong>Idle Duration</strong>
                          <span className="mx-3">:</span>
                          <span>
                            {`${Math.floor(selectedRow?.idlemins / 60)}h ${
                              selectedRow.idlemins % 60
                            }m`}
                          </span>
                        </div>
                        <div className="dialog-row">
                          <strong>Total Duration</strong>
                          <span className="mx-3">:</span>
                          <span>
                            {`${Math.floor(selectedRow?.totalMins / 60)}h ${
                              selectedRow.totalMins % 60
                            }m`}
                          </span>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                  <DialogActions className="MuiDialogActions-root">
                    <button
                      className="btn btn-primary"
                      onClick={() => setSelectedRow(null)}
                    >
                      Close
                    </button>
                  </DialogActions>
                </Dialog>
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
            {/* <h6 className="mb-4 text-center fw-bolder text-uppercase text-muted">
            Activie List 
            </h6> */}
            <h6 className="mb-4 text-center fw-bolder  text-muted">
              {modalTitle}
            </h6>

            {/* User Info Table */}
            {detail_loading ? (
              // Skeleton loading state
              <table className="table table-bordered">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Application Name</th>
                    <th>Date</th>
                    <th>Task</th>
                  </tr>
                </thead>
                <tbody>
                  {Array(5)
                    ?.fill()
                    ?.map((_, index) => (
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
                    <th>Name</th>
                    <th>Application Name</th>
                    <th>Task</th>
                  </tr>
                </thead>
                <tbody>
                  {detail_data?.length &&
                    detail_data?.map((item, i) => (
                      <Fragment key={i}>
                        <tr>
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              fontFamily: "system-ui",
                            }}
                          >
                            {i + 1}
                          </td>
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              fontFamily: "system-ui",
                            }}
                          >
                            {new Date(item?.ts)?.toLocaleString()}
                          </td>
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              fontFamily: "system-ui",
                            }}
                          >
                            {item?.name}
                          </td>
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              fontFamily: "system-ui",
                            }}
                          >
                            {item?.app}
                          </td>
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              fontFamily: "system-ui",
                            }}
                          >
                            {item?.tsk}
                          </td>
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

export default UserActivityReport;
