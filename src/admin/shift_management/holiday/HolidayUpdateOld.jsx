import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import moment from "moment";
import { ImCross } from "react-icons/im";
import { Tooltip } from "@mui/material";
import {
  useListHolidayQuery,
  useUpdateHolidayMutation,
} from "../../../store/Api";
import { getUserDetails, getSubdomain } from "../../../store/Utils";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const HolidayUpdate = () => {
  const userDetails = getUserDetails();
  const userdomain = getSubdomain();
  const { name } = useParams();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(false);
  const [holidayData, setHolidayData] = useState([]);
  const [isDeleted, setIsDeleted] = useState(false);

  const [selectedHoliday, setSelectedHoliday] = useState(null); // State to hold the selected holiday

  // const [isEditing, setIsEditing] = useState(false);

  const { data: holidays } = useListHolidayQuery(userdomain); // Pass org from userDetails

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();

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
      id:
        holidayData.length > 0 ? holidayData[holidayData.length - 1].id + 1 : 1,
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

  // update onUpdateSubmit

  const [updateHoliday] = useUpdateHolidayMutation();

  const onUpdateSubmit = async () => {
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
        date: moment(h.holidayDate).format("D-MMM-YYYY"),
      }));

      const requestData = {
        org: orgValue,
        name: uniqueName,
        year: uniqueYear,
        dates: formattedDates,
        createdby: createdbyValue,
      };

      await updateHoliday(requestData).unwrap();
      toast.success("Holiday Calendar Updated successfully!");
      setHolidayData([]);

      navigate("../list/holiday", { replace: true });
    } catch (error) {
      console.error("Save Error:", error);
      toast.error("Something went wrong! Please try again later.");
    }
  };

  // Handle delete functionality

  const handleDelete = (row) => {
    setHolidayData((prevData) => prevData.filter((item) => item.id !== row.id));
    setIsDeleted(true);
    // toast.success("Holiday deleted successfully!");
  };

  // Define MUI DataGrid columns with actions
  const columns = [
    {
      field: "id",
      headerName: "S.N",
      flex: 0.5,
      headerClassName: "header_bg",
      renderCell: (params) => params.row.id, // Show only the index number (id)
    },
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
      field: "createdby",
      headerName: "CreatedBy",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      renderCell: (params) => {
        return (
          <div className=" list-btn">
            {/* Update Button */}

            <Tooltip title="Delete">
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(params.row)} // Pass the row id
              >
                <ImCross />
              </button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    if (holidays) {
      const filteredHolidays = holidays.filter(
        (holiday) => holiday.name?.toLowerCase() === name?.toLowerCase()
      );

      if (filteredHolidays.length > 0) {
        let serialNumber = 1; //  counting for S.N

        const expandedHolidays = filteredHolidays.flatMap((holiday) =>
          holiday.dates.map((dateItem) => ({
            id: serialNumber++, // Set 1, 2, 3... etc. for each new row.
            name: holiday.name,
            holidayName: dateItem.name || "N/A",
            holidayDate: dateItem.date || "N/A",
            year: holiday.year,
            createdby: holiday.createdby || "Unknown",
          }))
        );

        setHolidayData(expandedHolidays);

        if (expandedHolidays.length > 0) {
          const firstHoliday = expandedHolidays[0];
          setSelectedHoliday(firstHoliday);
          setValue("name", firstHoliday.name);
          setValue("year", firstHoliday.year);
          setValue("holidayName", firstHoliday.holidayName);

          const formattedHolidayDate = moment(
            firstHoliday.holidayDate,
            "D-MMM-YYYY"
          ).format("YYYY-MM-DD");

          if (moment(formattedHolidayDate, "YYYY-MM-DD", true).isValid()) {
            setValue("holidayDate", formattedHolidayDate);
          } else {
            console.error(
              "Invalid holiday date format:",
              firstHoliday.holidayDate
            );
          }
        }
      }
    }
  }, [holidays, name]);

  return (
    <>
      <div className="pagetitle">
        <h1>Update Holiday Calendar </h1>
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
                    {/* Holiday Calendar Name */}
                    <div className="row mb-2">
                      <div className="col-md-6">
                        <div className="mb-0 row">
                          <label
                            htmlFor="holidayCalendarName"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Calendar Name
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="text"
                              id="calendarName"
                              className="form-control custom-update-input shadow-none"
                              placeholder="Day Shift Holiday"
                              style={{ color: "black" }} // Text color
                              readOnly
                              {...register("name", {
                                required: "Calendar Name is required",
                              })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Year Selection */}
                      <div className="col-md-5 mb-1">
                        <div className="form-group row">
                          <label
                            htmlFor="year"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Year
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="text"
                              id="year"
                              className="form-control custom-update-input shadow-none"
                              placeholder="2025"
                              style={{ color: "black" }} // Text color for the input
                              readOnly
                              {...register("year", {
                                required: "Year is required",
                              })}
                            />
                          </div>
                        </div>
                      </div>


                      {/* Holiday Date */}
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
                              {...register("holidayDate")}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Holiday Name */}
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
                              {...register("holidayName")}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="col-1">
                        <button
                          type="submit"
                          className="btn btn-primary btn-md"
                          onClick={handleSubmit(onSubmit)}
                        >
                          Add
                        </button>
                      </div>

                      {errorMessage && (
                        <div className="text-danger ">{errorMessage}</div>
                      )}
                    </div>

                  </div>
                </div>

                {/* Display Updated Holidays in DataGrid */}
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
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={onUpdateSubmit}
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </>
  );
};

export default HolidayUpdate;
