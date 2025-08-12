import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateUserMutation,
  useGetAllBranchListQuery,
  useGetAllTeamListQuery,
  useGetListPolicyQuery,
  // useListHolidayQuery,
  useListShiftQuery,
  useListHolidayCalendarQuery,
} from "../../store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "../../store/Utils";

function Create_User() {
  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const navigate = useNavigate();
  const [duplicateEmail, setDuplicateEmail] = useState(null);

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const branchCode = watch("branch") || userDetails?.branch;

  // API hooks
  const [createUser, { isLoading }] = useCreateUserMutation();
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

  const onSubmit = async (formData) => {
    const screenRecordStatus = formData.screenshot ? "true" : "false";
    const profanity = formData.profanity ? "true" : "false";
    try {
      await createUser({
        ...formData,
        screenshot: screenRecordStatus,
        profanity: profanity,
        org: domain,
        branch: formData.branch || userDetails?.branch,
        team: formData.team || userDetails?.team,
      }).unwrap();

      toast.success("User Created Successfully!");
      navigate(-1);
    } catch (error) {
      const errorMessage = error.data?.error
        ? "Email already exists"
        : "An error occurred";
      setDuplicateEmail(errorMessage);
      setTimeout(() => setDuplicateEmail(null), 3000);
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>New User</span>
        </h1>
      </div>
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
                              <option value="">Select Branch</option>
                              <option value="NA">NA</option>
                              {branchData
                                ?.filter((branch) => branch?.deleted === false)
                                .map((branch, i) => (
                                  <Fragment key={i}>
                                    <option value={branch?.branch}>
                                      {branch?.name}
                                    </option>
                                  </Fragment>
                                ))}
                            </select>
                            {errors.branch && (
                              <p className="text-danger">
                                {errors.branch.message}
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
                              <option value="NA">NA</option>
                              {teamList
                                ?.filter((item) => item?.branch === branchCode)
                                ?.filter((team) => team?.deleted === false)
                                .map((team) => (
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
                            placeholder="User Name"
                            {...register("name", {
                              required: "User Name is required",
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
                            className="form-control"
                            id="email"
                            placeholder="Email"
                            {...register("email", {
                              required: "Email is required",
                            })}
                          />
                          {errors.email && (
                            <p className="text-danger">
                              {errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="password"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Password
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="password"
                            className="form-control"
                            id="password"
                            placeholder="Password"
                            {...register("password", {
                              required: "Password is required",
                            })}
                          />
                          {errors.password && (
                            <p className="text-danger">
                              {errors.password.message}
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
                          >
                            <option value="">Select a role</option>
                            <option value="org">org</option>
                            <option value="user">user</option>
                            <option value="team">team</option>
                            <option value="branch">branch</option>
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
                            {shiftlist?.map((shiftlist, index) => (
                              <option key={index} value={shiftlist.name}>
                                {shiftlist.name}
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
                              <option key={index} value={holiday.name}>
                                {holiday.name}
                              </option>
                            ))}
                          </select>

                          {/* {errors.calendarname && (
                            <p className="text-danger">
                              {errors.calendarname.message}
                            </p>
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
                              // required: "Please select Security Policy",
                            })}
                          >
                            <option value="">Select a Security Policy</option>
                            {policyList?.map((item) => (
                              <option key={item?.name} value={item?.policy}>
                                {item?.name}
                              </option>
                            ))}
                          </select>
                          {errors?.winpolicy && (
                            <p className="text-danger">{errors.role.message}</p>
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

                            {/* <span className="ms-1 fw-semibold">
                              {watch("screenRecord") ? "ON" : "OFF"}
                            </span> */}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Profanity  Record  Report*/}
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

                            {/* <span className="ms-1 fw-semibold"> */}
                            {/* {watch("profanityreport") ? "ON" : "OFF"} */}
                            {/* </span> */}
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
                          >
                            <option value="false">Active</option>
                            {/* <option value="true">true</option> */}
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
                          <span className=" mandatory_color text-danger">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="created by"
                            defaultValue={userDetails?.name}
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
                          {duplicateEmail && (
                            <p className="  text-danger">{duplicateEmail}</p>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center ">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {isLoading ? "Loading..." : "Save"}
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

export default Create_User;
