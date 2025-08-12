/* eslint-disable react/prop-types */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  useBranchdashboardListQuery,
  useUserActivityMutation,
  useGetWorkingHourQuery,
} from "../../store/Api";
import Loader from "../../utils/loader/Loader";
import { getUserDetails } from "@/store/Utils";
import { FaChartLine } from "react-icons/fa";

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

  const workingMap = new Map(
    workinghours
      .filter(({ email, date }) => email && date)
      .map((working) => {
        const dateKey = new Date(working.date).toISOString().split("T")[0];
        return [`${working.email}|${dateKey}`, working];
      })
  );

  return productivity_data
    .filter(({ email, year, month, day }) => email && year && month && day)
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
    const key = item?.team;
    if (!key) return acc;

    if (!acc[key]) {
      acc[key] = {
        branch: item?.branch,
        team: item?.team,
        email: item?.email,
        totalActiveMins: item?.activemins || 0,
        totalWorkingHours: item?.workinghours || 0,
        count: 1,
      };
    } else {
      acc[key].totalActiveMins += item?.activemins || 0;
      acc[key].totalWorkingHours += item?.workinghours || 0;
      acc[key].count += 1;
    }
    return acc;
  }, {});

  return Object.values(summaryData).map((item, i) => {
    const avgActiveMins = Math.round(item.totalActiveMins / item.count) || 0;
    const avgWorkingHours =
      Math.round(item.totalWorkingHours / item.count) || 0;
    const productivity =
      avgWorkingHours > 0
        ? `${Math.round((avgActiveMins / (avgWorkingHours * 60)) * 100)}%`
        : "0%";

    return {
      id: i + 1,
      branch: item.branch,
      team: item.team,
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
      (lastItem) => lastItem.team === currentItem.team
    );

    return {
      ...currentItem,
      lastactivemins: matchingLastItem?.activemins || 0,
      lastproductivity: matchingLastItem?.productivity || "0%",
    };
  });

  lastSummary.forEach((lastItem) => {
    if (!mergedData.some((item) => item.team === lastItem.team)) {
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

function Branch_dashboard() {
  const userDetails = getUserDetails();
  const hostParts = window.location.host.split(".");
  const subdomain = hostParts[0];

  const {
    data: branchDashboard,
    isLoading: isBranchLoading,
    refetch,
  } = useBranchdashboardListQuery(userDetails);
  const [productivity_data, setProductivity_data] = useState([]);
  const [last_productivity_data, setLast_Productivity_data] = useState([]);
  const [userActivity, { isLoading: isActivityLoading }] =
    useUserActivityMutation();
  const { data: working_hour } = useGetWorkingHourQuery(
    `org=${subdomain}&branch=${userDetails?.branch}`
  );

  const { currentFirstDate, currentLastDate, lastFirstDate, lastLastDate } =
    useMemo(getMonthDates, []);

  const branchName = branchDashboard?.[0]?.branchname || "";

  const fetchUserActivity = useCallback(
    async (fromDate, toDate) => {
      let query = {
        org: subdomain,
        branch: userDetails?.branch,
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
    [subdomain, userActivity, userDetails?.branch]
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

  const teamSummaryRows = useMemo(() => processSummaryData(result), [result]);

  const lastTeamSummaryRows = useMemo(
    () => processSummaryData(lastResult),
    [lastResult]
  );

  const mergedTeamSummary = useMemo(
    () => mergeSummaryData(teamSummaryRows, lastTeamSummaryRows),
    [teamSummaryRows, lastTeamSummaryRows]
  );

  console.log(productivity_data);

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isBranchLoading || isActivityLoading) {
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
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
              <div className="card-header bg-gradient py-3">
                <h4 className="mb-0 fw-bold">📊 Team All Details</h4>
              </div>
              <div className="card-body p-4">
                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="bg-light text-secondary">
                      <tr>
                        <th scope="col">S.N</th>
                        <th scope="col">Team</th>
                        <th scope="col">Users</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branchDashboard?.map((item, index) => (
                        <tr
                          className="fade-in bg-primary bg-opacity-10"
                          key={index}
                        >
                          <th scope="row">{index + 1}</th>
                          <td>{item?.teams}</td>
                          <td>{item?.users}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
              <div className="card-header bg-gradient py-3">
                <h4 className="mb-0 fw-bold">📊 Branch Productivity</h4>
              </div>
              <div className="card-body p-4">
                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="bg-light text-secondary">
                      <tr>
                        <th scope="col" className="text-center">
                          S.N
                        </th>
                        <th scope="col">Team Productivity</th>
                        <th scope="col">Current Month</th>
                        <th scope="col">Last Month</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mergedTeamSummary?.length > 0 ? (
                        mergedTeamSummary.map((teamItem, index) => (
                          <tr
                            className="fade-in bg-primary bg-opacity-10"
                            key={index}
                          >
                            <td className="text-center fw-semibold">
                              {index + 1}
                            </td>
                            <td>
                              👥{" "}
                              <span className="fw-medium text-dark">
                                {teamItem?.team}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge rounded-pill ${
                                  +teamItem?.productivity.replace("%", "") >= 80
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

export default Branch_dashboard;
