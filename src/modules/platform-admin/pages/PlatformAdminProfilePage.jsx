import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getPlatformAdminProfile } from "../store/platform-admin.thunks.js";

import {
  selectPlatformAdminProfile,
  selectPlatformAdminLoading,
  selectPlatformAdminError,
} from "../store/platform-admin.selectors.js";

function PlatformAdminProfilePage() {
  const dispatch = useDispatch();

  const profile = useSelector(selectPlatformAdminProfile);
  const loading = useSelector(selectPlatformAdminLoading);
  const error = useSelector(selectPlatformAdminError);

  useEffect(() => {
    if (!profile) {
      dispatch(getPlatformAdminProfile());
    }
  }, [dispatch, profile]);

  if (loading && !profile) {
    return <div>Loading Platform Admin profile...</div>;
  }

  if (error) {
    return <div role="alert">{error.message || error}</div>;
  }

  if (!profile) {
    return <div>Platform Admin profile not available.</div>;
  }

  return (
    <main>
      <h1>Platform Admin Profile</h1>

      <section>
        <p>
          <strong>Name:</strong> {profile.displayName}
        </p>
        <p>
          <strong>Email:</strong> {profile.email}
        </p>
        <p>
          <strong>Mobile:</strong> {profile.mobile || "Not provided"}
        </p>
        <p>
          <strong>User Type:</strong> {profile.type}
        </p>
        <p>
          <strong>Status:</strong> {profile.status}
        </p>
        <p>
          <strong>Email Verification:</strong> {profile.verificationStatus}
        </p>
      </section>
    </main>
  );
}

export default PlatformAdminProfilePage;
