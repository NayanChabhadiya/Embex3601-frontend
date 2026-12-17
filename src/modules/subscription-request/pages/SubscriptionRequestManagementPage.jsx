import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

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
  fetchAdminSubscriptionRequests,
  approveSubscriptionRequest,
  rejectSubscriptionRequest,
} from "../store/subscription-request.thunks.js";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getRequestId = (request) => String(request?.id ?? request?._id ?? "");

const getAccountId = (request) => {
  const accountId = request?.accountId;

  if (!accountId) return "—";

  if (typeof accountId === "object") {
    return String(accountId.id ?? accountId._id ?? "—");
  }

  return String(accountId);
};

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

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
    case "APPROVED":
      return "success";

    case "PENDING":
      return "warning";

    case "REJECTED":
      return "danger";

    default:
      return "neutral";
  }
};

const getPlanName = (request) =>
  request?.planSnapshot?.name || request?.planSnapshot?.code || "Unknown Plan";

// -----------------------------------------------------------------------------
// Subscription Request Management Page
// -----------------------------------------------------------------------------

const SubscriptionRequestManagementPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const requests = useSelector(
    (state) => state.subscriptionRequest?.adminSubscriptionRequests ?? [],
  );

  const pagination = useSelector(
    (state) => state.subscriptionRequest?.pagination?.admin,
  );

  const loading = useSelector(
    (state) => state.subscriptionRequest?.loading ?? {},
  );

  const errors = useSelector((state) => state.subscriptionRequest?.error ?? {});

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionRequest, setActionRequest] = useState(null);
  const [actionType, setActionType] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  // ---------------------------------------------------------------------------
  // Load Admin Subscription Requests
  // ---------------------------------------------------------------------------

  const loadRequests = useCallback(
    (targetPage = 1, targetLimit = 10) => {
      return dispatch(
        fetchAdminSubscriptionRequests({
          page: targetPage,
          limit: targetLimit,
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      );
    },
    [dispatch],
  );

  useEffect(() => {
    loadRequests(page, limit);
  }, [loadRequests, page, limit]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = Array.isArray(requests) ? requests : [];

    return {
      total: pagination?.total ?? items.length,
      pending: items.filter((item) => item.status === "PENDING").length,
      approved: items.filter((item) => item.status === "APPROVED").length,
      rejected: items.filter((item) => item.status === "REJECTED").length,
    };
  }, [requests, pagination]);

  // ---------------------------------------------------------------------------
  // Details Modal
  // ---------------------------------------------------------------------------

  const openDetailsModal = (request) => {
    setSelectedRequest(request);
  };

  const closeDetailsModal = () => {
    setSelectedRequest(null);
  };

  // ---------------------------------------------------------------------------
  // Approve / Reject Actions
  // ---------------------------------------------------------------------------

  const openActionModal = (request, type) => {
    setActionRequest(request);
    setActionType(type);
    setRejectionReason("");
  };

  const closeActionModal = () => {
    if (loading?.approve || loading?.reject) return;

    setActionRequest(null);
    setActionType("");
    setRejectionReason("");
  };

  const handleRequestAction = async () => {
    if (!actionRequest || !["APPROVE", "REJECT"].includes(actionType)) {
      return;
    }

    const requestId = getRequestId(actionRequest);

    if (!requestId) {
      showToast({
        type: "error",
        message: "Invalid subscription request.",
      });

      return;
    }

    if (actionType === "REJECT" && !rejectionReason.trim()) {
      showToast({
        type: "error",
        message: "Please enter a rejection reason.",
      });

      return;
    }

    try {
      if (actionType === "APPROVE") {
        await dispatch(
          approveSubscriptionRequest({
            requestId,
            payload: {},
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Subscription request approved successfully.",
        });
      } else {
        await dispatch(
          rejectSubscriptionRequest({
            requestId,
            payload: {
              rejectionReason: rejectionReason.trim(),
            },
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Subscription request rejected successfully.",
        });
      }

      setActionRequest(null);
      setActionType("");
      setRejectionReason("");

      await loadRequests(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  const isActionLoading = Boolean(loading?.approve || loading?.reject);

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "planSnapshot",
        label: "Subscription Plan",
        render: (row) => (
          <div className="subscription-request-management-page__plan-info">
            <strong>{getPlanName(row)}</strong>
            <span>{row?.planSnapshot?.code || "—"}</span>
          </div>
        ),
      },
      {
        key: "accountId",
        label: "Account ID",
        render: (row) => getAccountId(row),
      },
      {
        key: "price",
        label: "Price",
        render: (row) =>
          formatAmount(
            row?.planSnapshot?.price,
            row?.planSnapshot?.currency || "INR",
          ),
      },
      {
        key: "billingCycle",
        label: "Billing Cycle",
        render: (row) => formatLabel(row?.planSnapshot?.billingCycle),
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
        key: "requestedAt",
        label: "Requested At",
        render: (row) => formatDateTime(row.requestedAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="subscription-request-management-page__table-actions">
            <Button variant="secondary" onClick={() => openDetailsModal(row)}>
              View
            </Button>

            {row.status === "PENDING" && (
              <>
                <Button onClick={() => openActionModal(row, "APPROVE")}>
                  Approve
                </Button>

                <Button
                  variant="danger"
                  onClick={() => openActionModal(row, "REJECT")}
                >
                  Reject
                </Button>
              </>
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
      <div className="subscription-request-management-page">
        <PageHeader
          title="Subscription Requests"
          description="Review customer subscription requests and manage their approval status."
        />

        {/* Summary Cards */}

        <div className="subscription-request-management-page__summary">
          <Grid columns={4} gap={16}>
            <GridItem>
              <SummaryCard
                title="Total Requests"
                value={summary.total}
                description="All subscription requests"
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
                title="Approved"
                value={summary.approved}
                description="Approved on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Rejected"
                value={summary.rejected}
                description="Rejected on current page"
              />
            </GridItem>
          </Grid>
        </div>

        {/* Error */}

        {errors?.adminList && !loading?.adminList && (
          <div
            className="subscription-request-management-page__error"
            role="alert"
          >
            <p>{getErrorMessage(errors.adminList)}</p>

            <Button
              variant="secondary"
              onClick={() => loadRequests(page, limit)}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Requests Table */}

        <section className="subscription-request-management-page__table-section">
          <Table
            title="Subscription Request List"
            columns={columns}
            data={requests}
            rowKey="id"
            loading={Boolean(loading?.adminList)}
            emptyMessage="No subscription requests found."
            pagination={pagination}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </section>

        {/* Request Details Modal */}

        <Modal
          isOpen={Boolean(selectedRequest)}
          onClose={closeDetailsModal}
          title="Subscription Request Details"
          size="large"
          closeOnOverlayClick={false}
        >
          {selectedRequest && (
            <div className="subscription-request-management-page__details">
              <section className="subscription-request-management-page__details-section">
                <h3>Request Information</h3>

                <div className="subscription-request-management-page__details-grid">
                  <div className="subscription-request-management-page__detail-item">
                    <span>Request ID</span>
                    <strong>{getRequestId(selectedRequest)}</strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Account ID</span>
                    <strong>{getAccountId(selectedRequest)}</strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Status</span>
                    <Badge variant={getStatusVariant(selectedRequest.status)}>
                      {formatLabel(selectedRequest.status)}
                    </Badge>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Requested At</span>
                    <strong>
                      {formatDateTime(selectedRequest.requestedAt)}
                    </strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Reviewed At</span>
                    <strong>
                      {formatDateTime(selectedRequest.reviewedAt)}
                    </strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Reviewed By</span>
                    <strong>
                      {selectedRequest.reviewedBy
                        ? String(selectedRequest.reviewedBy)
                        : "—"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="subscription-request-management-page__details-section">
                <h3>Requested Plan</h3>

                <div className="subscription-request-management-page__details-grid">
                  <div className="subscription-request-management-page__detail-item">
                    <span>Plan Name</span>
                    <strong>{getPlanName(selectedRequest)}</strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Plan Code</span>
                    <strong>{selectedRequest.planSnapshot?.code || "—"}</strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Plan Type</span>
                    <strong>
                      {formatLabel(selectedRequest.planSnapshot?.type)}
                    </strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Price</span>
                    <strong>
                      {formatAmount(
                        selectedRequest.planSnapshot?.price,
                        selectedRequest.planSnapshot?.currency || "INR",
                      )}
                    </strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Billing Cycle</span>
                    <strong>
                      {formatLabel(selectedRequest.planSnapshot?.billingCycle)}
                    </strong>
                  </div>

                  <div className="subscription-request-management-page__detail-item">
                    <span>Billing Duration</span>
                    <strong>
                      {selectedRequest.planSnapshot?.billingDuration || "—"}{" "}
                      {formatLabel(
                        selectedRequest.planSnapshot?.billingDurationUnit,
                      )}
                    </strong>
                  </div>
                </div>
              </section>

              {selectedRequest.adminNote && (
                <section className="subscription-request-management-page__details-section">
                  <h3>Admin Note</h3>

                  <div className="subscription-request-management-page__note">
                    {selectedRequest.adminNote}
                  </div>
                </section>
              )}

              {selectedRequest.rejectionReason && (
                <section className="subscription-request-management-page__details-section">
                  <h3>Rejection Information</h3>

                  <div className="subscription-request-management-page__note">
                    {selectedRequest.rejectionReason}
                  </div>
                </section>
              )}
            </div>
          )}

          <div className="subscription-request-management-page__modal-actions">
            <Button variant="secondary" onClick={closeDetailsModal}>
              Close
            </Button>
          </div>
        </Modal>

        {/* Approve / Reject Confirmation Modal */}

        <Modal
          isOpen={Boolean(actionRequest)}
          onClose={closeActionModal}
          title={
            actionType === "APPROVE"
              ? "Approve Subscription Request"
              : "Reject Subscription Request"
          }
          size="medium"
          closeOnOverlayClick={false}
        >
          {actionRequest && (
            <div className="subscription-request-management-page__confirm">
              {actionType === "APPROVE" ? (
                <>
                  <p>
                    Are you sure you want to approve this subscription request?
                  </p>

                  <p>
                    <strong>Plan:</strong> {getPlanName(actionRequest)}
                  </p>

                  <p>
                    <strong>Account ID:</strong> {getAccountId(actionRequest)}
                  </p>

                  <p>
                    Approval will activate the requested plan for this Account
                    and replace its previous current subscription, if one
                    exists.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Are you sure you want to reject this subscription request?
                  </p>

                  <p>
                    <strong>Plan:</strong> {getPlanName(actionRequest)}
                  </p>

                  <p>
                    <strong>Account ID:</strong> {getAccountId(actionRequest)}
                  </p>

                  <label htmlFor="subscription-request-rejection-reason">
                    Rejection Reason
                  </label>

                  <textarea
                    id="subscription-request-rejection-reason"
                    name="rejectionReason"
                    rows={4}
                    maxLength={1000}
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    placeholder="Enter the reason for rejecting this request..."
                    required
                  />

                  <span>{rejectionReason.length}/1000 characters</span>
                </>
              )}
            </div>
          )}

          <div className="subscription-request-management-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeActionModal}
              disabled={isActionLoading}
            >
              Cancel
            </Button>

            <Button
              variant={actionType === "REJECT" ? "danger" : "primary"}
              loading={isActionLoading}
              disabled={actionType === "REJECT" && !rejectionReason.trim()}
              onClick={handleRequestAction}
            >
              {actionType === "APPROVE"
                ? "Confirm Approval"
                : "Confirm Rejection"}
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default SubscriptionRequestManagementPage;
