import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { Button, Input } from "../../components";
import Popup from "../../components/common/Popup/Popup";
import useProfile from "./useProfile";
import { PasswordMatchMessage } from "../../components/common/PasswordMatchMessage/PasswordMatchMessage";
import { useDashboard } from "../../components/common/Dashboard/useDashboard";
import { Helmet } from "react-helmet";
import { Loader } from "../../components";
import { Camera, Mail, Phone, MapPin, Lock, Navigation, Trash2 } from "lucide-react";
import { ProfileDetailsFields } from "../../components/common/ProfileDetailsFields/ProfileDetailsFields";
import { MapsLink } from "../../components/common/MapsLink/MapsLink";
import { pickProfileFields } from "../../profileFields";
import { MAPS_LINK_HELP } from "../../mapsLink";

const SESSION_KEYS = ["token", "refreshToken", "tokenExpireDate", "userId"];

const Profile = () => {
  const navigate = useNavigate();
  const { userDetails, getInitials, setUserDetails } = useDashboard();
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (isDeleting) return;
    const userId = userDetails._id || sessionStorage.getItem("userId");
    if (!userId) return;
    setIsDeleting(true);
    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}user/${userId}`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
      toast.success("Your account and all its data have been deleted.");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete your account. Please try again.");
      setIsDeleting(false);
    }
  };

  const {
    showPopup,
    setShowPopup,
    handleSubmit,
    handleChange,
    handleFileChange,
    handlePopupSubmit,
    isLoading,
    formData,
    profileDraft,
    setProfileDraft,
    mapsDraft,
    setMapsDraft,
  } = useProfile(setUserDetails, userDetails);

  const currentProfile = profileDraft || pickProfileFields(userDetails);

  const initials = getInitials();

  const UserName = userDetails.firstName + " " + userDetails.lastName;

  const inputClass =
    "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";
  const disabledInputClass =
    "w-full px-3 py-2 text-sm text-gray-500 bg-gray-50 rounded-lg border border-gray-200 cursor-not-allowed";

  return (
    <div>
      {isLoading && (
        <div className="fixed inset-0 z-[999] flex justify-center items-center bg-black bg-opacity-50">
          <Loader />
        </div>
      )}
      <DashboardLayoutComponent>
        <Helmet>
          <title> {UserName} | Mealprep Profile </title>
        </Helmet>
        <Popup
          isOpen={showPopup}
          onClose={() => setShowPopup(false)}
          title="Update Profile Photo"
          content={
            <div>
              <Input type="file" accept="image/*" onChange={handleFileChange} />
            </div>
          }
          buttons={[
            {
              label: "Cancel",
              onClick: () => setShowPopup(false),
              className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
            },
            {
              label: "Update Profile Photo",
              onClick: handlePopupSubmit,
              className: "bg-theme-color-1 text-white hover:bg-black",
            },
          ]}
        />
        <Popup
          isOpen={showDelete}
          onClose={() => {
            if (!isDeleting) setShowDelete(false);
          }}
          title="Delete your account?"
          content={
            <div className="space-y-3 text-sm">
              <p className="text-gray-700">
                This permanently deletes your profile, subscriptions, meal history, orders, taste preferences and notifications.
              </p>
              <p className="font-semibold text-red-700">Any meals left in your plan will be lost, and this account cannot be recovered.</p>
            </div>
          }
          buttons={[
            {
              label: "Cancel",
              onClick: () => {
                if (!isDeleting) setShowDelete(false);
              },
              className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
            },
            {
              label: isDeleting ? "Deleting..." : "Delete my account",
              onClick: handleDeleteAccount,
              className: "bg-red-600 text-white hover:bg-red-700",
            },
          ]}
        />

        <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
          <div className="mx-auto space-y-3 sm:space-y-6 max-w-4xl">
            <div>
              <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; Profile</p>
              <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">My Profile</h2>
              <p className="text-sm text-gray-500">Manage your personal details and account security.</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-3">
              <div className="flex flex-col items-center p-4 sm:p-6 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
                {userDetails.profileImageUrl ? (
                  <img
                    src={userDetails.profileImageUrl}
                    alt="User"
                    className="object-cover w-32 h-32 rounded-full ring-4 ring-green-50"
                  />
                ) : (
                  <div className="flex justify-center items-center w-32 h-32 text-4xl font-bold text-white rounded-full bg-theme-color-1 ring-4 ring-green-50">
                    {initials}
                  </div>
                )}
                <p className="mt-4 text-lg font-bold text-gray-900">{UserName}</p>
                <p className="text-xs text-gray-400 capitalize">{userDetails.role || "Customer"}</p>
                <button
                  type="button"
                  onClick={() => setShowPopup(true)}
                  className="flex gap-1.5 items-center px-3 py-1.5 mt-4 text-sm font-semibold rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white"
                >
                  <Camera className="w-4 h-4" />
                  Change Photo
                </button>
              </div>

              <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
                <form className="space-y-3.5 sm:space-y-5" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 gap-3.5 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">First Name</label>
                      <Input
                        type="text"
                        name="firstName"
                        id="firstName"
                        className={inputClass}
                        placeholder="First Name"
                        value={formData.firstName || userDetails.firstName}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">Last Name</label>
                      <Input
                        type="text"
                        name="lastName"
                        id="lastName"
                        className={inputClass}
                        placeholder="Last Name"
                        value={formData.lastName || userDetails.lastName}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="flex gap-1.5 items-center mb-1 text-sm font-medium text-gray-700">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        WhatsApp Number
                      </label>
                      <Input
                        type="number"
                        name="mobile"
                        id="mobile"
                        className={disabledInputClass}
                        placeholder="WhatsApp Number"
                        value={userDetails.mobile}
                        disabled
                      />
                    </div>
                    <div>
                      <label className="flex gap-1.5 items-center mb-1 text-sm font-medium text-gray-700">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        Email Address
                      </label>
                      <Input
                        type="email"
                        name="email"
                        id="email"
                        className={disabledInputClass}
                        placeholder="Email Address"
                        value={userDetails.email}
                        disabled
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:gap-5 sm:grid-cols-2">
                    <div>
                      <label className="flex gap-1.5 items-center mb-1 text-sm font-medium text-gray-700">
                        <Lock className="w-3.5 h-3.5 text-gray-400" />
                        New Password
                      </label>
                      <Input
                        type="password"
                        name="password"
                        id="password"
                        className={inputClass}
                        placeholder="Enter Password"
                        value={formData.password}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">Confirm Password</label>
                      <Input
                        type="password"
                        name="confirmPassword"
                        id="confirmPassword"
                        className={inputClass}
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                      <div className="mt-1 text-xs">
                        <PasswordMatchMessage password={formData.password} confirmPassword={formData.confirmPassword} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex gap-1.5 items-center mb-1 text-sm font-medium text-gray-700">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      Postal Address
                    </label>
                    <Input
                      type="text"
                      name="postalAddress"
                      id="postal_address"
                      className={inputClass}
                      placeholder="Postal Address"
                      value={formData.postalAddress || userDetails.postalAddress}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="flex gap-1.5 items-center mb-1 text-sm font-medium text-gray-700">
                      <Navigation className="w-3.5 h-3.5 text-gray-400" />
                      Google Maps Link
                      <span className="font-normal text-gray-400">(optional)</span>
                    </label>
                    <Input
                      type="text"
                      name="mapsUrl"
                      id="maps_url"
                      className={inputClass}
                      placeholder="https://maps.app.goo.gl/..."
                      value={mapsDraft ?? userDetails.mapsUrl ?? ""}
                      onChange={(event) => setMapsDraft(event.target.value)}
                    />
                    <p className="mt-1 text-xs text-gray-500">{MAPS_LINK_HELP}</p>
                    {userDetails.mapsUrl && mapsDraft === null ? (
                      <MapsLink url={userDetails.mapsUrl} label="Check saved location" className="mt-1" />
                    ) : null}
                  </div>

                  <ProfileDetailsFields
                    {...currentProfile}
                    showLabels
                    onChange={(patch) => setProfileDraft({ ...currentProfile, ...patch })}
                  />

                  <Button type="submit" classes="w-full justify-center">
                    Update Profile
                  </Button>
                </form>
              </div>
            </div>

            {userDetails.role !== "admin" && (
              <div className="p-4 sm:p-6 space-y-3 bg-white rounded-2xl border border-red-100 shadow-sm">
                <div className="flex gap-2 items-center">
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <h3 className="text-base font-bold text-gray-900">Delete account</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Permanently delete your Mealprep account and everything linked to it. This cannot be undone.
                </p>
                <button
                  type="button"
                  onClick={() => setShowDelete(true)}
                  className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100"
                >
                  Delete my account
                </button>
              </div>
            )}
          </div>
        </div>
      </DashboardLayoutComponent>
    </div>
  );
};

export default Profile;
