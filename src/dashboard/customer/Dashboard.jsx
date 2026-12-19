import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PageHeader from "../../components/layout/page/components/PageHeader";
import PageSection from "../../components/layout/page/components/PageSection";
import SummaryCard from "../../components/common/card/SummaryCard";
import Grid from "../../components/common/grid/Grid";
import { Table } from "../../components/common";

import {
  selectSubscriptionEntitlement,
  selectSubscriptionEntitlementAccess,
  selectSubscriptionEntitlementDenialReason,
  selectSubscriptionEntitlementFeatures,
  selectSubscriptionEntitlementLimits,
  selectSubscriptionEntitlementStatus,
  selectSubscriptionEntitlementStartsAt,
  selectSubscriptionEntitlementExpiresAt,
  selectSubscriptionEntitlementLoading,
  selectSubscriptionEntitlementError,
} from "../../modules/subscription-entitlement/store/subscription-entitlement.selectors.js";

import "../../modules/subscription-entitlement/styles/subscription-entitlement.scss";

function Dashboard() {
  const dispatch = useDispatch();

  // ---------------------------------------------------------------------------
  // Subscription Entitlement State
  // ---------------------------------------------------------------------------

  const entitlement = useSelector(selectSubscriptionEntitlement);
  const access = useSelector(selectSubscriptionEntitlementAccess);
  const denialReason = useSelector(selectSubscriptionEntitlementDenialReason);
  const features = useSelector(selectSubscriptionEntitlementFeatures);
  const limits = useSelector(selectSubscriptionEntitlementLimits);
  const subscriptionStatus = useSelector(selectSubscriptionEntitlementStatus);
  const startsAt = useSelector(selectSubscriptionEntitlementStartsAt);
  const endsAt = useSelector(selectSubscriptionEntitlementExpiresAt);
  const entitlementLoading = useSelector(selectSubscriptionEntitlementLoading);
  const entitlementError = useSelector(selectSubscriptionEntitlementError);

  // ---------------------------------------------------------------------------
  // Dashboard State
  // ---------------------------------------------------------------------------

  const columns = [
    { key: "invoiceNumber", label: "Invoice" },
    { key: "customer", label: "Customer" },
    { key: "invoiceDate", label: "Date" },
    { key: "amount", label: "Amount" },
    { key: "status", label: "Status" },
  ];

  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue.trim());
      setPage(1);
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [searchValue]);

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getAccessType = () => {
    if (entitlement?.entitlementType === "TRIAL") {
      return "Trial";
    }

    return subscriptionStatus || "—";
  };

  const getRemainingDaysCount = (date) => {
    if (!date) return null;

    const expiryDate = new Date(date);

    if (Number.isNaN(expiryDate.getTime())) return null;

    return Math.ceil(
      (expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
  };

  const getRemainingDays = (date) => {
    const remaining = getRemainingDaysCount(date);

    if (remaining === null) return "—";

    return remaining > 0 ? `${remaining} Days` : "Expired";
  };

  const getFeatureName = (feature) => {
    if (typeof feature === "string") return feature;

    return (
      feature?.name ||
      feature?.key ||
      feature?.featureKey ||
      feature?.code ||
      "Feature"
    );
  };

  const getLimitLabel = (key) =>
    key
      .replace(/([A-Z])/g, " $1")
      .replace(/[_-]/g, " ")
      .replace(/^./, (character) => character.toUpperCase());

  // ---------------------------------------------------------------------------
  // Trial Expiry State
  // ---------------------------------------------------------------------------

  const remainingTrialDays = getRemainingDaysCount(endsAt);

  const isTrial = entitlement?.entitlementType === "TRIAL";

  const hasTrialAllocation = Boolean(entitlement?.trialAllocationId);

  const isTrialExpired =
    hasTrialAllocation &&
    (denialReason === "TRIAL_EXPIRED" ||
      (remainingTrialDays !== null && remainingTrialDays <= 0));

  const showTrialWarning =
    isTrial &&
    access === "GRANTED" &&
    remainingTrialDays !== null &&
    remainingTrialDays > 0 &&
    remainingTrialDays <= 7;

  const isTrialWarningUrgent = showTrialWarning && remainingTrialDays <= 3;

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="dashboard">
      <PageHeader title="Dashboard" description="Overview of your business" />

      {/* ------------------------------------------------------------------- */}
      {/* Subscription Access */}
      {/* ------------------------------------------------------------------- */}

      <PageSection title="Subscription Access">
        <div className="subscription-entitlement">
          {entitlementLoading ? (
            <div className="subscription-entitlement__message">
              Loading subscription information...
            </div>
          ) : entitlementError ? (
            <div className="subscription-entitlement__message subscription-entitlement__message--error">
              <strong>Unable to load subscription information.</strong>
              <span>{entitlementError}</span>
            </div>
          ) : entitlement ? (
            <>
              <div className="subscription-entitlement__header">
                <div>
                  <h3>Subscription Overview</h3>
                  <p>Current subscription access and available features.</p>
                </div>

                <span
                  className={`subscription-entitlement__badge ${
                    access === "GRANTED"
                      ? "subscription-entitlement__badge--granted"
                      : "subscription-entitlement__badge--denied"
                  }`}
                >
                  {access || "UNKNOWN"}
                </span>
              </div>

              <div className="subscription-entitlement__details">
                <div className="subscription-entitlement__detail">
                  <span>Access Type</span>
                  <strong>{getAccessType()}</strong>
                </div>

                <div className="subscription-entitlement__detail">
                  <span>Start Date</span>
                  <strong>{formatDate(startsAt)}</strong>
                </div>

                <div className="subscription-entitlement__detail">
                  <span>End Date</span>
                  <strong>{formatDate(endsAt)}</strong>
                </div>

                {isTrial && (
                  <div className="subscription-entitlement__detail">
                    <span>Remaining Trial Days</span>
                    <strong>{getRemainingDays(endsAt)}</strong>
                  </div>
                )}
              </div>

              {/* Trial Expiry Warning */}

              {showTrialWarning && (
                <div
                  className={`subscription-entitlement__trial-warning ${
                    isTrialWarningUrgent
                      ? "subscription-entitlement__trial-warning--urgent"
                      : ""
                  }`}
                  role="alert"
                >
                  <strong>
                    {isTrialWarningUrgent
                      ? "Your Trial is about to expire!"
                      : "Your Trial is expiring soon."}
                  </strong>

                  <span>
                    {remainingTrialDays === 1
                      ? "Only 1 day remains in your Trial."
                      : `${remainingTrialDays} days remain in your Trial.`}{" "}
                    Please contact your administrator for subscription
                    activation.
                  </span>
                </div>
              )}

              {/* Access Denial */}

              {access === "DENIED" && (
                <div className="subscription-entitlement__denial">
                  <strong>
                    {isTrialExpired
                      ? "Your Trial Has Expired"
                      : "Subscription Access Unavailable"}
                  </strong>

                  <span>
                    {isTrialExpired
                      ? "Your Trial period has ended. Subscription access is no longer available."
                      : denialReason || "Subscription access is not available."}
                  </span>
                </div>
              )}

              {access === "GRANTED" && (
                <>
                  <div className="subscription-entitlement__features">
                    <h4>Available Features</h4>

                    {features.length > 0 ? (
                      <div className="subscription-entitlement__feature-list">
                        {features.map((feature, index) => (
                          <div
                            className="subscription-entitlement__feature"
                            key={
                              feature?._id ||
                              feature?.id ||
                              feature?.key ||
                              index
                            }
                          >
                            <span className="subscription-entitlement__feature-indicator" />
                            <span>{getFeatureName(feature)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No features are currently available.</p>
                    )}
                  </div>

                  <div className="subscription-entitlement__limits">
                    <h4>Subscription Limits</h4>

                    {Object.keys(limits).length > 0 ? (
                      <div className="subscription-entitlement__limit-list">
                        {Object.entries(limits).map(([key, value]) => (
                          <div
                            className="subscription-entitlement__limit"
                            key={key}
                          >
                            <span>{getLimitLabel(key)}</span>
                            <strong>
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No subscription limits configured.</p>
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="subscription-entitlement__message">
              Subscription information is not available.
            </div>
          )}
        </div>
      </PageSection>

      {/* ------------------------------------------------------------------- */}
      {/* Business Overview */}
      {/* ------------------------------------------------------------------- */}

      <PageSection title="Overview">
        <Grid columns={4} gap={16}>
          <SummaryCard
            title="Total Sales"
            value="₹0"
            description="vs last month"
            trend="+0%"
            trendType="positive"
          />

          <SummaryCard
            title="Total Purchases"
            value="₹0"
            description="vs last month"
            trend="+0%"
            trendType="neutral"
          />

          <SummaryCard
            title="Total Receivables"
            value="₹0"
            description="Outstanding"
            trend="0%"
            trendType="neutral"
          />

          <SummaryCard
            title="Total Payables"
            value="₹0"
            description="Outstanding"
            trend="0%"
            trendType="neutral"
          />
        </Grid>
      </PageSection>

      {/* ------------------------------------------------------------------- */}
      {/* Recent Invoices */}
      {/* ------------------------------------------------------------------- */}

      <PageSection title="Recent Invoices">
        <Table
          title="Recent Invoices"
          rowKey="_id"
          columns={columns}
          data={[]}
          emptyMessage="No recent invoices."
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          pagination={null}
        />
      </PageSection>
    </div>
  );
}

export default Dashboard;
