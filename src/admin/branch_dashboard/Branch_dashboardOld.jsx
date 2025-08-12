import { useEffect } from "react";

import { useBranchdashboardListQuery } from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { getUserDetails } from "@/store/Utils";
import { FaChartLine } from "react-icons/fa";

function Branch_dashboard() {
  const userDetails = getUserDetails();

  const {
    data: branchDashboard,
    isLoading,
    refetch,
  } = useBranchdashboardListQuery(userDetails);

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <section className="section dashboard">
        <div className="row card_wrapper">
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card branch"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-diagram-3"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Branch</h5>
                  <h6 className="fw-bold">
                    {branchDashboard?.[0]?.branchname}
                  </h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
          {/* Team Card */}
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card team"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-people"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Team</h5>
                  <h6 className="fw-bold">{branchDashboard?.[0]?.teams}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
          {/* Users Card */}
          <div className="col-xl-4 col-md-6">
            <div className={"dashboard_card user"}>
              <div className="left">
                <div className="icon_wrapper">
                  <i className={"bi-person"}></i>
                </div>
                <div>
                  <h5 className="info-card-title">Users</h5>
                  <h6 className="fw-bold">{branchDashboard?.[0]?.users}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-lg-6">
            <div className="card">
              <div className="card-body p-1">
                <h5 className="card-title pb-0">Team All Details</h5>

                <table className="table">
                  <thead className="table-custom">
                    <tr>
                      <th scope="col">S.N</th>
                      <th scope="col">Team </th>
                      <th scope="col">Users</th>
                    </tr>
                  </thead>
                  <tbody>
                    {branchDashboard?.map((item, index) => {
                      return (
                        <tr key={index}>
                          <th scope="row">{index + 1}</th>
                          <td>{item?.teams}</td>
                          <td>{item?.users}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card">
              <div className="card-body p-1">
                <h5 className="card-title pb-0"> Branch Productivity </h5>

                <table className="table">
                  <thead className="table-custom">
                    <tr>
                      <th scope="col">S.N</th>
                      <th scope="col">Team Productivity </th>
                      <th scope="col">Current Month</th>
                      <th scope="col">Last Month</th>
                    </tr>
                  </thead>
                  <tbody>

                    <tr className="table-light">
                      <td>1</td>
                      <td className="ps-4"> Team A1</td>
                      <td>70%</td>
                      <td>75%</td>
                    </tr>
                    <tr className="table-light">
                      <td>2</td>
                      <td className="ps-4"> Team A2</td>
                      <td>80%</td>
                      <td>85%</td>
                    </tr>
                    <tr className="table-light">
                      <td>3</td>
                      <td className="ps-4"> Team A3</td>
                      <td>90%</td>
                      <td>95%</td>
                    </tr>

                    <tr className="table-light">
                      <td> 4 </td>
                      <td className="ps-4"> Team A4 </td>
                      <td>90%</td>
                      <td>95%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Branch_dashboard;
