import { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { NavLink } from "react-router-dom";
import {
  useDeleteRootUserMutation,
  useRootListUserQuery,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { toast } from "react-toastify";
import { Tooltip } from "@mui/material";

function OrganizationUserList() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading } = useRootListUserQuery();

  const [deleteRootUser] = useDeleteRootUserMutation();

  // const handleDelete = async (item) => {

  //   if (
  //     window.confirm(
  //       "Are you sure you want to Permanent delete this root user ?"
  //     )
  //   ) {
  //     try {
  //       await deleteRootUser(item?.email).unwrap();
  //       toast.success("Root user deleted successfully!");
  //     } catch (error) {
  //       console.error("Failed to delete root user:", error);
  //       toast.error("Failed to delete root user. Please try again.");
  //     }
  //   }
  // };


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
            Are you sure you want to delete root user <strong>{item?.name}</strong>?
          </p>
  
          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Delete Button */}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast(); // Close the popup
                try {
                  await deleteRootUser(item?.email).unwrap();
                  toast.success("Root user deleted successfully!");
  
                  // Success ke baad data ko refresh karne ke liye
                  window.location.reload();
                } catch (error) {
                  console.error("Failed to delete root user:", error);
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
  

  const filteredData = data?.filter(
    (item) =>
      item?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item?.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const rows = filteredData?.map((item, index) => ({
    id: index + 1,
    name: item?.name,
    email: item?.email,
    date: new Date(item.ts).toLocaleDateString(),
    createdBy: item?.createdby,
    status: item.deleted ? "Inactive" : "Active",
    isDeleted: item.deleted,
  }));

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.4, headerClassName: "header_bg" },
    {
      field: "name",
      headerName: "User Name",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.name}
        </span>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.email}
        </span>
      ),
    },
    {
      field: "date",
      headerName: "Date",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.date}
        </span>
      ),
    },
    {
      field: "createdBy",
      headerName: "Created by",
      flex: 0.7,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.createdBy}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      flex: 0.6,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.status}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Action",
      flex: 0.4,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <div className="d-flex justify-content-center list-btn mt-3">
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/update/organization/user/${params.row.name}`}
              className="btn btn-sm btn-primary me-2"
            >
              <i className="bi bi-pencil-square"></i>
            </NavLink>
          </Tooltip>
          <Tooltip title="Delete">
            <button
              className="btn btn-sm btn-danger"
              onClick={() => handleDelete(params.row)}
            >
              <i className="bi bi-trash"></i>
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pagetitle d-flex justify-content-between">
        <h1>
          <span>Organization User List</span>
          <NavLink to="/dashboard/create/organization/user">
            <button className="btn btn-sm btn-primary ms-3">
              Add Organization User
            </button>
          </NavLink>
        </h1>
      </div>

      <div style={{ height: 600, width: "100%" }}>
        <DataGrid
          rows={rows || []}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          disableSelectionOnClick
          autoHeight
        />
      </div>
    </>
  );
}

export default OrganizationUserList;
