let getAccessToken = () => null;
let updateAccessToken = () => {};
let clearAuthSession = () => {};

export const configureAuthRuntime = ({ getToken, setToken, clearSession }) => {
  if (
    typeof getToken !== "function" ||
    typeof setToken !== "function" ||
    typeof clearSession !== "function"
  ) {
    throw new Error("Invalid Auth Runtime configuration.");
  }

  getAccessToken = getToken;
  updateAccessToken = setToken;
  clearAuthSession = clearSession;
};

export const authRuntime = Object.freeze({
  getAccessToken: () => getAccessToken(),
  setAccessToken: (token) => updateAccessToken(token),
  clearSession: () => clearAuthSession(),
});
