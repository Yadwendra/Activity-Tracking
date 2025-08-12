import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useUserActivityMutation,
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
  useGetWorkingHourQuery,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import createPlotlyComponent from "react-plotly.js/factory";
import Plotly from "plotly.js-basic-dist";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment";

function UserProductivityReport() {
  const Plot = createPlotlyComponent(Plotly);
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [viewType, setViewType] = useState("table");
  const [includeHoliday, setIncludeHoliday] = useState(false);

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

  const { data: working_hour } = useGetWorkingHourQuery(
    `org=${org}${
      userDetail?.role === "branch"
        ? `&branch=${userDetail?.branch}`
        : userDetail?.role === "team"
        ? `&branch=${userDetail?.branch}&team=${userDetail?.team}`
        : ""
    }&leave=${includeHoliday}`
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
        s: "min(ts) as checkin, max(ts) as checkout,year, month, day, email, branch, team, name, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "year, month, day, name, email, branch, team",
        o: "year, month, day, name, email, branch, team",
        leave: includeHoliday,
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "min(ts) as checkin, max(ts) as checkout,year, month, day, email, branch, team, name, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "year, month, day, name, email, branch, team",
        o: "year, month, day, name, email, branch, team",
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(formData?.user ? { email: formData?.user } : {}),
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "min(ts) as checkin, max(ts) as checkout,year, month, day, email, branch, team, name, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "year, month, day, name, email, branch, team",
        o: "year, month, day, name, email, branch, team",
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        from: `${formData.fromDate} 00:00:00 +0530`,
        to: `${formData.toDate} 23:59:59 +0530`,
        s: "min(ts) as checkin, max(ts) as checkout,year, month, day, email, branch, team, name, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "year, month, day, name, email, branch, team",
        o: "year, month, day, name, email, branch, team",
      };
    }

    try {
      const response = await userActivity(query);
      if (response?.data) {
        setTableData(response.data);
      }
    } catch (error) {
      console.error("Mutation failed:", error);
    }
  };

  const columns = [
    { field: "id", headerName: "S.N", headerClassName: "header_bg", flex: 0.1 },
    {
      field: "date",
      headerName: "Date",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "email",
      headerName: "Name",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "checkin",
      headerName: "Checkin Time",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span
          className="cursor-pointer fw-medium"
          style={{ cursor: "pointer" }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "checkout",
      headerName: "Checkout Time",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span
          className={`cursor-pointer fw-medium ${
            !params.value ? "disabled" : ""
          }`}
          style={{ cursor: "pointer" }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "activehrs",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => {
        const hours = Math.floor(params.row.activemins / 60);
        const minutes = params.row.activemins % 60;
        return (
          <Tooltip title={`${params.row.activemins} (${hours} ${minutes})`}>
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
      field: "idlehrs",
      headerName: "Idle Duration",
      headerClassName: "header_bg",
      flex: 0.3,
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
      flex: 0.3,
      renderCell: (params) => {
        const totalMins = params.row.totalMins || 0;
        const hours = Math.floor(totalMins / 60);
        const minutes = totalMins % 60;
        return (
          <Tooltip title={`${totalMins} (${hours} ${minutes})`}>
            <div className="d-flex">{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
    {
      field: "workinghours",
      headerName: "Working Hours",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <div className="d-flex">{`${params.value}h`}</div>
      ),
    },
    {
      field: "productivity",
      headerName: "Productivity",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <Tooltip title={`${params.row.productivity}%`}>
          <div className="d-flex">{`${params.row.productivity}%`}</div>
        </Tooltip>
      ),
    },
  ];

  const summary_columns = [
    { field: "id", headerName: "S.N", headerClassName: "header_bg", flex: 0.1 },
    {
      field: "email",
      headerName:
        viewType === "user summary"
          ? "Name"
          : viewType === "branch summary"
          ? "Branch"
          : "Team",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "checkin",
      headerName: "Checkin Time",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span
          className="cursor-pointer fw-medium"
          style={{ cursor: "pointer" }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "checkout",
      headerName: "Checkout Time",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span
          className={`cursor-pointer fw-medium ${
            !params.value ? "disabled" : ""
          }`}
          style={{ cursor: "pointer" }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "activehrs",
      headerName: "Active Duration",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => {
        const hours = Math.floor(params.row.activemins / 60);
        const minutes = params.row.activemins % 60;
        return (
          <Tooltip title={`${params.row.activemins} (${hours} ${minutes})`}>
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
      field: "idlehrs",
      headerName: "Idle Duration",
      headerClassName: "header_bg",
      flex: 0.3,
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
      flex: 0.3,
      renderCell: (params) => {
        const totalMins = params.row.totalMins || 0;
        const hours = Math.floor(totalMins / 60);
        const minutes = totalMins % 60;
        return (
          <Tooltip title={`${totalMins} (${hours} ${minutes})`}>
            <div className="d-flex">{`${hours}h ${minutes}m`}</div>
          </Tooltip>
        );
      },
    },
    {
      field: "workinghours",
      headerName: "Working Hours",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <div className="d-flex">{`${params.value}h`}</div>
      ),
    },
    {
      field: "productivity",
      headerName: "Productivity",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <Tooltip title={`${params.row.productivity}%`}>
          <div className="d-flex">{`${params.row.productivity}%`}</div>
        </Tooltip>
      ),
    },
  ];

  const processTableData = (tableData, working_hour) => {
    const aggregatedData = tableData.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0") || "00"}/${
        item?.month?.toString().padStart(2, "0") || "00"
      }/${item?.year || "0000"}`;
      const key = `${item?.email}-${date}`;

      if (!acc[key]) {
        acc[key] = {
          ...item,
          activemins: item?.activemins || 0,
          idlemins: item?.idlemins || 0,
          workinghours: 0,
        };
      } else {
        acc[key].activemins += item?.activemins || 0;
        acc[key].idlemins += item?.idlemins || 0;
      }
      return acc;
    }, {});

    working_hour?.forEach(({ date, email, workinghours }) => {
      const formattedDate = new Date(date).toLocaleDateString("en-GB");
      const key = `${email}-${formattedDate}`;
      if (aggregatedData[key]) {
        aggregatedData[key].workinghours = workinghours;
      }
    });

    return Object.values(aggregatedData).map((item, index) => ({
      id: index + 1,
      date: `${item?.day?.toString().padStart(2, "0") || ""}/${
        item?.month?.toString().padStart(2, "0") || ""
      }/${item?.year || ""}`.replace(/\/+$/, ""),
      email: item?.name,
      checkin: item?.checkin
        ? moment(item?.checkin).local().format("h:mm A")
        : "",
      checkout: item?.checkout
        ? moment(item?.checkout).local().format("h:mm A")
        : "",
      activemins: item?.activemins,
      idlemins: item?.idlemins,
      workinghours: item?.workinghours,
      totalMins: (item?.activemins || 0) + (item?.idlemins || 0),
      productivity:
        item?.workinghours > 0
          ? Math.round((item?.activemins / (item?.workinghours * 60)) * 100)
          : 0,
    }));
  };

  const processSummaryData = (tableData) => {
    const summaryData = tableData.reduce((acc, item) => {
      let key =
        viewType === "user summary"
          ? item?.email
          : viewType === "branch summary"
          ? item?.branch
          : item?.team;
      if (!key) return acc;

      if (!acc[key]) {
        acc[key] = {
          email: item?.name,
          branch: item?.branch,
          team: item?.team,
          workinghours: item?.workinghours,
          totalActiveMins: item?.activemins || 0,
          totalIdleMins: item?.idlemins || 0,
          totalCheckinMins: moment(item.checkin).diff(
            moment().startOf("day"),
            "minutes"
          ),
          totalCheckoutMins: moment(item.checkout).diff(
            moment().startOf("day"),
            "minutes"
          ),
          count: 1,
        };
      } else {
        acc[key].totalActiveMins += item?.activemins || 0;
        acc[key].workinghours += item?.workinghours || 0;
        acc[key].totalIdleMins += item?.idlemins || 0;
        acc[key].totalCheckinMins += moment(item.checkin).diff(
          moment().startOf("day"),
          "minutes"
        );
        acc[key].totalCheckoutMins += moment(item.checkout).diff(
          moment().startOf("day"),
          "minutes"
        );
        acc[key].count += 1;
      }
      return acc;
    }, {});

    return Object.values(summaryData).map((item, i) => {
      const avgActiveMins = Math.round(item.totalActiveMins / item.count);
      const avgIdleMins = Math.round(item.totalIdleMins / item.count);
      const avgCheckinMins = Math.round(item.totalCheckinMins / item.count);
      const avgCheckoutMins = Math.round(item.totalCheckoutMins / item.count);
      const avgWorkingHoure = Math.round(item.workinghours / item.count);

      const avgCheckinTime = moment()
        .startOf("day")
        .add(avgCheckinMins, "minutes")
        .format("h:mm A");
      const avgCheckoutTime = moment()
        .startOf("day")
        .add(avgCheckoutMins, "minutes")
        .format("h:mm A");

      return {
        id: i + 1,
        email:
          viewType === "user summary"
            ? item?.email
            : viewType === "branch summary"
            ? item?.branch
            : item?.team,
        count: item.count,
        activemins: avgActiveMins,
        idlemins: avgIdleMins,
        totalMins: avgActiveMins + avgIdleMins,
        checkin: avgCheckinTime,
        checkout: avgCheckoutTime,
        workinghours: avgWorkingHoure,
        productivity:
          avgWorkingHoure > 0
            ? Math.round((avgActiveMins / (avgWorkingHoure * 60)) * 100)
            : 0,
      };
    });
  };

  const processChartData = (tableData, working_hour) => {
    const chartData = tableData.reduce((acc, item) => {
      const date = `${item?.day?.toString().padStart(2, "0") || "00"}/${
        item?.month?.toString().padStart(2, "0") || "00"
      }/${item?.year || "0000"}`;
      const key = `${date}`;
      if (!acc[key]) {
        acc[key] = {
          date: date,
          totalActiveMins: item?.activemins || 0,
          count: 1,
          workinghours: 0,
        };
      } else {
        acc[date].totalActiveMins += item?.activemins || 0;
        acc[date].count += 1;
      }
      return acc;
    }, {});

    working_hour?.forEach(({ date, workinghours }) => {
      const formattedDate = new Date(date).toLocaleDateString("en-GB");
      const key = formattedDate;
      if (chartData[key]) {
        chartData[key].workinghours = workinghours;
      }
    });

    return Object.entries(chartData).map(([date, item]) => {
      const totalDays = item.count;
      const avgActiveMins =
        totalDays > 0 ? item.totalActiveMins / totalDays : 0;
      const totalWorkingMins = (item.workinghours || 0) * 60;
      return {
        date,
        totalActiveMins: avgActiveMins,
        totalWorkingMins: totalWorkingMins,
        averageProductivity:
          totalWorkingMins > 0
            ? Math.round((avgActiveMins / totalWorkingMins) * 100)
            : 0,
      };
    });
  };

  const joinByEmailAndDate = (activehours, workinghours) => {
    const workingMap = new Map();
    workinghours?.forEach((working) => {
      if (!working.email || !working.date) return;
      const date = new Date(working.date);
      const dateKey = date.toISOString().split("T")[0];
      const key = `${working.email}|${dateKey}`;
      workingMap.set(key, working);
    });

    return activehours
      .map((active) => {
        if (!active.email || !active.year || !active.month || !active.day)
          return null;
        const year = active.year;
        const month = String(active.month).padStart(2, "0");
        const day = String(active.day).padStart(2, "0");
        const activeDateKey = `${year}-${month}-${day}`;
        const key = `${active.email}|${activeDateKey}`;
        const matchingWorking = workingMap.get(key);
        return matchingWorking ? { ...active, ...matchingWorking } : active;
      })
      .filter(Boolean);
  };

  const result = joinByEmailAndDate(tableData, working_hour);
  const rows = processTableData(tableData, working_hour);
  const summaryRows = processSummaryData(result);
  const chartData = processChartData(tableData, working_hour);

  const date = chartData?.map((item) => item.date);
  const productivity = chartData?.map((item) => item.averageProductivity);

  const data = [
    {
      x: date,
      y: productivity,
      text: productivity.map((value) => ` ${value}%`),
      textposition: "auto",
      type: "bar",
      marker: { color: "#228b22" },
    },
  ];

  const layout = {
    title: "Average Productivity Report",
    xaxis: { title: "Date", tickangle: rows.length > 10 ? -45 : 0 },
    yaxis: { title: "Productivity (%)", range: [0, 100] },
    margin: { l: 50, r: 30, t: 50, b: 80 },
  };

  //  download excel file

  const handleDownloadExcel = () => {
    let selectedData = {};
    let dataToExport = [];
    let headers = [];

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

    if (viewType === "table") {
      headers = [
        "S.N",
        "Date",
        ...(selectedData.Organization ? ["Organization"] : []),
        ...(selectedData.Branch ? ["Branch"] : []),
        ...(selectedData.Team ? ["Team"] : []),
        "Email",
        "Checkin",
        "Checkout",
        "Active Duration (mins)",
        "Idle Duration (mins)",
        "Total Duration (mins)",
        "Working Hours",
        "Productivity",
      ];

      dataToExport = rows.map((row, index) => ({
        "S.N": index + 1,
        Date: row.date,
        ...(selectedData.Organization ? { Organization: org } : {}),
        ...(selectedData.Branch !== undefined
          ? { Branch: row.branch || userDetail?.branch || branch }
          : {}),
        ...(selectedData.Team !== undefined
          ? { Team: row.team || userDetail?.team || team }
          : {}),
        Email: row.email,
        Checkin: row.checkin,
        Checkout: row.checkout,
        "Active Duration (mins)": row.activemins, // मिनटों में सीधा दिखा रहे हैं
        "Idle Duration (mins)": row.idlemins,
        "Total Duration (mins)": row.activemins + row.idlemins,
        "Working Hours": `${row.workinghours}h`,
        Productivity: `${row.productivity}%`,
      }));
    } else {
      headers = [
        "S.N",
        viewType === "branch summary"
          ? "Branch"
          : viewType === "team summary"
          ? "Team"
          : "Email",
        "Checkin",
        "Checkout",
        "Active Duration (mins)",
        "Idle Duration (mins)",
        "Total Duration (mins)",
        "Working Hours",
        "Productivity",
      ];

      dataToExport = summaryRows.map((row, index) => ({
        "S.N": index + 1,
        [viewType === "branch summary"
          ? "Branch"
          : viewType === "team summary"
          ? "Team"
          : "Email"]: row.email,
        Checkin: row.checkin,
        Checkout: row.checkout,
        "Active Duration (mins)": row.activemins,
        "Idle Duration (mins)": row.idlemins,
        "Total Duration (mins)": row.activemins + row.idlemins,
        "Working Hours": `${row.workinghours}h`,
        Productivity: `${row.productivity}%`,
      }));
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport, {
      header: headers,
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `${viewType} Report`);
    XLSX.writeFile(
      workbook,
      `Productivity ${viewType.replace(" ", "_")}_Report.xlsx`
    );
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(
      `${viewType.charAt(0).toUpperCase() + viewType.slice(1)} Report`,
      14,
      10
    );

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

    doc.setFontSize(12);
    let currentY = 20;
    Object.entries(selectedData).forEach(([key, value]) => {
      doc.text(`${key}:`, 14, currentY);
      doc.setFont("helvetica", "bold");
      doc.text(value, 44, currentY);
      doc.setFont("helvetica", "normal");
      currentY += 8;
    });

    let tableColumns = [];
    let tableRows = [];

    if (viewType === "table") {
      tableColumns = [
        "S.N",
        "Date",
        "Email",
        "Checkin",
        "Checkout",
        "Active Duration",
        "Idle Duration",
        "Total Duration",
        "Working Hours",
        "Productivity",
      ];

      tableRows = rows.map((row, index) => [
        index + 1,
        row.date,
        row.email,
        row.checkin,
        row.checkout,
        formatTime(row.activemins),
        formatTime(row.idlemins),
        formatTime(row.activemins + row.idlemins),
        `${row.workinghours}h`,
        `${row.productivity}%`,
      ]);
    } else {
      tableColumns = [
        "S.N",
        viewType === "branch summary"
          ? "Branch"
          : viewType === "team summary"
          ? "Team"
          : "Email",
        "Checkin",
        "Checkout",
        "Active Duration",
        "Idle Duration",
        "Total Duration",
        "Working Hours",
        "Productivity",
      ];

      tableRows = summaryRows.map((row, index) => [
        index + 1,
        row.email,
        row.checkin,
        row.checkout,
        formatTime(row.activemins),
        formatTime(row.idlemins),
        formatTime(row.activemins + row.idlemins),
        `${row.workinghours}h`,
        `${row.productivity}%`,
      ]);
    }

    doc.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: currentY + 6,
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    doc.save(`Productivity ${viewType.replace(" ", "_")}_Report.pdf`);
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

  function handleCheckboxClick(id) {
    setValue("fromDate", "");
    setValue("toDate", "");
    const checkboxes = document.querySelectorAll(".form-check-input");
    checkboxes.forEach((checkbox) => {
      checkbox.checked = false;
    });

    const clickedCheckbox = document.getElementById(id);
    clickedCheckbox.checked = true;

    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";

    const currentDate = new Date();
    const today = formatDate(currentDate);

    let fromDate, toDate;
    let yesterday,
      firstDayOfWeek,
      lastDayOfWeek,
      lastWeekFirstDay,
      lastWeekLastDay;
    let lastMonthDate, lastYearDate;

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

    setValue("fromDate", fromDate);
    setValue("toDate", toDate);
  }

  function formatDate(date) {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  }

  function getFirstDayOfWeek(date) {
    const firstDay = new Date(date);
    const dayOfWeek = firstDay.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    firstDay.setDate(firstDay.getDate() + diff);
    return firstDay;
  }

  function getLastDayOfWeek(date) {
    const firstDayOfWeek = getFirstDayOfWeek(date);
    const lastDay = new Date(firstDayOfWeek);
    lastDay.setDate(lastDay.getDate() + 6);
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
        <h1>User Productivity report </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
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
                            </option>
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
                          {...register("team", { onChange: handleTeamChange })}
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
                            </option>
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
                <div className="form-group row mb-1 ms-0">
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
                {/* Including Holiday Checkbox */}
                <div className="form-group row mb-4 ms-0">
                  <label className="col-sm-2 col-form-label border-primary bg-white text-light rounded p-2 ">
                    Including Holiday
                  </label>

                  <div className="col-sm-4 d-flex align-items-center">
                    <input
                      type="radio"
                      id="includeHolidayYes"
                      className="form-check-input border border-secondary"
                      checked={includeHoliday}
                      onChange={() => setIncludeHoliday(true)}
                    />
                    <label htmlFor="includeHolidayYes" className="ms-2 me-3">
                      Yes
                    </label>

                    <input
                      type="radio"
                      id="includeHolidayNo"
                      className="form-check-input border border-secondary"
                      checked={!includeHoliday}
                      onChange={() => setIncludeHoliday(false)}
                    />
                    <label htmlFor="includeHolidayNo" className="ms-2">
                      No
                    </label>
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
                      className="btn-group"
                      role="group"
                      aria-label="View toggle"
                    >
                      {[
                        "chart",
                        "table",
                        "branch summary",
                        "team summary",
                        "user summary",
                      ].map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={`btn ${
                            viewType === item
                              ? "btn-primary"
                              : "btn-outline-primary"
                          }`}
                          style={{
                            minWidth: "100px",
                            fontWeight: "500",
                            textTransform: "capitalize",
                          }}
                          onClick={() => setViewType(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2">
                      {viewType === "chart" && (
                        <div className="cardmmm">
                          <div className="card-bodymmmm">
                            <Plot
                              data={data}
                              layout={layout}
                              style={{ width: "100%", height: "100%" }}
                            />
                          </div>
                        </div>
                      )}
                      {(viewType === "table" ||
                        viewType === "user summary" ||
                        viewType === "branch summary" ||
                        viewType === "team summary") && (
                        <div className="">
                          <div className="">
                            <div className="d-flex right-align-download-icon">
                              <span className="me-3 text-dark pt-2 text-uppercase text-dark">
                                Download
                              </span>
                              <button
                                className="btn btn-outline-secondary d-flex align-items-center me-2"
                                onClick={handleDownloadExcel}
                              >
                                <i
                                  className="bi bi-file-earmark-excel text-success"
                                  title="EXCEL"
                                ></i>
                              </button>
                              <button
                                className="btn btn-outline-secondary d-flex align-items-center me-2"
                                onClick={downloadPDF}
                              >
                                <i
                                  className="bi bi-file-earmark-pdf text-danger"
                                  title="PDF"
                                ></i>
                              </button>
                            </div>
                            <DataGrid
                              rows={viewType === "table" ? rows : summaryRows}
                              columns={
                                viewType === "table" ? columns : summary_columns
                              }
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

export default UserProductivityReport;
