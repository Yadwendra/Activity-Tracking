import React, { useState,Fragment } from "react";
import { useForm } from "react-hook-form";
import { MdEmail } from "react-icons/md";
import { IoPerson } from "react-icons/io5";
import { GrOrganization } from "react-icons/gr";
import { HiUserGroup } from "react-icons/hi";
import { FaLock, FaLockOpen } from "react-icons/fa6";
import { toast } from "react-toastify";
 import {useChangepasswordRootMutation, useChangepasswordUserMutation } from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";


const Profile = () => {
  // const userDetails = JSON.parse(localStorage.getItem("userDetail"));
  const userDetails = getUserDetails();
  const domain = getSubdomain();
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      email: userDetails?.email || "",
    },
  });
  const togglePasswordInput = () => {
    setShowPasswordInput((prev) => !prev);
  };

  const [changePassword] = useChangepasswordUserMutation();
  const [changepasswordRoot] = useChangepasswordRootMutation();




  const onSubmit = async (data) => {
    try {
      // Check the role of the user
      if (userDetails?.role === "root") {
        // Call ChangepasswordRoot API for Root users
        const response = await changepasswordRoot({
          org: domain,
          email: data.email,
          password: data.newpassword,
        });
        toast.success("Root Password Update Successful!");
      } else {
        // Call changePassword API for Organization users
        const response = await changePassword({
          org: domain,
          email: data.email,
          password: data.newpassword,
          branch: userDetails.branch,
          team: userDetails.team,
        });
        toast.success("Organization Password Update Successful!");
      }
    } catch (error) {
      toast.error("Password Not Updated.");
      console.error("Error changing password:", error);
    }
  };


  return (
    <>
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-lg-9 col-md-8 col-12">
            <div className="shadow p-3 mb-5 bg-body hover-shadow">
              <div className="card-body p-2">
                <div className="row">
                  <div className="col-12 profile_header rounded">
                    <h4 className="card-text text-white mt-1">My Account Details</h4>
                  </div>
                  <div className="col-12 d-flex align-items-center my-3">
                    <IoPerson className="me-2" />
                    <p className="card-text">
                      <strong>Name</strong> <span style={{margin:"20px"}}>:</span> <span className="mx-1">{userDetails?.name}</span>
                    </p>
                  </div>
                  <div className="col-12 d-flex align-items-center">
                    <MdEmail className="me-2" />
                    <p className="card-text">
                      <strong>Email</strong> <span style={{margin:"22px"}}>:</span> <span className="mx-1">{userDetails?.email}</span>
                    </p>
                  </div>
                  {userDetails?.role !== "root" && (
                    <Fragment>
                    <div className="col-12 d-flex align-items-center my-3">
                    <GrOrganization className="me-2" />
                    <p className="card-text">
                      <strong>Branch</strong> <span style={{margin:"11px"}}>:</span> <span className="mx-3">{userDetails?.branchname || "N A"}</span>
                    </p>
                  </div>

                  <div className="col-12 d-flex align-items-center">
                    <HiUserGroup className="me-2" />
                    <p className="card-text">
                      <strong>Team</strong> <span style={{margin:"22px"}}>:</span> <span className="mx-2">{userDetails?.teamname || "N A"}</span>
                    </p>
                  </div>
                    </Fragment>
                  )}
                  

                  <div className="col-12 d-flex align-items-center my-3">
                    <IoPerson className="me-2" />
                    <p className="card-text">
                      <strong>Role</strong> <span style={{margin:"30px"}}>:</span> <span>{userDetails.role || "Organization"}</span>
                    </p>
                  </div>
                </div>
                <div className="change_password mt-4">
                  <button
                    className="changePassword"
                    onClick={togglePasswordInput}
                  >
                    {/* <AiFillLock className="me-1" FaLockOpen/>  */}
                    {showPasswordInput ? (
                      <FaLockOpen className="me-1" />
                    ) : (
                      <FaLock className="me-1" />
                    )}
                    {showPasswordInput ? "Close Password" : "Change Password"}
                  </button>

                  {showPasswordInput && (
                    <form onSubmit={handleSubmit(onSubmit)} className="mt-3">
                      <div className="mt-3">
                        <label htmlFor="email" className="form-label">
                          Email
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          readOnly
                          placeholder="Enter your Email"
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                              message: "Please enter a valid email",
                            },
                          })}
                        />
                        {errors.email && (
                          <p className="text-danger">{errors.email.message}</p>
                        )}
                      </div>

                      <div className="mt-3">
                        <label htmlFor="newPassword" className="form-label">
                          New password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Enter New password"
                          {...register("newpassword", {
                            required: "New password is required",
                            minLength: {
                              value: 6,
                              message: "Password must be at least 6 characters",
                            },
                          })}
                        />
                        {errors.newpassword && (
                          <p className="text-danger">
                            {errors.newpassword.message}
                          </p>
                        )}
                      </div>

                      <div className="mt-3">
                        <label htmlFor="confirmPassword" className="form-label">
                          Confirm password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Confirm password"
                          {...register("conformpassword", {
                            required: "Confirm password is required",
                            validate: (value) => {
                              const { newpassword } = watch();
                              return (
                                value === newpassword ||
                                "Passwords do not match"
                              );
                            },
                          })}
                        />
                        {errors.conformpassword && (
                          <p className="text-danger">
                            {errors.conformpassword.message}
                          </p>
                        )}
                      </div>

                      <button type="submit" className="changePassword mt-2">
                        Update
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
