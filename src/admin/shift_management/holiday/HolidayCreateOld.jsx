import { useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Tooltip } from "@mui/material";
import { useAddHolidayMutation } from "../../../store/Api";
import { getUserDetails, getSubdomain } from "../../../store/Utils";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";

const HolidayCreate = () => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear - i);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const [holidayData, setHolidayData] = useState([]);
  const userDetails = getUserDetails() || {};
  const userdomain = getSubdomain();
  const [isDeleted, setIsDeleted] = useState(false);


  const [addHoliday] = useAddHolidayMutation();

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5, headerClassName: "header_bg" },
    {
      field: "name",
      headerName: "Calendar Name",
      flex: 1.3,
      headerClassName: "header_bg",
    },
    {
      field: "year",
      headerName: "Year",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "holidayName",
      headerName: "Holiday Name",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "holidayDate",
      headerName: "Holiday Date",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "action",
      headerName: "Action",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <Box className="d-flex align-items-center list-btn mt-3">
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

  const onSubmit = (data) => {

    if (isDeleted) {
      setIsDeleted(false); // Reset deletion state
      return; // stop Toast 
    }

    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    const date = moment(data.holidayDate);
    const formattedDate = date.format("D-MMM-YYYY"); // "26-Jan-2025"

    // Check if both holidayDate and holidayName already exist in holidayData
    const isDuplicate = holidayData.some(
      (holiday) =>
        holiday.holidayDate === formattedDate &&
        holiday.holidayName === data.holidayName
    );

    if (isDuplicate) {
      toast.error("This holiday is already added!");
      return; // Stop further execution
    }

    const newHoliday = {
      // id: holidayData.length + 1,
      id: holidayData.length > 0 ? holidayData[holidayData.length - 1].id + 1 : 1,
      holidayName: data.holidayName,
      name: data.name,
      // dates: JSON.stringify([{ name: data.holidayName, date: formattedDate }]),
      dates: [{ name: data.holidayName, date: formattedDate }],
      year: parseInt(data.year, 10),
      // holidayDate: data.holidayDate,
      holidayDate: formattedDate,
      org: orgValue,
      createdby: createdbyValue,
    };

    setHolidayData((prevData) => [...prevData, newHoliday]);
    // toast.success("Holiday added successfully!");
  };

  const handleSave = async () => {
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    if (holidayData.length === 0) {
      toast.error(
        "No Holidays added! Please add at least one holiday before saving."
      );

      return;
    }

    try {
      const uniqueName = holidayData[0]?.name;
      const uniqueYear = holidayData[0]?.year || new Date().getFullYear();

      const formattedDates = holidayData.map((h) => ({
        name: h.holidayName,
        date: moment(h.holidayDate).format("D-MMM-YYYY"), // Date format सही करें
      }));

      // ✅ Fix: JSON.stringify to convert array to string
      const requestData = {
        org: orgValue,
        name: uniqueName,
        year: uniqueYear,
        // dates: JSON.stringify(formattedDates), // ✅ Convert array to string

        dates: formattedDates, // ✅ Convert array to string
        createdby: createdbyValue,
      };

       await addHoliday(requestData).unwrap();
      toast.success("Holiday Calendar Created successfully !!");
      setHolidayData([]);
      navigate(-1);
    } catch (error) {
      toast.error("Calendar Name Already exist !!");

      console.error("Save Error:", error);
    }
  };

  const handleDelete = (row) => {
    setHolidayData((prevData) => prevData.filter((item) => item.id !== row.id));
    setIsDeleted(true);

  };

  return (
    <>
      <div className="pagetitle">
        <h1>Create Holiday Calendar</h1>
      </div>

      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">

                    <div className="row">
                    </div>
                    {/* Select Year */}
                    <div className="row">
                      {/* Holiday Calendar Name */}
                      <div className="col-md-6">
                        <div className="mb-1 row">
                          <label
                            htmlFor="name"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Calendar Name
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="text"
                              id="name"
                              className="form-control"
                              placeholder="Enter Holiday Calendar Name"
                              {...register("name", {
                                required: "Holiday Calendar Name is required",
                              })}
                            />
                            {errors.name && (
                              <div className="text-danger mt-1">
                                {errors.name.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-5">
                        <div className="form-group row">
                          <label
                            htmlFor="year"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Select Year
                          </label>
                          <div className="col-sm-8">
                            <select
                              id="year"
                              className="form-select"
                              {...register("year", {
                                required: "Year is required",
                              })}
                            >
                              <option value="">Select Year</option>
                              {years.map((year) => (
                                <option key={year} value={year}>
                                  {year}
                                </option>
                              ))}
                            </select>
                            {errors.year && (
                              <div className="text-danger mt-1">
                                {errors.year.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Holiday Date & Name */}
                    <div className="row mb-2">
                      <div className="col-6">
                        <div className="form-group row">
                          <label
                            htmlFor="holidayDate"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Holiday Date
                          </label>
                          <div className="col-8">
                            <input
                              type="date"
                              id="holidayDate"
                              className="form-control"
                              {...register("holidayDate", {
                                required: "Holiday date is required",
                              })}
                            />
                            {errors.holidayDate && (
                              <div className="text-danger mt-1">
                                {errors.holidayDate.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-5">
                        <div className="form-group row">
                          <label
                            htmlFor="holidayName"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Holiday Name
                          </label>
                          <div className="col-8">
                            <input
                              type="text"
                              id="holidayName"
                              className="form-control"
                              placeholder="Enter Holiday Name"
                              {...register("holidayName", {
                                required: "Holiday name is required",
                              })}
                            />
                            {errors.holidayName && (
                              <div className="text-danger mt-1">
                                {errors.holidayName.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-1">
                        <button type="submit" className="btn btn-primary">
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Display Added Holidays in DataGrid */}
                {holidayData.length > 0 && (
                  <div className="card mt-3">
                    <div className="card-body p-0">
                      <DataGrid
                        rows={holidayData}
                        columns={columns}
                        pageSize={5}
                        rowsPerPageOptions={[5]}
                        disableSelectionOnClick
                      />
                    </div>
                  </div>
                )}
                <div className="text-center mb-3">
                  {holidayData.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSave}
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </>
  );
};

export default HolidayCreate;
