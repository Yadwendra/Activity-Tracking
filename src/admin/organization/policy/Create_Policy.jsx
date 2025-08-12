import { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreatePolicyMutation } from "@/store/Api";
import { getUserDetails, getSubdomain } from "@/store/Utils";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function CreatePolicy() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails();
  const domain = getSubdomain();

  const [errorMessage, setErrorMessage] = useState("");
  const [createPolicy, { isLoading }] = useCreatePolicyMutation();
  const navigate = useNavigate();

  const selectedOptions = watch("checkboxes", []);
  const allChecked = selectedOptions.length === 10; // Adjust based on total checkboxes

  const toggleAll = () => {
    if (allChecked) {
      setValue("checkboxes", []);
    } else {
      setValue("checkboxes", [
        "Command Prompt",
        "Control Panel",
        "Task Manager",
        "Switch User",
        "Registry Editor",
        "USB Storage Devices",
        "Recycle Bin",
        "Power Shell",
        "Run Dialog",
        "Copy Paste",
      ]);
    }
  };

  const onSubmit = async (data) => {
    const checkboxes = Array.isArray(data.checkboxes) ? data.checkboxes : [];
    const payload = {
      org: domain,
      policy: data.policyCode,
      name: data.policyname,
      commandprompt:checkboxes?.includes("Command Prompt")
        ? "true"
        : "false",
      controlpanel:checkboxes?.includes("Control Panel")
        ? "true"
        : "false",
      taskmanager:checkboxes?.includes("Task Manager") ? "true" : "false",
      Usb:checkboxes?.includes("USB Storage Devices") ? "true" : "false",
      Recyclebin:checkboxes?.includes("Recycle Bin") ? "true" : "false",
      Switchuser:checkboxes?.includes("Switch User") ? "true" : "false",
      Registryeditor:checkboxes?.includes("Registry Editor")
        ? "true"
        : "false",
      Powershell:checkboxes?.includes("Power Shell") ? "true" : "false",
      Rundialog:checkboxes?.includes("Run Dialog") ? "true" : "false",
      Copypaste:checkboxes?.includes("Copy Paste") ? "true" : "false",
      createdby: data.createdBy,
    };

    try {
      const response = await createPolicy(payload);
      if (response.error) {
        setErrorMessage(response.error?.data?.error || "An error occurred.");
      } else {
        toast.success("Policy Created Successfully!");
        navigate(-1);
      }
    } catch (err) {
      console.error("Unexpected Error:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>New Policy</span>
        </h1>
      </div>

      {/* Form Section */}
      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card shadow">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Policy Code */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-4">
                          <input
                            type="hidden"
                            className="form-control"
                            value="policyCode"
                            placeholder="Policy Code"
                            {...register("policyCode", {
                              required: "Policy Code is required",
                            })}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Policy Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1">
                          Policy Name<span className="text-danger mandatory_color ps-1">*</span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Policy Name"
                            {...register("policyname", {
                              required: "Policy Name is required",
                            })}
                          />
                          {errors.policyname && (
                            <p className="text-danger">
                              {errors.policyname.message}
                            </p>
                          )}
                        </div>
                      </div>

                    </div>
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1">
                          Options Disable
                          <span className="text-danger mandatory_color">*</span>
                          {/* <div className="form-check"> */}
                          <input
                            className="form-check-input ms-0 border border-secondary"
                            type="checkbox"
                            checked={allChecked}
                            onChange={toggleAll}
                          />
                          <label className="form-check-label ps-1">All</label>
                          {/* </div> */}
                        </div>
                        <div className="col-sm-8">
                          <div className="row">
                            <div className="col-sm-4">

                              {[
                                "Command Prompt",
                                "Control Panel",
                                // "Programs Features",
                                // "IP address Settings",
                                "Task Manager",
                                "Switch User",
                                "Registry Editor",
                                // "Group Policy",
                              ].map((option, index) => (
                                <div key={index} className="form-check mb-2">
                                  <input
                                    type="checkbox"
                                    className="form-check-input border border-secondary"
                                    // className={`form-check-input border border-secondary ${option === "Programs Features" || option === "IP address Settings" ? "ms-1" : ""}`}
                                    id={`checkbox-${index}`}
                                    value={option}
                                    {...register("checkboxes",{
                                      setValueAs: (value) => (Array.isArray(value) ? value : [])
                                    }
                                    )
                                    }
                                  />
                                  <label
                                    className="form-check-label ps-1"
                                    htmlFor={`checkbox-${index}`}
                                  >
                                    {option}
                                  </label>
                                </div>
                              ))}
                            </div>
                            <div className="col-sm-4">
                              {/* Second Column */}
                              {[
                                "USB Storage Devices",
                                // "File Explorer",
                                "Recycle Bin",
                                "Power Shell",
                                "Run Dialog",
                                "Copy Paste",
                              ].map((option, index) => (
                                <div key={index} className="form-check mb-2">
                                  <input
                                    type="checkbox"
                                    className="form-check-input border border-secondary"
                                    id={`checkbox-${index + 3}`} // To avoid duplicate IDs
                                    value={option}
                                    {...register("checkboxes",{
                                      setValueAs: (value) => (Array.isArray(value) ? value : [])
                                    })}
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor={`checkbox-${index + 3}`}
                                  >
                                    {option}
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Created By */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="createdBy"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Created By<span className="text-danger mandatory_color ps-1">*</span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="createdBy"
                            placeholder="Created by"
                            defaultValue={userDetails?.name}
                            readOnly
                            {...register("createdBy", {
                              required: "Created By is required",
                            })}
                          />
                          {errors.createdBy && (
                            <p className="text-danger">
                              {errors.createdBy.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Mandatory Fields Notice */}
                    <div className="col-md-12 px-0">
                      <p className="text-danger ">
                        <span className="fw-bold mandatory_color ">*</span>
                        Mandatory fields
                      </p>
                    </div>

                    {/* Submit Button */}
                    <div className="col-sm-7 text-center">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                      >
                        {isLoading ? "Saving..." : "Save Policy"}
                      </button>
                      {errorMessage && (
                        <p className="text-danger mt-3">{errorMessage}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}

export default CreatePolicy;


