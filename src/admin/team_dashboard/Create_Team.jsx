import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form"; // Import useForm

import { useCreateTeamMutation, useGetAllBranchListQuery } from "@/store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "@/store/Utils";

function CreateTeam() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const [createTeam, { isLoading }] = useCreateTeamMutation();
  const { data: branchdata, refetch } = useGetAllBranchListQuery(
    `org=${domain}${
      userDetails?.role === "branch" ? `&branch=${userDetails?.branch}` : ""
    }`
  );

  const [errorMessage, setErrorMessage] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const onSubmit = async (data) => {
    try {
      const response = await createTeam({
        org: domain,
        branch: data.branchName || userDetails?.branch,
        name: data.name,
        team: data.teamName,
        address: data.address,
        workinghours: data.workinghours, // Correct field name
        deleted: data.deleted,
        createdby: data.createdBy,
      });

      if (response.error) {
        setErrorMessage(response.error.data.error);
      } else {
        toast.success("Team Created Successfully !!");
        navigate(-1);
      }
      setTimeout(() => {
        setErrorMessage(false);
      }, 3000);
    } catch (err) {
      setErrorMessage("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>New Team</span>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body pt-2">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row gy-1">
                    {["org", "root"]?.includes(userDetails?.role) && (
                      <div className="col-md-12">
                        <div className="form-group row branch-name-section">
                          <label
                            htmlFor="branchName"
                            className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                          >
                            Branch Name<span className=" mandatory_color text-danger ps-1">
                              *
                            </span>
                           
                          </label>
                          <div className="col-sm-4">
                            <select
                              className="form-select"
                              {...register("branchName", {
                                required: "Please select Branch Name",
                              })}
                            >
                              {branchdata
                                ?.filter((branch) => branch?.deleted === false)
                                ?.map((branch) => (
                                  <option
                                    key={branch?.branch}
                                    value={branch?.branch}
                                  >
                                    {branch?.name}
                                  </option>
                                ))}
                            </select>
                            {errors.branchName && (
                              <p className="text-danger">
                                {errors.branchName.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Team Name */}
                    <div className="col-md-12">
                      <div className="form-group row ">
                        <div className="col-sm-4">
                          <input
                            type="hidden"
                            className="form-control"
                            id="teamName"
                            value="teamName"
                            placeholder="Team Code"
                            {...register("teamName", {
                              required: "Team Code is required",
                            })}
                          />
                          {errors.teamName && (
                            <span className="text-danger">
                              Team Code is required
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Team Name<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            placeholder="Team Name"
                            {...register("name", {
                              required: "Team Name is required",
                            })}
                          />
                          {errors.name && (
                            <p className="text-danger">{errors.name.message}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* office hrs */}
                    {/* <div className="col-md-12">
                      <div className="form-group row">
                        <label className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1">
                          Working Hours<span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="number"
                            className="form-control"
                            placeholder="Working Hours"
                            {...register("workinghours", {
                              required: "Working Hours is required",
                            })}
                          />
                          {errors.workinghours && (
                            <p className="text-danger">
                              {errors.workinghours.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div> */}

                    {/* address */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="teamName"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Address<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <textarea
                            className="form-control"
                            placeholder="Address"
                            {...register("address", {
                              required: "Address is required",
                            })}
                            rows={2}
                          ></textarea>
                          {errors.address && (
                            <span className="text-danger">
                              Address is required
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="deleted"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Status<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("deleted", {
                              required: "Please select Status",
                            })}
                          >
                            <option value="false">Active</option>
                          </select>
                          {errors.status && (
                            <p className="text-danger">
                              {errors.status.message}
                            </p>
                          )}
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
                          Created By<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none "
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
                        <span className=" mandatory_color ">*</span>
                        Mandatory fields
                      </p>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pinCode"
                          className="col-sm-2 col-form-label"
                        >
                          {errorMessage && (
                            <div className="text-danger ">{errorMessage}</div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {isLoading ? "Saving..." : "Save"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default CreateTeam;
