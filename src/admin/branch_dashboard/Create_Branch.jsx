import { useState } from "react";
import { useCreateBranchMutation } from "../../store/Api";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "../../store/Utils";

function Create_Branch() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const userDetails = getUserDetails();
  const userdomain = getSubdomain();

  const [createBranch, { isLoading }] = useCreateBranchMutation();
  const [errorMessage, setErrorMessage] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    const orgValue = userdomain || "";
    const createdbyValue = userDetails?.name || "";

    if (
      !orgValue ||
      !data.branch ||
      !data.name ||
      !data.address ||
      !data.city ||
      !data.state ||
      !data.country ||
      !data.pincode ||
      !createdbyValue
    ) {
      setErrorMessage(
        "All fields are mandatory: org, branch, name, address, city, state, country, pincode, and createdby."
      );
      return;
    }
    try {
      const response = await createBranch({
        org: orgValue,
        branch: data.branch,
        name: data.name,
        address: data.address,
        city: data.city,
        state: data.state,
        country: data.country,
        pincode: data.pincode,
        deleted: data.deleted,
        createdby: createdbyValue,
      });

      if (response.error) {
        setErrorMessage(response.error.data.error);
      } else {
        toast.success(" Branch Created Successfully! ");
        navigate(-1);
      }
      setTimeout(() => {
        setErrorMessage(false);
      }, 3000);
    } catch (err) {
      console.error("Error creating team:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>New Branch</span>
        </h1>
      </div>

      {/* Form Section */}
      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row justify-content-center">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Branch Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-4">
                          <input
                            type="hidden"
                            className="form-control "
                            placeholder="Branch Code"
                            value="branch"
                            {...register("branch", {
                              required: "Branch Code is required",
                            })}
                          />
                          {errors.branch && (
                            <span className="text-danger">
                              {errors.branch.message}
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
                          Branch Name<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control "
                            placeholder="Branch Name"
                            {...register("name", {
                              required: " Branch Name is required",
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

                    {/* Address */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="address"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Address<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <textarea
                            className="form-control "
                            placeholder="Address"
                            {...register("address", {
                              required: "Address is required",
                            })}
                            rows={2}
                          ></textarea>
                          {errors.address && (
                            <span className="text-danger">
                              {errors.address.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* City */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="city"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          City<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="City"
                            {...register("city", {
                              required: "City is required",
                            })}
                          />
                          {errors.city && (
                            <span className="text-danger">
                              {errors.city.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* State */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="state"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          State<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control "
                            placeholder="State"
                            {...register("state", {
                              required: "State is required",
                            })}
                          />
                          {errors.state && (
                            <span className="text-danger">
                              {errors.state.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Country */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="country"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Country<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control "
                            placeholder="Country"
                            {...register("country", {
                              required: "Country is required",
                            })}
                          />
                          {errors.country && (
                            <span className="text-danger">
                              {errors.country.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Pincode */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pincode"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Pin Code<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control "
                            placeholder="Pin Code"
                            {...register("pincode", {
                              required: " Pin Code is required",
                            })}
                          />

                          {errors.pincode && (
                            <span className="text-danger">
                              {errors.pincode.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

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
                        <div className="col-sm-4 ">
                          <select
                            className="form-select  "
                            {...register("deleted", {
                              required: "Please select Status",
                            })}
                          >
                            <option value="false">Active</option>
                          </select>
                          {errors.status && (
                            <span className="text-danger">
                              {errors.status.message}
                            </span>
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
                            className="form-control custom-update-input shadow-none"
                            placeholder="Created By "
                            defaultValue={userDetails?.name}
                            readOnly
                            {...register("createdby", {
                              required: "Created By is required",
                            })}
                          />
                          {errors.createdby && (
                            <span className="text-danger">
                              {errors.createdby.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Mandatory Fields Notice */}
                    <div className="col-md-12 pb-0 mb-0  px-0">
                      <p className="text-danger ">
                        <span className=" mandatory_color">*</span>
                        Mandatory fields
                      </p>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pinCode"
                          className="col-sm-2 col-form-label "
                        >
                          {errorMessage && (
                            <div className="text-danger ">{errorMessage}</div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center ">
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
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}

export default Create_Branch;
