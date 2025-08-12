import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useGetSingleBranchListQuery,
  useGetAllBranchListQuery,
  useAllTeamUserQuery,
  useScreenshotMutation,
} from "../../store/Api";
import { getSubdomain, getUserDetails } from "../../store/Utils";
import { DataGrid } from "@mui/x-data-grid";
import { Tooltip, Button, Modal, Box } from "@mui/material";
import { PiImage } from "react-icons/pi";
import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
} from "react-icons/md";
import { RxCross1 } from "react-icons/rx";
import moment from 'moment';

function ScreenRecordReport() {
  const org = getSubdomain();
  const userDetail = getUserDetails();
  const [tableData, setTableData] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [timedate, setTimeDate] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageList, setImageList] = useState([]);
  const [dateList, setDateList] = useState([]);
  const [usenName, setUsenName] = useState("");

  const isBranchSelectVisible = ["root", "org"].includes(userDetail?.role);
  const isTeamSelectVisible = ["root", "org", "branch"].includes(
    userDetail?.role
  );
  const isUserSelectVisible = ["root", "org", "branch", "team"].includes(
    userDetail?.role
  );
  const [selectedBranch, setSelectedBranch] = useState(
    isBranchSelectVisible ? "" : userDetail?.branch
  );
  const [selectedTeam, setSelectedTeam] = useState(
    isTeamSelectVisible ? "" : userDetail?.team
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm();
  // const user = watch("user");

  const { data: branchlist } = useGetAllBranchListQuery(`org=${org}`, {
    skip: !isBranchSelectVisible,
  });

  const { data: teamlist, refetch: branchRefetch } =
    useGetSingleBranchListQuery(
      { org: org, branch: selectedBranch || userDetail?.branch },
      {
        skip: !selectedBranch || !isTeamSelectVisible,
      }
    );

  const { data: userlist, refetch: userRefetch } = useAllTeamUserQuery(
    {
      org: org,
      branch: selectedBranch || userDetail?.branch,
      team: selectedTeam || userDetail?.team,
    },
    {
      skip: userDetail?.role === "user",
    }
  );

  const [screenshot, { isLoading }] = useScreenshotMutation();

  const onSubmit = async (formData) => {
    setTableData([]);
    const selectedUser = userlist?.find(
      (user) => user.email === formData?.user
    );
    setUsenName(selectedUser?.name || "");
    let query;

    if (userDetail?.role === "org" || userDetail?.role === "root") {
      query = {
        org: org,
        ...(formData?.branch ? { branch: formData?.branch } : {}),
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        date: `${formData?.fromDate}`,
      };
    } else if (userDetail?.role === "branch") {
      query = {
        org: org,
        branch: userDetail?.branch,
        ...(formData?.team ? { team: formData?.team } : {}),
        ...(formData?.user ? { email: formData?.user } : {}),
        date: `${formData?.fromDate}`,
      };
    } else if (userDetail?.role === "team") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        ...(formData?.user ? { email: formData?.user } : {}),
        date: `${formData?.fromDate}`,
      };
    } else if (userDetail?.role === "user") {
      query = {
        org: org,
        branch: userDetail?.branch,
        team: userDetail?.team,
        email: userDetail?.email,
        date: `${formData?.fromDate}`,
      };
    }

    try {
      const response = await screenshot(query);
      if (response?.data) {
        setTableData(response.data);
      } else {
        console.error("Error in response:", response.error);
      }
    } catch (error) {
      console.error("Mutation failed:", error);
    }
  };

  const columns = [
    {
      field: "id",
      headerName: "S.N",
      headerClassName: "header_bg",
      flex: 0.1,
    },
    {
      field: "date",
      headerName: "Date",
      headerClassName: "header_bg",
      flex: 0.4,
    },

    {
      field: "image",
      headerName: "Image",
      flex: 0.4,
      renderCell: (params) => {
        const imageUrl = `https://${
          userDetail?.org || userDetail?.role
        }.skybix.in${params.value}`;
        const date = params.row.date;
        return (
          <Tooltip title="view Image">
            <div
              className="containerimage"
              onClick={() => {
                setUsenName(usenName);
                handleImageClick(imageUrl, date);
              }}
            >
              <PiImage className="iconStyleImage w-75" />
            </div>
          </Tooltip>
        );
      },
    },
  ];

  const rows = tableData?.map((item, index) => {
    const formattedDate = item?.ts
      ? moment(item?.ts).format("DD/MM/YYYY hh:mm A")
      : "";
  
    return {
      id: index + 1,
      date: formattedDate,
      image: `/${item?.path}`,
    };
  });
  
  const handleBranchChange = (event) => {
    const selectedBranch = event.target.value;
    setSelectedBranch(selectedBranch);
    setValue("team", ""); // Reset team field
    setValue("user", ""); // Reset user field
    branchRefetch(); // Trigger refetch for teams
  };

  const handleTeamChange = (event) => {
    const selectedTeam = event.target.value;
    setSelectedTeam(selectedTeam);
    setValue("user", ""); // Reset user field
    userRefetch(); // Trigger refetch for users
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedImage(null);
    setTimeDate(null);
  };

  const handleImageClick = (imageUrl, date) => {
    const selectedUser = userlist?.find((user) => user.email === watch("user"));
    setUsenName(selectedUser?.name || "");

    setSelectedImage(imageUrl); 
    setTimeDate(date); 
    setOpenModal(true);

    const newImageList = rows.map(
      (item) =>
        `https://${userDetail?.org || userDetail?.role}.skybix.in${item?.image}`
    );
    const newDateList = rows.map((item) => item.date);

    setImageList(newImageList);
    setDateList(newDateList);

    const clickedIndex = newImageList.findIndex((image) => image === imageUrl);
    setCurrentIndex(clickedIndex);
  };
  
