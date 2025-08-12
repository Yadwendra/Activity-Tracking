import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { useGetAllBranchListQuery } from "@/store/Api";
import Loader from "@/utils/loader/Loader";
import { toast } from "react-toastify";
import { getSubdomain } from "@/store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Tooltip } from "@mui/material";
import { useDeleteBranchMutation } from "../../store/Api";

function BranchList() {
  const [searchQuery, setSearchQuery] = useState("");
  const domain = getSubdomain();
  const { data, isLoading, refetch } = useGetAllBranchListQuery(
    `org=${domain}`
  );
  const [deleteBranch] = useDeleteBranchMutation();

  useEffect(() => {
    refetch();
  }, [refetch]);

  // const handleDelete = async (item) => {
  //   if (
  //     window.confirm("Are you sure you want to Permanent delete this branch?")
  //   ) {
  //     try {
  //       await deleteBranch({ org: domain, branch: item.branch }).unwrap();
  //       toast.success("Branch deleted successfully!");
  //     } catch (error) {
  //       console.error("Failed to delete branch:", error);
  //       toast.error("Failed to delete Branch !! Teams found for this Branch.");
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
            Are you sure you want to delete branch <strong>{item.name}</strong>?
          </p>
  
          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Delete Button */}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast(); // Close the popup
                try {
                  await deleteBranch({ org: domain, branch: item.branch }).unwrap();
                  toast.success("Branch deleted successfully!");
  
                  // Refetch data to update the list after deletion
                  refetch();
                } catch (error) {
                  console.error("Failed to delete branch:", error);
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
  


  const filteredData = (data || []).filter(
    (item) =>
      item.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      field: "id",
      headerClassName: "header_bg",
      headerName: "S.N",
      flex: 0.5,
    },

    {
      field: "name",
      headerName: "Branch Name",
      flex: 2,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.name}
        </span>
      ),
    },
    {
      field: "address",
      headerName: "Address",
      flex: 4,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.address}
        </span>
      ),
    },
    {
      field: "date",
      headerName: "Date",
      flex: 1.5,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.date}
        </span>
      ),
    },
    {
      field: "createdby",
      headerName: "Created By",
      flex: 2,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.createdby}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.status}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <Box className="d-flex justify-content-center align-items-center list-btn mt-3">
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/update/branch/${params.row.branch}`}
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
        </Box>
      ),
    },
  ];

  const rows = useMemo(() => {
    return (filteredData || []).map((item, index) => ({
      id: index + 1,
      branch: item.branch,
      name: item.name,
      address: `${item.address}, ${item.city}, ${item.state}, ${item.country} - ${item.pincode}`,
      city: item.city,
      state: item.state,
      country: item.country,
      pincode: item.pincode,
      createdby: item.createdby,
      date: new Intl.DateTimeFormat("en-GB").format(new Date(item.ts)),
      status: item.deleted ? "Inactive" : "Active",
      isDeleted: item.deleted,
    }));
  }, [filteredData]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          <span>Branch List</span>

          <NavLink to="/dashboard/create/branch">
            <button className="btn btn-sm btn-primary ms-3">Add Branch</button>
          </NavLink>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="">
              <div className="card-body">
                <DataGrid
                  rows={rows}
                  columns={columns}
                  pageSize={20}
                  pagination
                  autoHeight
                  sx={{
                    border: 0,
                    minWidth: "100%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default BranchList;
