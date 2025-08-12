import { useForm } from "react-hook-form";
import { useDabaseListQuery, useUpdateDatabaseMutation } from "../../store/Api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails } from "../../store/Utils";
function Update_Database() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm();

  // const rootDetails = JSON.parse(localStorage.getItem("rememberMe"));
  const rootDetails = getUserDetails();
  const navigate = useNavigate();
  const { org } = useParams();

  const { data } = useDabaseListQuery();
  const db = data?.find((b) => b.org === org);

  const [updateDatabase, { isLoading }] = useUpdateDatabaseMutation();

  const onSubmit = async (formData) => {
    try {
      const response = await updateDatabase({
        org: formData.org,
        host: formData.host,
        port: parseInt(formData.port, 10),
        username: formData.username,
        password: formData.password,
        dbping: formData.dbping || "false",
        createdby: formData.createdby,
        deleted: formData.deleted ? "true" : "false",
      });

      if (response) {
        toast.success("Database Updated Successfully!");
        navigate(-1);
      } else {
        toast.error("Failed to update user. Please try again.");
      }
    } catch (error) {
      console.error("Error updating database:", error);
      toast.error("An error occurred while updating the user.");
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Update DataBase</span>
        </h1>
      </div>
      {/* End Page Title */}

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body pt-4">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row gy-1">
                    {/* Organization Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          OrganizationName<span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="name"
                            readOnly
                            defaultValue={db?.orgname}
                            placeholder="Organization Name"
                            {...register("name", {
                              required: "Organization Name required",
                            })}
                          />
                          {errors.name && (
                            <span className="text-danger">{errors.name.message}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* DataBase */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          DataBase<span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="name"
                            readOnly
                            defaultValue={db?.org}
                            placeholder=" company code/ subdomain"
                            {...register("org", {
                              required: "Data Base is required",
                            })}
                          />
                          {errors.Database && (
                            <span className="text-danger">
                              {errors.Database.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/*  Host Name */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Host Name<span className="mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="host"
                            defaultValue={db?.host}
                            placeholder=" Host Name"
                            {...register("host", {
                              required: "Host Name is required",
                            })}
                          />
                          {errors.host && (
                            <span className="text-danger">{errors.host.message}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/*     Port No */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Port No<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="number"
                            className="form-control"
                            id="port"
                            defaultValue={db?.port}
                            placeholder="Port No"
                            {...register("port", {
                              required: "Port No is required",
                            })}
                          />

                          {errors.port && (
                            <span className="text-danger">{errors.port.message}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/*     User Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="email"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          User Name<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="username"
                            placeholder="User Name"
                            defaultValue={db?.username}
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

                    {/*    Password*/}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="password"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Password<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="password"
                            className="form-control"
                            id="password"
                            defaultValue={db?.password}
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

                    {/*     Created By*/}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="userId"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Created By<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            id="created by"
                            readOnly
                            defaultValue={rootDetails?.name}
                            placeholder="Created By"
                            {...register("createdby", {
                              required: "Created By is required",
                            })}
                          />
                          {errors.createdby && !getValues("createdby") && (
                            <span className="text-danger">
                              {errors.createdby.message}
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

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pinCode"
                          className="col-sm-2 col-form-label"
                        >
                          {/* {duplicate_email && (
                              <p className="  text-danger">{duplicate_email}</p>
                            )} */}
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

export default Update_Database;
