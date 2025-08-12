import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useUpdateOrgSuperAdminMutation,
  useGetAllOrgAdminListQuery,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";



function Update_Organization() {
  const {
    register,
    handleSubmit,

    formState: { errors },
  } = useForm();



  const navigate = useNavigate();
  const { org } = useParams();
  // const [duplicate_org, setDuplicateOrg] = useState();

  const { data } = useGetAllOrgAdminListQuery();
  const userData = data?.find((b) => b.org === org);

  useEffect(() => { }, [data]);

  const [updateOrgSuperAdmin, { isLoading }] = useUpdateOrgSuperAdminMutation();

  const onSubmit = async (formData) => {
    try {
      const startDate = new Date(formData.start).toISOString();
      const expireDate = new Date(formData.expire).toISOString();

      const parsedData = {
        ...formData,
        licences: parseInt(formData.licences, 10),
        start: startDate,
        expire: expireDate,
        // deleted: formData.deleted ? "true" : "false",
        deleted: formData.deleted,
      };

      await updateOrgSuperAdmin(parsedData).unwrap();
      toast.success("Organization Updated Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to update organization. Please try again.");
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>


      <div className="pagetitle">
        <h1>
          <span>Organization Update</span>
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
                            className="form-control custom-update-input shadow-none"
                            defaultValue={userData?.org}
                            readOnly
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
                          htmlFor="status"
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
                            defaultValue={
                              userData?.deleted ? "true" : "false"
                            }
                          >

                            <option value="false">Active</option>
                            <option value="true">Inactive</option>
                          </select>
                          {errors.status && (
                            <span className="text-danger">
                              {errors.status.message}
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
                            defaultValue={userData?.name}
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
                            defaultValue={userData?.licences}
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
                            defaultValue={userData?.address}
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
                          htmlFor="city"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded "
                        >
                          Start<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="date"
                            className="form-control "
                            placeholder="Start"
                            // defaultValue={userData?.start}
                            defaultValue={
                              userData?.start
                                ? userData.start.split("T")[0]
                                : ""
                            }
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
                            defaultValue={userData?.city}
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
                            // defaultValue={userData?.expire}
                            defaultValue={
                              userData?.expire
                                ? userData.expire.split("T")[0]
                                : ""
                            }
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
                            defaultValue={userData?.state}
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
                            defaultValue={userData?.createdby}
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
                            defaultValue={userData?.country}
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
                            placeholder=" Pin Code"
                            defaultValue={userData?.pincode}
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
                          Contact<span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder=" Contact"
                            defaultValue={userData?.contact}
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
                            defaultValue={userData?.phone}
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
                            defaultValue={userData?.email}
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

                    {/* Mandatory Fields Notice */}
                    <div className="col-md-12 px-0">
                      <p className="text-danger ">
                        <span className=" mandatory_color ">*</span>
                        Mandatory fields
                      </p>
                    </div>

                    {/* Submit Button */}
                    <div className="col-md-12 text-center">
                      <button type="submit" className="btn btn-primary " style={{ width: "20%" }}>
                        Update
                      </button>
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

export default Update_Organization;
