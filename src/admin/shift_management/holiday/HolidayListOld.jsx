import { DataGrid } from "@mui/x-data-grid";
import { NavLink } from "react-router-dom";
import { Box, Tooltip } from "@mui/material";
import {
  useDeleteholidayMutation,
  useGetAllUserQuery,
  useListHolidayQuery,
} from "../../../store/Api";
import Loader from "@/utils/loader/Loader";
import { getUserDetails, getSubdomain } from "../../../store/Utils";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const HolidayList = () => {
  const [holidayData, setHolidayData] = useState([]);
  const userDetails = getUserDetails();
  const domain = getSubdomain();

  const { data: holidays } = useListHolidayQuery(domain);

  useEffect(() => {
    if (holidays) {
      setHolidayData(holidays);
    }
  }, [holidays]);

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5 },
    { field: "name", headerName: "Calendar Name", flex: 1 },
    { field: "yearname", headerName: "Year", flex: 1 },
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
              to={`/dashboard/update/holiday/${params.row?.name}`}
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

  const uniqueNames = new Set();
  const rows = holidayData.flatMap(
    (holiday, index) =>
      holiday.dates
        .map((dateItem) => {
          if (uniqueNames.has(holiday.name)) return null; // Skip duplicates
          uniqueNames.add(holiday.name);
          return {
            id: holiday.id || index + 1,
            name: holiday.name || "N/A",
            holidaydate: dateItem.date || "N/A",
            holidayname: dateItem.name || "N/A",
            yearname: holiday.year || "N/A",
          };
        })
        .filter(Boolean) // Remove null values
  );

   const { data: userlist } = useGetAllUserQuery(
      `org=${domain}${
        userDetails?.role === "branch"
          ? `&branch=${userDetails?.branch}`
          : userDetails?.role === "team"
          ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
          : ""
      }`
    );

  const [deleteholiday] = useDeleteholidayMutation();
  const handleDelete = async (row) => {

      const holidayFilter = userlist?.filter((item) => item.holiday === row.name);
    
        // Check if shift is assigned
        const isholidayAssigned = holidayFilter?.length > 0;
    
        if (isholidayAssigned) {
          return toast.error(
            `Cannot delete ${row.name} because a Calendar name is assigned to user.`
          );
        }
    toast.warn(
      ({ closeToast }) => (
        <div>
          <p className="fw-bold text-danger d-flex align-items-center justify-content-center gap-2 mb-0">
            <i className="bi bi-trash-fill fs-4"></i> Confirm Delete?
          </p>
          <p className="text-muted d-flex align-items-center justify-content-center gap-2">
            <i className="bi bi-x-circle-fill text-danger fs-5"></i>
            Are you sure you want to remove <strong>{row.name}</strong> Calendar
          </p>

          <div className="d-flex justify-content-center gap-2 mt-3">
            <button
              className="btn btn-danger btn-sm"
              onClick={async () => {
                closeToast(); // Close the toast after clicking
                try {
                  if (!domain || !row.name || !row.yearname) {
                    return toast.error(
                      "Organization, name, and year are required!"
                    );
                  }

                  const response = await deleteholiday({
                    name: row.name,
                    year: row.yearname,
                    org: domain,
                  });

                  if (response?.data === null || response?.data) {
                    toast.success(" Holiday successfully deleted!");
                    setHolidayData((prev) =>
                      prev.filter(
                        (h) =>
                          h.name !== row.name || h.yearname !== row.yearname
                      )
                    );

                    setTimeout(() => {
                      if (holidayData.length - 1 < 1) {
                        window.location.reload();
                      }
                    }, 1000);
                  } else {
                    toast.error("❌ Delete failed: Unexpected response.");
                  }
                } catch (error) {
                  console.error("Error deleting holiday:", error);
                  toast.error(" An error occurred while deleting.");
                }
              }}
            >
              Delete
            </button>
            <button className="btn btn-secondary btn-sm" onClick={closeToast}>
              Cancel
            </button>
          </div>
        </div>
      ),
      { autoClose: false, position: "top-center", toastClassName: "custom-toast", icon: false } // Centers the toast
    );
  };

  return (
    <>
      <div className="pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          <span>Holiday Calendar List</span>

          <NavLink to="/dashboard/create/holiday">
            <button className="btn btn-sm btn-primary ms-3">Add Holiday</button>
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

export default HolidayList;
