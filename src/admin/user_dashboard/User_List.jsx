import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useGetAllUserQuery } from "@/store/Api";
import Loader from "@/utils/loader/Loader";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "@/store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import { Modal, Box, Typography, Tooltip } from "@mui/material";
import { FaInfoCircle } from "react-icons/fa";
import { PiArrowFatRightFill } from "react-icons/pi";
import { useDeleteUserListMutation } from "../../store/Api";
import { FaInfo } from "react-icons/fa";

export default function User_List() {
  const style = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "100%",
    minWidth: "900px",
    maxWidth: "1200px",
    maxHeight: "80vh",
    bgcolor: "#ffffff",
    borderRadius: "1px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    padding: "24px",
    boxSizing: "border-box",
    overflowY: "auto",
    zIndex: 1000,
    transition: "all 0.3s ease",
  };
  const userDetails = getUserDetails();
  const domain = getSubdomain();

  const { data, isLoading, refetch } = useGetAllUserQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`
  );

  const [deleteUserList] = useDeleteUserListMutation();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const [open, setOpen] = useState(false);
  const [winPilocyStatus, setWinPolicyStatus] = useState();

  const handleOpen = (item) => {
    setWinPolicyStatus(item);
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  // const handleDelete = async (item) => {
  //   if (
  //     window.confirm("Are you sure you want to  Permanent delete this User?")
  //   ) {
  //     try {
  //       await deleteUserList(
  //         `org=${domain}${
  //           userDetails?.role === "branch"
  //             ? `&branch=${userDetails?.branch}`
  //             : userDetails?.role === "team"
  //             ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
  //             : ""
  //         }&email=${item?.email}`
  //       ).unwrap();
  //       toast.success("User Deleted Successfully!");
  //       refetch();
  //     } catch (error) {
  //       console.error("Error deleting user:", error);
  //       toast.error("Failed to delete user. Please try again.");
  //     }
  //   }
  // };

  //------------install apps------------------------
 
  const handleDelete = async (item) => {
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
            Are you sure you want to delete user <strong>{item?.name}</strong>?
          </p>
  
          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Delete Button */}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast(); // Close the popup
                try {
                  const params = `org=${domain}${
                    userDetails?.role === "branch"
                      ? `&branch=${userDetails?.branch}`
                      : userDetails?.role === "team"
                      ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
                      : ""
                  }&email=${item?.email}`;
  
                  await deleteUserList(params).unwrap();
                  toast.success("✅ User deleted successfully!");
  
                  // Refetch data to update the list after deletion
                  refetch();
                } catch (error) {
                  console.error("Failed to delete user:", error);
                  toast.error(
                    "❌ Delete failed: " +
                      (error?.data?.error || "An error occurred.")
                  );
                }
              }}
            >
              Delete
            </button>
  
            {/* Cancel Button */}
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
  
 
  const [open2, setOpen2] = useState(false);

  const handleOpen2 = (item) => {
    setWinPolicyStatus(item);
    setOpen2(true);
  };
  const handleClose2 = () => setOpen2(false);

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.2,
    },
    {
      field: "name",
      headerName: "User Name",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.name}
        </span>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      headerClassName: "header_bg",
      flex: 1.5,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.email}
        </span>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      headerClassName: "header_bg",
      flex: 0.5,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.role}
        </span>
      ),
    },
    {
      field: "teamname",
      headerName: "Team Name",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.teamname}
        </span>
      ),
    },
    {
      field: "branchname",
      headerName: "Branch Name",
      headerClassName: "header_bg",
      flex: 1.1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.branchname}
        </span>
      ),
    },
    {
      field: "shift",
      headerName: "Shift Name",
      headerClassName: "header_bg",
      flex: 0.7,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.shift}
        </span>
      ),
    },
    {
      field: "holiday",
      headerName: "Calendar Name",
      headerClassName: "header_bg",
      flex: 0.7,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.holiday}
        </span>
      ),
    },
    {
      field: "clientsetup",
      headerName: "Client Installed",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.clientsetup}
        </span>
      ),
    },
    {
      field: "clientsetupdate",
      headerName: "Activated On",
      headerClassName: "header_bg",
      flex: 0.3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.clientsetupdate}
        </span>
      ),
    },
    {
      field: "clientserialnumber",
      headerName: "Serial No",
      headerClassName: "header_bg",
      flex: 0.5,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.clientserialnumber}
        </span>
      ),
    },
    {
      field: "winpolicy",
      headerName: "Winpolicy",
      headerClassName: "header_bg",
      flex: 0.5,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.winpolicy}
        </span>
      ),
    },

    {
      field: "status",
      headerName: "Status",
      headerClassName: "header_bg",
      flex: 0.7,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.status}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      headerClassName: "header_bg ",
      flex: 1.4,

      renderCell: (params) => {
        return (
          <div className="d-flex justify-content-center list-btn mt-3">
            <Tooltip title="Update">
              <NavLink
                to={`/dashboard/update/user/${params.row?.email}`}
                className="btn btn-sm btn-primary me-2"
              >
                <i className="bi bi-pencil-square"></i>
              </NavLink>
            </Tooltip>
            <Tooltip title="Delete">
              <button
                className="btn btn-sm btn-danger me-2"
                onClick={() => handleDelete(params.row)}
              >
                <i className="bi bi-trash"></i>
              </button>
            </Tooltip>
            <Tooltip title="View Policy">
              <button
                className="btn btn-sm btn-secondary me-2"
                onClick={() => handleOpen(params.row)}
              >
                <FaInfoCircle />
              </button>
            </Tooltip>

            {/*------------------Installed-----------------*/}

            <Tooltip title="View Installed application">
              <button
                className="btn btn-sm btn-success"
                onClick={() => handleOpen2(params.row)}
              >
                <FaInfo />
              </button>
            </Tooltip>
          </div>
        );
      },
    },
  ];
  const rows = data
    ?.filter((item) => {
      return (
        item.name?.toLowerCase(),
        item.teamname?.toLowerCase(),
        item.branchname?.toLowerCase(),
        item.email?.toLowerCase(),
        item.role?.toLowerCase()
      );
    })
    
    .map((item, index) => ({
      id: index + 1,
      name: item.name,
      email: item.email,
      role: item.role,
      teamname: item.teamname || "N A",
      branchname: item.branchname || "N A",
      shift:item?.shift,
      holiday:item?.holiday,
      clientsetup: item.clientsetup ? "Yes" : "No",
      clientsetupdate: item.clientsetupdate
        ? new Date(item.clientsetupdate).toLocaleDateString()
        : "N/A",
      clientserialnumber: item.clientserialnumber || "N A",
      winpolicy: item?.winpolicyname || "N A",
      winpolicystatus: item?.winpolicystatus,
      createdby: item?.createdby,
      ts: new Date(item.ts).toLocaleDateString(),
      status: item.deleted ? "Inactive" : "Active",
      isDeleted: item.deleted,
      installedapps: item.installedapps,
    }));

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="mt-3 pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          <span>User List</span>
          <NavLink to="/dashboard/create/user">
            <button className="btn btn-sm btn-primary ms-3">Add User</button>
          </NavLink>
        </h1>
      </div>

      <Paper elevation={3}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSize={20}
          rowsPerPageOptions={[20]}
          disableSelectionOnClick
          autoHeight
          sx={{
            border: 0,
            minWidth: "100%",
          }}
        />
      </Paper>

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <div className="mx-3">
            <h6 className="mb-4 text-center fw-bolder">
              SECURITY POLICY STATUS
            </h6>
            {/* User Info */}
            <div className="mb-4 mx-3">
              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  User Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.name}
                </span>
              </div>
              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Role
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.role}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Team Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.teamname}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Branch Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {" "}
                  {winPilocyStatus?.branchname}{" "}
                </span>
              </div>
            </div>

            {/* Separator */}
            <hr className="border-muted" />

            <div className="mx-3">
              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Client Set-up
                </span>{" "}
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.clientsetup}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Client Serial No
                </span>{" "}
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.clientserialnumber}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Applied Policy
                </span>{" "}
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.winpolicy}
                </span>
              </div>
            </div>
            <hr className="border-muted" />

            <div className="">
              {winPilocyStatus?.winpolicystatus ? (
                winPilocyStatus.winpolicystatus
                  ?.split("\n")
                  ?.map((line, index) => (
                    <Typography
                      key={index}
                      id="modal-modal-description"
                      className="text-body text-muted mb-2"
                      sx={{
                        lineHeight: "1.6",
                        fontSize: "0.9rem",
                        wordBreak: "break-word",
                      }}
                    >
                      {line?.trim() && <PiArrowFatRightFill className="mx-3" />}
                      {line}
                    </Typography>
                  ))
              ) : (
                <Typography className="text-center">
                  No policy log found !{" "}
                </Typography>
              )}
            </div>
          </div>
        </Box>
      </Modal>

      {/* ------installation application-------------*/}
      <Modal
        open={open2}
        onClose={handleClose2}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box className="application-modal">
          <div className="application-modal-content">
            <h6 className="text-center text-uppercase fw-bolder">
              Application Installed Status
            </h6>

            <div className="mb-4 mx-3">
              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  User Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.name}
                </span>
              </div>
              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Team Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.teamname}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Branch Name
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.branchname}
                </span>
              </div>

              <div id="modal-modal-title" className="d-flex align-items-center">
                <span className="text-secondary" style={{ width: "140px" }}>
                  Machine No
                </span>
                <span>:</span>
                <span className="fs-6 text-primary mx-4">
                  {winPilocyStatus?.clientserialnumber}
                </span>
              </div>
            </div>

            <div>
              {rows &&
                rows?.length > 0 &&
                rows
                  .filter((row) => row?.email === winPilocyStatus?.email)
                  .map((userRow, idx) => (
                    <div key={idx}>
                      {userRow?.installedapps &&
                      userRow?.installedapps?.trim() !== "" ? (
                        <>
                          <hr className="hrlinewith" />
                          <table className="install-application">
                            <tbody>
                              {userRow?.installedapps
                                ?.split("\n")
                                ?.filter((line) => line?.trim() !== "")
                                ?.map((line, index) => {
                                  const columns = line?.split(/\s{2,}/);
                                  return (
                                    <tr
                                      key={index}
                                      className="modaltr text-body text-muted"
                                    >
                                      <td>{columns[0] || ""}</td>
                                      <td>{columns[1] || ""}</td>
                                      <td>{columns[2] || ""}</td>
                                      <td>{columns[3] || ""}</td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </>
                      ) : (
                        <div>
                          <hr className="hrlinewith" />
                          <p className="text-center text-muted">
                            Application not installed.
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
            </div>
          </div>
        </Box>
      </Modal>
    </>
  );
}
