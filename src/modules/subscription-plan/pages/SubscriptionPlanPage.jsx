import "../styles/subscription-plan.scss";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";
import Input from "../../../components/common/form/input/Input.jsx";
import Select from "../../../components/common/form/select/Select.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";
import Table from "../../../components/common/table/Table.jsx";
import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import {
  fetchSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  activateSubscriptionPlan,
  deactivateSubscriptionPlan,
} from "../store/subscription-plan.thunks.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  code: "",
  name: "",
  description: "",
  type: "PAID",
  billingCycle: "MONTHLY",
  billingDuration: 1,
  billingDurationUnit: "MONTHS",
  price: "0",
  currency: "INR",
  discountType: "",
  discountValue: "",
  trialDays: "0",
  gracePeriodDays: "0",
  limits: {
    users: "",
    workspaces: "",
    companies: "",
    branches: "",
    warehouses: "",
    storageMB: "",
    monthlyTransactions: "",
    monthlyApiRequests: "",
  },
  status: "ACTIVE",
  displayOrder: "0",
  isPopular: false,
};

const LIMIT_FIELDS = [
  { key: "users", label: "Users" },
  { key: "workspaces", label: "Workspaces" },
  { key: "companies", label: "Companies" },
  { key: "branches", label: "Branches" },
  { key: "warehouses", label: "Warehouses" },
  { key: "storageMB", label: "Storage (MB)" },
  { key: "monthlyTransactions", label: "Monthly Transactions" },
  { key: "monthlyApiRequests", label: "Monthly API Requests" },
];

const BILLING_OPTIONS = [
  { label: "Monthly", value: "MONTHLY" },
  { label: "Quarterly", value: "QUARTERLY" },
  { label: "Half Yearly", value: "HALF_YEARLY" },
  { label: "Yearly", value: "YEARLY" },
  { label: "Custom", value: "CUSTOM" },
];

const CYCLE_DURATIONS = {
  MONTHLY: 1,
  QUARTERLY: 3,
  HALF_YEARLY: 6,
  YEARLY: 12,
};

