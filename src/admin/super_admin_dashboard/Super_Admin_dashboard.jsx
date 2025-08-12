import {
  useGetOrgExpiringMonthQuery,
  useGetTopCustomerQuery,
  useGetOrglicensesQuery,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { FaChartLine } from "react-icons/fa";

function Super_Admin_dashboard() {
  const { data, isLoading } = useGetOrgExpiringMonthQuery();

  const { data: topCustomer } = useGetTopCustomerQuery();
  const { data: orglicenses } = useGetOrglicensesQuery();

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
                  <h5 className="info-card-title text-center flex-grow-1">
                    Organizations
                  </h5>

                  <div className="text-center info_count">
                    <div className="d-flex justify-content-between align-items-center gap-5">
                      <div className="status-item mx-3">
                        <h5>Active</h5>
                        <h6 className="text-center">
                          {orglicenses?.[0]?.count}
                        </h6>
                      </div>
                      <div className=" mx-3 ">
                        <h5>Inactive</h5>
                        <h6 className="text-center">
                          {orglicenses?.[1]?.count}
                        </h6>
                      </div>
                    </div>
                  </div>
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
                  <h5 className="info-card-title text-center">
                    Total Licences
                  </h5>
                  <div className="text-center info_count">
                    <div className="d-flex justify-content-between align-items-center gap-5">
                      <div className="status-item mx-3">
                        <h5>Active</h5>
                        <h6 className="text-center">
                          {orglicenses?.[0]?.licences}
                        </h6>
                      </div>
                      <div className=" mx-3 ">
                        <h5>Inactive</h5>
                        <h6 className="text-center">
                          {orglicenses?.[1]?.licences}
                        </h6>
                      </div>
                    </div>
                  </div>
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
                  <h5 className="info-card-title">
                    Organizations Expiring this month
                  </h5>
                  <div className="text-center info_count">
                    <div className="text-center mt-3 ">
                      <h6 className="text-center">{data?.length || 0}</h6>
                    </div>
                  </div>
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
                <h5 className="card-title pb-0">
                  Organizations Expiring this month
                </h5>

                <div className="table-responsive">
                  <table className="table table-striped table-hover table-light">
                    <thead className="table-custom">
                      <tr>
                        <th scope="col" >S.N</th>
                        <th scope="col" >Organizations Code</th>
                        <th scope="col" >Organizations Name</th>
                        <th scope="col" >Start Date</th>
                        <th scope="col" >End Date</th>
                        <th scope="col" >No of Users</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data?.length > 0 ? (
                        data.map((item, index) => {
                          return (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>{item?.org}</td>
                              <td>{item?.name}</td>
                              <td>
                                {new Date(item.start).toLocaleDateString()}
                              </td>
                              <td>
                                {new Date(item.expire).toLocaleDateString()}
                              </td>
                              <td className="text-center">{item?.licences}</td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No Data Found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card">
              <div className="card-body p-1">
                <h5 className="card-title pb-0">Top Customers</h5>

                <div className="table-responsive">
                  <table className="table table-striped table-hover table-light">
                    <thead className="table-custom">
                      <tr>
                        <th scope="col">S.N</th>
                        <th scope="col">Organizations Code</th>
                        <th scope="col">Organizations Name</th>
                        <th scope="col">User Licences</th>
                        <th>Expiry Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topCustomer?.map((item, index) => {
                        return (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{item?.code}</td>
                            <td>{item?.name}</td>
                            <td>{item?.licences}</td>
                            <td>
                              {new Date(item.expire).toLocaleDateString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>
    </>
  );
}

export default Super_Admin_dashboard;
