import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAddRootUserMutation } from "../../store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails } from "../../store/Utils";


function Organization_Create_User() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();


  const rootDetails = getUserDetails()
  const navigate = useNavigate();

  const [errorMessage, setErrorMessage] = useState();
  const [addRootUser, { isLoading }] = useAddRootUserMutation();


  const onSubmit = async (data) => {
    try {
      const parsedData = {
        ...data,
      };

      await addRootUser(parsedData).unwrap();
      toast.success("Organization User Created Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
      if (error.data && error.data.error) {
        setErrorMessage("Organization User already exists");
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
          <span>New Organization User</span>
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


                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          User Name<span className=" mandatory_color text-danger ps-1">*</span>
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
                            <span className="text-danger">
                              {errors.name.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="email"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Email<span className=" mandatory_color text-danger ps-1">*</span>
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
                            <span className="text-danger">
                              {errors.email.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="password"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
                        >
                          Password<span className=" mandatory_color text-danger ps-1">*</span>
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
                            <span className="text-danger">
                              {errors.password.message}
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
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded"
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
                            defaultValue={rootDetails?.name}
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
                        <span className=" mandatory_color ">
                          *
                        </span>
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
                            <div className="text-danger mb-2">
                              {errorMessage}
                            </div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center">
                            <button type="submit" className="btn btn-primary w-50">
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

export default Organization_Create_User;
