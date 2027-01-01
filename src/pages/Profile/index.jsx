import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { Input } from "../../components";
import Popup from "../../components/common/Popup/Popup";
import useProfile from "./useProfile";
import { PasswordMatchMessage } from "../../components/common/PasswordMatchMessage/PasswordMatchMessage";
import { useDashboard } from "../../components/common/Dashboard/useDashboard";
import { Helmet } from "react-helmet";
import { Loader } from "../../components";
import { Camera, CircleCheck, Lock, Mail, MapPin, Navigation, Phone, Trash2, User, UserRound } from "lucide-react";
import { ProfileDetailsFields } from "../../components/common/ProfileDetailsFields/ProfileDetailsFields";
import { MapsLink } from "../../components/common/MapsLink/MapsLink";
import { pickProfileFields } from "../../profileFields";
import { MAPS_LINK_HELP } from "../../mapsLink";
import { LegalLinksCard } from "../../components/common/LegalLinks/LegalLinks";

const SESSION_KEYS = ["token", "refreshToken", "tokenExpireDate", "userId"];

const FIELD_BASE =
  "block w-full h-[42px] rounded-lg border-0 px-3.5 text-base shadow-sm ring-1 ring-inset placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-theme-color-1 sm:text-sm";
const INPUT_CLASS = `${FIELD_BASE} text-gray-900 bg-white ring-gray-300`;
const PASSWORD_CLASS = `${INPUT_CLASS} pr-9`;
const DISABLED_CLASS = `${FIELD_BASE} text-gray-500 bg-gray-50 ring-gray-200 cursor-not-allowed`;
const SELECT_CLASS = `${INPUT_CLASS} pr-8`;
const TEXTAREA_CLASS =
  "block w-full min-h-[64px] rounded-lg border-0 px-3.5 py-2.5 text-base text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-theme-color-1 sm:text-sm resize-none";
const LABEL_CLASS = "flex gap-1.5 items-center mb-1 text-xs font-medium text-gray-700 sm:text-sm";
const ICON_CLASS = "w-3.5 h-3.5 text-gray-400 flex-shrink-0";

const FieldLabel = ({ icon: Icon, htmlFor, required, children }) => (
  <label htmlFor={htmlFor} className={LABEL_CLASS}>
    {Icon && <Icon className={ICON_CLASS} />}
    <span className="min-w-0">
      {children}
      {required && <span className="text-red-500"> *</span>}
    </span>
  </label>
);

