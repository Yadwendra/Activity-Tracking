import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  useCreateOrgMutation,
  useRootLoginMutation,
  useOrgNameApiQuery,
} from "../../store/Api";
import { addCookie } from "../../store/Utils";
import Header from "../../layout/header/Header";
import { useState } from "react";
import { FaEye } from "react-icons/fa6";

function Login() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [createOrg, { isLoading, isError, reset }] = useCreateOrgMutation();
  const [rootLogin] = useRootLoginMutation();
  const { data: orgData } = useOrgNameApiQuery();
  const orgName = orgData?.[0]?.name;

  const handleOrgLogin = async (data, subdomain) => {
    try {
      const response = await createOrg({ ...data, org: subdomain });
      const { token, role } = response?.data || {};

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("userDetail", JSON.stringify(response?.data));

        if (token) {
          navigate("/dashboard");
          toast.success("Login successful!");
        } else {
          throw new Error("Invalid role, access denied.");
        }
      } else {
        throw new Error("Login failed. Please check your credentials.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to log in.");
    }
  };

  const handleRootLogin = async (data) => {
    try {
      const response = await rootLogin(data);
      const { token } = response?.data || {};

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("userDetail", JSON.stringify(response?.data));
        addCookie("rootToken", token);
        addCookie("userDetail", JSON.stringify(response?.data));

        navigate("/dashboard");
        toast.success("Logged in as Super Admin");
      } else {
        throw new Error("Invalid credentials. Please try again.");
      }
    } catch (error) {
      toast.error(error.message || "Failed to log in.");
    }
  };

  const onSubmit = async (data) => {
    const hostParts = window.location.host.split(".");
    const subdomain = hostParts[0];

    if (subdomain === "root") {
      await handleRootLogin(data);
    } else {
      await handleOrgLogin(data, subdomain);
    }
  };

  if (isError) {
    setTimeout(() => {
      reset();
    }, 3000);
  }

  return (
    <>
      <Header />
      <main className="main">
        <section id="hero" className="hero section accent-background">
          <div className="container">
            <div className="row gy-3 justify-content-center">
              <div className="col-lg-6 order-2 order-lg-1 d-flex flex-column justify-content-center">
                <h1>Employee Monitoring and Productivity Tracking Solution</h1>
                <p>
                  Monitor employees with productivity and behavior analysis,
                  data protection, and peace of mind.
                </p>
              </div>
              <div className="col-lg-5 offset-lg-1 order-1 order-lg-2 hero-img">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="login-form"
                  data-aos="fade-up"
                  data-aos-delay="200"
                >
                  <p className="fw-bold text-blue bg-white text-center">
                    {window.location.host.split(".")[0] === "root"
                      ? "Super Admin"
                      : orgName || "Company doesn't exist"}
                  </p>
                  <div className="row gy-4">
                    <div className="col-12 text-center">
                      <h3 className="fw-bold">Login</h3>
                    </div>

                    {/* Email Input */}
                    <div>
                      <label htmlFor="email" className="form-label">
                        Email address
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="form-control"
                        placeholder="Username or Email"
                        aria-label="Email address"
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

                    {/* Password Input */}
                    <div>
                      <label htmlFor="password" className="form-label">
                        Password
                      </label>
                      <input
                        type={showPassword ? "text" : "password"}
                        // type="password"
                        id="password"
                        className="form-control"
                        placeholder="Password"
                        aria-label="Password"
                        autoComplete="new-password"
                        {...register("password", {
                          required: "Password is required",
                        })}
                      />
                      <i
                        className={`bi pass-eye ${
                          showPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                        onClick={() => setShowPassword(!showPassword)}
                       
                      ></i>

                      {errors.password && (
                        <span className="text-danger">
                          {errors.password.message}
                        </span>
                      )}
                    </div>

                    {/* Forget Password Link */}
                    <div className="form-check mx-1">
                      <label
                        htmlFor="forgetPassword"
                        className="float-end me-1"
                      >
                        Forget Password?
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="col-12 mt-5 text-center">
                      <button
                        type="submit"
                        className="activity-btn"
                        disabled={isLoading}
                      >
                        {isLoading ? "Loading..." : "Login"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Login;
