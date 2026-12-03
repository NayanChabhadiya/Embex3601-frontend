import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "../styles/available-subscription-plans.scss";

import { fetchAvailableSubscriptionPlans } from "../store/subscription-plan.thunks";

import {
  selectAvailableSubscriptionPlans,
  selectAvailablePlansPagination,
  selectAvailablePlansLoading,
  selectAvailablePlansError,
} from "../store/subscription-plan.selectors";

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

  const plans = useSelector(selectAvailableSubscriptionPlans);
  const pagination = useSelector(selectAvailablePlansPagination);
  const loading = useSelector(selectAvailablePlansLoading);
  const error = useSelector(selectAvailablePlansError);

  const [page, setPage] = useState(1);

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

  const getErrorMessage = () => {
    if (typeof error === "string") return error;

    return (
      error?.message ||
      error?.error ||
      "Unable to load available subscription plans."
    );
  };

  return (
    <main className="available-subscription-plans-page">
      <div className="available-subscription-plans-page__header">
        <h1>Subscription Plans</h1>

        <p className="available-subscription-plans-page__intro">
          Explore our available subscription plans and choose the plan that best
          matches your business requirements.
        </p>
      </div>

      {error && (
        <div className="available-subscription-plans-page__error" role="alert">
          <p>{getErrorMessage()}</p>

          <button type="button" onClick={loadPlans} disabled={loading}>
            Retry
          </button>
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
              const planId = plan.id || plan._id || plan.code;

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
                </article>
              );
            })}
          </section>

          {pagination?.totalPages > 1 && (
            <div className="available-subscription-plans-page__pagination">
              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={!pagination.hasPreviousPage || loading}
              >
                Previous
              </button>

              <span className="available-subscription-plans-page__pagination-info">
                Page {pagination.page || page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={!pagination.hasNextPage || loading}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default AvailableSubscriptionPlansPage;
