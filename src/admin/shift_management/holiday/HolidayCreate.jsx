import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Tooltip } from "@mui/material";
import { NavLink } from "react-router-dom";
import {
  useAddHolidayCalendarMutation,
  useListHolidayCalendarQuery,
  useAddholidaydateMutation,
  useListholidaydateQuery,
  useDeleteholidaydateMutation,
} from "../../../store/Api";
import { getUserDetails, getSubdomain } from "../../../store/Utils";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";
import { format } from "date-fns";
import { skipToken } from "@reduxjs/toolkit/query";

const HolidayCreate = () => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();

  const [holidayData, setHolidayData] = useState([]);
  console.log("holidayData", holidayData);
  const [calendarOptions, setCalendarOptions] = useState({});
  const [yearOptions, setYearOptions] = useState([]);
  const [showExtendedForm, setShowExtendedForm] = useState(false);
  const [calendarName, setCalendarName] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  
  const userDetails = getUserDetails() || {};
  const userdomain = getSubdomain();

  const [addHolidayCalendar] = useAddHolidayCalendarMutation();
  const { data: holidaycalendar } = useListHolidayCalendarQuery(userdomain);

  // useEffect(() => {
  //   if (holidaycalendar) {
  //     const formattedHolidayData = holidaycalendar.map((row, index) => ({
  //       ...row,
  //       id: row.ts || index + 1,
  //     }));

  //     const calendarData = formattedHolidayData.reduce((acc, item) => {
  //       if (!acc[item.name]) {
  //         acc[item.name] = [];
  //       }
  //       if (!acc[item.name].includes(item.year)) {
  //         acc[item.name].push(item.year);
  //       }
  //       return acc;
  //     }, {});

  //     setCalendarOptions(calendarData);
  //   }
  // }, [holidaycalendar]); 

  useEffect(() => {
    if (holidaycalendar) {
      const formattedHolidayData = holidaycalendar.map((row, index) => ({
        ...row,
        id: row.ts || index + 1,
      }));

      const calendarData = formattedHolidayData.reduce((acc, item) => {
        if (!acc[item.name]) {
          acc[item.name] = [];
        }
        if (!acc[item.name].includes(item.year)) {
          acc[item.name].push(item.year);
        }
        return acc;
      }, {});

      setCalendarOptions(calendarData);
    }
  }, [holidaycalendar]);



  const onSubmit = async (data) => {
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    const newHoliday = {
      org: orgValue,
      name: data.name,
      year: parseInt(data.year, 10),
      createdby: createdbyValue,
    };

    try {
      await addHolidayCalendar(newHoliday).unwrap();

      setHolidayData((prevData) => [
        ...prevData,
        {
          ...newHoliday,
          id:
            holidayData.length > 0
              ? holidayData[holidayData.length - 1].id + 1
              : 1,
        },
      ]);

      setCalendarName(data.name);
    setSelectedYear(data.year);

      toast.success("Holiday Calendar added successfully!");
      setShowExtendedForm(true);
    } catch (error) {
      toast.error("Failed to add holiday calendar!");
    }
  };

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5, headerClassName: "header_bg" },
    {
      field: "calendarname",
      headerName: "Calendar Name",
      flex: 1.3,
      headerClassName: "header_bg",
    },
    {
      field: "holidayDate",
      headerName: "Holiday Date",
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
      field: "action",
      headerName: "Action",
      flex: 1,
      headerClassName: "header_bg",
      renderCell: (params) => (
        <Box className="d-flex align-items-center list-btn mt-3">
          <Tooltip title="Delete">
            <button
              type="button" // ✅ Type 'button' सेट किया है
              className="btn btn-sm btn-danger"
              onClick={(e) => {
                e.stopPropagation(); // ✅ Event bubbling को रोकना
                handleDelete(params.row);
              }}
            >
              <i className="bi bi-trash"></i>
            </button>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const [addholidaydate] = useAddholidaydateMutation();
  // const calendarName = watch("name"); // form से calendar name लें

  const { data: holidayDate,refetch } = useListholidaydateQuery(
    calendarName ? { org: userdomain, calendarname: calendarName } : skipToken
  );
  console.log('holidayDate',holidayDate)
  useEffect(() => {
    if (holidayDate) {
      const formattedData = holidayDate.map((item, index) => ({
        id: index + 1,
        org: userdomain, // ✅ org ko set kar rahe hain
        calendarname: item.calendarname, // ✅ calendarname ko set kar rahe hain
        holidayName: item.name, // ✅ name ko set kar rahe hain
        holidayDate: new Date(item.date).toLocaleDateString(), // ✅ Date ko format kar rahe hain
      }));

      setHolidayData(formattedData);
    }
  }, [holidayDate]);


  useEffect(() => {
    setCalendarName(watch("name"));
  }, [watch("name")]);

  // const handleAdd = async () => {
  //   const orgValue = userdomain || "";
  //   const calendarName = watch("name");
  //   const holidayDate = watch("holidayDate");
  //   const holidayName = watch("holidayName");

  //   if (!calendarName || !holidayDate || !holidayName) {
  //     toast.error("Please fill all the fields!");
  //     return;
  //   }

  //   try {
  //     // Date format ko convert kar rahe hain "2-Jan-2006" format me
  //     const formattedDate = format(new Date(holidayDate), "d-MMM-yyyy");

  //     const newHolidayDate = {
  //       org: orgValue,
  //       calendarname: calendarName,
  //       name: holidayName,
  //       date: formattedDate,
  //     };

  //     await addholidaydate(newHolidayDate).unwrap();

  //     toast.success("Holiday Date added successfully!");

  //     // Form ko reset karne ke liye
  //     reset({
  //       holidayDate: "",
  //       holidayName: "",
  //     });
  //   } catch (error) {
  //     toast.error("Failed to add holiday date!");
  //   }
  // };

  // delete


  const handleAdd = async () => {
    const orgValue = userdomain || "";
    const holidayDate = watch("holidayDate");
    const holidayName = watch("holidayName");
  
    if (!calendarName || !holidayDate || !holidayName) {
      toast.error("Please fill all the fields!");
      return;
    }
  
    try {
      const formattedDate = format(new Date(holidayDate), "d-MMM-yyyy");
  
      const newHolidayDate = {
        org: orgValue,
        calendarname: calendarName,
        name: holidayName,
        date: formattedDate,
      };
  
      await addholidaydate(newHolidayDate).unwrap();
  
      toast.success("Holiday Date added successfully!");
       refetch()
      reset({
        holidayDate: "",
        holidayName: "",
      });
    } catch (error) {
      toast.error("Failed to add holiday date!");
    }
  };
  

  const [deleteholidaydate] = useDeleteholidaydateMutation();

  const handleDelete = async (row) => {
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
            Are you sure you want to remove <strong>{row.email}</strong> leave
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                  await deleteholidaydate({
                    org: row.org,
                    calendarname: row.calendarname,
                    name: row.holidayName,
                  }).unwrap();

                  // Remove from Table Data
                  setHolidayData((prevData) =>
                    prevData.filter((item) => item.id !== row.id)
                  );
                  reset();
                  // Show Success Toast with Deleted Data
                  toast.success(
                    <div className="text-center">
                      <p className=" mb-0">Leave Deleted Successfully!</p>
                    </div>
                  );
                } catch (error) {
                  console.error("Error deleting leave request:", error);
                  toast.error(
                    "❌ Delete failed: " +
                      (error?.data?.error || "An error occurred.")
                  );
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
        icon: false,
      }
    );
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
                    {/* ✅ Initial Form */}
                    {!showExtendedForm ? (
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

                        {/* Year */}
                        <div className="col-6">
                          <div className="form-group row">
                            <label
                              htmlFor="year"
                              className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                            >
                              Year
                            </label>
                            <div className="col-sm-8">
                              <input
                                type="number"
                                id="year"
                                className="form-control"
                                placeholder="Enter Year"
                                {...register("year", {
                                  required: "Holiday Calendar Year is required",
                                })}
                              />
                              {errors.year && (
                                <div className="text-danger mt-1">
                                  {errors.year.message}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // ✅ After Save Form (Dropdown + Extra Fields)

                      <>
                        <div className="row">
                          {/* Calendar Name */}
                          <div className="col-md-6">
                            <div className="mb-1 row align-items-center">
                              <label
                                htmlFor="name"
                                className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-2"
                              >
                                Calendar Name
                              </label>
                              <div className="col-sm-8">
                                {/* <select
                                  className="form-control"
                                  {...register("name", {
                                    required: "Calendar is required",
                                  })}
                                  onChange={(e) => {
                                    const selectedName = e.target.value;
                                    setYearOptions(
                                      calendarOptions[selectedName] || []
                                    );
                                  }}
                                >
                                  <option value="">Select Calendar</option>
                                  {Object.keys(calendarOptions).map(
                                    (name, index) => (
                                      <option key={index} value={name}>
                                        {name}
                                      </option>
                                    )
                                  )}
                                </select> */}

<input
        type="text"
        id="name"
        className="form-control"
        placeholder="Enter Holiday Calendar Name"
        {...register("name", {
          required: "Holiday Calendar Name is required",
        })}
        value={calendarName} // ✅ Value bind kar rahe hain
        onChange={(e) => setCalendarName(e.target.value)}
        readOnly
      />
                                {/* 
<input
        type="text"
        id="name"
        className="form-control"
        value={holidayData.length ? holidayData[holidayData.length - 1].name : ""}
        readOnly
        
      /> */}
                              </div>
                            </div>
                          </div>

                          {/* Year */}
                          <div className="col-md-5">
                            <div className="mb-1 row align-items-center">
                              <label
                                htmlFor="year"
                                className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-2"
                              >
                                Year
                              </label>
                              <div className="col-sm-8">
                                {/* <select
                                  className="form-control"
                                  {...register("year", {
                                    required: "Year is required",
                                  })}
                                >
                                  <option value="">Select Year</option>
                                  {yearOptions.map((year, index) => (
                                    <option key={index} value={year}>
                                      {year}
                                    </option>
                                  ))}
                                </select> */}

<input
        type="number"
        id="year"
        className="form-control"
        placeholder="Enter Year"
        {...register("year", {
          required: "Year is required",
        })}
        value={selectedYear} // ✅ Value bind kar rahe hain
        onChange={(e) => setSelectedYear(e.target.value)}
        readOnly
      />

                                {/* <input
        type="number"
        id="year"
        className="form-control"
        value={holidayData.length ? holidayData[holidayData.length - 1].year : ""}
        readOnly
      /> */}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ✅ Holiday Date & Name */}
                        <div className="row mb-2 align-items-center">
                          {/* Holiday Date */}
                          <div className="col-md-6">
                            <div className="mb-1 row align-items-center">
                              <label
                                htmlFor="holidayDate"
                                className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-2"
                              >
                                Holiday Date
                              </label>
                              <div className="col-sm-8">
                                <input
                                  type="date"
                                  {...register("holidayDate")}
                                  className="form-control"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Holiday Name */}
                          <div className="col-md-5">
                            <div className="mb-1 row align-items-center">
                              <label
                                htmlFor="holidayName"
                                className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-2"
                              >
                                Holiday Name
                              </label>
                              <div className="col-sm-8">
                                <input
                                  type="text"
                                  {...register("holidayName")}
                                  className="form-control"
                                  placeholder="Enter Holiday Name"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Add Button */}
                          <div className="col-md-1 d-flex align-items-center">
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={handleAdd}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {/* ✅ Save Button */}
                    {!showExtendedForm && (
                      <div className="text-center pb-2">
                        <button type="submit" className="btn btn-primary">
                          Save Calendar Name
                        </button>
                      </div>
                    )}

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
                  </div>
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
