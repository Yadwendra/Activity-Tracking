import React from "react";
import { useForm } from "react-hook-form";
import { useCreateDatabaseMutation } from "../../store/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Create_Database() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();

  const [createDatabase, { isLoading }] = useCreateDatabaseMutation();

  const onSubmit = async (data) => {
    try {
      const parsedData = {
        ...data,
      };

      await createDatabase(parsedData).unwrap();
      toast.success("Database Created Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to Add Database. Please try again.");
    }
  };
  return (
    <>



      <div className="pagetitle">
        <h1>
          <span>Create DataBase</span>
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
                    {/* Database Name */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label"
                        >
                          DataBase
                        </label>
                        <div className="col-sm-4">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="company code/subdomain"
                            {...register("org", {
                              required: "DataBase is required",
                            })}
                          />
                          {errors.org && (
                            <p className="text-danger">
                              {errors.org.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="col-md-12">
                      <div className="form-group row">
                        <div className="col-sm-4 offset-sm-2">
                          <div className="text-center mt-3">
                            <button type="submit" className="btn btn-primary">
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

export default Create_Database;
