import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useAddDatabaseMutation,
  useGetAllOrgAdminListQuery,
} from "../../store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails } from "../../store/Utils";

function Add_Database() {
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      host: "localhost",
      port: "5432",
      username: "wt",
      password: "pass@wt",
    },
  });

  const [selectedOrg, setSelectedOrg] = useState("");

  const getCookie = getUserDetails();

  const navigate = useNavigate();

  const { data: orglist } = useGetAllOrgAdminListQuery();
  const [errorMessage, setErrorMessage] = useState();

  const [addDatabase, { isLoading }] = useAddDatabaseMutation();

  const onSubmit = async (data) => {
    try {
      const parsedData = {
        ...data,
        port: parseInt(data.port, 10),
      };

      await addDatabase(parsedData).unwrap();
      toast.success("Database Added Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
      if (error.data && error.data.error) {
        setErrorMessage("Database already exists");
      } else {
        setErrorMessage("An error occurred");
      }
      setTimeout(() => {
        setErrorMessage(null);
      }, 3000);
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Add DataBase</span>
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
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="database"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Select Organization
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("name", {
                              required: "Please select Branch Name",
                            })}
                            onChange={(e) => setSelectedOrg(e.target.value)}
                          >
                            <option value=""> Select Organization</option>
                            {orglist
                              ?.filter((org) => org?.deleted === false)
                              .map((org, i) => (
                                <Fragment key={i}>
                                  <option value={org?.name}>{org?.name}</option>
                                </Fragment>
                              ))}
                          </select>
                          {errors.database && (
                            <span className="text-danger">
                              {errors.database.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Database Name */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="branch"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          DataBase
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("org", {
                              // required: " DataBase is required",
                            })}
                          >
                            {orglist
                              ?.filter(
                                (org) =>
                                  org?.deleted === false &&
                                  org?.name === selectedOrg
                              )
                              .map((org, i) => (
                                <option key={i} value={org?.org}>
                                  {org?.org}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Host Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="host"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Host Name
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Host Name"
                            {...register("host", {
                              required: "Host Name is required",
                            })}
                          />
                          {errors.host && (
                            <span className="text-danger">
                              {errors.host.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Port No */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="port"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Port No
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="number"
                            className="form-control"
                            placeholder="Port No"
                            {...register("port", {
                              required: "Port No is required",
                            })}
                          />
                          {errors.port && (
                            <span className="text-danger">
                              {errors.port.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* User Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="username"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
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
                            placeholder="User Name"
                            {...register("username", {
                              required: "User Name is required",
                            })}
                          />
                          {errors.username && (
                            <span className="text-danger">
                              {errors.username.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Password */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="password"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Password{" "}
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="password"
                            className="form-control"
                            placeholder="Password"
                            {...register("password", {
                              required: "Password is required",
                            })}
                          />
                          {errors.password && (
                            <span className="text-danger">
                              {errors.password.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Created By */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="createdby"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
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
                            defaultValue={getCookie?.name}
                            readOnly
                            placeholder="Created By"
                            {...register("createdby", {
                              required: "Created By is required",
                            })}
                          />
                          {errors.branch && !getValues("branch") && (
                            <span className="text-danger">
                              {errors.branch.message}
                            </span>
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

                    {/* Submit Button */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pinCode"
                          className="col-sm-2 col-form-label"
                        >
                          {errorMessage && (
                            <div className="text-danger mb-2">
                              {errorMessage}
                            </div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {isLoading ? "Loading..." : "Add"}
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

export default Add_Database;
