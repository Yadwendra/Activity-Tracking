import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
  useProfanityQuery,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

function ProfanityReport() {
  const org = getSubdomain() || "";
  const userDetail = getUserDetails();
  const [query, SetQuery] = useState();
  const [selectedRow, setSelectedRow] = useState(null);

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
  const fromDate = watch("fromDate");
  const to = watch("toDate");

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

  const {
    data: profanity,
    isLoading,
    refetch,
  } = useProfanityQuery(`${query}`, {
    skip: !org || !fromDate || !to || !query,
  });

  const onSubmit = async () => {
    let newQuery = "";

    if (!org) {
      console.error("Organization (org) is required");
      return;
    }

    if (!newQuery.includes(`org=${org}`)) {
      newQuery += `org=${org}`;
    }

    if (fromDate) {
      newQuery += `&from=${fromDate} 00:00:00`;
    } else {
      console.error("fromDate is required");
      return;
    }

    if (to) {
      newQuery += `&to=${to} 23:59:59`;
    } else {
      console.error("toDate is required");
      return;
    }

    switch (userDetail?.role) {
      case "org":
      case "root":
        newQuery += `&branch=${branch}&team=${team}&email=${user}`;
        break;
      case "branch":
        newQuery += `&branch=${userDetail?.branch}&team=${team}&email=${user}`;
        break;
      case "team":
        newQuery += `&branch=${userDetail?.branch}&team=${userDetail?.team}&email=${user}`;
        break;
      case "user":
        newQuery += `&branch=${userDetail?.branch}&team=${userDetail?.team}&email=${userDetail?.email}`;
        break;
      default:
        newQuery = "";
    }

    SetQuery(newQuery);

    refetch();
  };

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.01,
    },
    {
      field: "branch",
      headerName: "Branch",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "team",
      headerName: "Team",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "username",
      headerName: "Name",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "ts",
      headerName: "Timestamp",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "words",
      headerName: "Words",
      headerClassName: "header_bg",
      flex: 0.8,
      renderCell: (params) => {
        const handleClick = () => {
          if (params.value) {
            setSelectedRow(params.row);
          }
        };
        return (
          <span
            className="cursor-pointer fw-medium"
            onClick={handleClick}
            style={{ cursor: "pointer" }}
          >
            {params.value || "No Words available"}
          </span>
        );
      },
    },
  ];

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const rows = profanity?.map((item, index) => ({
    id: index + 1,
    branch: item?.branch || "",
    team: item?.team,
    username: item?.username || "",
    ts: formatTimestamp(item?.ts),
    words: item?.words?.split(";").join(";\n") || "",
  }));

  // download data in excel file
  const handleDownloadExcel = () => {
    let selectedData = {};

    // Prepare selectedData based on user roles
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      selectedData = {
        ...(org ? { Organization: org } : {}),
        Branch: branch || "",
        Team: team || "",
        ...(branch && team && user ? { User: user } : {}),
      };
    } else if (userDetail?.role === "branch") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        Team: team || "",
        ...(team && user ? { User: user } : {}),
      };
    } else if (userDetail?.role === "team") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        Team: userDetail?.team,
        User: userDetail?.name,
      };
    } else if (userDetail?.role === "user") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        Team: userDetail?.team,
        User: userDetail?.name,
      };
    }

    // Ensure headers include Branch & Team always but User only when branch & team are selected
    const headers = [
      "S.N",
      ...(selectedData.Organization ? ["Organization"] : []),
      "Branch",
      "Team",
      ...(selectedData.User ? ["User"] : []),
      "Name",
      "Timestamp",
      "Words",
    ];

    // Prepare table data with role-based selection
    const tableData = rows.map((row, index) => {
      const rowData = {
        "S.N": index + 1,
        Organization: selectedData.Organization || "",
        Branch: row.branch || "",
        Team: row.team || "",
        Name: row.username,
        Timestamp: row.ts,
        Words: row.words,
      };

      if (selectedData.User) {
        rowData.User = selectedData.User;
      }

      return rowData;
    });

    // Generate worksheet and workbook
    const worksheet = XLSX.utils.json_to_sheet(tableData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "User Profanity Report");

    // Download the Excel file
    XLSX.writeFile(workbook, "User_Profanity_Report.xlsx");
  };

  // download data in PDF file
  const downloadPDF = () => {
    const doc = new jsPDF();
    const fromDate = watch("fromDate");
    const toDate = watch("toDate");
    const dateRange = `${fromDate || "N/A"} to ${toDate || "N/A"}`;

    // Title
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Profanity Report", 14, 10);

    // Display date range
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Date Range: ${dateRange}`, 14, 20);

    // Prepare selectedData based on user roles
    let selectedData = {};
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      selectedData = {
        ...(org ? { Organization: org } : {}),
        ...(branch ? { Branch: branch } : {}),
        ...(team ? { Team: team } : {}),
        ...(user ? { User: user } : {}),
      };
    } else if (userDetail?.role === "branch") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        ...(team ? { Team: team } : {}),
        ...(user ? { User: user } : {}),
      };
    } else if (userDetail?.role === "team") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        Team: userDetail?.team,
        ...(user ? { User: user } : {}),
      };
    } else if (userDetail?.role === "user") {
      selectedData = {
        Organization: org,
        Branch: userDetail?.branch,
        Team: userDetail?.team,
        User: userDetail?.name,
      };
    }

    // Display selectedData
    const headerX = 14;
    let currentY = 30;
    Object.entries(selectedData).forEach(([key, value]) => {
      doc.text(`${key}:`, headerX, currentY);
      doc.setFont("helvetica", "bold");
      doc.text(value, headerX + 30, currentY);
      doc.setFont("helvetica", "normal");
      currentY += 8;
    });

    // Table Columns
    const tableColumns = [
      "S.N",
      "Branch",
      "Team",
      "Name",
      "Timestamp",
      "Words",
    ];

    // Table Rows
    const tableRows = rows.map((row, index) => [
      index + 1,
      row.branch,
      row.team,
      row.username,
      row.ts,
      row.words,
    ]);

    // Create Table
    doc.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: currentY + 6,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 4 },
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    // Save the PDF
    doc.save("Profanity_Report.pdf");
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
        <h1>User Profanity Report</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {/* <h5 className="card-title"> Profanity Report</h5> */}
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
                          className="bi bi-file-earmark-excel text-success "
                          title=" EXCEL"
                        ></i>
                      </button>

                      <button
                        className="btn btn-outline-secondary d-flex align-items-center me-2"
                        color="primary"
                        onClick={downloadPDF}
                      >
                        <i
                          className="bi bi-file-earmark-pdf text-danger"
                          title="PDF"
                        ></i>
                      </button>
                    </div>

                    <DataGrid
                      rows={rows}
                      columns={columns}
                      rowsPerPageOptions={[20, 50, 100]}
                      disableRowSelectionOnClick
                      autoHeight
                      // onRowClick={(params) => {
                      //   setSelectedRow(params.row); // Save clicked row data
                      // }}
                    />
                  </div>
                ) : (
                  <p></p>
                )}

                {/* Popup Modal */}
                <Dialog
                  open={selectedRow !== null}
                  onClose={() => setSelectedRow(null)}
                  maxWidth="lg" // You can use 'sm', 'md', 'lg', or 'xl'
                  fullWidth
                  sx={{
                    "& .MuiDialog-paper": {
                      marginLeft: "5%",
                      borderRadius: "12px",
                      backgroundColor: "#ffffff",
                      padding: "25px",
                      boxShadow: "0 15px 35px rgba(0, 0, 0, 0.2)",
                      border: "2px solid rgba(224, 224, 224, 1)",
                    },
                    "& .MuiDialogTitle-root": {
                      fontSize: "1.2rem",
                      fontWeight: "500",
                      color: "#ffffff",
                      textAlign: "center",
                      backgroundColor: "#3178f7",
                      padding: "7px 0",
                      borderRadius: "5px 5px 5px 5px",
                      marginBottom: "15px",
                    },
                    "& .MuiDialogContent-root": {
                      fontSize: "1rem",
                      color: "#333333",
                      lineHeight: "1.5",
                      paddingBottom: "20px",
                    },
                    "& .MuiDialogActions-root": {
                      display: "flex",
                      justifyContent: "center",
                      padding: "15px 0",
                    },
                    "& .MuiButton-root": {
                      backgroundColor: "#3f51b5",
                      color: "#fff",
                      textTransform: "none",
                      padding: "12px 30px",
                      borderRadius: "6px",
                      boxShadow: "0 3px 6px rgba(0, 0, 0, 0.1)",
                      "&:hover": {
                        backgroundColor: "#2c387e",
                        boxShadow: "0 6px 12px rgba(0, 0, 0, 0.2)",
                      },
                    },
                    "& .MuiDialogContent-root p": {
                      marginBottom: "10px",
                    },
                  }}
                >
                  <DialogTitle>Profanity Details</DialogTitle>
                  <DialogContent>
                    {selectedRow && (
                      <div>
                        <p>
                          <strong>
                            Branch <span className="mx-2 ms-4 px-3">:</span>
                          </strong>{" "}
                          <span className="ms-0">{selectedRow.branch}</span>
                        </p>
                        <p>
                          <strong>
                            Team <span className="mx-4 ms-5">:</span>
                          </strong>{" "}
                          <span className="ms-1">{selectedRow.team}</span>
                        </p>
                        <p>
                          <strong>
                            Username <span className="mx-2 px-1">:</span>
                          </strong>{" "}
                          <span className="ms-3">{selectedRow.username}</span>
                        </p>
                        <p>
                          <strong>
                            Timestamp <span className="mx-1">:</span>
                          </strong>{" "}
                          <span className="ms-4">{selectedRow.ts}</span>
                        </p>

                        <p
                          style={{ display: "flex", alignItems: "flex-start" }}
                        >
                          <strong style={{ flexShrink: 0 }}>
                            Words<span className="ms-4 ps-3 ">:</span>
                          </strong>
                          <span
                            style={{
                              marginLeft: "27px",
                              textAlign: "justify",
                              wordBreak: "break-word",
                              maxWidth: "100%",
                              display: "inline-block",
                            }}
                          >
                            {selectedRow.words.split(";")?.map((item, i) => (
                              <span
                                key={i}
                                style={{ display: "block" }}
                                className="ms-2"
                              >
                                {item.trim()}
                              </span>
                            ))}
                          </span>
                        </p>
                      </div>
                    )}
                  </DialogContent>
                  <DialogActions>
                    <button
                      className="btn btn-primary"
                      onClick={() => setSelectedRow(null)}
                      color="primary"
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
    </>
  );
}

export default ProfanityReport;
