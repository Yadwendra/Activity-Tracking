import { useState } from "react";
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
import jsPDF from "jspdf";
import "jspdf-autotable";

function UserTimesheetReport() {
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
    setValue,
    watch,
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
        s: "year, month, day, name, email,branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email,  status, year, month, day, branch,team",
        o: "year, month, day",
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,

        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email,  status, year, month, day, branch,team",
        o: "year, month, day, branch,team",
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,

        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email,  status, year, month, day, branch,team",
        o: "year, month, day, branch,team",
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "year, month, day, name, email, branch,team, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "name, email,  status, year, month, day, branch,team",
        o: "year, month, day, branch,team",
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

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.01,
    },
    {
      field: "date",
      headerName: "Date",
      headerClassName: "header_bg",
      flex: 0.1,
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
      field: "name",
      headerName: "Name",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "activehrs",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.1,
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
      flex: 0.1,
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
      flex: 0.1,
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

  // Map aggregated data to rows
  const rows = aggregatedData?.map((item, index) => ({
    id: index + 1,
    date: `${item?.day ? item?.day?.toString()?.padStart(2, "0") : ""}/${
      item?.month ? item?.month?.toString()?.padStart(2, "0") : ""
    }/${item?.year || ""}`.replace(/\/+$/, ""),
    branch: item?.branch,
    team: item?.team,
    name: item?.name,
    app: item?.app || "",
    tsk: item?.tsk || "",
    activemins: item?.activemins,
    idlemins: item?.idlemins,
    totalMins: (item?.activemins || 0) + (item?.idlemins || 0),
  }));

  // graph start

  const Chartrows = Object.values(
    tableData?.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0") || "00"}/${
        item?.month?.toString().padStart(2, "0") || "00"
      }/${item?.year || "0000"}`;

      // Combine email and date as the key
      const key = `${date}`;

      if (!acc[key]) {
        acc[key] = {
          date: key,
          activemins: item?.activemins || 0,
          idlemins: item?.idlemins || 0,
          count: 1, // To keep track of how many entries belong to this month
        };
      } else {
        acc[key].activemins += item?.activemins || 0;
        acc[key].idlemins += item?.idlemins || 0;
        acc[key].count += 1;
      }

      return acc;
    }, {})
  );
  // Preprocess the data to calculate averages and convert minutes to hours

  // Helper function to convert minutes to hours in decimal format
  const convertMinutesToDecimalHours = (minutes) => {
    const hours = minutes / 60;
    return parseFloat(hours.toFixed(2)); // Round to 2 decimal places
  };

  // Extract data for plotting
  const date = Chartrows.map((item) => item.date); // x-axis
  const avgActiveHours = Chartrows.map((item) =>
    convertMinutesToDecimalHours(item.activemins)
  ); // y-axis for active in hours
  const avgIdleHours = Chartrows.map((item) =>
    convertMinutesToDecimalHours(item.idlemins)
  ); // y-axis for idle in hours

  // Trace for Average Active Hours
  const trace1 = {
    x: date,
    y: avgActiveHours, // Use numeric hours for plotting
    name: "Active Hours",
    type: "bar",
    text: avgActiveHours, // Show hh:mm format as tooltips
    hoverinfo: "text", // Display formatted text on hover
    marker: {
      color: "#228b22", // Green for active minutes
    },
  };

  // Trace for Average Idle Hours
  const trace2 = {
    x: date,
    y: avgIdleHours, // Use numeric hours for plotting
    name: "Idle Hours",
    type: "bar",
    text: avgIdleHours, // Show hh:mm format as tooltips
    hoverinfo: "text", // Display formatted text on hover
    marker: {
      color: "rgba(255, 69, 0, 0.8)", // Red for idle minutes
    },
  };

  // Combine traces
  const data = [trace1, trace2];

  // Layout for the chart
  const layout = {
    barmode: "group",
    title: "Time Sheet Report",
    xaxis: {
      title: "Date",
      tickangle: rows.length > 10 ? -45 : 0, // Rotate x-axis labels for better readability
    },
    yaxis: {
      range: [0, Math.max(...avgActiveHours, ...avgIdleHours) + 1], // Adjust range dynamically for hours
    },
    legend: {
      orientation: "h",
      x: 0.5,
      y: -0.3,
      xanchor: "center",
    },
    margin: {
      l: 50,
      r: 30,
      t: 50,
      b: 80,
    },
  };

  // downoad pdf file
 const handleDownloadExcel = () => {
    let selectedData = {
      Organization: org || "",
      Branch: branch || userDetail?.branch || "", 
      Team: team || userDetail?.team || "", 
      User: user || (userDetail?.role === "user" ? userDetail?.name : ""),
    };
  
    // If Branch/Team is not selected, use the data available in the rows.
    const branchesInRows = [...new Set(rows.map((row) => row.branch))].join(", ");
    const teamsInRows = [...new Set(rows.map((row) => row.team))].join(", ");
  
    if (!branch) selectedData.Branch = branchesInRows || "All Branches"; 
    if (!team) selectedData.Team = teamsInRows || "All Teams"; 
  
    // **Headers Dynamic **
    const headers = [
      "S.N",
      "Date",
      "Organization",
      "Branch",
      "Team",
      "Name",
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
      "Active Duration": row.activemins || "",
      "Idle Duration": row.idlemins || "",
      "Total Duration": row.totalMins || "",
    }));
  

    const worksheet = XLSX.utils.json_to_sheet(tableData, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "User Timesheet Report");
  
    // **Excel File Save **
    XLSX.writeFile(workbook, "User_Timesheet_Report.xlsx");
  };

  // download excel file
  
const downloadPDF = () => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("User Timesheet Report", 14, 10);

  // Prepare selectedData based on user roles
  let selectedData = {
      Organization: org || "",
      Branch: branch || userDetail?.branch || "", 
      Team: team || userDetail?.team || "", 
      User: user || (userDetail?.role === "user" ? userDetail?.name : ""),
  };
  console.log('selectedData',selectedData)

  // If Branch/Team/User is not selected, use data from rows
  const branchesInRows = [...new Set(aggregatedData.map((row) => row.branch))].join(", ");
  const teamsInRows = [...new Set(aggregatedData.map((row) => row.team))].join(", ");
  const usersInRows = [...new Set(aggregatedData.map((row) => row.name))].join(", "); // Collect unique user names

  if (!branch) selectedData.Branch = branchesInRows || ""; 
  if (!team) selectedData.Team = teamsInRows || ""; 
  if (!user) selectedData.User = usersInRows || ""; // Set User field

  // Display selectedData at the top
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");

  const headerX = 14; 
  let currentY = 20; 
  Object.entries(selectedData).forEach(([key, value]) => {
      doc.text(`${key}:`, headerX, currentY);
      doc.setFont("helvetica", "bold");
      doc.text(value, headerX + 30, currentY); 
      doc.setFont("helvetica", "normal");
      currentY += 8;
  });

  // Dynamically generate headers
  const columns = [
      "S.N",
      "Date",
      "Branch",
      "Team",
      "Name",
      "Active Duration",
      "Idle Duration",
      "Total Duration",
  ]; 

  // Prepare rows dynamically
  const rows = aggregatedData.map((item, index) => {
      const activeDuration = `${Math.floor(item.activemins / 60)}h ${item.activemins % 60}m`;
      const idleDuration = `${Math.floor(item.idlemins / 60)}h ${item.idlemins % 60}m`;
      const totalDuration = `${Math.floor((item.activemins + item.idlemins) / 60)}h ${(item.activemins + item.idlemins) % 60}m`;

      return [
          index + 1,
          `${item?.day?.toString().padStart(2, "0")}/${item?.month?.toString().padStart(2, "0")}/${item?.year}`,
          item.branch || "N/A",
          item.team || "N/A",
          item.name,
          activeDuration,
          idleDuration,
          totalDuration,
      ];
  });

  // Add table to PDF
  doc.autoTable({
      head: [columns],
      body: rows,
      startY: currentY + 6, 
      theme: "grid",
      styles: {
          fontSize: 10,
          cellPadding: 4,
      },
      headStyles: {
          fillColor: [33, 150, 243], 
          textColor: 255, 
          fontStyle: "bold",
      },
      alternateRowStyles: {
          fillColor: [240, 240, 240], 
      },
  });

  // Save the PDF
  doc.save("User_Timesheet_Report.pdf");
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
        <h1>User Timesheet report </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {/* <h5 className="card-title"> Timesheet report </h5> */}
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
                            className="form-select "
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
                        <div className="col-sm-4 ms-0">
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

                {rows?.length >= 1 && (
                  <>
                    <div
                      className="btn-group "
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
                        <div className="card">
                          <div className="card-body">
                            <Plot
                              data={data}
                              layout={layout}
                              style={{ width: "100%", height: "100%" }}
                            />
                          </div>
                        </div>
                      )}
                      {viewType === "table" && (
                        <div className="">
                          <div className="">
                            <div className="d-flex right-align-download-icon ">
                              {/* Download Text */}
                              <span className="me-3 text-dark pt-2  text-uppercase text-dark">
                                {" "}
                                Download{" "}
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
                            />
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
    </>
  );
}

export default UserTimesheetReport;
