import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form"; // Import useForm
import {
  useGetAllTeamListQuery,
  useUpdateTeamMutation,
  useGetAllBranchListQuery,
} from "@/store/Api";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { getUserDetails, getSubdomain } from "@/store/Utils";
function Update_Team() {
  const [errorTeam, setErrorTeam] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const navigate = useNavigate();
  const { team } = useParams();

  const { data: branchdata } = useGetAllBranchListQuery(
    `org=${domain}${
      userDetails?.role === "branch" ? `&branch=${userDetails?.branch}` : ""
    }`
  );

  const { data: teamData } = useGetAllTeamListQuery(
    `org=${domain}${
      userDetails?.role === "branch" ? `&branch=${userDetails?.branch}` : ""
    }`
  );

  const data = teamData?.find(
    (b) => b?.team?.toLowerCase() === team.toLowerCase()
  );
  const branch_modify = branchdata?.filter((b) => {
    return b?.branch === data?.branch || b?.deleted === false;
  });

  const [updateTeam, { isLoading }] = useUpdateTeamMutation();

  const onSubmit = async (updateData) => {
    try {
      const response = await updateTeam({
        org: domain,
        team: updateData.teamName,
        branch: updateData.branchName,
        name: updateData.name,
        workinghours: updateData.workinghours, // Include office hours here
        deleted: updateData.deleted,
        createdBy: updateData.createdBy,
      });

      if (response.error) {
        setErrorTeam(response.error.data);

        setTimeout(() => {
          setErrorTeam(false);
        }, 3000);
      } else {
        navigate(-1);
        toast.success(" Team Updated Successfully !!");
      }
    } catch (error) {
      console.error("Error updating branch:", error);
    }
  };

  useEffect(() => {
    if (data) {
      reset({
        branchName: data?.branch,
      });
    }
  }, [reset, data, data?.branch]);

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Update Team</span>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body pt-2">
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* Branch Code */}
                  <div className="row gy-1">
                    {/* Branch Code */}
                    {["org", "root"]?.includes(userDetails?.role) && (
                      <div className="col-md-12">
                        <div className="form-group row">
                          <label
                            htmlFor="branchName"
                            className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                          >
                            Branch Name
                            <span className=" mandatory_color text-danger mx-1">
                              *
                            </span>
                          </label>
                          <div className="col-sm-4">
                            <select
                              className="form-select"
                              {...register("branchName")}
                            >
                              {branch_modify?.map((branch) => (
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
                      <div className="form-group row branch-name-section">
                        {/* <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Team Name
                          <span className=" mandatory_color text-danger">*</span>
                        </label> */}
                           <label
                            htmlFor="branchName"
                            className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                          >
                            Team Name
                            <span className=" mandatory_color text-danger mx-1">
                              *
                            </span>
                          </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="name"
                            readOnly
                            placeholder=" Team Name"
                            defaultValue={data?.name}
                            {...register("name")}
                          />
                          {errors.name && (
                            <p className="text-danger">{errors.name.message}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Team code */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-4">
                          <input
                            type="hidden"
                            className="form-control"
                            id="teamName"
                            placeholder="Team Code"
                            value={data?.team}
                            defaultValue={data?.team}
                            {...register("teamName")}
                          />
                        </div>
                      </div>
                    </div>
                    {/* office hrs */}
                    {/* <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="officehours"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Working Hours
                          <span className="mandatory_color text-danger mx-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="number"
                            className="form-control"
                            id="workinghours"
                            placeholder="Working Hours"
                            defaultValue={data?.workinghours} // Populate with existing data or leave blank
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

                    {/* Status */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="deleted"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Status
                          <span className=" mandatory_color text-danger mx-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("deleted", {
                              required: "Please select Status",
                            })}
                            defaultValue={data?.deleted ? "true" : "false"}
                          >
                            <option value="false">Active</option>
                            <option value="true">Inactive</option>
                          </select>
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
                          Created By
                          <span className=" mandatory_color text-danger mx-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="createdBy"
                            defaultValue={data?.createdby}
                            readOnly
                            placeholder="Created by"
                            {...register("createdBy")}
                          />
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
                          {errorTeam && (
                            <div className="text-danger ">{errorTeam}</div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center mt-3">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {isLoading ? "Loading..." : "Update"}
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

export default Update_Team;
