import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useCreateOrgAdminMutation } from "../../store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUserDetails } from "../../store/Utils";

function Create_Organization() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const getCookie = getUserDetails();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState();
  const [createOrgAdmin, { isLoading }] = useCreateOrgAdminMutation();

  const onSubmit = async (data) => {
    try {
      const parsedData = {
        ...data,
        licences: parseInt(data.licences, 10),
      };

      await createOrgAdmin(parsedData).unwrap();
      toast.success("Organization Created Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
      if (error.data && error.data.error) {
        setErrorMessage("Organization Code already exists");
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
          <span>New Organization</span>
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
                    {/* Row for Input Fields */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          OrganizationCode<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Organization Code"
                            {...register("org", {
                              required: " Organization Code is required",
                            })}
                          />
                          {errors.org && (
                            <span className="text-danger">
                              {errors.org.message}
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor="deleted"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Status<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-control"
                            {...register("deleted", {
                              required: "Status is required",
                            })}
                          >
                            <option value="false">Active</option>
                          </select>
                          {errors.deleted && (
                            <span className="text-danger">
                              {errors.deleted.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Second Row for Input Fields     Address */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                        OrganizationName<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Organization Name"
                            {...register("name", {
                              required: " Organization Name is required",
                            })}
                          />
                          {errors.org && (
                            <span className="text-danger">
                              {errors.org.message}
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Licences<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Licences"
                            {...register("licences", {
                              required: " Licences is required",
                            })}
                          />
                          {errors.licences && (
                            <span className="text-danger">
                              {errors.licences.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="address"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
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
                            rows={1}
                          ></textarea>
                          {errors.address && (
                            <span className="text-danger">
                              {errors.address.message}
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor="start"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Start<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="date"
                            className="form-control"
                            placeholder="Start"
                            {...register("start", {
                              required: "Start is required",
                            })}
                          />
                          {errors.start && (
                            <span className="text-danger">
                              {errors.start.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="phone"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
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
                              required: " City is required",
                            })}
                          />
                          {errors.city && (
                            <span className="text-danger">
                              {errors.city.message}
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor="email"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Expire<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="date"
                            className="form-control"
                            placeholder="Expire"
                            {...register("expire", {
                              required: " Expire is required",
                            })}
                          />
                          {errors.expire && (
                            <span className="text-danger">
                              {errors.expire.message}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="state"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          State<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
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

                        <label
                          htmlFor="country"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Createdby<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control custom-update-input shadow-none"
                            placeholder="Createdby"
                            readOnly
                            defaultValue={getCookie?.name}
                            {...register("createdby", {
                              required: "Createdby is required",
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

                    {/* Fifth Row for Input Fields */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="state"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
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
                            {...register("country", {
                              required: "Country is required",
                            })}
                          // defaultValue={userDetails?.name}
                          />
                          {errors.country && (
                            <span className="text-danger">
                              {errors.country.message}
                            </span>
                          )}
                        </div>

                        <div className="col-sm-4"></div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="expire"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Pin Code<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                         
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="type"
                            className="form-control"
                            placeholder="Pin Code"
                            {...register("pincode", {
                              required: "  Pin Code is required",
                            })}
                          />
                          {errors.pincode && (
                            <span className="text-danger">
                              {errors.pincode.message}
                            </span>
                          )}
                        </div>

                        <div className="col-sm-4"></div>
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="expire"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Contact Name<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder=" Contact"
                            {...register("contact", {
                              required: "  Contact is required",
                            })}
                          />
                          {errors.contact && (
                            <span className="text-danger">
                              {errors.contact.message}
                            </span>
                          )}
                        </div>

                        <div className="col-sm-4"></div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="expire"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Phone<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Phone"
                            {...register("phone", {
                              required: " Phoneis required",
                            })}
                          />
                          {errors.phone && (
                            <span className="text-danger">
                              {errors.phone.message}
                            </span>
                          )}
                        </div>

                        <div className="col-sm-4"></div>
                      </div>
                    </div>

                    {/* Seventh Row for Input Fields */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="expire"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Email<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                          
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Email"
                            {...register("email", {
                              required: " Email is required",
                            })}
                          />
                          {errors.email && (
                            <span className="text-danger">
                              {errors.email.message}
                            </span>
                          )}
                        </div>

                        <div className="col-sm-4"></div>
                      </div>
                    </div>

                    {/* Submit Button */}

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
                          className="col-sm-2 col-form-label "
                        >
                          {errorMessage && (
                            <div className="text-danger mb-2">
                              {errorMessage}
                            </div>
                          )}
                        </label>

                        <div className="col-sm-4">
                          {/* Submit Button */}
                          <div className="text-center ">
                            <button type="submit" className="btn btn-primary w-50">
                              {isLoading ? "Loading..." : "Add"}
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

export default Create_Organization;
