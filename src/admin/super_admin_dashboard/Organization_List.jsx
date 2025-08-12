import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { useGetAllOrgAdminListQuery } from "@/store/Api";
import Loader from "@/utils/loader/Loader";
import { DataGrid } from "@mui/x-data-grid";
import { getOrgUrl } from "@/store/Utils";
import { Tooltip } from "@mui/material";

function Organization_List() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data = [], isLoading } = useGetAllOrgAdminListQuery();
  const filteredData = data?.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.contact.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.3,
    },
    {
      field: "name",
      headerName: "Organization Name",
      headerClassName: "header_bg",
      flex: 1.9,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.name}
        </span>
      ),
    },
    {
      field: "contact",
      headerName: "Contact",
      headerClassName: "header_bg",
      flex: 3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.contact}
        </span>
      ),
    },
    {
      field: "address",
      headerName: "Address",
      headerClassName: "header_bg",
      flex: 3,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.address}
        </span>
      ),
    },
    {
      field: "licences",
      headerName: "Licences",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.licences}
        </span>
      ),
    },
    {
      field: "start",
      headerName: "Start Date",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.start}
        </span>
      ),
    },
    {
      field: "expire",
      headerName: "Expiry Date",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.expire}
        </span>
      ),
    },
    {
      field: "createdby",
      headerName: "Created By",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.createdby}
        </span>
      ),
    },
    {
      field: "createdDate",
      headerName: "Created Date",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.createdDate}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <span className={params.row.isDeleted ? "text-danger" : ""}>
          {params.row.status}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      headerClassName: "header_bg",
      flex: 1.2,
      renderCell: (params) => (
        <div className="d-flex list-btn mt-3">
          <Tooltip title="Update">
            <NavLink
              to={`/dashboard/update/organization/${params.row.org}`}
              className="btn btn-sm btn-primary me-2"
            >
              <i className="bi bi-pencil-square"></i>
            </NavLink>
          </Tooltip>
          <Tooltip title="View">
            <button
              className="btn btn-sm btn-success"
              onClick={() => (window.location.href = params.row.url)}
            >
              <i className="bi bi-eye"></i>
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];

  const rows = filteredData?.map((item, index) => ({
    id: index + 1,
    name: item.name,
    contact: `${item.contact}, ${item.email}, ${item.phone}`,
    address: `${item.address}, ${item.city}, ${item.state}, ${item.country} - ${item.pincode}`,
    licences: item.licences,
    start: new Date(item.start).toLocaleDateString(),
    expire: new Date(item.expire).toLocaleDateString(),
    createdby: item.createdby,
    createdDate: new Date(item.ts).toLocaleDateString(),
    status: item.deleted ? "Inactive" : "Active",
    isDeleted: item.deleted,
    org: item.org,
    url: getOrgUrl(item.org),
  }));

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pagetitle d-flex justify-content-between">
        <h1>
          <span>Organization List</span>
          <NavLink to="/dashboard/create/organization">
            <button className="btn btn-sm btn-primary ms-3">
              Add Organization
            </button>
          </NavLink>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            {/* <div className="card"> */}
            <div className="card-body">
              <DataGrid
                rows={rows}
                columns={columns}
                pageSize={10}
                rowsPerPageOptions={[10]}
                disableSelectionOnClick
                autoHeight
                sx={{
                  border: 0,
                  minWidth: "100% !important",
                }}
              />
            </div>
            {/* </div> */}
          </div>
        </div>
      </section>
    </>
  );
}

export default Organization_List;
