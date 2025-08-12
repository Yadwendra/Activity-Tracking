import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getSubdomain, getUserDetails } from "@/store/Utils";
import { useGetListPolicyQuery, useUpdatePolicyMutation } from "@/store/Api";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

function Update_Policy() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails();
  const domain = getSubdomain();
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

  const { policyId } = useParams();
  const {
    data: policyList,
    // isLoading: isPolicyLoading,
    // error: policyError,
  } = useGetListPolicyQuery(
    `org=${domain}${userDetails?.role === "branch"
      ? `&branch=${userDetails?.branch}`
      : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`
  );
  const [updatePolicy, { isLoading: isUpdating }] = useUpdatePolicyMutation();

  const [errorMessage, setErrorMessage] = useState("");

  const PolicyData = policyList?.find((p) => p?.policy === policyId);
  useEffect(() => {
    if (policyList && PolicyData) {
      reset({
        policyCode: PolicyData?.policy || "",
        name: PolicyData?.name || "",
        createdBy: userDetails?.name || "",
        checkboxes: [
          PolicyData?.commandprompt && "Command Prompt",
          PolicyData?.controlpanel && "Control Panel",
          PolicyData?.taskmanager && "Task Manager",
          PolicyData?.usb && "USB Storage Devices",
          PolicyData?.recyclebin && "Recycle Bin",

          PolicyData?.switchuser && "Switch User",
          PolicyData?.registryeditor && "Registry Editor",
          PolicyData?.powershell && "Power Shell",
          PolicyData?.rundialog && "Run Dialog",
          PolicyData?.copypaste && "Copy Paste",

        ].filter(Boolean),
      });
    }
  }, [PolicyData, policyList, reset, userDetails?.name]);

  const onSubmit = async (updateData) => {
    try {
      const selectedCheckboxes = Array.isArray(updateData?.checkboxes)
        ? updateData?.checkboxes
        : [updateData?.checkboxes]?.filter(Boolean);

      const response = await updatePolicy({
        org: domain,
        policy: updateData?.policyCode,
        name: updateData?.name,
        commandprompt: selectedCheckboxes?.includes("Command Prompt")
          ? "true"
          : "false",
        controlpanel: selectedCheckboxes?.includes("Control Panel")
          ? "true"
          : "false",
        taskmanager: selectedCheckboxes?.includes("Task Manager")
          ? "true"
          : "false",
        Usb: selectedCheckboxes?.includes("USB Storage Devices")
          ? "true"
          : "false",
        recyclebin: selectedCheckboxes?.includes("Recycle Bin")
          ? "true"
          : "false",
        switchuser: selectedCheckboxes?.includes("Switch User")
          ? "true"
          : "false",
        registryeditor: selectedCheckboxes?.includes("Registry Editor")
          ? "true"
          : "false",
        powershell: selectedCheckboxes?.includes("Power Shell")
          ? "true"
          : "false",
        rundialog: selectedCheckboxes?.includes("Run Dialog")
          ? "true"
          : "false",
        copypaste: selectedCheckboxes?.includes("Copy Paste")
          ? "true"
          : "false",
        createdby: updateData?.createdBy,
      });

      if (response.error) {
        const errorMsg =
          typeof response.error.data === "string"
            ? response.error.data
            : response.error.data?.message || "An unknown error occurred.";
        setErrorMessage(errorMsg);
        setTimeout(() => setErrorMessage(""), 3000);
      } else {
        toast.success("Policy Updated Successfully!");
        navigate(-1);
      }
    } catch (error) {
      console.error("Error updating policy:", error);
      setErrorMessage(error.data?.message || "An error occurred.");
      setTimeout(() => setErrorMessage(""), 3000);
    }
  };


  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Update Policy</span>
        </h1>
      </div>

      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card shadow">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Policy Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Policy Name<span className="text-danger mandatory_color ps-1">*</span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            placeholder="Policy Name"
                            readOnly
                            {...register("name", {
                              required: "Policy Name is required",
                            })}
                          />
                          {errors?.name && (
                            <p className="text-danger">
                              {errors?.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1">
                          Options Disable<span className="text-danger mandatory_color">*</span>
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

                              {/* First Column */}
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
                                    {...register("checkboxes", {
                                      setValueAs: (value) => (Array.isArray(value) ? value : [])
                                    })}
                                  />
                                  <label className="form-check-label ps-1" htmlFor={`checkbox-${index}`}>
                                    {option}
                                  </label>
                                </div>
                              ))}
                            </div>
                            <div className="col-sm-4">
                              {/* Second Column */}
                              {[
                                "USB Storage Devices",
                                "Recycle Bin",
                                "Power Shell",
                                "Run Dialog",
                                "Copy Paste"
                              ].map((option, index) => (
                                <div key={index} className="form-check mb-2">
                                  <input
                                    type="checkbox"
                                    className="form-check-input border border-secondary"
                                    id={`checkbox-${index + 3}`} // To avoid duplicate IDs
                                    value={option}
                                    {...register("checkboxes", {
                                      setValueAs: (value) => (Array.isArray(value) ? value : [])
                                    })}
                                  />
                                  <label className="form-check-label" htmlFor={`checkbox-${index + 3}`}>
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
                            placeholder="Created By"
                            readOnly
                            {...register("createdBy", {
                              required: "Created By is required",
                            })}
                          />
                          {errors?.createdBy && (
                            <p className="text-danger">
                              {errors?.createdBy?.message}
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
                    <div className="col-sm-7">
                      <div className="text-center">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={isUpdating}
                        >
                          {isUpdating ? "Updating..." : "Update"}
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
          </div>
        </form>
      </section>
    </>
  );
}

export default Update_Policy;

