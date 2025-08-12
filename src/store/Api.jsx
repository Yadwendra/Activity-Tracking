import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

function getCookie(name) {
  const value = "; " + document.cookie;
  const parts = value.split("; " + name + "=");
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
}

export const orgApi = createApi({
  reducerPath: "OrgApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://skybix.in/wtapi",
    prepareHeaders: (headers) => {
      var token = localStorage.getItem("token") || getCookie("rootToken");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),

  //all org Login

  tagTypes: ["Org"],
  endpoints: (builder) => ({
    createOrg: builder.mutation({
      query: (data) => ({
        url: "/org/login",
        method: "POST",
        body: data,
      }),

      invalidatesTags: ["Org"],
    }),

    // Start super admin

    // root login (Super Admin Login)

    rootLogin: builder.mutation({
      query: (data) => ({
        url: "root/login",
        method: "POST",
        body: data,
      }),

      invalidatesTags: ["Org"],
    }),

    // root org licenses
    getOrglicenses: builder.query({
      query: () => ({
        url: `r/root/org/licenses`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // root org expiring this month
    getOrgExpiringMonth: builder.query({
      query: () => ({
        url: `r/root/org/expiring`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // Top Customers and  root org top 10 api
    getTopCustomer: builder.query({
      query: () => ({
        url: `r/root/org/top10`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // super admin Create Org

    createOrgAdmin: builder.mutation({
      query: (data) => ({
        url: "r/root/org",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // super admin Org List

    getAllOrgAdminList: builder.query({
      query: () => ({
        url: `/r/root/org`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // Update super admin Org List
    updateOrgSuperAdmin: builder.mutation({
      query: (data) => ({
        url: "r/root/org",
        method: "PUT",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // DabaseList
    dabaseList: builder.query({
      query: () => ({
        url: `r/root/db`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // Add Database

    addDatabase: builder.mutation({
      query: (data) => ({
        url: "r/root/db",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // update Database
    updateDatabase: builder.mutation({
      query: (updateData) => ({
        url: `r/root/db`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    // Create Database

    createDatabase: builder.mutation({
      query: (data) => ({
        url: "r/org/db",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    //add root user

    addRootUser: builder.mutation({
      query: (data) => ({
        url: "r/root/user",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // list root user

    rootListUser: builder.query({
      query: () => ({
        url: `r/root/user`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // Delete root user API

    deleteRootUser: builder.mutation({
      query: (email) => ({
        url: `r/root/user?email=${email}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"], // Refresh the root user-related data cache
    }),

    //update root user

    updateRootUser: builder.mutation({
      query: (data) => ({
        url: "r/root/user",
        method: "PUT",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    changepasswordRoot: builder.mutation({
      query: (updateData) => ({
        url: `r/root/user/password`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    // End super admin

    //org Create Branch

    createBranch: builder.mutation({
      query: (data) => ({
        url: "/r/org/branch",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),
    //org Get all Branch List

    getAllBranchList: builder.query({
      query: (endpoint) => ({
        url: `r/org/branch?${endpoint}`,
        method: "GET",
      }),
      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    // Update the getSingleBranchList query
    getSingleBranchList: builder.query({
      query: ({ branch, org }) => ({
        url: `r/org/team?org=${org}&branch=${branch}`,
        method: "GET",
      }),

      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    // Get single branch user list
    getBranchuserList: builder.query({
      query: ({ branch, org }) => ({
        url: `r/org/user?org=${org}&branch=${branch}`,
        method: "GET",
      }),

      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    // my org Contant Details List
    myorglistData: builder.query({
      query: (org) => ({
        url: `r/org/my?org=${org}`,
        method: "GET",
      }),
    }),

    //org update Branch

    updateBranch: builder.mutation({
      query: (updateData) => ({
        url: `/r/org/branch`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    deleteBranch: builder.mutation({
      query: ({ org, branch }) => ({
        url: `/r/org/branch?org=${org}&branch=${branch}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"],
    }),

    //org Create Team

    createTeam: builder.mutation({
      query: (data) => ({
        url: "/r/org/team",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),
      invalidatesTags: ["Org"],
    }),

    //org Get All Team List

    getAllTeamList: builder.query({
      query: (endpoint) => ({
        url: `r/org/team?${endpoint}`,
        method: "GET",
      }),
      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    //org update Team

    updateTeam: builder.mutation({
      query: (updateData) => ({
        url: `/r/org/team`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),
    // deleteTeam API

    deleteTeam: builder.mutation({
      query: (endpoint) => ({
        url: `/r/org/team?${endpoint}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"],
    }),

    // org create user
    createUser: builder.mutation({
      query: (data) => ({
        url: "/r/org/user",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),
      invalidatesTags: ["Org"],
    }),

    getAllUser: builder.query({
      query: (endpoint) => ({
        url: `/r/org/user?${endpoint}`,
        method: "GET",
      }),
      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    // org update user
    updateUser: builder.mutation({
      query: (updateData) => ({
        url: `/r/org/user`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    //     user delete API
    deleteUserList: builder.mutation({
      query: (endpoint) => ({
        url: `/r/org/user?${endpoint}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"],
    }),

    // org count branch , team and User api

    getAllOrgBranchTeamUser: builder.query({
      query: (org) => ({
        url: `/r/org/user/countByBranch?org=${org}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    //my org licence  list

    getAllOrgLicenceUser: builder.query({
      query: (org) => ({
        url: `r/org/licences?org=${org}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    // branchdashboard api

    branchdashboardList: builder.query({
      query: ({ branch, org }) => ({
        url: `/r/org/user/countByBranch?org=${org}&branch=${branch}`,
        method: "GET",
      }),

      providesTags: ["Org"],
    }),
    // team user list

    allTeamUser: builder.query({
      query: ({ branch, team, org }) => ({
        url: `r/org/user?org=${org}&branch=${branch}&team=${team}`,
        method: "GET",
      }),
      transformResponse: (res) => res.reverse(),

      providesTags: ["Org"],
    }),

    teamDashboarList: builder.query({
      query: ({ branch, team, org }) => ({
        url: `/r/org/user/countByBranch?org=${org}&branch=${branch}&team=${team}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    getListPolicy: builder.query({
      query: (endpoint) => ({
        url: `r/org/winpolicy?${endpoint}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    createPolicy: builder.mutation({
      query: (data) => ({
        url: "/r/org/winpolicy",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    updatePolicy: builder.mutation({
      query: (updateData) => ({
        url: `r/org/winpolicy`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    deletePolicy: builder.mutation({
      query: ({ org, policy }) => ({
        url: `r/org/winpolicy?org=${org}&policy=${policy}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"],
    }),

    // change password

    changepasswordUser: builder.mutation({
      query: (updateData) => ({
        url: `r/org/user/password`,
        method: "PUT",
        body: updateData,
      }),
      invalidatesTags: ["Org"],
    }),

    // org Name Api

    orgNameApi: builder.query({
      query: () => ({
        url: `org/name?org=${window.location.host.split(".")[0]}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    userActivity: builder.mutation({
      query: (data) => ({
        url: "r/q/user",
        method: "POST",
        body: data,
      }),
      transformResponse: (res) => res?.reverse(),
    }),

    userActivityDetail: builder.mutation({
      query: (data) => ({
        url: "r/q/user",
        method: "POST",
        body: data,
      }),
      transformResponse: (res) => res?.reverse(),
    }),

    // profanity report

    profanity: builder.query({
      query: (endpoint) => ({
        url: `/r/org/user/profanity?${endpoint}`,
        method: "GET",
      }),
      providesTags: ["Org"],
    }),

    screenshot: builder.mutation({
      query: ({ org, branch, team, email, date }) => ({
        url: `/r/org/user/screenshot?org=${org}&branch=${branch}&team=${team}&email=${email}&date=${date}`,
        method: "GET",
      }),
      // transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

//----------------------------------------------

// Add Holiday Calendar Name
addHolidayCalendar: builder.mutation({
  query: (data) => ({
    url: `/r/org/holidaycalendar`,
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),

// list holiday calendar

listHolidayCalendar: builder.query({
  query: (endpoint) => ({
    url: `r/org/holidaycalendar?org=${endpoint}`,
    method: "GET",
  }),
  transformResponse: (res) => res.reverse(),
  providesTags: ["Org"],
}),

// Delete  holiday calendar

deleteholidaycalendar: builder.mutation({
  query: ({ org, name }) => ({
    url: `r/org/holidaycalendar?org=${org}&name=${name}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Org"],
}),


// add holiday date
addholidaydate: builder.mutation({
  query: (data) => ({
    url: "/r/org/holidaydate",
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),

// list holiday date

listholidaydate: builder.query({
  query: ({ org, calendarname }) => ({
    url: `r/org/holidaydate?org=${org}&calendarname=${calendarname}`,
    method: "GET",
  }),
  transformResponse: (res) => res.reverse(),
  providesTags: ["Org"],
}),


    // Update holiday date
    updateholidaydate: builder.mutation({
      query: (data) => ({
        url: "/r/org/holidaydate",
        method: "PUT",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),


// Delete  holiday date

deleteholidaydate: builder.mutation({
  query: ({ org, calendarname, name }) => ({
    url: `r/org/holidaydate?org=${org}&calendarname=${calendarname}&name=${name}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Org"],
}),

//--------------------------------------------

    // Add Shift
    addshift: builder.mutation({
      query: (data) => ({
        url: "/r/org/shift",
        method: "POST",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // List shift

    listShift: builder.query({
      query: (endpoint) => ({
        url: `r/org/shift?org=${endpoint}`,
        method: "GET",
      }),
      transformResponse: (res) => res.reverse(),
      providesTags: ["Org"],
    }),

    // Delete shift list

    deleteshift: builder.mutation({
      query: ({ org, name }) => ({
        url: `r/org/shift?org=${org}&name=${name}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Org"],
    }),

     // Update Shift
     updateshift: builder.mutation({
      query: (data) => ({
        url: "/r/org/shift",
        method: "PUT",
        body: data,
        headers: { "Content-Type": "application/json" },
      }),

      invalidatesTags: ["Org"],
    }),

    // add config
 addconfig: builder.mutation({
  query: (data) => ({
    url: "/r/org/config",
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),

// Update config
updateConfig: builder.mutation({
  query: (data) => ({
    url: "/r/org/config",
    method: "PUT",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),

  // list config

  listconfig: builder.query({
    query: (endpoint) => ({
      url: `r/org/config?${endpoint}`,
      method: "GET",
    }),
    transformResponse: (res) => res.reverse(),
    providesTags: ["Org"],
  }),


   // add leave
 addleave: builder.mutation({
  query: (data) => ({
    url: "/r/org/leave",
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),


// list leave

listleave: builder.query({
  query: (endpoint) => ({
    url: `r/org/leave?org=${endpoint}`,
    method: "GET",
  }),
  transformResponse: (res) => res.reverse(),
  providesTags: ["Org"],
}),

// Delete config list

deleteconfig: builder.mutation({
  query: ({ org, name,key }) => ({
    url: `r/org/config?org=${org}&name=${name}&key=${key}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Org"],
}),

// Delete Leave list

deleteLeave: builder.mutation({
  query: ({ org, email,dt }) => ({
    url: `r/org/leave?org=${org}&email=${email}&dt=${dt}`,
    method: "DELETE",
  }),
  invalidatesTags: ["Org"],
}),

// Update Leave
updateLeave: builder.mutation({
  query: (data) => ({
    url: "/r/org/leave",
    method: "PUT",
    body: data,
    headers: { "Content-Type": "application/json" },
  }),

  invalidatesTags: ["Org"],
}),

 // Working Hours
getWorkingHour: builder.query({
  query: (endpoint) => ({
    url: `/r/q/workinghour?${endpoint}`,
    method: "GET",
  }),
  transformResponse: (res) => res.reverse(),
  providesTags: ["Org"],
}),
    
  }),
});

export const {
  useRootLoginMutation,
  useGetOrglicensesQuery,
  useGetOrgExpiringMonthQuery,
  useGetTopCustomerQuery,
  useCreateOrgAdminMutation,
  useGetAllOrgAdminListQuery,
  useUpdateOrgSuperAdminMutation,
  useDabaseListQuery,
  useAddDatabaseMutation,
  useCreateDatabaseMutation,
  useUpdateDatabaseMutation,
  useAddRootUserMutation,
  useRootListUserQuery,
  useUpdateRootUserMutation,
  useChangepasswordRootMutation,
  useCreateOrgMutation,
  useCreateBranchMutation,
  useGetAllBranchListQuery,
  useGetSingleBranchListQuery,
  useMyorglistDataQuery,
  useUpdateBranchMutation,
  useCreateTeamMutation,
  useGetAllTeamListQuery,
  useUpdateTeamMutation,
  useCreateUserMutation,
  useGetAllUserQuery,
  useUpdateUserMutation,
  useGetAllOrgBranchTeamUserQuery,
  useGetAllOrgLicenceUserQuery,
  useBranchdashboardListQuery,
  useTeamDashboarListQuery,
  useChangepasswordUserMutation,
  useAllTeamUserQuery,
  useGetBranchuserListQuery,
  useOrgNameApiQuery,
  useUserActivityMutation,
  useUserActivityDetailMutation,
  useGetListPolicyQuery,
  useCreatePolicyMutation,
  useUpdatePolicyMutation,
  useDeletePolicyMutation,
  useDeleteUserListMutation,
  useDeleteBranchMutation,
  useDeleteTeamMutation,
  useDeleteRootUserMutation,
  useProfanityQuery,
  useScreenshotMutation,
  useAddHolidayCalendarMutation,
  useListHolidayCalendarQuery,
  useDeleteholidaycalendarMutation,
  useAddholidaydateMutation,
  useListholidaydateQuery,
  useUpdateholidaydateMutation,
  useDeleteholidaydateMutation,
  useAddshiftMutation,
  useListShiftQuery,
  useDeleteshiftMutation,
  useUpdateshiftMutation,
  useAddconfigMutation,
  useListconfigQuery,
  useUpdateConfigMutation,
  useDeleteconfigMutation,
  useAddleaveMutation,
  useListleaveQuery,
  useDeleteLeaveMutation,
  useUpdateLeaveMutation,
   useGetWorkingHourQuery
} = orgApi;
