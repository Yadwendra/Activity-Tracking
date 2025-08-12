/* eslint-disable react/prop-types */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  useGetAllOrgBranchTeamUserQuery,
  // useGetAllOrgLicenceUserQuery,
  useUserActivityMutation,
  useGetWorkingHourQuery,
} from "../../store/Api";
import { FaChartLine } from "react-icons/fa";
// import moment from "moment";

const getMonthDates = () => {
  const now = new Date();

  // Current Month
  const currentFirstDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );
  const currentLastDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)
  );

  // Last Month
  const lastFirstDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)
  );
  const lastLastDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)
  );

  return { currentFirstDate, currentLastDate, lastFirstDate, lastLastDate };
};

function joinByEmailAndDate(productivity_data, workinghours) {
  if (!Array.isArray(productivity_data) || !Array.isArray(workinghours))
    return [];

  // Create a map for workinghours using email and date as the key
  const workingMap = new Map(
    workinghours
      .filter(({ email, date }) => email && date)
      .map((working) => {
        const dateKey = new Date(working.date).toISOString().split("T")[0];
        return [`${working.email}|${dateKey}`, working];
      })
  );

  return productivity_data
    .filter(({ email, year, month, day }) => email && year && month && day) // Ensure valid records
    .map((active) => {
      const activeDateKey = `${active.year}-${String(active.month).padStart(
        2,
        "0"
      )}-${String(active.day).padStart(2, "0")}`;
      const key = `${active.email}|${activeDateKey}`;
      return workingMap.has(key)
        ? { ...active, ...workingMap.get(key) }
        : active;
    });
}

const processSummaryData = (tableData, isBranch) => {
  if (!Array.isArray(tableData) || tableData.length === 0) return [];

  const summaryData = tableData.reduce((acc, item) => {
    // Ensure valid key
    const key = isBranch === "branch" ? item?.branch : item?.team;
    if (!key) return acc;

    // Initialize the group if not present
    if (!acc[key]) {
      acc[key] = {
        branch: item?.branch,
        team: item?.team,
        email: item?.email,
        totalActiveMins: item?.activemins || 0,
        totalWorkingHours: item?.workinghours || 0,
        count: 1, // Initialize count for averaging
      };
    } else {
      // Aggregate data
      acc[key].totalActiveMins += item?.activemins || 0;
      acc[key].totalWorkingHours += item?.workinghours || 0;
      acc[key].count += 1;
    }
    return acc;
  }, {});

  return Object.values(summaryData).map((item, i) => {
    // Calculate averages
    const avgActiveMins = Math.round(item.totalActiveMins / item.count) || 0;
    const avgWorkingHours =
      Math.round(item.totalWorkingHours / item.count) || 0;

    // Calculate productivity
    const productivity =
      avgWorkingHours > 0
        ? `${Math.round((avgActiveMins / (avgWorkingHours * 60)) * 100)}%`
        : "0%";

    return {
      id: i + 1,
      //  branch: item.branch,
      ...(isBranch === "branch"
        ? { branch: item.branch }
        : { branch: item.branch, team: item.team }),
      count: item.count,
      activemins: avgActiveMins,
      workinghours: avgWorkingHours,
      productivity,
    };
  });
};

const mergeSummaryData = (currentSummary, lastSummary) => {
  const mergedData = currentSummary.map((currentItem) => {
    const matchingLastItem = lastSummary.find(
      (lastItem) => lastItem.branch === currentItem.branch
    );

    return {
      ...currentItem,
      lastactivemins: matchingLastItem?.activemins || 0,
      lastproductivity: matchingLastItem?.productivity || "0%",
    };
  });

  // Include any branches from last month not present in current
  lastSummary.forEach((lastItem) => {
    if (!mergedData.some((item) => item.branch === lastItem.branch)) {
      mergedData.push({
        id: mergedData.length + 1,
        branch: lastItem.branch,
        team: lastItem.team,
        activemins: 0,
        lastactivemins: lastItem.activemins || 0,
        workinghours: lastItem.workinghours || 0,
        count: lastItem.count || 0,
        productivity: "0%",
        lastproductivity: lastItem.productivity || "0%",
      });
    }
  });

  return mergedData;
};
const allMergeSummaryData = (branchSummary, teamSummary) => {
  const mergedData = branchSummary.map((currentItem) => {
    const matchingTeams = teamSummary?.filter(
      (teamItem) => teamItem.branch === currentItem.branch
    );
    return {
      ...currentItem,
      teams: matchingTeams,
    };
  });

  return mergedData.filter((item) => item.teams.length > 0);
};