// Handle left button click (show previous image)
  
  const handlePrevImage = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setSelectedImage(imageList[newIndex]);
      setTimeDate(dateList[newIndex]);
    }
  };

  // Handle right button click (show next image)
  const handleNextImage = () => {
    if (currentIndex < imageList.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setSelectedImage(imageList[newIndex]);
      setTimeDate(dateList[newIndex]);
    }
  };

  return (
    <>
      <div className="pagetitle">
        <h1>Screenshot Report</h1>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body p-1">
                {isBranchSelectVisible && (
                  <>
                    <div className="form-group row mb-1 ms-0">
                      <label
                        htmlFor="org"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                      >
                        Organization
                        <span className=" mandatory_color text-danger ps-1">
                          *
                        </span>
                      </label>
                      {userDetail?.role === "root" ? (
                        <div className="col-sm-4">
                          <select
                            className="form-select"
                            value={org}
                            id="select_org"
                            disabled
                          >
                            <option value={org}>{org}</option>
                          </select>
                        </div>
                      ) : (
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.orgname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.orgname}>
                              {userDetail?.orgname}
                            </option>
                          </select>
                        </div>
                      )}
                    </div>
                    <div className="form-group row mb-1 ms-0">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                      >
                        Branch
                        <span className=" mandatory_color text-danger ps-1">
                          *
                        </span>
                      </label>
                      <div className="col-sm-4">
                        <select
                          // className="form-select"
                          className={`form-select ${
                            errors.branch ? "is-invalid" : ""
                          }`}
                          value={selectedBranch}
                          id="select_branch"
                          {...register("branch", {
                            required: "This field is mandatory",
                            onChange: handleBranchChange,
                          })}
                        >
                          <option value="">Select Branch</option>
                          {branchlist
                            ?.filter((branch) => !branch?.deleted)
                            .map((branch, i) => (
                              <option key={i} value={branch?.branch}>
                                {branch?.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {isTeamSelectVisible && (
                  <>
                    {["branch"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-0">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Branch
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.branchname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.branchname}>
                              {userDetail?.branchname}
                            </option>{" "}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-group row mb-1 ms-0">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                      >
                        Team
                        <span className=" mandatory_color text-danger ps-1">
                          *
                        </span>
                      </label>
                      <div className="col-sm-4">
                        <select
                          className={`form-select ${
                            errors.team ? "is-invalid" : ""
                          }`}
                          id="select_team"
                          {...register("team", {
                            required: "This field is mandatory",
                            onChange: handleTeamChange,
                          })}
                        >
                          <option value="">Select Team</option>
                          {teamlist
                            ?.filter((team) => team?.branch === selectedBranch)
                            .map((team, i) => (
                              <option key={i} value={team?.team}>
                                {team?.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                {isUserSelectVisible && (
                  <>
                    {["team"].includes(userDetail?.role) && (
                      <div className="form-group row mb-1 ms-0">
                        <label
                          htmlFor="org"
                          className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                        >
                          Team
                          <span className=" mandatory_color text-danger ps-1">
                            *
                          </span>
                        </label>
                        <div className="col-sm-4">
                          <select
                            className="form-select custom-update-input"
                            value={userDetail?.teamname}
                            id="select_org"
                            disabled
                          >
                            <option value={userDetail?.teamname}>
                              {userDetail?.teamname}
                            </option>{" "}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-group row mb-1 ms-0">
                      <label
                        htmlFor="date"
                        className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                      >
                        User
                        <span className=" mandatory_color text-danger ps-1">
                          *
                        </span>
                      </label>
                      <div className="col-sm-4">
                        <select
                          // className="form-select"
                          className={`form-select ${
                            errors.user ? "is-invalid" : ""
                          }`}
                          aria-label="Select User"
                          {...register("user", {
                            required: "This field is mandatory",
                          })}
                        >
                          <option value="">Please Select User</option>
                          {userlist
                            ?.filter(
                              (user) =>
                                user?.team === selectedTeam &&
                                user?.branch === selectedBranch
                            )
                            .map((user, i) => (
                              <option key={i} value={user?.email}>
                                {user?.name || "N/A"}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}
                <div className="form-group row ms-0">
                  <label
                    htmlFor="date"
                    className="col-sm-2 col-form-label border-primary bg-white text-white rounded p-1"
                  >
                    Date
                    <span className=" mandatory_color text-danger ps-1">*</span>
                  </label>
                  <div className="col-sm-4">
                    <input
                      type="date"
                      className="form-control"
                      id="date"
                      {...register("fromDate", {
                        required: "Please select From Date",
                      })}
                    />
                  </div>
                  <div className="col-md-12 px-0 pb-0">
                    <p className="text-danger ">
                      <span className=" mandatory_color ps-1">*</span>
                      Mandatory fields
                    </p>
                  </div>
                </div>

                <div style={{ marginLeft: "290px" }}>
                  <button
                    className="btn btn-primary mb-3"
                    onClick={handleSubmit(onSubmit)}
                  >
                    {isLoading ? "...loading" : "Submit"}
                  </button>
                </div>

                {rows && rows.length > 0 ? (
                  <div>
                    <DataGrid
                      className="gridheid"
                      rows={rows}
                      columns={columns}
                      pageSize={5}
                      rowsPerPageOptions={[5]}
                      disableSelectionOnClick
                    />
                  </div>
                ) : (
                  <h5></h5>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Modal to display image */}
      <div>
        <Modal open={openModal} onClose={handleCloseModal}>
          <Box className="modalscreenrecord">
            <p className="text-center my-2">
              <span className="mx-1 text-primary fw-bold">{usenName}</span>
              <span style={{ fontFamily: "math" }}>{timedate}</span>
            </p>
            <div className="image-container">
              <Button
                variant="contained"
                color="primary"
                onClick={handlePrevImage}
                className="image-navigation-button"
                disabled={currentIndex === 0} // Disable at the first image
              >
                <MdKeyboardDoubleArrowLeft />
              </Button>
              <div className="responsive-image">
                <img
                  className="responsives_image"
                  src={selectedImage}
                  alt={`Image ${currentIndex + 1}`}
                />
                <p style={{ marginTop: "10px",fontFamily: "math"}}>
                  Image {currentIndex + 1} of {imageList.length}
                  {/* 1-based indexing */}
                </p>
              </div>
              <Button
                variant="contained"
                color="primary"
                onClick={handleNextImage}
                className="image-navigation-button"
                disabled={currentIndex === imageList.length - 1} // Disable at the last image
              >
                <MdKeyboardDoubleArrowRight />
              </Button>
            </div>

            <div className="absolutes_topr_ight">
              <Button
                variant="contained"
                color="primary"
                onClick={handleCloseModal}
              >
                <RxCross1 />
              </Button>
            </div>
          </Box>
        </Modal>
      </div>
    </>
  );
}

export default ScreenRecordReport;
