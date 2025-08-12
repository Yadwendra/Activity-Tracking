import { useState } from "react";

import { useForm } from "react-hook-form";
import { useGetAllTeamUserQuery, useUpdateUserMutation } from "../../store/Api";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Update_Team_User() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const userDetails = JSON.parse(localStorage.getItem("userDetail"));
  const { email } = useParams();
  const navigate = useNavigate();
  const [duplicate_email, setDuplicateEmail] = useState();
  const { data } = useGetAllTeamUserQuery(userDetails);

  const userData = data?.find((b) => b.email === email);

  const [updateUser, { isLoading }] = useUpdateUserMutation();

  const onSubmit = async (formData) => {
    try {
      const response = await updateUser({
        org: "wtdemo",
        branch: formData.branch,
        team: formData.team,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        createdby: formData.createdby,
        deleted: formData.deleted ? "true" : "false",
      });

      if (response) {
        toast.success(" User Updated Successfully !!");
        navigate(-1);
      }
    } catch (error) {
      setDuplicateEmail(error.data.error);
      setTimeout(() => {
        setDuplicateEmail(null);
      }, 3000);
    }
  };
  return (
    <>
      <div className="pagetitle">
        <h1>
          <span>New User</span>
        </h1>
      </div>
      {/* End Page Title */}

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body pt-4">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row gy-2">
                    {/* Branch */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label"
                        >
                          Branch Code
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            readOnly
                            defaultValue={userData?.branch}
                            placeholder=" Branch Name"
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

                    {/* team */}

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label"
                        >
                          Team Code
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            defaultValue={userData?.team}
                            readOnly
                            placeholder=" Team Name"
                            {...register("team", {
                              required: "Team Name is required",
                            })}
                          />
                          {errors.teamname && (
                            <p className="text-danger">
                              {errors.teamname.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="name"
                          className="col-sm-2 col-form-label"
                        >
                          User Name
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            defaultValue={userData?.name}
                            placeholder=" User Name"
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
                          className="col-sm-2 col-form-label"
                        >
                          Email
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Email"
                            readOnly
                            defaultValue={userData?.email}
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
                          className="col-sm-2 col-form-label"
                        >
                          Password
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="password"
                            className="form-control"
                            placeholder="Password"
                            defaultValue={userData?.password}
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
                          className="col-sm-2 col-form-label"
                        >
                          Role
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            {...register("role", {
                              required: "Please select Role",
                            })}
                          >
                            <option value="">Select a role</option>

                            <option value="user">user</option>
                          </select>
                          {errors.role && (
                            <p className="text-danger">{errors.role.message}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="userId"
                          className="col-sm-2 col-form-label"
                        >
                          Created By
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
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
                            <button type="submit" className="btn btn-primary">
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

export default Update_Team_User;
