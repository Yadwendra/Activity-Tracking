import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Tooltip } from "@mui/material";
import { toast } from "react-toastify";
import {
  useAddconfigMutation,
  useDeleteconfigMutation,
  useListconfigQuery,
  useUpdateConfigMutation,
} from "../../../store/Api";
import { getSubdomain, getUserDetails } from "../../../store/Utils";

const LeaveList = () => {
  const {
    register,
    handleSubmit,
    setValue,
    // watch,
    reset,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails() || {};
  const userdomain = getSubdomain();

  const [configData, setConfigData] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [filteredData, setFilteredData] = useState([]); // Filtered data list
  const [selectedName, setSelectedName] = useState(""); // Name selected by the user
  const [isKeyDisabled, setIsKeyDisabled] = useState(false);

  const { data: congiglist, refetch: congingListRefetch } = useListconfigQuery(`org=${userdomain}`);

  useEffect(() => {
    if (congiglist && Array.isArray(congiglist)) {
      const formattedData = congiglist.map((item, index) => ({
        id: index + 1,
        configurationType: item.name,
        keyName: item.key,
        value: item.numvalue,
        createdby: item.createdby,
        timestamp: new Date(item.ts).toLocaleString(),
      }));
      setConfigData(formattedData);
    }
  }, [congiglist]);

  useEffect(() => {
    if (selectedName) {
      const filtered = configData
        .filter((item) => item.configurationType === selectedName)
        .map((item, index) => ({
          ...item,
          id: index + 1, // S.N will start from 1
        }));
      setFilteredData(filtered);
    } else {
      setFilteredData([]);
    }
  }, [selectedName, configData]);

  const columns = [
    { field: "id", headerName: "S.N", flex: 0.5, headerClassName: "header_bg" },
    {
      field: "configurationType",
      headerName: "Configuration Type",
      flex: 1.3,
      headerClassName: "header_bg",
    },
    {
      field: "keyName",
      headerName: "Key Name",
      flex: 1,
      headerClassName: "header_bg",
    },
    {
      field: "value",
      headerName: "Value",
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
          <Tooltip title="Update">
            <button
              className="btn btn-sm btn-primary me-2"
              onClick={() => handleEdit(params.row)}
            >
              <i className="bi bi-pencil-square"></i>
            </button>
          </Tooltip>
          <Tooltip title="Delete">
            <button
              className="btn btn-sm btn-danger"
              onClick={(event) =>{
                event.preventDefault()
                handleDelete(params.row)
              }}
            >
              <i className="bi bi-trash"></i>
            </button>
          </Tooltip>
        </Box>
      ),
    },
  ];

  const [addconfig] = useAddconfigMutation();

  const onSubmit = async (data) => {
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    // Check if the same key already exists
    const isDuplicate = configData.some(
      (item) =>
        item.configurationType === data.name && item.keyName === data.key
    );
    if (isDuplicate) {
      toast.error("This configuration already exists!");
      return;
    }

    const newConfig = {
      org: orgValue,
      name: data.name,
      key: data.key,
      numvalue: parseFloat(data.numvalue), // Convert to number
      createdby: createdbyValue,
    };

    try {
      const response = await addconfig(newConfig).unwrap(); // API call
      setConfigData((prevData) => [
        ...prevData,
        { ...response, id: prevData.length + 1 },
      ]);

      // Reset form fields
      setValue("configurationType", "");
      setValue("keyName", "");
      setValue("numvalue", "");
      toast.success("Configuration Type Created successfully!");
      reset()
      congingListRefetch();
    } catch (error) {
      toast.error("Failed to add configuration!");
      console.error(error);
    }
  };

  const handleFormSubmit = (data) => {
    if (isUpdating) {
      // handleUpdate(data);
    } else {
      onSubmit(data);
    }
  };

  const [updateConfig] = useUpdateConfigMutation();

  const handleEdit = (row) => {
    setValue("configurationType", row.configurationType);
    setValue("key", row.keyName);
    setValue("numvalue", row.value);
    setIsUpdating(true);
    setSelectedId(row.id);
    setIsKeyDisabled(true);
  };

    //update 
  const handleUpdate = async (data) => {

    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    const updatedConfig = {
      org: orgValue,
      name: data.configurationType,
      key: data.key,
      numvalue: parseFloat(data.numvalue), // Ensure it's a number
      createdby: createdbyValue,
    };

    try {
      const response = await updateConfig(updatedConfig).unwrap();

      setConfigData((prevData) =>
        prevData.map((item) =>
          item.id === selectedId
            ? {
              ...item,
              configurationType: response?.name || item.configurationType,
              keyName: response?.key || item.keyName,
              value: response?.numvalue ?? item.value, // Keep old value if undefined
            }
            : item
        )
      );

      setIsUpdating(false);
      setSelectedId(null);
      setIsKeyDisabled(false)
      toast.success("Configuration updated successfully!");
      reset()
    } catch (error) {
      console.error("Update Error:", error);
      toast.error("not found!");
    }
  };

  const [deleteconfig] = useDeleteconfigMutation();

  const handleDelete = async (row) => {
    encodeURIComponent(row.configurationType); // URL-encode the name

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
            Are you sure you want to remove <strong>{row.keyName}</strong>{" "}
            Leave?
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast();
                try {
                 await deleteconfig({
                    org: userdomain,
                    name: row.configurationType,
                    key: row.keyName,
                  }).unwrap(); // API call to delete

                  setConfigData((prevData) =>
                    prevData.filter((item) => item.id !== row.id)
                  );
                  setFilteredData((prevFilteredData) =>
                    prevFilteredData.filter((item) => item.id !== row.id)
                  );
                  toast.success(`${row.keyName} successfully deleted!`);
                } catch (error) {
                  toast.error("❌ Delete failed: An error occurred.");
                  console.error("Error deleting configuration:", error);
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
      <div className="pagetitle">
        <h1>Configuration List</h1>
      </div>

      <section className="section dashboard">
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-1 row">
                          <label
                            htmlFor="configurationType"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Configuration Type
                          </label>
                          <div className="col-sm-8">
                            <select
                              id="name"
                              className="form-control"
                              {...register("name")}
                              onChange={(e) => setSelectedName(e.target.value)}
                            >
                              <option value="">Select </option>
                              <option value="Leave Type">Leave Type</option>
                            </select>
                            {errors.name && (
                              <div className="text-danger mt-1">
                                {errors.name.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-1 row">
                          <label
                            htmlFor="keyName"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Key Name
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="text"
                              id="key"
                              className="form-control"
                              placeholder="Enter Key Name"
                              disabled={isKeyDisabled}
                              {...register("key", {
                                required: "Key Name is required",
                              })}
                            />
                            {errors.key && (
                              <div className="text-danger mt-1">
                                {errors.key.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-5">
                        <div className="form-group row">
                          <label
                            htmlFor="numvalue"
                            className="col-sm-4 col-form-label border-primary bg-white text-black rounded p-1"
                          >
                            Value
                          </label>
                          <div className="col-sm-8">
                            <input
                              type="number"
                              id="numvalue"
                              className="form-control"
                              {...register("numvalue", {
                                required: "Value is required",
                              })}
                            />
                            {errors.numvalue && (
                              <div className="text-danger mt-1">
                                {errors.numvalue.message}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-1">
                        {!isUpdating ? (
                          <button type="submit" className="btn btn-primary">Add</button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleSubmit(handleUpdate)}
                          >
                            Update
                          </button>
                        )}
                      </div>


                    </div>
                  </div>
                </div>

                <div className="card mt-3">
                  <div className="card-body p-0">
                    <DataGrid
                      rows={filteredData}
                      columns={columns}
                      pageSize={5}
                      rowsPerPageOptions={[5]}
                      disableSelectionOnClick
                    />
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

export default LeaveList;
