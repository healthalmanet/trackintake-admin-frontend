import { useState, useEffect } from "react";
import { Crown, X, Loader2, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { getPlans, assignUserPlan } from "../api/plans";

export default function UpgradePlanModal({
  userId,
  userName,
  userRole = "user",
  currentPlanId = null,
  onSuccess,
  onClose,
}) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [recordPayment, setRecordPayment] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPlans()
      .then((list) => {
        if (!active) return;
        const activePlans = (Array.isArray(list) ? list : []).filter((p) => p.is_active !== false);
        setPlans(activePlans);
        const targetType = userRole === "nutritionist" ? "nutritionist" : "patient";
        const matching = activePlans.filter(
          (p) => (p.plan_type || "patient").toLowerCase() === targetType
        );
        const defaultPick =
          matching.find((p) => p.id !== currentPlanId) ||
          matching[0] ||
          activePlans[0];
        if (defaultPick) {
          setSelectedPlanId(defaultPick.id);
          setCustomAmount(String(defaultPick.price ?? 0));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load available plans");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userRole, currentPlanId]);

  const targetType = userRole === "nutritionist" ? "nutritionist" : "patient";
  const displayedPlans = showAllPlans
    ? plans
    : plans.filter((p) => (p.plan_type || "patient").toLowerCase() === targetType);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  const handleSelectPlan = (plan) => {
    setSelectedPlanId(plan.id);
    setCustomAmount(String(plan.price ?? 0));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPlanId) {
      setError("Please select a plan to assign.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await assignUserPlan({
        user_id: userId,
        plan_id: selectedPlanId,
        record_payment: recordPayment,
        amount: recordPayment ? Number(customAmount || 0) : 0,
      });
      if (onSuccess) await onSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to upgrade plan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm">
              <Crown size={20} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Upgrade / Assign Subscription Plan
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {userName || `User #${userId}`} ·{" "}
                <span className="capitalize font-bold text-orange-600">
                  {userRole === "nutritionist" ? "Nutritionist" : "Patient"}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
              Available {showAllPlans ? "All" : targetType === "nutritionist" ? "Nutritionist" : "Patient"} Plans ({displayedPlans.length})
            </span>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllPlans}
                onChange={(e) => setShowAllPlans(e.target.checked)}
                className="w-3.5 h-3.5 text-orange-500 rounded focus:ring-orange-400 cursor-pointer"
              />
              <span>Show all plan types</span>
            </label>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center">
              <Loader2 size={28} className="animate-spin text-orange-500" />
              <p className="text-xs font-semibold text-slate-500 mt-2">Loading available plans...</p>
            </div>
          ) : displayedPlans.length === 0 ? (
            <div className="py-10 text-center bg-slate-50 rounded-2xl border border-slate-200">
              <Sparkles size={28} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No active plans found for this role</p>
              <p className="text-xs text-slate-400 mt-1">
                Toggle &ldquo;Show all plan types&rdquo; or create a plan in Subscription Plans.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {displayedPlans.map((plan) => {
                const isSelected = selectedPlanId === plan.id;
                const isCurrent = currentPlanId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => handleSelectPlan(plan)}
                    className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? "border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-sm text-slate-900">{plan.name}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 capitalize">
                          {plan.plan_type || "patient"} · {plan.duration_days || 30} Days
                        </span>
                      </div>
                      <span className="text-base font-black text-orange-600 shrink-0">
                        ₹{plan.price ?? 0}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-600">
                      {(plan.plan_type || "").toLowerCase() === "nutritionist" ? (
                        <>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100">
                            Max Patients: {plan.nutri_max_patients === 0 ? "Unlimited" : plan.nutri_max_patients ?? "—"}
                          </span>
                          {plan.nutri_ai_diet_allowed && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">AI Diet</span>
                          )}
                          {plan.nutri_online_appointment_allowed && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">Online</span>
                          )}
                        </>
                      ) : (
                        <>
                          {plan.appointment_allowed && (
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                              Consults: {Math.max(plan.inhouse_consults || 0, plan.expert_consults || 0)}
                            </span>
                          )}
                          {plan.ai_diet_allowed && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">AI Diet</span>
                          )}
                          {plan.chat_allowed && (
                            <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">Chat</span>
                          )}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Optional Payment Ledger Recording */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recordPayment}
                onChange={(e) => setRecordPayment(e.target.checked)}
                className="w-4 h-4 text-orange-500 rounded focus:ring-orange-400 cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Record payment transaction in billing ledger
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Leave unchecked for complimentary / manual admin upgrades, or check if payment was collected offline.
                </span>
              </div>
            </label>

            {recordPayment && (
              <div className="pl-6 flex items-center gap-3">
                <label className="text-xs font-bold text-slate-700">Amount (₹):</label>
                <input
                  type="number"
                  min="0"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-32 px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400/20 focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedPlanId}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              {selectedPlan ? `Assign "${selectedPlan.name}"` : "Confirm Upgrade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

