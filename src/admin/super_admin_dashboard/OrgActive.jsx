import { useState } from "react";

import { useGetAllOrgAdminListQuery } from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { DataGrid } from "@mui/x-data-grid"; // Import DataGrid
import * as XLSX from "xlsx";

const OrgActive = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [filterStatus, setFilterStatus] = useState("active");
  const [showDateInputs, setShowDateInputs] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data = [], isLoading } = useGetAllOrgAdminListQuery();

  const handleFilterChange = (e) => {
    const value = e.target.value;
    setFilterStatus(value);

    if (value === "monthsduration") {
      setShowDateInputs(true);
    } else {
      setShowDateInputs(false);
    }
  };

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const filteredData = data?.filter((item) => {
    let isMatchingStatus = false;

    if (filterStatus === "active") {
      isMatchingStatus = item.deleted === false;
    } else if (filterStatus === "expired") {
      isMatchingStatus = item.deleted === true;
    } else if (filterStatus === "monthsduration") {
      isMatchingStatus = item.deleted === false;
    }

    const isMatchingStartDate =
      startDate === "" || new Date(item.expire) >= new Date(startDate);
    const isMatchingEndDate =
      endDate === "" || new Date(item.expire) <= new Date(endDate);

    const isWithinDateRange =
      filterStatus !== "monthsduration" ||
      (isMatchingStartDate && isMatchingEndDate);

    return (
      isMatchingStatus &&
      (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.contact.toLowerCase().includes(searchQuery.toLowerCase())) &&
      isWithinDateRange
    );
  });

  // Prepare data for DataGrid
  const rows = filteredData.map((item, index) => ({
    id: index,
    sn: index + 1,
    name: item.name,
    contact: `${item.contact}, ${item.email}, ${item.phone}`,
    address: `${item.address}, ${item.city}, ${item.state}, ${item.country} - ${item.pincode}`,
    licences: item.licences,
    startDate: formatDate(item.start),
    expiryDate: formatDate(item.expire),
    createdBy: item.createdby,
    createdDate: formatDate(item.ts),
    status: item.deleted ? "Inactive" : "Active",
  }));

  const columns = [
    {
      field: "sn",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.1,
    },
    {
      field: "name",
      headerName: "Organization Name",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "contact",
      headerName: "Contact",
      headerClassName: "header_bg",
      flex: 2.2,
    },
    {
      field: "address",
      headerName: "Address",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "licences",
      headerName: "Licences",
      headerClassName: "header_bg",
      flex: 0.5,
    },
    {
      field: "startDate",
      headerName: "Start Date",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "expiryDate",
      headerName: "Expiry Date",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "createdBy",
      headerName: "Created By",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "createdDate",
      headerName: "Created Date",
      headerClassName: "header_bg",
      flex: 1,
    },
    {
      field: "status",
      headerName: "Status",
      headerClassName: "header_bg",
      flex: 0.7,
    },
  ];

  if (isLoading) {
    return <Loader />;
  }

  // Download Excel

  const handleDownloadExcel = () => {
    const tableData = rows.map((row) => {
      const rowData = {};
      columns.forEach((col) => {
        rowData[col.headerName] = row[col.field] || "";
      });
      return rowData;
    });

    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orgnazition Report");

    XLSX.writeFile(workbook, "Orgnazition_Report.xlsx");
  };

  return (
    <>
      <div className="pagetitle d-flex justify-content-between">
        <h1>
          <span>Organization report</span>
        </h1>
        <div className="d-flex justify-content-between w-25">
          <select
            className="form-select"
            aria-label="Filter by status"
            value={filterStatus}
            onChange={handleFilterChange}
          >
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="monthsduration">Expiring Duration</option>
          </select>
        </div>

        <div className="search-container position-relative">
          <div className="mx-3">
            <button
              className="btn btn-outline-secondary d-flex"
              onClick={handleDownloadExcel}
            >
              <i
                className="bi bi-file-earmark-excel text-success"
                title="EXCEL"
              ></i>
            </button>
          </div>
        </div>
      </div>

      {showDateInputs && (
        <div className="row mb-3 w-75 mx-auto d-flex align-items-center justify-content-center">
          <div className="col-md-6 d-flex align-items-center justify-content-center">
            <label
              htmlFor="startDate"
              className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1 mx-2"
            >
              From Date
            </label>
            <input
              type="date"
              id="startDate"
              className="form-control w-50"
              value={startDate}
              onChange={handleStartDateChange}
            />
          </div>
          <div className="col-md-6 d-flex align-items-center">
            <label htmlFor="endDate" className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1 mx-2">
              To Date
            </label>
            <input
              type="date"
              id="endDate"
              className="form-control w-50"
              value={endDate}
              onChange={handleEndDateChange}
            />
          </div>
        </div>
      )}

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-0 table-responsive">
                {/* <div style={{ height: 400, width: '100%' }}> */}
                <DataGrid
                  rows={rows}
                  columns={columns}
                  pageSize={20} // Fixed page size
                  rowsPerPageOptions={[10, 20, 50]} // Rows per page options
                  disableRowSelectionOnClick
                  autoHeight
                />
                {/* </div> */}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default OrgActive;
