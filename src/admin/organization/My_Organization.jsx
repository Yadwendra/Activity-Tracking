import {
  useGetAllOrgBranchTeamUserQuery,
  useMyorglistDataQuery,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
const My_Organization = () => {
  const hostParts = window.location.host.split(".");
  const subdomain = hostParts[0];
  const { data, isLoading } = useMyorglistDataQuery(subdomain);
  const { data: activeUser } = useGetAllOrgBranchTeamUserQuery(subdomain);
  const totalUsers = activeUser
    ? activeUser.reduce((sum, item) => sum + item.users, 0)
    : 0;
  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <main>
          <div className="pagetitle">
            <h1>
              <span>My Organization</span>
            </h1>
          </div>
          <section className="section dashboard">
            <div className="row">
              <div className="col-lg-12">
                <div className="card shadow-sm border-0 bg-light p-2 text-dark bg-opacity-10">
                  <div className="card-body ">
                    {/* Organization Details */}
                    {[
                      {
                        label: "Organization Code",
                        value: data?.[0]?.org || "N/A",
                      },
                      {
                        label: "Organization Name",
                        value: data?.[0]?.name || "N/A",
                      },
                      { label: "Email", value: data?.[0]?.email || "N/A" },
                      {
                        label: "Phone Number",
                        value: data?.[0]?.phone || "N/A",
                      },
                      {
                        label: "Address",
                        value: `${data?.[0]?.address || "N/A"}, ${
                          data?.[0]?.city || "N/A"
                        }, ${data?.[0]?.state || "N/A"}, ${
                          data?.[0]?.country || "N/A"
                        }, ${data?.[0]?.pincode || "N/A"}`,
                      },
                      {
                        label: "User Licences",
                        value: data?.[0]?.licences || "N/A",
                      },
                      {
                        label: "Active User",
                        // value: userlicences?.users || "N/A",
                        value: totalUsers,
                      },
                      {
                        label: "Start Date",
                        value: new Date(data?.[0]?.start).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }
                        ),
                      },
                      {
                        label: "End Date",
                        value: new Date(data?.[0]?.expire).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }
                        ),
                      },
                    ].map((item, index) => (
                      <div className="row mb-1" key={index}>
                        {/* <div className="col-sm-2 col-form-label bg-primary text-light rounded p-2"> */}
                        {/* <div className="col-sm-2 col-form-label bg-primary bg-opacity-50 rounded text-light p-2"> color combination*/}
                        <div className="col-sm-2 col-form-label bg-white text-white p-2">
                          {item.label}
                        </div>
                        <div className="col-md-5 d-flex align-items-center border border-1 custom-update-input rounded ms-2">
                          {/* <div className="col-md-5 d-flex align-items-center bg-white rounded border p-2"> */}
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}
    </>
  );
};

export default My_Organization;