const SectionTitle = ({ icon: Icon, title }) => (
  <div className="flex gap-2.5 items-center">
    <div className="flex flex-shrink-0 justify-center items-center w-8 h-8 rounded-full bg-green-50 text-theme-color-1">
      <Icon className="w-4 h-4" />
    </div>
    <h3 className="text-base font-bold text-gray-900 sm:text-lg">{title}</h3>
  </div>
);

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

            <div className="flex gap-4 items-center p-4 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-6">
              <div className="relative flex-shrink-0">
                <div className="p-1 bg-white rounded-full ring-1 shadow-md ring-green-100">
                  {userDetails.profileImageUrl ? (
                    <img
                      src={userDetails.profileImageUrl}
                      alt="User"
                      className="object-cover w-[88px] h-[88px] rounded-full"
                    />
                  ) : (
                    <div className="flex justify-center items-center w-[88px] h-[88px] text-2xl font-bold text-white rounded-full bg-theme-color-1">
                      {initials}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPopup(true)}
                  aria-label="Change photo"
                  className="flex absolute right-0 bottom-0.5 justify-center items-center w-[30px] h-[30px] text-white rounded-full border-2 border-white bg-theme-color-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-col flex-1 gap-1.5 items-start min-w-0">
                <p className="text-lg font-bold text-gray-900 break-words line-clamp-2">{UserName}</p>
                <span className="inline-flex gap-1 items-center px-2.5 py-0.5 text-xs font-semibold capitalize rounded-full bg-green-50 text-theme-color-1">
                  <User className="w-3 h-3" />
                  {userDetails.role || "user"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPopup(true)}
                  className="flex gap-1.5 items-center px-3 py-1.5 mt-0.5 text-sm font-semibold bg-white rounded-lg border-[1.5px] text-theme-color-1 border-theme-color-1 hover:bg-green-50"
                >
                  <Camera className="w-[15px] h-[15px]" />
                  Change Photo
                </button>
              </div>
            </div>

            <form className="space-y-3 sm:space-y-6" onSubmit={handleSubmit}>
              <div className="p-3.5 space-y-2.5 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-6 sm:space-y-4">
                <SectionTitle icon={UserRound} title="Personal Information" />
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={UserRound} htmlFor="firstName" required>First Name</FieldLabel>
                    <Input
                      type="text"
                      name="firstName"
                      id="firstName"
                      classes={INPUT_CLASS}
                      placeholder="First Name"
                      value={formData.firstName || userDetails.firstName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={UserRound} htmlFor="lastName" required>Last Name</FieldLabel>
                    <Input
                      type="text"
                      name="lastName"
                      id="lastName"
                      classes={INPUT_CLASS}
                      placeholder="Last Name"
                      value={formData.lastName || userDetails.lastName}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={Phone} htmlFor="mobile" required>WhatsApp Number</FieldLabel>
                    <Input
                      type="number"
                      name="mobile"
                      id="mobile"
                      classes={DISABLED_CLASS}
                      placeholder="WhatsApp Number"
                      value={userDetails.mobile}
                      disabled
                    />
                  </div>
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={Mail} htmlFor="email" required>Email Address</FieldLabel>
                    <Input
                      type="email"
                      name="email"
                      id="email"
                      classes={DISABLED_CLASS}
                      placeholder="Email Address"
                      value={userDetails.email}
                      disabled
                    />
                  </div>
                </div>

                <ProfileDetailsFields
                  {...currentProfile}
                  showLabels
                  labelIcons
                  gridClasses="grid grid-cols-2 gap-2.5 sm:gap-4"
                  labelClasses={LABEL_CLASS}
                  inputClasses={INPUT_CLASS}
                  selectClasses={SELECT_CLASS}
                  onChange={(patch) => setProfileDraft({ ...currentProfile, ...patch })}
                />

                <div>
                  <FieldLabel icon={MapPin} htmlFor="postal_address" required>Postal Address</FieldLabel>
                  <textarea
                    name="postalAddress"
                    id="postal_address"
                    rows={2}
                    className={TEXTAREA_CLASS}
                    placeholder="Postal Address"
                    value={formData.postalAddress || userDetails.postalAddress || ""}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <FieldLabel icon={Navigation} htmlFor="maps_url">Google Maps Link (optional)</FieldLabel>
                  <Input
                    type="text"
                    name="mapsUrl"
                    id="maps_url"
                    classes={INPUT_CLASS}
                    placeholder="https://maps.app.goo.gl/..."
                    value={mapsDraft ?? userDetails.mapsUrl ?? ""}
                    onChange={(event) => setMapsDraft(event.target.value)}
                  />
                  <p className="mt-1 text-xs text-gray-500">{MAPS_LINK_HELP}</p>
                  {userDetails.mapsUrl && mapsDraft === null ? (
                    <MapsLink url={userDetails.mapsUrl} label="Check saved location" className="mt-1" />
                  ) : null}
                </div>
              </div>

              <div className="p-3.5 space-y-2.5 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-6 sm:space-y-4">
                <SectionTitle icon={Lock} title="Account Security" />
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={Lock} htmlFor="password">New Password</FieldLabel>
                    <Input
                      type="password"
                      name="password"
                      id="password"
                      classes={PASSWORD_CLASS}
                      placeholder="Enter Password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex flex-col justify-end min-w-0">
                    <FieldLabel icon={Lock} htmlFor="confirmPassword">Confirm Password</FieldLabel>
                    <Input
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      classes={PASSWORD_CLASS}
                      placeholder="Confirm Password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="text-xs">
                  <PasswordMatchMessage password={formData.password} confirmPassword={formData.confirmPassword} />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex gap-2 justify-center items-center py-3.5 w-full text-base font-semibold text-white bg-gradient-to-r rounded-xl shadow-[0_6px_14px_rgba(44,122,75,0.3)] from-[#3C9B62] via-theme-color-1 to-[#1F5E39] hover:opacity-95 disabled:opacity-70"
              >
                <CircleCheck className="w-5 h-5" />
                {isLoading ? "Updating..." : "Update Profile"}
              </button>
            </form>

            <LegalLinksCard />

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
