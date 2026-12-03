import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PageHeader from "../../components/layout/page/components/PageHeader";
import PageSection from "../../components/layout/page/components/PageSection";
import SummaryCard from "../../components/common/card/SummaryCard";
import Grid from "../../components/common/grid/Grid";
import { Table } from "../../components/common";

import { fetchCurrentSubscriptionEntitlement } from "../../modules/subscription-entitlement/store/subscription-entitlement.thunks.js";

import {
  selectSubscriptionEntitlement,
  selectSubscriptionEntitlementAccess,
  selectSubscriptionEntitlementDenialReason,
  selectSubscriptionEntitlementFeatures,
  selectSubscriptionEntitlementLimits,
  selectSubscriptionEntitlementStatus,
  selectSubscriptionEntitlementStartsAt,
  selectSubscriptionEntitlementEndsAt,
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
  const endsAt = useSelector(selectSubscriptionEntitlementEndsAt);
  const entitlementLoading = useSelector(selectSubscriptionEntitlementLoading);
  const entitlementError = useSelector(selectSubscriptionEntitlementError);

  // ---------------------------------------------------------------------------
  // Fetch Subscription Entitlement
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(fetchCurrentSubscriptionEntitlement());
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Dashboard State
  // ---------------------------------------------------------------------------

  const columns = [
    {
      key: "invoiceNumber",
      label: "Invoice",
    },
    {
      key: "customer",
      label: "Customer",
    },
    {
      key: "invoiceDate",
      label: "Date",
    },
    {
      key: "amount",
      label: "Amount",
    },
    {
      key: "status",
      label: "Status",
    },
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
                  <span>Subscription Status</span>
                  <strong>{subscriptionStatus || "—"}</strong>
                </div>

                <div className="subscription-entitlement__detail">
                  <span>Start Date</span>
                  <strong>{formatDate(startsAt)}</strong>
                </div>

                <div className="subscription-entitlement__detail">
                  <span>End Date</span>
                  <strong>{formatDate(endsAt)}</strong>
                </div>
              </div>

              {access === "DENIED" && (
                <div className="subscription-entitlement__denial">
                  <strong>Subscription Access Unavailable</strong>
                  <span>
                    {denialReason || "Subscription access is not available."}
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
