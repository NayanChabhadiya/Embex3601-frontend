import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "../styles/my-subscriptions.scss";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";
import Table from "../../../components/common/table/Table.jsx";
import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import {
  fetchCustomerSubscriptions,
  cancelCustomerSubscription,
} from "../store/customer-subscription.thunks.js";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getSubscriptionId = (subscription) =>
  String(subscription?.id ?? subscription?._id ?? "");

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAmount = (amount, currency = "INR") => {
  const numericAmount =
    typeof amount === "object" && amount !== null
      ? Number(amount.$numberDecimal ?? amount.toString())
      : Number(amount);

  if (!Number.isFinite(numericAmount)) return "—";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount.toFixed(2)}`;
  }
};

const formatLabel = (value) => {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getStatusVariant = (status) => {
  switch (status) {
    case "ACTIVE":
      return "success";

    case "PENDING":
      return "warning";

    case "SUSPENDED":
      return "danger";

    case "EXPIRED":
    case "CANCELLED":
      return "neutral";

    default:
      return "info";
  }
};

const getPlanName = (subscription) =>
  subscription?.planSnapshot?.name ||
  subscription?.planSnapshot?.code ||
  "Unknown Plan";

// -----------------------------------------------------------------------------
// My Subscriptions Page
// -----------------------------------------------------------------------------

const MySubscriptionsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const subscriptions = useSelector(
    (state) => state.customerSubscription?.customerSubscriptions ?? [],
  );

  const pagination = useSelector(
    (state) => state.customerSubscription?.pagination,
  );

  const loading = useSelector(
    (state) => state.customerSubscription?.loading ?? {},
  );

  const errors = useSelector(
    (state) => state.customerSubscription?.error ?? {},
  );

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [cancelSubscription, setCancelSubscription] = useState(null);

  // ---------------------------------------------------------------------------
  // Load My Subscriptions
  // ---------------------------------------------------------------------------

  const loadSubscriptions = useCallback(
    (targetPage = page, targetLimit = limit) => {
      return dispatch(
        fetchCustomerSubscriptions({
          page: targetPage,
          limit: targetLimit,
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      );
    },
    [dispatch, page, limit],
  );

  useEffect(() => {
    loadSubscriptions(page, limit);
  }, [loadSubscriptions, page, limit]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = subscriptions || [];

    return {
      total: pagination?.total ?? items.length,
      pending: items.filter((item) => item.status === "PENDING").length,
      active: items.filter((item) => item.status === "ACTIVE").length,
      expired: items.filter((item) => item.status === "EXPIRED").length,
    };
  }, [subscriptions, pagination]);

  // ---------------------------------------------------------------------------
  // Details
  // ---------------------------------------------------------------------------

  const openDetailsModal = (subscription) => {
    setSelectedSubscription(subscription);
  };

  const closeDetailsModal = () => {
    setSelectedSubscription(null);
  };

  // ---------------------------------------------------------------------------
  // Cancel Subscription
  // ---------------------------------------------------------------------------

  const openCancelModal = (subscription) => {
    setCancelSubscription(subscription);
  };

  const closeCancelModal = () => {
    if (loading?.cancel) return;

    setCancelSubscription(null);
  };

  const handleCancelSubscription = async () => {
    if (!cancelSubscription) return;

    const subscriptionId = getSubscriptionId(cancelSubscription);

    if (!subscriptionId) {
      showToast({
        type: "error",
        message: "Invalid subscription record.",
      });
      return;
    }

    try {
      await dispatch(
        cancelCustomerSubscription({
          subscriptionId,
          payload: {},
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Your subscription has been cancelled successfully.",
      });

      setCancelSubscription(null);
      setSelectedSubscription(null);

      await loadSubscriptions(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "planSnapshot",
        label: "Subscription Plan",
        render: (row) => (
          <div className="my-subscriptions-page__plan-info">
            <strong>{getPlanName(row)}</strong>
            <span>{row?.planSnapshot?.code || "—"}</span>
          </div>
        ),
      },
      {
        key: "price",
        label: "Price",
        render: (row) => formatAmount(row.price, row.currency),
      },
      {
        key: "billingCycle",
        label: "Billing Cycle",
        render: (row) => formatLabel(row.billingCycle),
      },
      {
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant={getStatusVariant(row.status)}>
            {formatLabel(row.status)}
          </Badge>
        ),
      },
      {
        key: "startsAt",
        label: "Start Date",
        render: (row) => formatDate(row.startsAt),
      },
      {
        key: "endsAt",
        label: "End Date",
        render: (row) => formatDate(row.endsAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="my-subscriptions-page__table-actions">
            <Button variant="secondary" onClick={() => openDetailsModal(row)}>
              View
            </Button>

            {["PENDING", "ACTIVE"].includes(row.status) && (
              <Button variant="danger" onClick={() => openCancelModal(row)}>
                Cancel
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="my-subscriptions-page">
        <PageHeader
          title="My Subscriptions"
          description="View your subscription plans, check their status and manage your subscriptions."
        />

        {/* Summary Cards */}

        <div className="my-subscriptions-page__summary">
          <Grid columns={4} gap={16}>
            <GridItem>
              <SummaryCard
                title="Total Subscriptions"
                value={summary.total}
                description="All subscription records"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Pending"
                value={summary.pending}
                description="Pending on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Active"
                value={summary.active}
                description="Active on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Expired"
                value={summary.expired}
                description="Expired on current page"
              />
            </GridItem>
          </Grid>
        </div>

        {/* Error */}

        {errors?.list && !loading?.list && (
          <div className="my-subscriptions-page__error" role="alert">
            <p>{getErrorMessage(errors.list)}</p>

            <Button
              variant="secondary"
              onClick={() => loadSubscriptions(page, limit)}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Subscription Table */}

        <section className="my-subscriptions-page__table-section">
          <Table
            title="My Subscription History"
            columns={columns}
            data={subscriptions || []}
            rowKey="id"
            loading={Boolean(loading?.list)}
            emptyMessage="You have not submitted any subscription requests yet."
            pagination={pagination}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </section>

        {/* Subscription Details Modal */}

        <Modal
          isOpen={Boolean(selectedSubscription)}
          onClose={closeDetailsModal}
          title="Subscription Details"
          size="large"
          closeOnOverlayClick={false}
        >
          {selectedSubscription && (
            <div className="my-subscriptions-page__details">
              <section className="my-subscriptions-page__details-section">
                <h3>Subscription Information</h3>

                <div className="my-subscriptions-page__details-grid">
                  <div className="my-subscriptions-page__detail-item">
                    <span>Plan Name</span>
                    <strong>{getPlanName(selectedSubscription)}</strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Plan Code</span>
                    <strong>
                      {selectedSubscription.planSnapshot?.code || "—"}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Subscription ID</span>
                    <strong>{getSubscriptionId(selectedSubscription)}</strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Status</span>
                    <Badge
                      variant={getStatusVariant(selectedSubscription.status)}
                    >
                      {formatLabel(selectedSubscription.status)}
                    </Badge>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Activation Source</span>
                    <strong>
                      {formatLabel(selectedSubscription.activationSource)}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="my-subscriptions-page__details-section">
                <h3>Billing Information</h3>

                <div className="my-subscriptions-page__details-grid">
                  <div className="my-subscriptions-page__detail-item">
                    <span>Price</span>
                    <strong>
                      {formatAmount(
                        selectedSubscription.price,
                        selectedSubscription.currency,
                      )}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Billing Cycle</span>
                    <strong>
                      {formatLabel(selectedSubscription.billingCycle)}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Billing Duration</span>
                    <strong>
                      {selectedSubscription.billingInterval || "—"}{" "}
                      {formatLabel(selectedSubscription.billingDurationUnit)}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Payment Status</span>
                    <Badge
                      variant={getStatusVariant(
                        selectedSubscription.paymentStatus,
                      )}
                    >
                      {formatLabel(selectedSubscription.paymentStatus)}
                    </Badge>
                  </div>
                </div>
              </section>

              <section className="my-subscriptions-page__details-section">
                <h3>Subscription Period</h3>

                <div className="my-subscriptions-page__details-grid">
                  <div className="my-subscriptions-page__detail-item">
                    <span>Starts At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.startsAt)}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Ends At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.endsAt)}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Activated At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.activatedAt)}
                    </strong>
                  </div>

                  <div className="my-subscriptions-page__detail-item">
                    <span>Cancelled At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.cancelledAt)}
                    </strong>
                  </div>
                </div>
              </section>

              {selectedSubscription.cancellationReason && (
                <section className="my-subscriptions-page__details-section">
                  <h3>Cancellation Information</h3>

                  <div className="my-subscriptions-page__note">
                    {selectedSubscription.cancellationReason}
                  </div>
                </section>
              )}
            </div>
          )}

          <div className="my-subscriptions-page__modal-actions">
            <Button variant="secondary" onClick={closeDetailsModal}>
              Close
            </Button>
          </div>
        </Modal>

        {/* Cancel Confirmation Modal */}

        <Modal
          isOpen={Boolean(cancelSubscription)}
          onClose={closeCancelModal}
          title="Cancel Subscription"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="my-subscriptions-page__confirm">
            <p>Are you sure you want to cancel this subscription?</p>

            <p>
              <strong>Plan:</strong> {getPlanName(cancelSubscription)}
            </p>

            <p>
              <strong>Status:</strong> {formatLabel(cancelSubscription?.status)}
            </p>

            <p>
              This action cannot be reversed. You will need to submit a new
              subscription request if you want to subscribe again.
            </p>
          </div>

          <div className="my-subscriptions-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeCancelModal}
              disabled={loading?.cancel}
            >
              Keep Subscription
            </Button>

            <Button
              variant="danger"
              loading={Boolean(loading?.cancel)}
              onClick={handleCancelSubscription}
            >
              Confirm Cancellation
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default MySubscriptionsPage;
