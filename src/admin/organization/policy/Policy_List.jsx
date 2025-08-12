import { useState } from "react";
import { NavLink } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import { 
  Box, Tooltip } from "@mui/material";
import { useGetListPolicyQuery } from "@/store/Api";
import { getSubdomain, getUserDetails } from "@/store/Utils";
import { useDeletePolicyMutation } from "../../../store/Api";
import { toast } from "react-toastify";
import Loader from "@/utils/loader/Loader";

function PolicyList() {
  const userDetails = getUserDetails();
  const domain = getSubdomain();

  const [searchQuery, setSearchQuery] = useState("");

  const { data: policyList, isLoading, refetch } = useGetListPolicyQuery(`org=${domain}${userDetails?.role === "branch"
    ? `&branch=${userDetails?.branch}`
    : userDetails?.role === "team"
      ? `&branch=${userDetails?.branch}&team=${userDetails?.team}`
      : ""
    }`);

  const [deletePolicy] = useDeletePolicyMutation()

  // const handleDelete = async (policy) => {

  //   const org = domain;
  //   try {
  //     await deletePolicy({ org, policy }).unwrap();
  //     toast.success("Policy deleted successfully!");
  //     refetch();
  //   } catch (error) {
  //     console.error("Failed to delete policy:", error);
  //     toast.error("Failed to delete the policy. Please try again.");
  //   }
  // };


  const handleDelete = (policy) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="text-center py-4 px-4 d-flex flex-column justify-content-center">
          {/* Confirm Delete Heading */}
          <p className="fw-bold text-danger d-flex align-items-center justify-content-center gap-2 mb-0">
            <i className="bi bi-trash-fill fs-4"></i> Confirm Delete?
          </p>
  
          {/* Delete Warning Message */}
          <p className="text-muted d-flex align-items-center justify-content-center gap-2">
            <i className="bi bi-x-circle-fill text-danger fs-5"></i>
            Are you sure you want to delete policy <strong>{policy}</strong>?
          </p>
  
          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-3 mt-3">
            {/* Delete Button */}
            <button
              className="btn btn-danger btn-sm px-3"
              onClick={async () => {
                closeToast(); // Popup बंद करना
                try {
                  await deletePolicy({ org: domain, policy }).unwrap();
                  toast.success("Policy deleted successfully!");
                  refetch(); // List को update करने के लिए refetch
                } catch (error) {
                  console.error("Failed to delete policy:", error);
                  toast.error(
                    "❌ Delete failed: " +
                      (error?.data?.error || "An error occurred.")
                  );
                }
              }}
            >
              Delete
            </button>
  
            {/* Cancel Button */}
            <button
              className="btn btn-secondary btn-sm px-3"
              onClick={closeToast}
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        position: "top-center",
        toastClassName: "custom-toast",
        icon: false,
      }
    );
  };
  

  const filteredData =
    policyList?.filter(
      (item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.policy.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const rows = filteredData.map((item, index) => ({
    id: index + 1,
    policy: item.policy,
    name: item.name,
    taskmanager: item.taskmanager,
    commandprompt: item.commandprompt,
    controlpanel: item.controlpanel,
    usb: item.usb,
    powershell: item.powershell,
    recyclebin: item.recyclebin,
    registryeditor: item.registryeditor,
    rundialog: item.rundialog,
    switchuser: item.switchuser,
    copypaste: item.copypaste,
    date: new Intl.DateTimeFormat("en-GB").format(new Date(item.ts)),
    createdby: item.createdby,
  }));

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.2
    },
   
    {
      field: "name",
      headerName: "Policy Name",
      headerClassName: "header_bg",
      flex: 1
    },
    {
      field: "taskmanager",
      headerName: "Task Manager",
      headerClassName: "header_bg",
      flex: 0.7,
      renderCell: (params) =>
      (
        <span>
          {params.row.taskmanager ? 'true' : 'false'}
        </span>
      )
    },
    {
      field: "commandprompt",
      headerName: "Command Prompt",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) =>
      (
        <span>
          {params.row.commandprompt ? 'true' : 'false'}
        </span>
      )
    },
    {
      field: "controlpanel",
      headerName: "Control Panel",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) =>
      (
        <span>
          {params.row.controlpanel ? 'true' : 'false'}
        </span>
      )
    },
    {
      field: "usb",
      headerName: "USB Storage Devices",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) =>
      (
        <span>
          {params.row.usb ? 'true' : 'false'}
        </span>
      )
    },
    {
      field: "powershell",
      headerName: "Power Shell",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.powershell ? 'true' : 'false'}
        </span>
      )

    },

    {
      field: "recyclebin",
      headerName: "Recycle Bin",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.recyclebin ? 'true' : 'false'}
        </span>
      )

    },
    {
      field: "registryeditor",
      headerName: "Registry Editor",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.registryeditor ? 'true' : 'false'}
        </span>
      )

    },
    {
      field: "rundialog",
      headerName: "Rundialog",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.rundialog ? 'true' : 'false'}
        </span>
      )

    },
    {
      field: "switchuser",
      headerName: "Switch user",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.switchuser ? 'true' : 'false'}
        </span>
      )

    },
    {
      field: "copypaste",
      headerName: "Copy Paste",
      headerClassName: "header_bg",
      flex: 0.9,
      renderCell: (params) => (
        <span>
          {params.row.copypaste ? 'true' : 'false'}
        </span>
      )

    },
    
    {
      field: "action",
      headerName: "Action",
      headerClassName: "header_bg",
      flex: 1,
      renderCell: (params) => (
        <Box className="d-flex justify-content-center align-items-center list-btn mt-3">
          <Tooltip title="Update">
          <NavLink
            to={`/dashboard/policy/update/${params.row.policy}`}
            className="btn btn-sm btn-primary me-2"
          >
            <i className="bi bi-pencil-square"></i>
          </NavLink>
          </Tooltip>
          <Tooltip title="Delete">
          <button
            className="btn btn-sm btn-danger"
            onClick={() => handleDelete(params.row.policy)}
          >
            <i className="bi bi-trash"></i>
          </button>
          </Tooltip>
        </Box>
      ),
    },
  ];
  if (isLoading) {
    return <Loader />
  }
  return (
    <>


      <div className="pagetitle d-flex flex-column flex-md-row justify-content-between align-items-center">
        <h1 className="mb-3 mb-md-0">
          Policy List
          <NavLink to="/dashboard/policy/create">
            <button className="btn btn-sm btn-primary ms-3">Add Policy</button>
          </NavLink>
        </h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
              <div className="card-body">
                <DataGrid
                  rows={rows}
                  columns={columns}
                  pageSize={5}
                  autoHeight
                />
              </div>
          </div>
        </div>
      </section>

    </>
  );
}

export default PolicyList;



