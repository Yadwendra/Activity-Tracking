import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Checkbox, FormControl, FormControlLabel } from "@mui/material";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { useUpdateshiftMutation } from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { useListShiftQuery } from "../../store/Api";

const ShiftManagementUpdate = () => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails() || {};
  const userdomain = getSubdomain();
  const { name } = useParams();

  const { data: shiftData } = useListShiftQuery(userdomain);
  const filteredShift = shiftData?.find((shift) => shift.name === name);

  const [updateshift, { isLoading }] = useUpdateshiftMutation();
  const weeks = [
    "Week one",
    "Week Two",
    "Week Three",
    "Week Four",
    "Week Five",
  ];
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const navigate = useNavigate();
  const [checkedWeeks, setCheckedWeeks] = useState(
    Array(weeks.length).fill(false)
  );
  const [selectedTimes, setSelectedTimes] = useState({});

  const handleAllCheckboxChange = () => {
    const newCheckedWeeks = checkedWeeks.map(
      () => !checkedWeeks.every(Boolean)
    );
    setCheckedWeeks(newCheckedWeeks);

    // Common time to fill
    const commonTime =
      Object.values(selectedTimes).find((time) => time) || null;

    const updatedWorkingHours = { ...workingHours };

    days.forEach((day) => {
      if (day !== "Sunday") {
        weeks.forEach((_, weekIndex) => {
          updatedWorkingHours[day][weekIndex] =
            newCheckedWeeks[weekIndex] && commonTime ? commonTime : null;
        });
      }
    });

    setWorkingHours(updatedWorkingHours);
  };

  const handleCheckboxChange = (index) => {
    const newCheckedWeeks = [...checkedWeeks];
    newCheckedWeeks[index] = !newCheckedWeeks[index];
    setCheckedWeeks(newCheckedWeeks);

    const updatedWorkingHours = { ...workingHours };

    days.forEach((day) => {
      if (day !== "Sunday") {
        if (!selectedTimes[index]) {
          updatedWorkingHours[day] = {
            ...updatedWorkingHours[day],
            [index]: null,
          };
        } else if (newCheckedWeeks[index]) {
          updatedWorkingHours[day] = {
            ...updatedWorkingHours[day],
            [index]: selectedTimes[index],
          };
        } else {
          updatedWorkingHours[day] = {
            ...updatedWorkingHours[day],
            [index]: null,
          };
        }
      }
    });

    setWorkingHours(updatedWorkingHours);
  };

  const handleTimeChange = (day, weekIndex, time) => {
    setWorkingHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [weekIndex]: time ? dayjs(time) : null,
      },
    }));

    // Save selected time for that particular week
    setSelectedTimes((prev) => ({
      ...prev,
      [weekIndex]: time ? dayjs(time) : null,
    }));
  };

  const [workingHours, setWorkingHours] = useState(
    days.reduce((acc, day) => {
      acc[day] = {}; // Make sure it's an object, not an array
      return acc;
    }, {})
  );

  const convertTimeToFloat = (time) => {
    if (!time) return 0; // Return 0 if no time is selected
    const hours = time.hour();
    const minutes = time.minute();
    return hours + minutes / 60; // Convert to float (hours + fraction of hour)
  };

  const onSubmit = async (data) => {
    // Ensure the mandatory fields exist
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    // Check if the required fields are present
    if (
      !data.name ||
      !data.officestart ||
      !data.officeend ||
      !orgValue ||
      !createdbyValue
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    // Format officestart and officeend as HH:mm strings
    const officestartFormatted = dayjs(data.officestart).format("HH:mm");
    const officeendFormatted = dayjs(data.officeend).format("HH:mm");

    // Flatten workingHours data and convert to float
    const formattedWorkingHours = days.reduce((acc, day) => {
      weeks.forEach((_, weekIndex) => {
        const time = workingHours[day]?.[weekIndex]
          ? convertTimeToFloat(dayjs(workingHours[day][weekIndex])) // Convert to float
          : null;

        // Assign the formatted time to the appropriate week day key
        if (time !== null) {
          acc[`w${weekIndex + 1}${day.slice(0, 3).toLowerCase()}`] = time; // w1mon, w1tue, etc.
        }
      });
      return acc;
    }, {});

    // Prepare the shift data
    const shiftData = {
      org: orgValue,
      name: data.name,
      officestart: officestartFormatted,
      officeend: officeendFormatted,
      createdby: createdbyValue,
      ...formattedWorkingHours, // Spread the formatted working hours
    };

    try {
      // Make the API call
      await updateshift(shiftData).unwrap();
      toast.success("Shift Updated successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error adding shift:", error);
      toast.error("Not found. Please try again.");
    }
  };

  useEffect(() => {
    if (filteredShift) {
      setValue("name", filteredShift.name || "");
      setValue("calendarName", filteredShift.calendarName || "");
      setValue(
        "officestart",
        filteredShift.officestart.Valid
          ? dayjs()
              .hour(
                Math.floor(
                  filteredShift.officestart.Microseconds / 1000000 / 3600
                )
              )
              .minute(
                ((filteredShift.officestart.Microseconds / 1000000) % 3600) / 60
              )
          : null
      );

      setValue(
        "officeend",
        filteredShift.officeend.Valid
          ? dayjs()
              .hour(
                Math.floor(
                  filteredShift.officeend.Microseconds / 1000000 / 3600
                )
              )
              .minute(
                ((filteredShift.officeend.Microseconds / 1000000) % 3600) / 60
              )
          : null
      );
      const updatedWorkingHours = {};
      days.forEach((day) => {
        updatedWorkingHours[day] = {};
        weeks.forEach((_, weekIndex) => {
          const key = `w${weekIndex + 1}${day.slice(0, 3).toLowerCase()}`;
          updatedWorkingHours[day][weekIndex] = filteredShift[key]
            ? dayjs()
                .hour(Math.floor(filteredShift[key]))
                .minute((filteredShift[key] % 1) * 60)
            : null;
        });
      });

      setWorkingHours(updatedWorkingHours);
    }
  }, [filteredShift, setValue]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="pagetitle">
        <h1>Update Shift</h1>
      </div>
      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Shift Name & Holiday Calendar */}
                    <div className="row mb-1">
                      {/* Shift Name */}
                      <div className="col-md-6">
                        <div className="form-group row">
                          <label className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1">
                            Shift Name
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="text"
                              // readOnly
                              disabled
                              defaultValue={filteredShift?.name}
                              {...register("name", {
                                required: "Shift Name is required",
                              })}
                              className="form-control"
                              placeholder="Shift Name"
                            />
                            {errors.name && (
                              <div className="text-danger">
                                {errors.name.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Holiday Calendar Name Dropdown */}
                      <div className="col-md-6"></div>
                    </div>

                    {/* Office Start and End */}
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-group row">
                          <label
                            htmlFor="officestart"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1 "
                          >
                            Office Start
                          </label>
                          <div className="col-sm-8">
                            <Controller
                              name="officestart"
                              control={control}
                              rules={{ required: "Office Start is required" }}
                              render={({ field }) => (
                                <TimePicker
                                  {...field}
                                  value={
                                    field.value ? dayjs(field.value) : null
                                  }
                                  onChange={(newValue) =>
                                    field.onChange(newValue)
                                  }
                                  slotProps={{
                                    textField: {
                                      variant: "outlined",
                                      fullWidth: true,
                                    },
                                  }}
                                />
                              )}
                            />
                            {errors.officestart && (
                              <div className="text-danger">
                                {errors.officestart.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <div className="form-group row">
                          <label
                            htmlFor="officeend"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Office End
                          </label>
                          <div className="col-sm-8">
                            <Controller
                              name="officeend"
                              control={control}
                              rules={{ required: "Office End is required" }}
                              render={({ field }) => (
                                <TimePicker
                                  {...field}
                                  value={
                                    field.value ? dayjs(field.value) : null
                                  }
                                  onChange={(newValue) =>
                                    field.onChange(newValue)
                                  }
                                  slotProps={{
                                    textField: {
                                      variant: "outlined",
                                      fullWidth: true,
                                    },
                                  }}
                                />
                              )}
                            />
                            {errors.Officeend && (
                              <div className="text-danger">
                                {errors.Officeend.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Working Hours Section */}
                    <div className="mt-4">
                      <h6 className="text-center">Working Hours</h6>
                      <div className="row">
                        <div
                          className="col-1 bg-primary text-white p-2 pt-1 ps-4"
                          style={{ height: "35px" }}
                        >
                          Days
                        </div>
                        <div
                          className="col-1 bg-primary text-white p-0  text-end"
                          style={{ height: "35px" }}
                        >
                          <div className="form-check d-inline-block pt-1">
                            <input
                              className="form-check-input custom-checkbox"
                              type="checkbox"
                              checked={checkedWeeks.every(Boolean)}
                              onChange={handleAllCheckboxChange}
                            />
                            <label className="form-check-label text-white">
                              All
                            </label>
                          </div>
                        </div>

                        {weeks.map((week, index) => (
                          <div
                            key={index}
                            className="col-2 bg-primary text-white text-center"
                            style={{ height: "35px" }}
                          >
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={checkedWeeks[index]}
                                  onChange={() => handleCheckboxChange(index)}
                                  color="secondary"
                                  className="text-white pt-1 pb-2 p-1"
                                />
                              }
                              label={week}
                            />
                          </div>
                        ))}
                      </div>
                      {days.map((day) => (
                        <div className="row mt-2" key={day}>
                          <div className="col-2 fw-bold pt-2">{day}</div>
                          {weeks.map((_, weekIndex) => (
                            <div
                              key={`${day}-week-${weekIndex}`}
                              className="col-2"
                            >
                              <FormControl fullWidth>
                                <Controller
                                  name={`workingHours.${day}.${weekIndex}`}
                                  control={control}
                                  render={({ field }) => (
                                    <TimePicker
                                      {...field}
                                      ampm={false}
                                      value={
                                        workingHours[day]?.[weekIndex]
                                          ? dayjs(workingHours[day][weekIndex])
                                          : null
                                      }
                                      onChange={(newValue) =>
                                        handleTimeChange(
                                          day,
                                          weekIndex,
                                          newValue
                                        )
                                      }
                                      slotProps={{
                                        textField: {
                                          variant: "outlined",
                                          fullWidth: true,
                                          style: {
                                            backgroundColor:
                                              (day === "Sunday" ||
                                                day === "Saturday") &&
                                              (!workingHours[day]?.[
                                                weekIndex
                                              ] ||
                                                dayjs(
                                                  workingHours[day][weekIndex]
                                                ).format("HH:mm") === "00:00")
                                                ? "#dee2e6"
                                                : "white",
                                          },
                                        },
                                      }}
                                    />
                                  )}
                                />
                              </FormControl>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* Submit Button */}
                    <div className="col-md-12 text-center mt-3">
                      <button type="submit" className="btn btn-primary">
                        {isLoading ? "Updating..." : "Update "}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </LocalizationProvider>
  );
};

export default ShiftManagementUpdate;