const TYPE_OPTIONS = [
  { label: "Paid", value: "PAID" },
  { label: "Free", value: "FREE" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

const UNIT_OPTIONS = [
  { label: "Days", value: "DAYS" },
  { label: "Months", value: "MONTHS" },
];

const DISCOUNT_OPTIONS = [
  { label: "Percentage", value: "PERCENTAGE" },
  { label: "Fixed Amount", value: "FIXED_AMOUNT" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getPlanId = (plan) => String(plan?.id ?? plan?._id ?? "");

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const getLimitValue = (value) =>
  value === null || value === undefined ? "" : String(value);

const buildFormFromPlan = (plan) => ({
  code: plan.code ?? "",
  name: plan.name ?? "",
  description: plan.description ?? "",
  type: plan.type ?? "PAID",
  billingCycle: plan.billingCycle ?? "MONTHLY",
  billingDuration: String(plan.billingDuration ?? 1),
  billingDurationUnit: plan.billingDurationUnit ?? "MONTHS",
  price: String(plan.price ?? 0),
  currency: plan.currency ?? "INR",
  discountType: plan.discountType ?? "",
  discountValue:
    plan.discountValue === null || plan.discountValue === undefined
      ? ""
      : String(plan.discountValue),
  trialDays: String(plan.trialDays ?? 0),
  gracePeriodDays: String(plan.gracePeriodDays ?? 0),
  limits: Object.fromEntries(
    LIMIT_FIELDS.map(({ key }) => [key, getLimitValue(plan.limits?.[key])]),
  ),
  status: plan.status ?? "ACTIVE",
  displayOrder: String(plan.displayOrder ?? 0),
  isPopular: Boolean(plan.isPopular),
});

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  return Number(value);
};

const buildPayload = (form, isEditing) => {
  const payload = {
    name: form.name.trim(),
    description: form.description.trim(),
    type: form.type,
    billingCycle: form.billingCycle,
    billingDuration: Number(form.billingDuration),
    billingDurationUnit: form.billingDurationUnit,
    price: String(form.price).trim(),
    currency: form.currency.trim().toUpperCase(),
    discountType: form.discountType || null,
    discountValue:
      form.discountType && form.discountValue !== ""
        ? String(form.discountValue).trim()
        : null,
    trialDays: Number(form.trialDays),
    gracePeriodDays: Number(form.gracePeriodDays),
    limits: Object.fromEntries(
      LIMIT_FIELDS.map(({ key }) => [key, toNumber(form.limits[key])]),
    ),
    status: form.status,
    displayOrder: Number(form.displayOrder),
    isPopular: Boolean(form.isPopular),
  };

  if (!isEditing) {
    payload.code = form.code.trim().toUpperCase();
  }

  return payload;
};

const validateForm = (form) => {
  if (!form.code.trim()) return "Plan code is required.";
  if (!form.name.trim()) return "Plan name is required.";

  if (!/^[A-Z0-9_-]+$/i.test(form.code.trim())) {
    return "Plan code can contain only letters, numbers, hyphens and underscores.";
  }

  if (!form.description.trim()) return "Description is required.";

  if (!form.currency.trim() || !/^[A-Z]{3}$/i.test(form.currency.trim())) {
    return "Enter a valid 3-letter currency code.";
  }

  if (form.billingCycle === "CUSTOM") {
    const duration = Number(form.billingDuration);

    if (!Number.isInteger(duration) || duration <= 0) {
      return "Custom billing duration must be a positive whole number.";
    }

    if (form.billingDurationUnit === "MONTHS" && duration > 120) {
      return "Custom duration cannot exceed 120 months.";
    }

    if (form.billingDurationUnit === "DAYS" && duration > 3650) {
      return "Custom duration cannot exceed 3650 days.";
    }
  } else if (
    Number(form.billingDuration) !== CYCLE_DURATIONS[form.billingCycle] ||
    form.billingDurationUnit !== "MONTHS"
  ) {
    return "Billing duration does not match the selected billing cycle.";
  }

  const price = Number(form.price);

  if (!Number.isFinite(price) || price < 0) {
    return "Enter a valid plan price.";
  }

  if (form.type === "FREE" && price !== 0) {
    return "Free plan price must be zero.";
  }

  if (form.type === "PAID" && price <= 0) {
    return "Paid plan price must be greater than zero.";
  }

  if (form.type === "FREE" && form.discountType) {
    return "Discount is not allowed on a free plan.";
  }

  if (form.discountType) {
    const discount = Number(form.discountValue);

    if (!Number.isFinite(discount) || discount <= 0) {
      return "Enter a valid discount value.";
    }

    if (form.discountType === "PERCENTAGE" && discount > 100) {
      return "Percentage discount cannot exceed 100%.";
    }

    if (form.discountType === "FIXED_AMOUNT" && discount > price) {
      return "Fixed discount cannot exceed the plan price.";
    }
  }

  for (const { key, label } of LIMIT_FIELDS) {
    const value = form.limits[key];

    // Blank means Unlimited (null).
    if (value === "") continue;

    if (!Number.isInteger(Number(value)) || Number(value) < 0) {
      return `${label} limit must be a non-negative whole number.`;
    }
  }

  for (const [key, label] of [
    ["trialDays", "Trial days"],
    ["gracePeriodDays", "Grace period days"],
    ["displayOrder", "Display order"],
  ]) {
    if (
      form[key] === "" ||
      !Number.isInteger(Number(form[key])) ||
      Number(form[key]) < 0
    ) {
      return `${label} must be a non-negative whole number.`;
    }
  }

  return null;
};

// -----------------------------------------------------------------------------
// Subscription Plan Page
// -----------------------------------------------------------------------------

const SubscriptionPlanPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Redux State
  const plans = useSelector(
    (state) => state.subscriptionPlan.subscriptionPlans,
  );
  const pagination = useSelector((state) => state.subscriptionPlan.pagination);
  const loading = useSelector((state) => state.subscriptionPlan.loading);
  const errors = useSelector((state) => state.subscriptionPlan.error);

  // Local State
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  const [deletePlan, setDeletePlan] = useState(null);
  const [actionPlan, setActionPlan] = useState(null);

  // ---------------------------------------------------------------------------
  // Load Subscription Plans
  // ---------------------------------------------------------------------------

  const loadPlans = useCallback(
    (targetPage = page, targetLimit = limit) => {
      return dispatch(
        fetchSubscriptionPlans({
          page: targetPage,
          limit: targetLimit,
          search: search.trim() || undefined,
          type: typeFilter || undefined,
          status: statusFilter || undefined,
        }),
      );
    },
    [dispatch, page, limit, search, typeFilter, statusFilter],
  );

  useEffect(() => {
    loadPlans(page, limit);
  }, [loadPlans, page, limit]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = plans || [];

    return {
      total: pagination?.total ?? items.length,
      active: items.filter((item) => item.status === "ACTIVE").length,
      inactive: items.filter((item) => item.status === "INACTIVE").length,
      free: items.filter((item) => item.type === "FREE").length,
      paid: items.filter((item) => item.type === "PAID").length,
    };
  }, [plans, pagination]);

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingPlan(null);
    setForm({ ...INITIAL_FORM, limits: { ...INITIAL_FORM.limits } });
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setForm(buildFormFromPlan(plan));
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (loading?.create || loading?.update) return;

    setIsFormOpen(false);
    setEditingPlan(null);
    setForm({ ...INITIAL_FORM, limits: { ...INITIAL_FORM.limits } });
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => {
      const next = { ...current, [name]: value };

      if (name === "billingCycle" && value !== "CUSTOM") {
        next.billingDuration = String(CYCLE_DURATIONS[value]);
        next.billingDurationUnit = "MONTHS";
      }

      if (name === "type" && value === "FREE") {
        next.price = "0";
        next.discountType = "";
        next.discountValue = "";
      }

      return next;
    });

    setFormError("");
  };

  const updateLimit = (key, value) => {
    setForm((current) => ({
      ...current,
      limits: {
        ...current.limits,
        [key]: value,
      },
    }));

    setFormError("");
  };

  // ---------------------------------------------------------------------------
  // Create / Update
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm(form);

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = buildPayload(form, Boolean(editingPlan));

    try {
      if (editingPlan) {
        await dispatch(
          updateSubscriptionPlan({
            planId: getPlanId(editingPlan),
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Subscription plan updated successfully.",
        });
      } else {
        await dispatch(createSubscriptionPlan(payload)).unwrap();

        showToast({
          type: "success",
          message: "Subscription plan created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingPlan(null);
      setForm({ ...INITIAL_FORM, limits: { ...INITIAL_FORM.limits } });
      setFormError("");

      await loadPlans(page, limit).unwrap();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  // ---------------------------------------------------------------------------
  // Delete
  // ---------------------------------------------------------------------------

  const openDeleteModal = (plan) => {
    setDeletePlan(plan);
  };

  const closeDeleteModal = () => {
    if (loading?.delete) return;
    setDeletePlan(null);
  };

  const handleDelete = async () => {
    if (!deletePlan) return;

    try {
      await dispatch(deleteSubscriptionPlan(getPlanId(deletePlan))).unwrap();

      showToast({
        type: "success",
        message: "Subscription plan deleted successfully.",
      });

      setDeletePlan(null);

      const nextPage = plans.length === 1 && page > 1 ? page - 1 : page;

      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await loadPlans(page, limit).unwrap();
      }
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Activate / Deactivate
  // ---------------------------------------------------------------------------

  const openStatusModal = (plan) => {
    setActionPlan(plan);
  };

  const closeStatusModal = () => {
    if (loading?.activate || loading?.deactivate) return;
    setActionPlan(null);
  };

  const handleStatusChange = async () => {
    if (!actionPlan) return;

    const planId = getPlanId(actionPlan);
    const isActive = actionPlan.status === "ACTIVE";

    try {
      if (isActive) {
        await dispatch(deactivateSubscriptionPlan(planId)).unwrap();

        showToast({
          type: "success",
          message: "Subscription plan deactivated successfully.",
        });
      } else {
        await dispatch(activateSubscriptionPlan(planId)).unwrap();

        showToast({
          type: "success",
          message: "Subscription plan activated successfully.",
        });
      }

      setActionPlan(null);
      await loadPlans(page, limit).unwrap();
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
        key: "code",
        label: "Plan Code",
        render: (row) => (
          <div className="subscription-plan-page__plan-info">
            <strong>{row.code}</strong>
            <span>{row.name}</span>
          </div>
        ),
      },
      {
        key: "type",
        label: "Type",
        render: (row) => (
          <Badge variant={row.type === "FREE" ? "success" : "info"}>
            {row.type}
          </Badge>
        ),
      },
      {
        key: "billingCycle",
        label: "Billing",
        render: (row) =>
          row.billingCycle === "CUSTOM"
            ? `${row.billingDuration} ${row.billingDurationUnit}`
            : row.billingCycle?.replaceAll("_", " "),
      },
      {
        key: "price",
        label: "Price",
        render: (row) => `${row.currency || ""} ${row.price ?? 0}`,
      },
      {
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant={row.status === "ACTIVE" ? "success" : "neutral"}>
            {row.status}
          </Badge>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="subscription-plan-page__table-actions">
            <Button variant="secondary" onClick={() => openEditModal(row)}>
              Edit
            </Button>

            <Button variant="secondary" onClick={() => openStatusModal(row)}>
              {row.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>

            <Button variant="danger" onClick={() => openDeleteModal(row)}>
              Delete
            </Button>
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
      <div className="subscription-plan-page">
        {/* Page Header */}

        <PageHeader
          title="Subscription Plans"
          description="Manage subscription plans, billing, pricing and usage limits."
          actions={<Button onClick={openCreateModal}>Create Plan</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={5} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Plans"
              value={summary.total}
              description="All registered plans"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active Plans"
              value={summary.active}
              description="Active on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Inactive Plans"
              value={summary.inactive}
              description="Inactive on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Free Plans"
              value={summary.free}
              description="Free on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Paid Plans"
              value={summary.paid}
              description="Paid on current page"
            />
          </GridItem>
        </Grid>

        {/* Search and Filters */}

        <div className="subscription-plan-page__filters">
          <Input
            name="search"
            placeholder="Search plans..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <Select
            name="typeFilter"
            value={typeFilter}
            placeholder="All Types"
            options={TYPE_OPTIONS}
            onChange={(event) => {
              setTypeFilter(event.target.value);
              setPage(1);
            }}
          />

          <Select
            name="statusFilter"
            value={statusFilter}
            placeholder="All Statuses"
            options={STATUS_OPTIONS}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Subscription Plan Table */}

        <section className="subscription-plan-page__table-section">
          {errors?.list && !loading?.list && (
            <div className="subscription-plan-page__error">
              <p>{getErrorMessage(errors.list)}</p>

              <Button
                variant="secondary"
                onClick={() => loadPlans(page, limit)}
              >
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Subscription Plan List"
            columns={columns}
            data={plans || []}
            rowKey="id"
            loading={Boolean(loading?.list)}
            emptyMessage={
              search || typeFilter || statusFilter
                ? "No subscription plans match your filters."
                : "No subscription plans found. Create your first plan."
            }
            pagination={pagination}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </section>

        {/* Create / Edit Modal */}

        <Modal
          isOpen={isFormOpen}
          onClose={closeFormModal}
          title={
            editingPlan ? "Edit Subscription Plan" : "Create Subscription Plan"
          }
          size="large"
          closeOnOverlayClick={false}
        >
          <form
            className="subscription-plan-page__form"
            onSubmit={handleSubmit}
          >
            <h3>Basic Information</h3>

            <div className="subscription-plan-page__form-grid">
              <Input
                label="Plan Code"
                name="code"
                value={form.code}
                onChange={handleFormChange}
                placeholder="e.g. STARTER"
                required
                disabled={Boolean(editingPlan)}
              />

              <Input
                label="Plan Name"
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="Enter plan name"
                required
              />

              <Select
                label="Plan Type"
                name="type"
                value={form.type}
                onChange={handleFormChange}
                options={TYPE_OPTIONS}
              />

              <Select
                label="Status"
                name="status"
                value={form.status}
                onChange={handleFormChange}
                options={STATUS_OPTIONS}
              />

              <Input
                label="Description"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Describe this plan"
                required
              />
            </div>

            <h3>Billing Configuration</h3>

            <div className="subscription-plan-page__form-grid">
              <Select
                label="Billing Cycle"
                name="billingCycle"
                value={form.billingCycle}
                onChange={handleFormChange}
                options={BILLING_OPTIONS}
              />

              <Input
                label="Billing Duration"
                name="billingDuration"
                type="number"
                value={form.billingDuration}
                onChange={handleFormChange}
                disabled={form.billingCycle !== "CUSTOM"}
                required
              />

              <Select
                label="Duration Unit"
                name="billingDurationUnit"
                value={form.billingDurationUnit}
                onChange={handleFormChange}
                options={UNIT_OPTIONS}
                disabled={form.billingCycle !== "CUSTOM"}
              />

              <Input
                label="Price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleFormChange}
                disabled={form.type === "FREE"}
                required
              />

              <Input
                label="Currency"
                name="currency"
                value={form.currency}
                onChange={handleFormChange}
                placeholder="INR"
                required
              />

              <Input
                label="Trial Days"
                name="trialDays"
                type="number"
                value={form.trialDays}
                onChange={handleFormChange}
              />

              <Input
                label="Grace Period Days"
                name="gracePeriodDays"
                type="number"
                value={form.gracePeriodDays}
                onChange={handleFormChange}
              />
            </div>

            <h3>Discount Configuration</h3>

            <div className="subscription-plan-page__form-grid">
              <Select
                label="Discount Type"
                name="discountType"
                value={form.discountType}
                onChange={handleFormChange}
                options={DISCOUNT_OPTIONS}
                placeholder="No Discount"
                disabled={form.type === "FREE"}
              />

              <Input
                label="Discount Value"
                name="discountValue"
                type="number"
                value={form.discountValue}
                onChange={handleFormChange}
                disabled={!form.discountType || form.type === "FREE"}
              />
            </div>

            <h3>Plan Limits</h3>

            <p className="subscription-plan-page__hint">
              Leave blank for Unlimited. Enter 0 for Not Allowed. Enter a
              positive number for the maximum allowed value.
            </p>

            <div className="subscription-plan-page__form-grid">
              {LIMIT_FIELDS.map(({ key, label }) => (
                <Input
                  key={key}
                  label={`${label} (blank = Unlimited)`}
                  name={key}
                  type="number"
                  value={form.limits[key]}
                  onChange={(event) => updateLimit(key, event.target.value)}
                  placeholder="Unlimited"
                />
              ))}
            </div>

            <h3>Display Settings</h3>

            <div className="subscription-plan-page__form-grid">
              <Input
                label="Display Order"
                name="displayOrder"
                type="number"
                value={form.displayOrder}
                onChange={handleFormChange}
              />

              <label className="subscription-plan-page__checkbox">
                <input
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isPopular: event.target.checked,
                    }))
                  }
                />
                Mark as Popular Plan
              </label>
            </div>

            {formError && (
              <div className="subscription-plan-page__error">{formError}</div>
            )}

            <div className="subscription-plan-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeFormModal}
                disabled={loading?.create || loading?.update}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={Boolean(loading?.create || loading?.update)}
                loadingText="Saving..."
              >
                {editingPlan ? "Update Plan" : "Create Plan"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}

        <Modal
          isOpen={Boolean(deletePlan)}
          onClose={closeDeleteModal}
          title="Delete Subscription Plan"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="subscription-plan-page__confirm">
            <p>
              Are you sure you want to delete{" "}
              <strong>{deletePlan?.name}</strong>?
            </p>

            <p>This action will soft-delete the plan.</p>
          </div>

          <div className="subscription-plan-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={loading?.delete}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleDelete}
              loading={Boolean(loading?.delete)}
              loadingText="Deleting..."
            >
              Delete Plan
            </Button>
          </div>
        </Modal>

        {/* Activate / Deactivate Confirmation Modal */}

        <Modal
          isOpen={Boolean(actionPlan)}
          onClose={closeStatusModal}
          title={
            actionPlan?.status === "ACTIVE"
              ? "Deactivate Subscription Plan"
              : "Activate Subscription Plan"
          }
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="subscription-plan-page__confirm">
            <p>
              {actionPlan?.status === "ACTIVE"
                ? "Are you sure you want to deactivate this plan?"
                : "Are you sure you want to activate this plan?"}
            </p>
          </div>

          <div className="subscription-plan-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeStatusModal}
              disabled={loading?.activate || loading?.deactivate}
            >
              Cancel
            </Button>

            <Button
              onClick={handleStatusChange}
              loading={Boolean(loading?.activate || loading?.deactivate)}
              loadingText="Processing..."
            >
              Confirm
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default SubscriptionPlanPage;
