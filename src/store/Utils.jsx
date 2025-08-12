export const getCookie = (name) => {
  const value = "; " + document.cookie;
  const parts = value.split("; " + name + "=");
  if (parts.length === 2) return decodeURIComponent(parts.pop().split(";").shift());
  return null;
};

export const getSubdomain = () => {
  const hostParts = window.location.host.split(".");
  const subdomain = hostParts[0];
  return subdomain;
};

export const getParentDomain = () => {
  const hostParts = window.location.host.split(".");

  const parentDomain = hostParts.slice(-2).join(".");
  return parentDomain;
};






export const getUserDetails = () => {
  // Get the data from localStorage or cookies
  const userDetailsString = localStorage.getItem("userDetail") || getCookie("userDetail");

  // Check if the data is valid and parse it
  if (userDetailsString) {
    try {
      return JSON.parse(userDetailsString);  // Return parsed data if valid
    } catch (error) {
      console.error("Error parsing user details:", error);
      return null;  // Return null if parsing fails
    }
  }
  return null;  // Return null if no data found
};






export const getOrgUrl = (orgcode) => {
  const protocol = window.location.protocol; // Gets the current protocol (http: or https:)
  const currentDomain = window.location.hostname.split(".").slice(1).join("."); // Gets the main domain, e.g., "skybix.in"
  const port = window.location.port ? `:${window.location.port}` : ""; // Checks if a port is set, otherwise returns an empty string
  const dynamicUrl = `${protocol}//${orgcode}.${currentDomain}${port}/dashboard`;
  return dynamicUrl;
};

export const addCookie = (name, value) => {
  // Assuming getParentDomain is a function that returns the domain
  const domain = getParentDomain();

  // Check if the cookie already exists, if so, update its value
  const existingCookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`));

  if (existingCookie) {
    // console.log(`Cookie "${name}" already exists. Updating its value.`);
  }

  // Calculate expiration date one week from now
  const expiresDate = new Date();
  expiresDate.setDate(expiresDate.getDate() + 7); // Add 7 days

  // Construct the new cookie
  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  cookie += "; path=/"; // Fixed path to root
  cookie += `; expires=${expiresDate.toUTCString()}`; // Expiration date of one week

  if (domain) {
    cookie += `; domain=.${domain.split(":")[0]}`; // Remove port if present
  }

  document.cookie = cookie;
};
