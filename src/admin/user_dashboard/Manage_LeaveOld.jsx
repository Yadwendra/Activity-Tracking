import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
  useListconfigQuery,
  useAddleaveMutation,
  useListleaveQuery,
  useDeleteLeaveMutation,
  useUpdateLeaveMutation,
  useGetAllUserQuery,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import * as XLSX from "xlsx";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers-pro/AdapterDayjs";
import { DateRangePicker } from "@mui/x-date-pickers-pro/DateRangePicker";
import { LocalizationProvider } from "@mui/x-date-pickers";
import moment from "moment/moment";
import { toast } from "react-toastify";
import TextField from "@mui/material/TextField";
import { Box, Tooltip } from "@mui/material";
import dayjs from "dayjs";

function ManageLeave() {
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [selectedDateRange, setSelectedDateRange] = useState([null, null]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editRowId, setEditRowId] = useState(null); // Track edited row ID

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
    reset,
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

  const { data: userData } = useGetAllUserQuery(
    `org=${org}${
      userDetail?.role === "branch"
        ? `&branch=${userDetail?.branch}`
        : userDetail?.role === "team"
        ? `&branch=${userDetail?.branch}&team=${userDetail?.team}`
        : ""
    }`
  );

  const [selectedValue, setSelectedValue] = useState("");
  const [numValue, setNumValue] = useState("");

  const { data: congiglist } = useListconfigQuery(
    `org=${org}&branch=${userDetail?.branch}&team=${userDetail?.team}`
  );

  if (congiglist) {
    const filterLeaveType = congiglist.filter(
      (item) => item?.name === "Leave Type"
    );
    const filteredData = filterLeaveType
      .filter((item) => item.key && item.numvalue !== undefined) // Only include items that have both key and numvalue
      .map(({ key, numvalue }) => ({ key, numvalue })); // Extract only key and numvalue
  }

  // Unique keys filter karna
  const uniqueKeys = [...new Set(congiglist?.map((item) => item.key))];

  const handleSelectChange = (event) => {
    const selectedKey = event.target.value;
    setSelectedValue(selectedKey);

    // Find the corresponding numvalue for the selected key
    const selectedItem = congiglist?.find((item) => item.key === selectedKey);
    setNumValue(selectedItem ? selectedItem.numvalue : "");
  };

  const { data: leaveList, refetch: leaveListRefetch } = useListleaveQuery(
    `${org}&branch=${userDetail?.branch}&team=${userDetail?.team}`
  );

  useEffect(() => {
    if (leaveList) {
      setTableData(leaveList);
    }
  }, [leaveList]);

  const [addleave, { isLoading }] = useAddleaveMutation();

  const onSubmit = async (formData) => {
    setTableData([]);
    let queries = [];

    let baseQuery = {
      org: org,
      createdby: userDetail?.name?.trim() || "",
      type: selectedValue,
      hours: numValue,
      comment: formData.comment?.trim() || "",
    };

    // Add role-based fields
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      baseQuery = {
        ...baseQuery,
        ...(formData?.branch ? { branch: formData?.branch } : {}),
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
      };
    } else if (userDetail?.role === "branch") {
      baseQuery = {
        ...baseQuery,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
      };
    } else if (userDetail?.role === "team") {
      baseQuery = {
        ...baseQuery,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(formData?.user ? { email: formData?.user } : {}),
      };
    } else if (userDetail?.role === "user") {
      baseQuery = {
        ...baseQuery,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
      };
    }

    // Handle date range
    if (selectedDateRange.length === 2) {
      let startDate = dayjs(selectedDateRange[0]);
      let endDate = dayjs(selectedDateRange[1]);

      let allDates = [];
      let currentDate = startDate;

      while (
        currentDate.isBefore(endDate) ||
        currentDate.isSame(endDate, "day")
      ) {
        allDates.push(currentDate.format("YYYY-MM-DD"));
        currentDate = currentDate.add(1, "day");
      }

      queries = allDates.map((date) => ({
        ...baseQuery,
        dt: date,
      }));
    } else {
      queries.push({ ...baseQuery, dt: "" });
    }

    // ✅ Check for duplicates in existing rows
    const isDuplicate = queries.some((query) =>
      rows.some(
        (row) =>
          row.dt === moment(query.dt).format("DD-MM-YYYY") &&
          row.email === query.email
      )
    );

    if (isDuplicate) {
      toast.error("Date and Email Already Exist.");
      setTableData(rows);
      return;
    }

    // API Call
    try {
      const responses = await Promise.all(
        queries.map((query) => addleave(query))
      );

      toast.success("Leave request added successfully!");

      let successCount = 0;
      responses.forEach((response) => {
        if (response?.StatusCode === 200 || response?.data) {
          successCount++;
        }
      });

      if (successCount > 0) {
        setTableData(responses.map((res) => res.data).flat());
      }
      leaveListRefetch();
      // ✅clear input field
      reset();
    } catch (error) {
      console.error("API Error:", error);
      toast.error(
        "Leave request failed: " + (error.message || "Unknown error")
      );
    }
  };

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0,
    },

    {
      field: "dt",
      headerName: " Date",
      headerClassName: "header_bg",
      flex: 0.2,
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
      field: "type",
      headerName: "Leave Type",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "comment",
      headerName: "Comment",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "hours",
      headerName: "Leave Hours",
      headerClassName: "header_bg",
      flex: 0.2,
    },

    {
      field: "action",
      headerName: "Action",
      flex: 0.2,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <Box className="d-flex align-items-center list-btn mt-3">
          <Tooltip title="Update">
            <button
              className="btn btn-sm btn-primary me-2"
              onClick={() => handleEdit(params.row)}
            >
              <i className="bi bi-pencil-square"></i>
            </button>
          </Tooltip>
          <Tooltip title="Delete">
            <button
              className="btn btn-sm btn-danger"
              onClick={() => handleDelete(params.row)}
            >
              <i className="bi bi-trash"></i>
            </button>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const rows = tableData?.map((item, index) => {
    const user = userData?.find((user) => user.email === item.email);
    return {
      id: index + 1,
      dt: item.dt
        ? moment(item.dt, ["DD/MM/YYYY", "YYYY-MM-DD"]).format("DD-MM-YYYY")
        : "",
      email: item?.email,
      username: item?.username,
      org: item?.org || org,
      branch: user?.branch || item?.branch || userDetail?.branch,
      team: user?.team || item?.team || userDetail?.team,
      type: item?.type,
      comment: item?.comment,
      hours: item?.hours ? `${item.hours} hrs` : "",
    };
  });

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

  const [updateLeave] = useUpdateLeaveMutation();

  useEffect(() => {
    if (isEditMode && editRowId);
  }, [isEditMode, editRowId]); // Jab bhi state update hogi, yeh chalega

  // update

  let timeoutId;

  const handleEdit = (row) => {
    setIsEditMode(true);
    setEditRowId(row.id);

    if (row.dt) {
      const formattedDate = moment(row.dt, ["DD/MM/YYYY", "YYYY-MM-DD"]).format(
        "YYYY-MM-DD"
      );
      setValue("dt", formattedDate);
      setSelectedDateRange([dayjs(formattedDate), dayjs(formattedDate)]);
    }

    setValue("comment", row.comment || "");
    setValue("type", row.type || "");
    setValue("email", row.email || "");

    const numericHours = row.hours
      ? parseInt(row.hours.replace(/\D/g, ""), 10)
      : "";
    setValue("hours", numericHours);
    setNumValue(numericHours);

    setSelectedValue(row.type || "");

    // Branch, Team, and User set karna
    setValue("branch", row.branch || "");
    setSelectedBranch(row.branch || "");

    setValue("team", row.team || "");
    setSelectedTeam(row.team || "");

    setValue("user", row.email || "");

    // Pehle wale timeout ko clear karo (agar set hai toh)
    clearTimeout(timeoutId);

    // Naya timeout set karo
    timeoutId = setTimeout(() => {
      handleEdit(row);
    }, 50);

    // **0.5 second ke baad timeout ko clear karo**
    setTimeout(() => {
      clearTimeout(timeoutId);
    }, 500); // 0.5 second = 500ms
  };

  const handleUpdate = async (data) => {
    let updateQuery = {
      org: org,
      createdby: userDetail?.name?.trim() || "",
      type: selectedValue,
      hours: numValue,
      comment: data.comment?.trim() || "",
      dt: data?.dt ? dayjs(data.dt).format("YYYY-MM-DD") : "", // Ensuring dt format
      id: editRowId, // ID required for update
    };

    // Add role-based fields
    if (userDetail?.role === "org" || userDetail?.role === "root") {
      updateQuery = {
        ...updateQuery,
        ...(data?.branch ? { branch: data?.branch } : {}),
        ...(data?.team ? { team: data?.team } : {}),
        ...(data?.user ? { email: data?.user } : {}),
      };
    } else if (userDetail?.role === "branch") {
      updateQuery = {
        ...updateQuery,
        branch: userDetail?.branch,
        ...(data?.team ? { team: data?.team } : {}),
        ...(data?.user ? { email: data?.user } : {}),
      };
    } else if (userDetail?.role === "team") {
      updateQuery = {
        ...updateQuery,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(data?.user ? { email: data?.user } : {}),
      };
    } else if (userDetail?.role === "user") {
      updateQuery = {
        ...updateQuery,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
      };
    }

    try {
      const response = await updateLeave(updateQuery);
      toast.success("Leave request updated successfully!");

      if (response?.StatusCode === 200 || response?.data) {
        setTableData((prevData) =>
          prevData.map((item) =>
            item.id === editRowId ? { ...item, ...response.data } : item
          )
        );
      }
      leaveListRefetch();
      reset();
    } catch (error) {
      toast.error("Update failed: " + (error.message || "Unknown error"));
    }

    setIsEditMode(false);
    setEditRowId(null);
  };

  // delete
  const [deleteLeave] = useDeleteLeaveMutation();
  const handleDelete = async (row) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="text-center py-4 px-4 d-flex flex-column justify-content-center">
          {/* Confirm Delete Heading */}
          <p className="fw-bold text-danger d-flex align-items-center justify-content-center gap-2 mb-0">
            <i className="bi bi-trash-fill fs-4"></i> Confirm Delete?
          </p>

          {/* Delete Warning Message */}
          <p className="text-muted d-flex align-items-center justify-content-center gap-2">
            <i className="bi bi-x-circle-fill text-danger fs-5"></i>
            Are you sure you want to remove <strong>{row.email}</strong> leave
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                  const formattedDate = moment(row.dt, "DD/MM/YYYY").format(
                    "YYYY-MM-DD"
                  );
                  await deleteLeave({
                    org: `${org}${
                      userDetail?.role === "branch"
                        ? `&branch=${userDetail?.branch}`
                        : userDetail?.role === "team"
                        ? `&branch=${userDetail?.branch}&team=${userDetail?.team}`
                        : ""
                    }`,
                    email: row.email,
                    dt: formattedDate,
                  }).unwrap();

                  // Remove from Table Data
                  setTableData((prevData) =>
                    prevData.filter((item) => item.id !== row.id)
                  );

                  // Show Success Toast with Deleted Data
                  toast.success(
                    <div className="text-center">
                      <p className=" mb-0">Leave Deleted Successfully!</p>
                    </div>
                  );
                  if (tableData.length === 1) {
                    setTimeout(() => {
                      window.location.reload();
                    }, 50);
                  }
                } catch (error) {
                  console.error("Error deleting leave request:", error);
                  toast.error(
                    "❌ Delete failed: " +
                      (error?.data?.error || "An error occurred.")
                  );
                }
              }}
            >
              Delete
            </button>
            <button
              className="btn btn-secondary btn-sm px-3"
              onClick={closeToast}
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        position: "top-center",
        toastClassName: "custom-toast",
        icon: false,
      }
    );
  };

  // ✅ Download Data List In Excel

  const handleDownloadExcel = () => {
    let selectedData = {};

    // Prepare selectedData based on user roles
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
        User: userDetail?.email,
      };
    }

    // Collect input field values
    selectedData["Selected Date Range"] =
      selectedDateRange[0] && selectedDateRange[1]
        ? `${selectedDateRange[0].format(
            "YYYY-MM-DD"
          )} to ${selectedDateRange[1].format("YYYY-MM-DD")}`
        : "Not Selected";

    selectedData["Leave Type"] = selectedValue;

    // 👉 First row ko define karne ke liye column headers set karo
    const headers = [
      "S.N",
      "Date",
      "Organization",
      "Branch",
      "Team",
      "Email",
      "Leave Type",
      "Hours",
      "Comment",
    ];

    // 👉 Data ko specified order me arrange karo
    const excelData = [
      headers,
      ...tableData?.map((item, index) => {
        const user = userData?.find((user) => user.email === item.email);
        return [
          index + 1, // S.N
          item.dt
            ? moment(item.dt, ["DD/MM/YYYY", "YYYY-MM-DD"]).format("DD-MM-YYYY")
            : "", // Date
          item?.org || org, // Organization
          user?.branch || item?.branch || userDetail?.branch, // Branch
          user?.team || item?.team || userDetail?.team, // Team
          item?.email, // Email
          item?.type, // Leave Type
          item?.hours ? `${item.hours} hrs` : "", // Hours
          item?.comment || "", // Comment
        ];
      }),
    ];

    // 👉 Excel file create karo
    const ws = XLSX.utils.aoa_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Leave Data");

    // 👉 File ko download karo
    XLSX.writeFile(wb, "Leave_Data.xlsx");
  };

  // ✅ Download Template In Excel
  const [isDownloading, setIsDownloading] = useState(false);
  const handleDownloadTemplate = () => {
    setIsDownloading(true);
    const data = [
      [
        "S.N",
        "Date",
        "Organization",
        "Branch",
        "Team",
        "Email",
        "Leave Type",
        "Comment",
        "Leave Hours",
      ],
    ];

    // ✅ Naya workbook create karna
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

    try {
      XLSX.writeFile(workbook, "Leave_Template.xlsx");
    } catch (error) {
      console.error("Error while downloading the file:", error);
    }

    setIsDownloading(false);
  };

  // ✅ Upload Data
  const [showChooseFile, setShowChooseFile] = useState(false);

  const [fileData, setFileData] = useState([]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const sheetData = XLSX.utils.sheet_to_json(
            workbook.Sheets[sheetName]
          );
          setFileData(sheetData); // ✅ State को update करें
        } catch (error) {
          console.error("Error parsing file:", error);
        }
      };

      reader.readAsArrayBuffer(file);
    }
  };

  const handleUpload = async () => {
    if (fileData.length === 0) {
      toast.error("No data to upload");
      return;
    }

    try {
      const existingDates = rows.map((row) => row.dt);

      const responses = await Promise.all(
        fileData.map(async (data) => {
          let query = {
            org: data.Organization || "",
            createdby: userDetail?.name?.trim() || "",
            type: data["Leave Type"]?.trim() || "", // ✅ Fix type value
            hours: parseFloat(data["Leave Hours"]) || 0, // ✅ Fix hours value
            comment: data.Comment || "",
            dt: data.Date
              ? new Date((data.Date - 25569) * 86400 * 1000)
                  .toISOString()
                  .split("T")[0]
              : "", // ✅ Fix date format
          };

          if (userDetail?.role === "org" || userDetail?.role === "root") {
            query = {
              ...query,
              branch: data.Branch || "",
              team: data.Team || "",
              email: data.Email || "",
            };
          } else if (userDetail?.role === "branch") {
            query = {
              ...query,
              branch: userDetail?.branch || "",
              team: data.Team || "",
              email: data.Email || "",
            };
          } else if (userDetail?.role === "team") {
            query = {
              ...query,
              branch: userDetail?.branch || "",
              team: userDetail?.team || "",
              email: data.Email || "",
            };
          } else if (userDetail?.role === "user") {
            query = {
              ...query,
              branch: userDetail?.branch || "",
              team: userDetail?.team || "",
              email: userDetail?.email || "",
            };
          }

          // ✅ Check for duplicate date
          if (
            existingDates.includes(
              moment(query.dt, ["YYYY-MM-DD"]).format("DD-MM-YYYY")
            )
          ) {
            console.error("Duplicate date detected:", query.dt);
            throw new Error(
              `Date ${moment(query.dt).format("DD-MM-YYYY")} Already Exist.`
            );
          }

          // ✅ Required fields validation
          if (
            !query.org ||
            !query.email ||
            !query.type ||
            !query.dt ||
            !query.hours ||
            !query.createdby
          ) {
            console.error("Missing Fields:", query);
            throw new Error("Mandatory fields are missing");
          }

          return await addleave(query);
        })
      );

      toast.success("Leave request uploaded successfully!");

      let successCount = 0;
      responses.forEach((response) => {
        if (response?.StatusCode === 200 || response?.data) {
          successCount++;
        }
      });

      if (successCount > 0) {
        setTableData(responses.map((res) => res.data).flat());
      }

      leaveListRefetch();
      setFileData([]);
    } catch (error) {
      console.error("Upload Error:", error);
      toast.error(error.message || "Failed to upload leave requests");
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>Employee Leave Requests</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* Upload Excel Button */}

              <div className="card-body new-card-body p-1">
                {/* Other code */}

                <div className="d-flex justify-content-end gap-3 position-absolute top-0 end-0 mt-1 me-1">
                  <div className="d-flex flex-column" style={{ width: "auto" }}>
                    {showChooseFile ? (
                      <>
                        <input
                          type="file"
                          className="form-control mb-2"
                          id="inputGroupFile04"
                          aria-describedby="inputGroupFileAddon04"
                          aria-label="Upload"
                          onChange={handleFileChange}
                        />
                        <button
                          className="btn btn-primary btn-sm px-4 d-flex align-items-center justify-content-center"
                          style={{ minWidth: "150px", height: "40px" }}
                          onClick={handleUpload}
                        >
                          <i className="bi bi-upload fs-5 me-2"></i> Upload
                        </button>
                      </>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm px-4 d-flex align-items-center justify-content-center"
                        style={{ minWidth: "150px", height: "40px" }}
                        onClick={() => setShowChooseFile(true)}
                      >
                        Upload Leave Details
                      </button>
                    )}
                  </div>

                  <button
                    className="btn btn-primary btn-sm px-4 d-flex align-items-center justify-content-center"
                    style={{ minWidth: "150px", height: "40px" }}
                    onClick={handleDownloadTemplate}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Downloading...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-download fs-5 me-2"></i> Download
                        Template
                      </>
                    )}
                  </button>
                </div>
                <form
                  onSubmit={handleSubmit(isEditMode ? handleUpdate : onSubmit)}
                >
                  {isBranchSelectVisible && (
                    <>
                      <div className="form-group row mb-1 ms-0">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                        >
                          Organization
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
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
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className={`form-select ${
                              errors.branch ? "is-invalid" : ""
                            }`}
                            value={selectedBranch}
                            id="select_branch"
                            {...register("branch", {
                              required: "This field is mandatory",
                              onChange: handleBranchChange,
                            })}
                            disabled={isEditMode}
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
                            <span className=" mandatory_color text-danger ps-1">
                              *
                            </span>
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
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className={`form-select ${
                              errors.team ? "is-invalid" : ""
                            }`}
                            id="select_team"
                            {...register("team", {
                              required: "This field is mandatory",
                              onChange: handleTeamChange,
                            })}
                            disabled={isEditMode}
                          >
                            <option value="">Select Team</option>
                            {teamlist
                              ?.filter(
                                (team) => team?.branch === selectedBranch
                              )
                              .map((team, i) => (
                                <option key={i} value={team?.team}>
                                  {team?.name}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>

                      {/* Upload Excel Button */}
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
                            <span className=" mandatory_color text-danger ps-1">
                              *
                            </span>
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

                      <div className="form-group row mb-1 ms-0">
                        <label
                          htmlFor="date"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                        >
                          User
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className={`form-select ${
                              errors.user ? "is-invalid" : ""
                            }`}
                            aria-label="Select User"
                            {...register("user", {
                              required: "This field is mandatory",
                            })}
                            disabled={isEditMode}
                          >
                            <option value="">Please Select User</option>
                            {userData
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
                    {/* From Date Label */}
                    <label
                      htmlFor="fromDate"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      Date
                      <span className=" mandatory_color text-danger ps-1">
                        *
                      </span>
                    </label>

                    <div className="col-sm-4">
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateRangePicker
                          localeText={{ start: "From Date", end: "To Date" }}
                          value={selectedDateRange}
                          onChange={(newValue) =>
                            setSelectedDateRange(newValue)
                          }
                          disabled={isEditMode}
                          format="DD/MM/YYYY"
                          renderInput={(startProps, endProps) => (
                            <div className="row w-100">
                              <div className="col-sm-6">
                                <TextField
                                  {...startProps}
                                  label="From Date"
                                  fullWidth
                                />
                              </div>

                              <label
                                htmlFor="toDate"
                                className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2 text-nowrap"
                              >
                                Date
                              </label>

                              <div className="col-sm-6">
                                <TextField
                                  {...endProps}
                                  label="To Date"
                                  fullWidth
                                />
                              </div>
                            </div>
                          )}
                        />
                      </LocalizationProvider>
                    </div>
                  </div>

                  {/* Leave Type and Hours section */}
                  <div className="form-group row mb-1 ms-0">
                    <label
                      htmlFor="leaveType"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      Leave Type{" "}
                      <span className=" mandatory_color text-danger ps-1">
                        *
                      </span>
                    </label>
                    <div className="col-sm-4">
                      <select
                        className="form-select"
                        value={selectedValue}
                        onChange={handleSelectChange}
                      >
                        <option value="">Select Leave</option>

                        {uniqueKeys.map((key) => (
                          <option key={key} value={key}>
                            {key}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label
                      htmlFor="hours"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      Hours
                      <span className=" mandatory_color text-danger ps-1">
                        *
                      </span>
                    </label>
                    <div className="col-sm-2">
                      <input
                        type="number"
                        // className="form-control"
                        className={`form-control ${
                          errors.user ? "is-invalid" : ""
                        }`}
                        readOnly
                        value={numValue}
                        // {...register("hours")}
                        {...register("hours", {
                          // required: "This field is mandatory",
                        })}
                        disabled={isEditMode}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3 ms-0">
                    <label
                      htmlFor="leaveType"
                      className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-2"
                    >
                      Comment
                      <span className=" mandatory_color text-danger ps-1">
                        *
                      </span>
                    </label>
                    <div className="col-sm-8">
                      <input
                        type="text"
                        {...register("comment", {
                          required: "This field is mandatory",
                        })}
                        placeholder="Enter Your Comment"
                        className={`form-control ${
                          errors.user ? "is-invalid" : ""
                        }`}
                      />
                    </div>
                    <div className="col-md-12 px-0 pb-0">
                      <p className="text-danger ">
                        <span className=" mandatory_color ps-1">*</span>
                        Mandatory fields
                      </p>
                    </div>
                  </div>
                  <div className="text-center ">
                    <button className="btn btn-primary" type="submit">
                      {isEditMode ? "Update" : "Submit"}
                    </button>
                  </div>
                </form>
                {/* Action Buttons and Header Section */}
                <div className="d-flex justify-content-end align-items-center mb-1">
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
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default ManageLeave;
