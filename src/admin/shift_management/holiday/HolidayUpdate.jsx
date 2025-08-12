import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import moment from "moment";
import { ImCross } from "react-icons/im";
import { Tooltip } from "@mui/material";
import {
  useListHolidayCalendarQuery,
  useListholidaydateQuery,
  useUpdateholidaydateMutation,
  useDeleteholidaydateMutation,
} from "../../../store/Api";
import { getUserDetails, getSubdomain } from "../../../store/Utils";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { skipToken } from "@reduxjs/toolkit/query";

const HolidayUpdate = () => {
  const userDetails = getUserDetails();
  const userdomain = getSubdomain();
  const { name } = useParams();
  const navigate = useNavigate();

  const [holidayData, setHolidayData] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm();

  const { data: holidaycalendar } = useListHolidayCalendarQuery(userdomain); // Pass org from userDetails

  const { data: holidayDate } = useListholidaydateQuery({
    org: userdomain,
    calendarname: name,
  });

  const [updateholidaydate] = useUpdateholidaydateMutation();

  const onSubmit = async (data) => {
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    const date = moment(data.holidayDate);
    const formattedDate = date.format("D-MMM-YYYY"); // "26-Jan-2025"

    const newHoliday = {
      id:
        holidayData.length > 0 ? holidayData[holidayData.length - 1].id + 1 : 1,
      holidayName: data.holidayName,
      name: data.name,
      dates: [{ name: data.holidayName, date: formattedDate }],
      year: parseInt(data.year, 10),
      holidayDate: formattedDate,
      org: orgValue,
      createdby: createdbyValue,
    };

    try {
      // ✅ addholidaydate mutation को कॉल करें
      await updateholidaydate({
        org: orgValue,
        calendarname: data.name,
        name: data.holidayName,
        date: formattedDate,
      }).unwrap();

      setHolidayData((prevData) => [...prevData, newHoliday]);

      toast.success("Holiday Updated successfully!");
      setIsEditing(false);
      setHolidayData([]);
      reset({
        holidayDate: "",
        holidayName: "",
      });
    } catch (error) {
      console.error("Failed to Update holiday:", error);
      toast.error("Failed to Update holiday");
    }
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
            {/* Update Button */}
            {/* <Tooltip title="Update">
              <button
                type="button" // ✅ type को submit से बदलकर button करें
                className="btn btn-sm btn-primary me-2"
                onClick={() => handleEdit(params.row)}
              >
                <i className="bi bi-pencil-square"></i>
              </button>
            </Tooltip> */}

            <Tooltip title="Delete">
              <button
                type="button" // ✅ इसे submit से बदलकर button करें
                className="btn btn-sm btn-danger"
                onClick={() => handleDelete(params.row)}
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
    if (holidaycalendar && name) {
      const filteredData = holidaycalendar.filter(
        (holiday) => holiday.name === name
      );
      if (filteredData.length > 0) {
        setValue("name", filteredData[0]?.name);
        setValue("year", filteredData[0]?.year);
      }
    }
  }, [holidaycalendar, name]);
  useEffect(() => {
    if (holidayDate) {
      setHolidayData(() => {
        const uniqueDates = new Set();

        const updatedData = holidayDate
          .filter((date) => {
            const formattedDate = moment(date.date).format("D-MMM-YYYY");
            if (!uniqueDates.has(formattedDate)) {
              uniqueDates.add(formattedDate);
              return true;
            }
            return false;
          })
          .map((date, index) => ({
            id: index + 1, // ✅ ID ko reset karo taaki duplicates na bane
            name: name || "-",
            year: new Date(date.date).getFullYear() || "-",
            holidayName: date.name || "-",
            holidayDate: date.date
              ? moment(date.date).format("D-MMM-YYYY")
              : "-",
            createdby: userDetails?.name || "-",
            org: userdomain || "-",
            calendarname: name || "-",
          }));

        return updatedData; // ✅ Directly updatedData return karo
      });
    }
  }, [holidayDate, name, userDetails?.name]);

  // update
  // const handleEdit = (row) => {
  //   setIsEditing(true); // Show Update button on edit click
  //   setValue(
  //     "holidayDate",
  //     moment(row.holidayDate, "D-MMM-YYYY").format("YYYY-MM-DD")
  //   );
  //   setValue("holidayName", row.holidayName);
  // };

  // delete

  const [deleteholidaydate] = useDeleteholidaydateMutation();

  const handleDelete = async (row) => {
    event.preventDefault();
    console.log("org:", row.org); // ✅ Debug ke liye
    console.log("calendarname:", row.calendarname); // ✅ Debug ke liye
    console.log("name:", row.holidayName); // ✅ Debug ke liye

    toast.warn(
      ({ closeToast }) => (
        <div className="text-center">
          <p className="fw-bold text-danger">
            <i className="bi bi-trash-fill fs-4"></i> Confirm Delete?
          </p>
          <p className="text-muted">
            Are you sure you want to delete <strong>{row.holidayName}</strong>?
          </p>
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                  await deleteholidaydate({
                    org: row.org, // ✅ Value ko directly row se pass karo
                    calendarname: row.calendarname, // ✅ Value ko row se pass karo
                    name: row.holidayName,
                  }).unwrap();

                  setHolidayData((prevData) =>
                    prevData.filter((item) => item.id !== row.id)
                  );

                  toast.success("Holiday deleted successfully!");
                  reset();
                } catch (error) {
                  console.error("Error deleting holiday:", error);
                  toast.error("Failed to delete holiday.");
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
        <h1>Update Holiday Calendar </h1>
      </div>

      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Holiday Calendar Name */}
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
                            placeholder=""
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
                    <div className="col-md-5">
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
                            placeholder=""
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
                            readOnly={isEditing}
                          />
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="col-1">
                        <button
                          type="button"
                          className="btn btn-primary btn-md"
                          onClick={handleSubmit(onSubmit)}
                        >
                          Update
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Display Updated Holidays in DataGrid */}
                {holidayData.length > 0 && (
                  <div className="card mt-3">
                    <div className="card-body p-0">
                      <DataGrid
                        rows={holidayData}
                        columns={columns}
                        getRowId={(row) => row.holidayDate + row.name}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </section>
    </>
  );
};

export default HolidayUpdate;
