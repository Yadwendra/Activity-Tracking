import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useCreateDatabaseMutation, useDabaseListQuery } from "../../store/Api";
import { toast } from "react-toastify";
import Loader from "../../utils/loader/Loader";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";

function DatabaseList() {
  const { data, isLoading } = useDabaseListQuery();
  const [createDatabase] = useCreateDatabaseMutation();

  // create database

  // async function handleDatabase(org) {
  //   const userConfirmed = window.confirm(
  //     "Are you sure you want to create the database?"
  //   );

  //   if (!userConfirmed) {
  //     toast.info("Database creation canceled.");
  //     return;
  //   }

  //   try {
  //     await createDatabase({ org }).unwrap();
  //     toast.success("Database Created Successfully!");
  //   } catch (error) {
  //     console.error("Error creating database:", error);
  //     toast.error("Database Already Exist !");
  //   }
  // }

  // Filter data based on search query

  const handleDatabase = async (org) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="text-center py-5 px-4 d-flex flex-column justify-content-center">
          {/* Confirm Database Creation Heading */}
          <p className="fw-bold text-primary d-flex align-items-center justify-content-center gap-2 mb-0">
            <i className="bi bi-database-fill fs-4"></i> Confirm Database
            Creation?
          </p>

          {/* Warning Message */}
          <p className="text-muted d-flex align-items-center justify-content-center gap-2">
            <i className="bi bi-exclamation-circle-fill text-warning fs-5"></i>
            Are you sure you want to create a database for{" "}
            <strong>{org}</strong>?
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Create Button */}
            <button
              className="btn btn-primary btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                  await createDatabase({ org }).unwrap();
                  toast.success("Database Created Successfully!");
                } catch (error) {
                  console.error("Error creating database:", error);
                  toast.error("Database Already Exist !");
                }
              }}
            >
              Create
            </button>

            {/* Cancel Button */}
            <button
              className="btn btn-secondary btn-sm px-3"
              onClick={() => {
                closeToast();
                toast.info("Database creation canceled.");
              }}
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

  // Define columns for DataGrid
  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5, headerClassName: "header_bg" },
    {
      field: "orgname",
      headerName: "Company Name",
      flex: 1.2,
      headerClassName: "header_bg",
    },
    {
      field: "org",
      headerName: "Database",
      flex: 1.2,
      headerClassName: "header_bg",
    },
    {
      field: "host",
      headerName: "Host",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "port",
      headerName: "Port no.",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "createdby",
      headerName: "CreatedBy",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (params.row.deleted ? "Inactive" : "Active"),
    },
    {
      field: "actions",
      headerName: "Action",
      flex: 1,
      headerClassName: "header_bg",
      sortable: false,
      renderCell: (params) => (
        <div className="d-flex justify-content-center list-btn mt-3">
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/update/database/${params.row.org}`}
              className="btn btn-sm btn-primary me-2"
            >
              <i className="bi bi-pencil-square"></i>
            </NavLink>
          </Tooltip>

          {params.row.dbping ? (
            <Tooltip title="Created Database">
              <button className="btn btn-sm btn-success">
                Created Database
              </button>
            </Tooltip>
          ) : (
            <Tooltip title="Create Database">
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDatabase(params.row?.org)}
              >
                {isLoading ? "Loading..." : "Create Database"}
              </button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  const rows = data
    ? data.map((item, index) => ({
        id: index + 1,
        ...item,
      }))
    : [];

  if (isLoading) {
    return <Loader />;
  }
  return (
    <>
      <div className="pagetitle d-flex justify-content-between">
        <h1>
          <span>Database List</span>
          <NavLink to="/dashboard/add/database">
            <button className="btn btn-sm btn-primary ms-3">
              Add Database
            </button>
          </NavLink>
        </h1>
      </div>
      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="">
              <div className="card-body p-0">
                <DataGrid
                  rows={rows}
                  columns={columns}
                  pageSize={10}
                  rowsPerPageOptions={[10]}
                  autoHeight
                  disableSelectionOnClick
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default DatabaseList;
