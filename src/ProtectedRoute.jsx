/* eslint-disable react/prop-types */
import { Navigate } from "react-router-dom";
import { getUserDetails } from "./store/Utils";


const ProtectRoute = ({ children }) => {
  const userDetails = getUserDetails();


  if (!userDetails) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectRoute;
