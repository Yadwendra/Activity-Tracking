import React, { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { NavLink } from "react-router-dom";
import { Tooltip } from "@mui/material";
import { useGetAllTeamListQuery } from "@/store/Api";
import { getSubdomain, getUserDetails } from "@/store/Utils";
import { toast } from "react-toastify";
import Loader from "@/utils/loader/Loader";
import { useDeleteTeamMutation } from "../../store/Api";

const TeamList = () => {
  const [pageSize, setPageSize] = useState(20);
  const domain = getSubdomain();
  const userDetails = getUserDetails();


  const { data, isLoading, refetch } = useGetAllTeamListQuery(
    `org=${domain}${userDetails?.role === 'branch' ? `&branch=${userDetails?.branch}` : ''}`
  );

  const [deleteTeam] = useDeleteTeamMutation()

  useEffect(() => {
    refetch();
  }, [refetch]);

  // const handleDelete = async (item) => {
  //   if (window.confirm("Are you sure you want to Permanent delete this team?")) {
  //     try {
  //       await deleteTeam(`org=${domain}${userDetails?.role === 'branch' ? `&branch=${userDetails?.branch}` : ''}&team=${item.team}`).unwrap();
  //       toast.success("Team deleted successfully!");
  //     } catch (error) {
  //       console.error("Failed to delete team:", error);
  //       toast.error("Failed to delete team !! Users found for this Team.");
  //     }
  //   }
  // };

  const handleDelete = (item) => {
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
            Are you sure you want to delete team <strong>{item.name}</strong>?
          </p>
  
          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Delete Button */}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast(); // Close the popup
                try {
                  await deleteTeam(
                    `org=${domain}${userDetails?.role === 'branch' ? `&branch=${userDetails?.branch}` : ''}&team=${item.team}`
                  ).unwrap();
                  toast.success("Team deleted successfully!");
                  refetch(); // Refetch data to update the list after deletion
                } catch (error) {
                  console.error("Failed to delete team:", error);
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
        autoClose: false, // Popup will stay until action is taken
        position: "top-center", // Popup position
        toastClassName: "custom-toast", // Custom CSS class for styling
        icon: false, // Disable default icon
      }
    );
  };
  


  const columns = [
    {
      field: "id",
      headerClassName: "header_bg",
      headerName: "S.N",
      flex: 0.1
    },
    {
      field: "name",
      headerClassName: "header_bg",
      headerName: "Team Name",
      flex: 1.3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.name}
        </span>
      ),
    },
    {
      field: "branchname",
      headerClassName: "header_bg",
      headerName: "Branch Name",
      flex: 1.3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.branchname}
        </span>
      ),
    },
    {
      field: "ts",
      headerClassName: "header_bg",
      headerName: "Date",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.ts}
        </span>
      ),
    },
    {
      field: "createdby",
      headerClassName: "header_bg",
      headerName: "Created By",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.createdby}
        </span>
      ),
    },
    {
      field: "status",
      headerClassName: "header_bg",
      headerName: "Status",
      flex: 0.5,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.isDeleted ? "Inactive" : "Active"}
        </span>
      ),
    },
    {
      field: "actions",
      headerClassName: "header_bg",
      headerName: "Actions",
      flex: 0.5,
      sortable: false,
      renderCell: (params) => (
        <div className="d-flex justify-content-center align-items-center list-btn mt-3">
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/update/team/${params.row.team}`}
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

  const filteredRows = (data || [])
    .filter((item) =>
      item.name.toLowerCase()
    )

    
    .map((item, index) => ({
      id: index + 1,
      name: item.name || "N/A",
      team: item.team || "N/A",  //change team name
      branchname: item.branchname || "N/A",   //change barnch name
      workinghours: item.workinghours || "N/A",
      ts: item.ts
        ? new Intl.DateTimeFormat("en-GB").format(new Date(item.ts))
        : "N/A",
      createdby: item.createdby || "N/A",
      deleted: item.deleted,
      isDeleted: item.deleted,
    }));

  if (isLoading) <Loader />

  return (
    <>

      <div className="pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          <span>Team List</span>
          <NavLink to="/dashboard/create/team">
            {/* Add Team */}
            <button className="btn btn-sm btn-primary ms-3">Add Team</button>
          </NavLink>
        </h1>
      </div>
      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            {/* <div className=""> */}
            <div className="card-body">
              <DataGrid
                rows={filteredRows}
                columns={columns}
                pageSize={pageSize}
                onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
                rowsPerPageOptions={[20, 50, 100]}
                disableRowSelectionOnClick
                autoHeight
                sx={{
                  border: 0,
                  minWidth: "100%",
                }}
              />
            </div>
            {/* </div> */}
          </div>
        </div>
      </section>
    </>
  );
};

export default TeamList;










