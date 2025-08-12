import { DataGrid } from "@mui/x-data-grid";
import { NavLink } from "react-router-dom";
import { Box, Tooltip } from "@mui/material";
import { toast } from "react-toastify";
import {
  useListShiftQuery,
  useDeleteshiftMutation,
  useGetAllUserQuery,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { useState, useEffect } from "react";

const ShiftManagementList = () => {
  const userDetails = getUserDetails();
  const domain = getSubdomain();

  const { data: shiftlist } = useListShiftQuery(domain);

  // Sample data for shifts

  const formatTime = (microseconds) => {
    if (!microseconds) return "N/A";

    const date = new Date(microseconds / 1000); // Convert microseconds to milliseconds
    let hours = date.getUTCHours();
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");

    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert to 12-hour format, replace 0 with 12

    return `${hours}:${minutes} ${ampm}`;
  };

  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (shiftlist) {
      setRows(
        shiftlist.map((shift, index) => ({
          id: index + 1,
          name: shift.name,
          officeStart: formatTime(shift.officestart?.Microseconds),
          officeEnd: formatTime(shift.officeend?.Microseconds),
        }))
      );
    }
  }, [shiftlist]);


  // Columns for the DataGrid
  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5 },
    { field: "name", headerName: "Shift Name", flex: 1 },
    { field: "officeStart", headerName: "Office Start", flex: 1 },
    { field: "officeEnd", headerName: "Office End", flex: 1 },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <Box className="d-flex align-items-center list-btn mt-3">
          {/* Update Button */}
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/shift/update/${params.row.name}`}
              className="btn btn-sm btn-primary me-2"
            >
              <i className="bi bi-pencil-square"></i>
            </NavLink>
          </Tooltip>

          {/* Delete Button */}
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

  const { data: userlist } = useGetAllUserQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`
  );

  // delete 

  const [deleteshift] = useDeleteshiftMutation();

  const handleDelete = async (row) => {
    const encodedName = encodeURIComponent(row.name); // URL-encode the name
    const shiftFilter = userlist?.filter((item) => item.shift === row.name);


    // Check if shift is assigned
    const isShiftAssigned = shiftFilter?.length > 0;

    if (isShiftAssigned) {
      return toast.error(
        `Cannot delete ${row.name} because a shift is assigned to user.`
      );
    }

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
            Are you sure you want to remove <strong>{row.name}</strong>{" "}
            Calendar?
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                  if (!domain || !encodedName) {
                    return toast.error(
                      "Organization, name, and year are required!"
                    );
                  }

                  const response = await deleteshift({
                    name: encodedName,
                    org: domain,
                  });

                  if (response?.data === null || response?.data) {
                    toast.success(`${row.name} successfully deleted!`);
                    setRows((prevRows) =>
                      prevRows.filter((shift) => shift.id !== row.id)
                    );

                    setTimeout(() => {
                      if (rows.length < 1) {
                        window.location.reload();
                      }
                    }, 1000);
                  } else {
                    toast.error("❌ Delete failed: Unexpected response.");
                  }
                } catch (error) {
                  console.error("Error deleting shift:", error);
                  toast.error("An error occurred while deleting.");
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
        icon: false, // Default warning icon removed
      }
    );
  };

  return (
    <>
      <div className="pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          <span>Shift List</span>

          <NavLink to="/dashboard/shift/create">
            <button className="btn btn-sm btn-primary ms-3">Add Shift</button>
          </NavLink>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card-body">
              <DataGrid
                rows={rows}
                columns={columns}
                pageSize={5}
                rowsPerPageOptions={[5, 10, 20]}
                autoHeight
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ShiftManagementList;
