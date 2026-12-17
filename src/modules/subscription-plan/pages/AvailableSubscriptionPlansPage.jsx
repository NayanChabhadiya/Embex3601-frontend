import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "../styles/available-subscription-plans.scss";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Button from "../../../components/common/button/Button.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";
import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import { fetchAvailableSubscriptionPlans } from "../store/subscription-plan.thunks.js";
import {
  selectAvailableSubscriptionPlans,
  selectAvailablePlansPagination,
  selectAvailablePlansLoading,
  selectAvailablePlansError,
} from "../store/subscription-plan.selectors.js";
import { createSubscriptionRequest } from "../../subscription-request/store/subscription-request.thunks.js";
import { selectActiveAccountId } from "../../active-account/store/active-account.selectors.js";
import { selectSubscriptionRequestCreateLoading } from "../../subscription-request/store/subscription-request.selectors.js";

const DEFAULT_LIMIT = 10;

const formatCurrency = (price, currency) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Contact us";
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency || "INR"} ${amount.toLocaleString("en-IN")}`;
  }
};

const formatBillingCycle = (cycle, duration, unit) => {
  if (!cycle) return "";

  const normalizedCycle = String(cycle).replaceAll("_", " ");

  if (cycle === "CUSTOM" && duration && unit) {
    return `Every ${duration} ${String(unit).toLowerCase()}`;
  }

  return normalizedCycle.charAt(0) + normalizedCycle.slice(1).toLowerCase();
};

const formatLimit = (value) => {
  if (value === null || value === undefined || Number(value) === -1) {
    return "Unlimited";
  }

  if (typeof value === "number") {
    return value.toLocaleString("en-IN");
  }

  return String(value);
};

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  error?.data?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const PLAN_LIMITS = [
  { key: "users", label: "Users" },
  { key: "workspaces", label: "Workspaces" },
  { key: "companies", label: "Companies" },
  { key: "branches", label: "Branches" },
  { key: "warehouses", label: "Warehouses" },
  { key: "storageMB", label: "Storage (MB)" },
  { key: "monthlyTransactions", label: "Monthly Transactions" },
  { key: "monthlyApiRequests", label: "Monthly API Requests" },
];

const AvailableSubscriptionPlansPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const plans = useSelector(selectAvailableSubscriptionPlans);

  const activeAccountId = useSelector(selectActiveAccountId);

  const pagination = useSelector(selectAvailablePlansPagination);
  const loading = useSelector(selectAvailablePlansLoading);
  const error = useSelector(selectAvailablePlansError);

  const requestLoading = useSelector(selectSubscriptionRequestCreateLoading);

  const [page, setPage] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const limit = pagination?.limit || DEFAULT_LIMIT;

  const loadPlans = useCallback(() => {
    dispatch(
      fetchAvailableSubscriptionPlans({
        page,
        limit,
      }),
    );
  }, [dispatch, page, limit]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handlePreviousPage = () => {
    if (pagination?.hasPreviousPage && !loading) {
      setPage((currentPage) => Math.max(1, currentPage - 1));
    }
  };

  const handleNextPage = () => {
    if (pagination?.hasNextPage && !loading) {
      setPage((currentPage) => currentPage + 1);
    }
  };

  const getPlansErrorMessage = () => {
    if (typeof error === "string") return error;

    return (
      error?.message ||
      error?.error ||
      "Unable to load available subscription plans."
    );
  };

  const openRequestModal = (plan) => {
    const planId = plan?.id ?? plan?._id;

    if (!planId) {
      showToast({
        type: "error",
        message: "This subscription plan has an invalid ID.",
      });
      return;
    }

    setSelectedPlan(plan);
  };

  const closeRequestModal = () => {
    if (requestLoading) return;

    setSelectedPlan(null);
  };

  const handleRequestSubscription = async () => {
    const subscriptionPlanId = selectedPlan?.id ?? selectedPlan?._id;

    if (!activeAccountId) {
      showToast({
        type: "error",
        message:
          "Please select an active Account before requesting a subscription plan.",
      });
      return;
    }

    if (!subscriptionPlanId || requestLoading) return;

    try {
      await dispatch(
        createSubscriptionRequest({
          accountId: activeAccountId,
          subscriptionPlanId: String(subscriptionPlanId),
        }),
      ).unwrap();

      setSelectedPlan(null);

      showToast({
        type: "success",
        message:
          "Your subscription request has been submitted successfully. It is pending admin approval.",
      });
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  return (
    <PageContainer>
      <main className="available-subscription-plans-page">
        <PageHeader
          title="Subscription Plans"
          description="Explore our available subscription plans and choose the plan that best matches your business requirements."
        />

        {error && (
          <div
            className="available-subscription-plans-page__error"
            role="alert"
          >
            <p>{getPlansErrorMessage()}</p>

            <Button
              type="button"
              variant="secondary"
              onClick={loadPlans}
              disabled={loading}
            >
              Retry
            </Button>
          </div>
        )}

        {loading && plans.length === 0 ? (
          <div
            className="available-subscription-plans-page__loading"
            role="status"
            aria-live="polite"
          >
            Loading subscription plans...
          </div>
        ) : plans.length === 0 && !error ? (
          <div className="available-subscription-plans-page__empty">
            <p>No active subscription plans are available currently.</p>
          </div>
        ) : (
          <>
            <section
              className="available-subscription-plans-page__grid"
              aria-label="Available subscription plans"
            >
              {plans.map((plan) => {
                const planId = plan.id ?? plan._id ?? plan.code;

                return (
                  <article
                    key={planId}
                    className={[
                      "available-subscription-plans-page__card",
                      plan.isPopular
                        ? "available-subscription-plans-page__card--popular"
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div className="available-subscription-plans-page__card-header">
                      <div>
                        <h3>{plan.name}</h3>
                        <p>{plan.code}</p>
                      </div>

                      <div className="available-subscription-plans-page__benefits">
                        <span className="available-subscription-plans-page__benefit">
                          {plan.type || "PLAN"}
                        </span>

                        {plan.isPopular && (
                          <span className="available-subscription-plans-page__benefit">
                            Popular
                          </span>
                        )}
                      </div>
                    </div>

                    {plan.description && (
                      <p className="available-subscription-plans-page__description">
                        {plan.description}
                      </p>
                    )}

                    <div>
                      <div className="available-subscription-plans-page__price">
                        <strong>
                          {formatCurrency(plan.price, plan.currency)}
                        </strong>
                      </div>

                      <div className="available-subscription-plans-page__billing">
                        {formatBillingCycle(
                          plan.billingCycle,
                          plan.billingDuration,
                          plan.billingDurationUnit,
                        )}
                      </div>
                    </div>

                    {Number(plan.trialDays) > 0 && (
                      <div className="available-subscription-plans-page__benefits">
                        <span className="available-subscription-plans-page__benefit">
                          {plan.trialDays} Trial Days
                        </span>
                      </div>
                    )}

                    {plan.limits && (
                      <div className="available-subscription-plans-page__features">
                        <h4>Plan Limits</h4>

                        {PLAN_LIMITS.map(({ key, label }) => {
                          if (
                            plan.limits[key] === undefined ||
                            plan.limits[key] === null
                          ) {
                            return null;
                          }

                          return (
                            <div
                              key={key}
                              className="available-subscription-plans-page__feature"
                            >
                              <span>{label}</span>
                              <strong>{formatLimit(plan.limits[key])}</strong>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="available-subscription-plans-page__card-actions">
                      <Button
                        type="button"
                        disabled={
                          requestLoading ||
                          !activeAccountId ||
                          !(plan.id ?? plan._id)
                        }
                        onClick={() => openRequestModal(plan)}
                      >
                        Request This Plan
                      </Button>
                    </div>
                  </article>
                );
              })}
            </section>

            {pagination?.totalPages > 1 && (
              <div className="available-subscription-plans-page__pagination">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handlePreviousPage}
                  disabled={!pagination.hasPreviousPage || loading}
                >
                  Previous
                </Button>

                <span className="available-subscription-plans-page__pagination-info">
                  Page {pagination.page || page} of {pagination.totalPages}
                </span>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleNextPage}
                  disabled={!pagination.hasNextPage || loading}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}

        {/* Request Confirmation Modal */}

        <Modal
          isOpen={Boolean(selectedPlan)}
          onClose={closeRequestModal}
          title="Confirm Subscription Request"
          size="small"
          closeOnOverlayClick={false}
        >
          {selectedPlan && (
            <div className="available-subscription-plans-page__request-confirm">
              <p>
                You are about to submit a subscription request for the following
                plan:
              </p>

              <div className="available-subscription-plans-page__request-details">
                <div>
                  <span>Plan</span>
                  <strong>{selectedPlan.name}</strong>
                </div>

                <div>
                  <span>Plan Code</span>
                  <strong>{selectedPlan.code || "—"}</strong>
                </div>

                <div>
                  <span>Price</span>
                  <strong>
                    {formatCurrency(selectedPlan.price, selectedPlan.currency)}
                  </strong>
                </div>

                <div>
                  <span>Billing Cycle</span>
                  <strong>
                    {formatBillingCycle(
                      selectedPlan.billingCycle,
                      selectedPlan.billingDuration,
                      selectedPlan.billingDurationUnit,
                    )}
                  </strong>
                </div>
              </div>

              <p>
                After submission, your request will remain pending until the
                Platform Admin reviews and activates it.
              </p>
            </div>
          )}

          <div className="available-subscription-plans-page__modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={closeRequestModal}
              disabled={requestLoading}
            >
              Cancel
            </Button>

            <Button
              type="button"
              loading={requestLoading}
              loadingText="Submitting..."
              onClick={handleRequestSubscription}
              disabled={!selectedPlan}
            >
              Confirm Request
            </Button>
          </div>
        </Modal>
      </main>
    </PageContainer>
  );
};

export default AvailableSubscriptionPlansPage;