function Organization_dashboard({ userDetails }) {
  const hostParts = window.location.host.split(".");
  const subdomain = hostParts[0];
  const { data } = useGetAllOrgBranchTeamUserQuery(subdomain);
  const [productivity_data, setProductivity_data] = useState();
  const [last_productivity_data, setLast_Productivity_data] = useState();

  // const { data: userLicenses } = useGetAllOrgLicenceUserQuery(subdomain);
  const [userActivity, { isLoading }] = useUserActivityMutation();
  const { data: working_hour } = useGetWorkingHourQuery(`org=${subdomain}`);

  const totalBranches = data ? data?.length : 0;
  const totalUsers = data
    ? data?.reduce((sum, item) => sum + item?.users, 0)
    : 0;
  const totalTeams = data
    ? data.reduce((sum, item) => sum + (item?.teams || 0), 0)
    : 0;

  const { currentFirstDate, currentLastDate, lastFirstDate, lastLastDate } =
    useMemo(getMonthDates, []);

  const fetchUserActivity = useCallback(
    async (fromDate, toDate) => {
      let query = {
        org: subdomain,
        from: `${fromDate.toISOString().split("T")[0]} 00:00:00 +0530`,
        to: `${toDate.toISOString().split("T")[0]} 23:59:59 +0530`,
        s: "min(ts) as checkin, max(ts) as checkout, year, month, day, email, branch, team, name, SUM(CASE WHEN status = 'active' THEN mins ELSE 0 END) AS activemins, SUM(CASE WHEN status = 'idle' THEN mins ELSE 0 END) AS idlemins",
        g: "year, month, day, name, email, branch, team",
        o: "year, month, day, name, email, branch, team",
      };
      try {
        const response = await userActivity(query);
        return response?.data || [];
      } catch (err) {
        console.error("Error during API call:", err);
        return [];
      }
    },
    [subdomain, userActivity]
  );

  useEffect(() => {
    const fetchBothMonths = async () => {
      try {
        const [currentMonthData, lastMonthData] = await Promise.all([
          fetchUserActivity(currentFirstDate, currentLastDate),
          fetchUserActivity(lastFirstDate, lastLastDate),
        ]);
        setProductivity_data(currentMonthData);
        setLast_Productivity_data(lastMonthData);
      } catch (error) {
        console.error("Error fetching user activity:", error);
      }
    };

    fetchBothMonths();
  }, [
    currentFirstDate,
    currentLastDate,
    fetchUserActivity,
    lastFirstDate,
    lastLastDate,
  ]);

  const result = useMemo(
    () => joinByEmailAndDate(productivity_data, working_hour),
    [productivity_data, working_hour]
  );

  const lastResult = useMemo(
    () => joinByEmailAndDate(last_productivity_data, working_hour),
    [last_productivity_data, working_hour]
  );

  const summaryRows = useMemo(
    () => processSummaryData(result, "branch"),
    [result]
  );
  const TeamSummaryRows = useMemo(
    () => processSummaryData(result, "team"),
    [result]
  );

  const lastSummaryRows = useMemo(
    () => processSummaryData(lastResult, "branch"),
    [lastResult]
  );
  const lastTeamSummaryRows = useMemo(
    () => processSummaryData(lastResult, "team"),
    [lastResult]
  );

  const mergedSummary = useMemo(
    () => mergeSummaryData(summaryRows, lastSummaryRows),
    [summaryRows, lastSummaryRows]
  );

  const team_mergedSummary = useMemo(
    () => mergeSummaryData(TeamSummaryRows, lastTeamSummaryRows),
    [TeamSummaryRows, lastTeamSummaryRows]
  );

  const AllMergedSummary = useMemo(
    () => allMergeSummaryData(mergedSummary, team_mergedSummary),
    [mergedSummary, team_mergedSummary]
  );

  console.log(AllMergedSummary);

  useEffect(() => {
    if (subdomain !== "root" && userDetails?.role === "root") {
      const dashboardData = {
        subdomain,
      };
      localStorage.setItem("dashboardData", JSON?.stringify(dashboardData));
    }
  }, [subdomain, userDetails?.role]);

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
                  <h6 className="fw-bold">{totalBranches}</h6>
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
                  <h6 className="fw-bold">{totalTeams}</h6>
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
                  <h6 className="fw-bold">{totalUsers}</h6>
                </div>
              </div>
              <div className="text-center right">
                <FaChartLine />
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-6 pe-4">
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
            <div className="card-header bg-gradient py-3">
                <h4 className="mb-0 fw-bold">📊 Branch All Details</h4>
              </div>
              <div className="card-body p-4">
              <div className="table-responsive">

                <table className="table table-bordered table-hover align-middle">
                  <thead className="bg-light text-secondary">
                    <tr>
                      <th scope="col">S.N</th>
                      <th scope="col">Branch</th>
                      <th scope="col">Team </th>
                      <th scope="col">Users</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.map((item, index) => {
                      return (
                        <tr className="fade-in bg-primary bg-opacity-10" key={index}>
                          <th scope="row">{index + 1}</th>
                          <td>{item?.branchname}</td>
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
          </div>

          <div className="col-lg-6 pe-4">
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
              <div className="card-header bg-gradient py-3">
                <h4 className="mb-0 fw-bold">📊 Organization Productivity</h4>
              </div>

              <div className="card-body p-4">
                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="bg-light text-secondary">
                      <tr>
                        <th scope="col" className="text-center">
                          #
                        </th>
                        <th scope="col">Branch/Team Productivity</th>
                        <th scope="col">Current Month</th>
                        <th scope="col">Last Month</th>
                      </tr>
                    </thead>

                    <tbody>
                      {AllMergedSummary?.length > 0 ? (
                        AllMergedSummary.map((branchItem, i) => (
                          <React.Fragment key={i}>
                            {/* Branch Row */}
                            <tr className="fade-in bg-primary bg-opacity-10">
                              <td className="text-center fw-semibold">
                                {i + 1}
                              </td>
                              <td>
                                📍{" "}
                                <span className="fw-bold text-primary">
                                  {branchItem?.branch}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`badge rounded-pill ${
                                    +branchItem?.productivity.replace(
                                      "%",
                                      ""
                                    ) >= 80
                                      ? "bg-success"
                                      : +branchItem?.productivity.replace(
                                          "%",
                                          ""
                                        ) >= 50
                                      ? "bg-warning text-dark"
                                      : "bg-danger"
                                  }`}
                                >
                                  {branchItem?.productivity}
                                </span>
                              </td>
                              <td>
                                <span className="badge rounded-pill bg-info">
                                  {branchItem?.lastproductivity}
                                </span>
                              </td>
                            </tr>

                            {/* Team Rows (only if teams are available) */}
                            {branchItem?.teams?.length > 0 &&
                              branchItem.teams.map((teamItem, j) => (
                                <tr
                                  key={`${i}-${j}`}
                                  className="fade-in bg-light"
                                >
                                  <td className="text-center fw-semibold">{`${
                                    i + 1
                                  }.${j + 1}`}</td>
                                  <td className="ps-5">
                                    └ 👥{" "}
                                    <span className="fw-medium text-dark">
                                      {teamItem?.team}
                                    </span>
                                  </td>
                                  <td>
                                    <span
                                      className={`badge rounded-pill ${
                                        +teamItem?.productivity.replace(
                                          "%",
                                          ""
                                        ) >= 80
                                          ? "bg-success"
                                          : +teamItem?.productivity.replace(
                                              "%",
                                              ""
                                            ) >= 50
                                          ? "bg-warning text-dark"
                                          : "bg-danger"
                                      }`}
                                    >
                                      {teamItem?.productivity}
                                    </span>
                                  </td>
                                  <td>
                                    <span className="badge rounded-pill bg-info">
                                      {teamItem?.lastproductivity}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                          </React.Fragment>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="4"
                            className="text-center text-muted py-4"
                          >
                            🚫 No data available
                          </td>
                        </tr>
                      )}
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

export default Organization_dashboard;
