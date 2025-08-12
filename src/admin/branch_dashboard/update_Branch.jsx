import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetAllBranchListQuery,
  useUpdateBranchMutation,
} from "../../store/Api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails, getSubdomain } from "../../store/Utils";
function Update_Branch() {
  const {
    register,
    handleSubmit,

    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const { branch } = useParams();

  const { data, isLoading, isError } = useGetAllBranchListQuery(
    `org=${domain}`
  );
  const [errorMessage, setErrorMessage] = useState(false);

  useEffect(() => { }, [data]);

  const branchData = data?.find(
    (b) => b.branch.toLowerCase() === branch.toLowerCase()
  );

  const [updateBranch, { isLoading: isUpdating }] = useUpdateBranchMutation();

  const onSubmit = async (updateData) => {
    try {
      const response = await updateBranch({
        org: domain,
        branch: updateData.branch,
        name: updateData.name,
        address: updateData.address,
        city: updateData.city,
        state: updateData.state,
        country: updateData.country,
        pincode: updateData.pincode,
        deleted: updateData.deleted,
        createdBy: updateData.createdBy,
      });

      if (response.error) {
        setErrorMessage(response.error.data);
        setTimeout(() => {
          setErrorMessage(false);
        }, 3000);
      } else {
        toast.success(" Branch Updated Successfully !!");
        navigate(-1);
      }
    } catch (error) {
      console.error("Error updating branch:", error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError || !branchData) {
    return <div>Error loading branch data</div>;
  }

  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>Update Branch</span>
        </h1>
      </div>

      {/* Form Section */}
      <section className="section dashboard">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body pt-2">
                  <div className="row gy-1">
                    {/* Branch Code */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-4">
                          <input
                            type="hidden"
                            className="form-control"
                            placeholder="Branch Code"
                            defaultValue={branchData?.branch}
                            readOnly
                            {...register("branch", {
                              required: "Branch Name is required",
                            })}
                          />
                          {errors.branchName && (
                            <p className="text-danger">
                              {errors.branchName.message}
                            </p>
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
                            className="form-control custom-update-input shadow-none"
                            placeholder="Name"
                            readOnly
                            defaultValue={branchData?.name}
                            {...register("name", {
                              required: "Branch Name is required",
                            })}
                          />
                          {errors.name && (
                            <p className="text-danger">{errors.name.message}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Address */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="branchName"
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
                            defaultValue={branchData?.address}
                            {...register("address", {
                              required: "Address is required",
                            })}
                            rows={2}
                          ></textarea>
                          {errors.address && (
                            <p className="text-danger">
                              {errors.address.message}
                            </p>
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
                            defaultValue={branchData?.city}
                            placeholder="City"
                            {...register("city", {
                              required: "City is required",
                            })}
                          />
                          {errors.city && (
                            <p className="text-danger">{errors.city.message}</p>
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
                            className="form-control"
                            defaultValue={branchData?.state}
                            placeholder="State"
                            {...register("state", {
                              required: "State is required",
                            })}
                          />
                          {errors.state && (
                            <p className="text-danger">
                              {errors.state.message}
                            </p>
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
                            className="form-control"
                            placeholder="Country"
                            defaultValue={branchData?.country}
                            {...register("country", {
                              required: "Country is required",
                            })}
                          />
                          {errors.country && (
                            <p className="text-danger">
                              {errors.country.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Pincode */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="pinCode"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Pin Code<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>

                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Pin Code"
                            defaultValue={branchData?.pincode}
                            {...register("pincode", {
                              required: " Pin Code is required",
                            })}
                          />

                          {errors.pincode && (
                            <p className="text-danger">
                              {errors.pincode.message}
                            </p>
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
                            defaultValue={
                              branchData?.deleted ? "true" : "false"
                            }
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
                            placeholder="Created By"
                            readOnly
                            defaultValue={userDetails?.name}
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
                          className="col-sm-2 col-form-label"
                        >
                          {errorMessage && (
                            <div className="text-danger ">{errorMessage}</div>
                          )}
                        </label>
                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center mt-3">
                            <button
                              type="submit"
                              className="btn btn-primary w-50"
                            >
                              {isUpdating ? "Updating..." : "Update "}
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

export default Update_Branch;
