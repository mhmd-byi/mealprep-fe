import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";

export const DeleteAccountPopup = ({ user, onClose, onConfirm }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "this customer";

  const handleDelete = async () => {
    if (isDeleting) return;
    if (!reason.trim()) {
      setError("Add a reason. It's saved in the Audit Log.");
      return;
    }
    setError("");
    setIsDeleting(true);
    const failure = await onConfirm(reason.trim());
    if (failure) {
      setError(failure);
      setIsDeleting(false);
    }
  };

  return (
    <Popup
      isOpen
      onClose={isDeleting ? () => {} : onClose}
      title={`Delete ${name}'s account?`}
      maxWidthClass="max-w-lg"
      content={
        <div className="space-y-4">
          <div className="flex gap-3 p-3 text-sm text-red-800 bg-red-50 rounded-xl border border-red-200">
            <AlertTriangle className="flex-shrink-0 mt-0.5 w-5 h-5 text-red-600" />
            <p>
              This permanently deletes their profile, subscriptions, meal history, billing, à la carte orders, coupon use, wallet credit, referrals,
              notes and notifications. Any meals left and any wallet balance will be lost. This cannot be undone.
            </p>
          </div>
          <div>
            <label htmlFor="delete-reason" className="block mb-1 text-sm font-medium text-gray-700">
              Reason for deleting
            </label>
            <textarea
              id="delete-reason"
              rows={3}
              maxLength={500}
              value={reason}
              disabled={isDeleting}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Customer asked us to delete their account on WhatsApp"
              className="px-3 py-2 w-full text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1"
            />
            <p className="mt-1 text-xs text-gray-400">Saved in the Audit Log with your name, the customer's name and contact details, and what was deleted.</p>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          </div>
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isDeleting ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isDeleting ? "Deleting..." : "Delete account", onClick: handleDelete, className: "bg-red-600 text-white hover:bg-red-700" },
      ]}
    />
  );
};
