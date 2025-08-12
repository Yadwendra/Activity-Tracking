import { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetAllUserQuery,
  useUpdateUserMutation,
  // useListHolidayQuery,
} from "@/store/Api";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "@/utils/loader/Loader";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "@/store/Utils";
import {
  useGetAllBranchListQuery,
  useGetAllTeamListQuery,
  useGetListPolicyQuery,
  useListShiftQuery,
  useListHolidayCalendarQuery,
} from "../../store/Api";

function Update_User() {
  const { email } = useParams();
  const navigate = useNavigate();

  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const [duplicate_email, setDuplicateEmail] = useState();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { winpolicy: "" },
  });
  const branchCode = watch("branch") || userDetails?.branch;

  const { data, isLoading, isFetching, refetch } = useGetAllUserQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`
  );

  const { data: shiftlist } = useListShiftQuery(
    `${domain}&branch=${userDetails?.branch}&team=${userDetails?.team}`
  );

  const { data: holidays } = useListHolidayCalendarQuery(
    `${domain}&branch=${userDetails?.branch}&team=${userDetails?.team}`
  );

  const { data: policyList } = useGetListPolicyQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`
  );
  const shouldFetch = userDetails?.role !== "team";
  const { data: branchData } = useGetAllBranchListQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`,
    {
      skip: !shouldFetch,
    }
  );
  const { data: teamList } = useGetAllTeamListQuery(
    `org=${domain}${
      userDetails?.role === "branch"
        ? `&branch=${userDetails?.branch}`
        : userDetails?.role === "team"
        ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
        : ""
    }`,
    {
      skip: !shouldFetch,
    }
  );
  const userData = data?.find((b) => b?.email === email);
  const branch_modify = branchData?.filter((b) => {
    return b?.branch === userData?.branch || b?.deleted === false;
  });

  const [updateUser, { isLoading: mutation_loading }] = useUpdateUserMutation();

  const onSubmit = async (formData) => {
    const screenRecordStatus = formData.screenshot ? "true" : "false";
    const profanity = formData.profanity ? "true" : "false";
    try {
      const response = await updateUser({
        org: domain,
        screenshot: screenRecordStatus,
        profanity: profanity,
        branch: formData.branch || "NA",
        team: formData.team || "NA",
        name: formData.name,
        email: formData.email,
        role: formData.role,
        shift: formData?.shift,
        holiday: formData?.holiday,
        createdby: formData.createdby,
        deleted: formData.deleted,
        winpolicy: formData?.winpolicy,
        // deleted: formData.deleted ? "true" : "false",
      });

      if (response) {
        toast.success(" User Updated Successfully !!");
        navigate(-1);
      }
    } catch (error) {
      if (error?.data?.error) {
        setDuplicateEmail(error.data.error);
      }
      setTimeout(() => {
        setDuplicateEmail(null);
      }, 3000);
    }
  };

  useEffect(() => {
    if (userData) {
      reset({
        branch: userData?.branch || "NA",
        team: userData?.team || "NA",
        name: userData?.name || "",
        email: userData?.email || "",
        role: userData?.role || "",
        shift: userData?.shift || "", // Shift Data Set
        holiday: userData?.holiday || "", // Holiday Data Set
        winpolicy: userData?.winpolicy || "",
        screenshot: userData?.screenshot || "",
        profanity: userData?.profanity || "",
        clientsetup: userData?.clientsetup || "No",
        deleted: userData?.deleted ? "true" : "false",
      });
    }
  }, [reset, userData]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isFetching || isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Update User</span>
        </h1>
      </div>
      {/* End Page Title */}

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body pt-2">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row gy-1">
                    {/* Branch */}
                    {["org", "root"]?.includes(userDetails?.role) && (
                      <div className="col-md-12">
                        <div className="form-group row">
                          <label
                            htmlFor="branchName"
                            className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                          >
                            Branch Name
                            <span className=" mandatory_color text-danger ps-1">
                              *
                            </span>
                          </label>
                          <div className="col-sm-4">
                            <select
                              className="form-select"
                              {...register("branch", {
                                required: "Please select Branch Name",
                              })}
                            >
                              <option value="NA">N A</option>
                              {branch_modify?.map((branch, i) => (
                                <Fragment key={i}>
                                  <option value={branch?.branch}>
                                    {branch?.name}
                                  </option>
                                </Fragment>
                              ))}
                            </select>
                            {errors?.branch && (
                              <p className="text-danger">
                                {errors?.branch?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* team */}

                    {userDetails?.role !== "team" && (
                      <div className="col-md-12">
                        <div className="form-group row">
                          <label
                            htmlFor="team"
                            className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                          >
                            Team Name
                            <span className=" mandatory_color text-danger ps-1">
                              *
                            </span>
                          </label>
                          <div className="col-sm-4">
                            <select
                              className="form-select"
                              {...register("team", {
                                required: "Please select Team Name",
                              })}
                            >
                              <option value="">Select Team</option>
                              <option value="NA">N A</option>
                              {teamList
                                ?.filter((item) => item?.branch === branchCode)
                                ?.map((team) => (
                                  <Fragment key={team?.team}>
                                    <option value={team?.team}>
                                      {team?.name}
                                    </option>
                                  </Fragment>
                                ))}
                            </select>
                            {errors.team && (
                              <p className="text-danger">
                                {errors.team.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          User Name
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            defaultValue={userData?.name}
                            placeholder=" Name"
                            {...register("name", {
                              required: " Name is required",
                            })}
                          />
                          {errors.name && (
                            <p className="text-danger">{errors.name.message}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="email"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Email
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="email"
                            defaultValue={userData?.email}
                            readOnly
                            placeholder="Email"
                            {...register("email", {
                              required: "Email is required",
                            })}
                          />
                          {errors.name && (
                            <p className="text-danger">{errors.name.message}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Client Installed	 */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="clientsetup"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Client Installed
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className={`form-control custom-update-input shadow-none ${
                              userData?.clientsetup
                                ? "text-success"
                                : "text-danger"
                            }`}
                            id="clientsetup"
                            value={userData?.clientsetup ? "Yes" : "No"}
                            readOnly
                            placeholder="Client Installed"
                            {...register("clientsetup", {
                              required: "Client Installed is required",
                            })}
                          />
                          {errors.clientsetup && (
                            <p className="text-danger">
                              {errors.clientsetup.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/*     Activated On	 */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="clientsetupdate"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Activated On
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="clientsetupdate"
                            defaultValue={
                              userData?.clientsetupdate
                                ? new Date(
                                    userData.clientsetupdate
                                  ).toLocaleDateString()
                                : "N/A"
                            }
                            readOnly
                            placeholder="   Activated On"
                            {...register("clientsetupdate", {
                              required: "     Activated On is required",
                            })}
                          />
                          {errors.clientsetupdate && (
                            <p className="text-danger">
                              {errors.clientsetupdate.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/*    Serial No.	 */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="clientserialnumber"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Serial No
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="clientserialnumber"
                            defaultValue={userData?.clientserialnumber || "N/A"}
                            readOnly
                            placeholder="   Serial No"
                            {...register("clientserialnumber", {
                              required: "    Serial No is required",
                            })}
                          />
                          {errors.clientserialnumber && (
                            <p className="text-danger">
                              {errors.clientserialnumber.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="team"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Role
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("role", {
                              required: "Please select Role",
                            })}
                            defaultValue={userData?.role}
                          >
                            <option value="org">Org</option>
                            <option value="branch">Branch</option>
                            <option value="team">Team</option>
                            <option value="user">User</option>
                          </select>

                          {errors.role && (
                            <p className="text-danger">{errors.role.message}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Shift Name */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="team"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Shift Name
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("shift", {
                              required: "Please select Shift Name",
                            })}
                          >
                            <option value="">Select Shift Name</option>
                            {shiftlist?.map((item, index) => (
                              <option
                                key={index}
                                value={item.name}
                                selected={userData?.shift === item.name}
                              >
                                {item.name}
                              </option>
                            ))}
                          </select>

                          {errors.calendarname && (
                            <p className="text-danger">
                              {errors.calendarname.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Calendar */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="team"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Calendar Name
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("holiday", {
                              // required: "Please select Holiday Calendar Name",
                            })}
                          >
                            <option value="">
                              Select Holiday Calendar Name
                            </option>
                            {holidays?.map((holiday, index) => (
                              <option
                                key={index}
                                value={holiday.name}
                                selected={userData?.holiday === holiday.name}
                              >
                                {holiday.name}
                              </option>
                            ))}
                          </select>

                          {/* {errors.calendarname && (
                            <p className="text-danger">{errors.calendarname.message}</p>
                          )} */}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="team"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Security Policy
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("winpolicy", {
                              required: "Please select Security Policy",
                            })}
                          >
                            <option value="" disabled>
                              Select a Security Policy
                            </option>
                            {policyList?.map((item, i) => (
                              <option key={i} value={item?.policy}>
                                {item?.name}
                              </option>
                            ))}
                          </select>
                          {errors.winpolicy && (
                            <p className="text-danger">
                              {errors.winpolicy.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Screen Record */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="screenRecord"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Record Screen
                          <span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4 d-flex align-items-center">
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input border border-dark p-2"
                              id="screenshot"
                              {...register("screenshot")}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Profanity  Report*/}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="screenRecord"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Record Profanity
                          <span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4 d-flex align-items-center">
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input border border-dark p-2"
                              id="profanity"
                              {...register("profanity")}
                            />
                          </div>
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
                          Status
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("deleted", {
                              required: "Please select Status",
                            })}
                            defaultValue={userData?.deleted ? "true" : "false"}
                          >
                            <option value="false">Active</option>
                            <option value="true">Inactive</option>
                          </select>
                          {errors.status && (
                            <p className="text-danger">
                              {errors.status.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="userId"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Created By
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="created by"
                            defaultValue={userData?.createdby}
                            readOnly
                            placeholder="Created By"
                            {...register("createdby", {
                              required: "Created By is required",
                            })}
                          />
                          {errors.createdby && (
                            <p className="text-danger">
                              {errors.createdby.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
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
                          {duplicate_email && (
                            <p className="  text-danger">{duplicate_email}</p>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center mt-3">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {mutation_loading ? "Loading..." : "Update"}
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

export default Update_User;
