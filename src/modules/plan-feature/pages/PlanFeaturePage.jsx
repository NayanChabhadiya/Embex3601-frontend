import "../styles/plan-feature.scss";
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
  createPlanFeature,
  getPlanFeatures,
  updatePlanFeature,
  deletePlanFeature,
  enablePlanFeature,
  disablePlanFeature,
} from "../store/plan-feature.thunks.js";

import {
  selectPlanFeatures,
  selectPlanFeaturePagination,
  selectPlanFeatureListLoading,
  selectPlanFeatureCreateLoading,
  selectPlanFeatureUpdateLoading,
  selectPlanFeatureDeleteLoading,
  selectPlanFeatureEnableLoading,
  selectPlanFeatureDisableLoading,
  selectPlanFeatureListError,
} from "../store/plan-feature.selectors.js";

import { getFeatures } from "../../feature/store/feature.thunks.js";
import { fetchSubscriptionPlans } from "../../subscription-plan/store/subscription-plan.thunks.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  subscriptionPlan: "",
  feature: "",
  isEnabled: true,
  configuration: "{}",
};

const ENABLED_OPTIONS = [
  { value: "true", label: "Enabled" },
  { value: "false", label: "Disabled" },
];

const FILTER_ENABLED_OPTIONS = [
  { value: "true", label: "Enabled" },
  { value: "false", label: "Disabled" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const getId = (item) => String(item?.id ?? item?._id ?? "");

const getReferenceId = (value) => {
  if (value && typeof value === "object") {
    return getId(value);
  }

  return String(value ?? "");
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

const getConfigurationText = (configuration) => {
  if (
    !configuration ||
    typeof configuration !== "object" ||
    Array.isArray(configuration)
  ) {
    return "{}";
  }

  try {
    return JSON.stringify(configuration, null, 2);
  } catch {
    return "{}";
  }
};

// -----------------------------------------------------------------------------
// Plan Feature Page
// -----------------------------------------------------------------------------

const PlanFeaturePage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Redux State
  const planFeatures = useSelector(selectPlanFeatures);
  const pagination = useSelector(selectPlanFeaturePagination);

  const loading = useSelector(selectPlanFeatureListLoading);
  const creating = useSelector(selectPlanFeatureCreateLoading);
  const updating = useSelector(selectPlanFeatureUpdateLoading);
  const deleting = useSelector(selectPlanFeatureDeleteLoading);
  const enabling = useSelector(selectPlanFeatureEnableLoading);
  const disabling = useSelector(selectPlanFeatureDisableLoading);
  const listError = useSelector(selectPlanFeatureListError);

  const features = useSelector((state) => state.feature?.features ?? []);

  const plans = useSelector(
    (state) => state.subscriptionPlan?.subscriptionPlans ?? [],
  );

  // Local State
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [featureFilter, setFeatureFilter] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingPlanFeature, setEditingPlanFeature] = useState(null);
  const [deletingPlanFeature, setDeletingPlanFeature] = useState(null);
  const [actionPlanFeature, setActionPlanFeature] = useState(null);

  // ---------------------------------------------------------------------------
  // Load Data
  // ---------------------------------------------------------------------------

  const loadPlanFeatures = useCallback(
    (targetPage = page, targetLimit = limit) => {
      const params = {
        page: targetPage,
        limit: targetLimit,
      };

      if (planFilter) {
        params.subscriptionPlanId = planFilter;
      }

      if (featureFilter) {
        params.featureId = featureFilter;
      }

      if (enabledFilter !== "") {
        params.isEnabled = enabledFilter === "true";
      }

      return dispatch(getPlanFeatures(params));
    },
    [dispatch, page, limit, planFilter, featureFilter, enabledFilter],
  );

  useEffect(() => {
    loadPlanFeatures();
  }, [loadPlanFeatures]);

  useEffect(() => {
    dispatch(getFeatures({ page: 1, limit: 100 }));
    dispatch(fetchSubscriptionPlans({ page: 1, limit: 100 }));
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Active Dropdown Options
  // ---------------------------------------------------------------------------

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.status === "ACTIVE"),
    [plans],
  );

  const activeFeatures = useMemo(
    () => features.filter((feature) => feature.status === "ACTIVE"),
    [features],
  );

  const planOptions = useMemo(
    () =>
      activePlans.map((plan) => ({
        value: getId(plan),
        label: `${plan.name} (${plan.code})`,
      })),
    [activePlans],
  );

  const featureOptions = useMemo(
    () =>
      activeFeatures.map((feature) => ({
        value: getId(feature),
        label: `${feature.name} (${feature.key})`,
      })),
    [activeFeatures],
  );

  const planFilterOptions = useMemo(
    () =>
      plans.map((plan) => ({
        value: getId(plan),
        label: plan.name,
      })),
    [plans],
  );

  const featureFilterOptions = useMemo(
    () =>
      features.map((feature) => ({
        value: getId(feature),
        label: feature.name,
      })),
    [features],
  );

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredPlanFeatures = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return planFeatures;

    return planFeatures.filter((item) => {
      const planId = getReferenceId(item.subscriptionPlan);
      const featureId = getReferenceId(item.feature);

      const plan = plans.find((entry) => getId(entry) === planId);
      const feature = features.find((entry) => getId(entry) === featureId);

      return [
        plan?.name,
        plan?.code,
        feature?.name,
        feature?.key,
        item.isEnabled ? "enabled" : "disabled",
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchValue),
      );
    });
  }, [planFeatures, search, plans, features]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(
    () => ({
      total: pagination?.total ?? planFeatures.length,
      enabled: planFeatures.filter((item) => item.isEnabled).length,
      disabled: planFeatures.filter((item) => !item.isEnabled).length,
    }),
    [planFeatures, pagination],
  );

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingPlanFeature(null);
    setForm(INITIAL_FORM);
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingPlanFeature(item);

    setForm({
      subscriptionPlan: getReferenceId(item.subscriptionPlan),
      feature: getReferenceId(item.feature),
      isEnabled: Boolean(item.isEnabled),
      configuration: getConfigurationText(item.configuration),
    });

    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (creating || updating) return;

    setIsFormOpen(false);
    setEditingPlanFeature(null);
    setForm(INITIAL_FORM);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFormError("");
  };

  const parseConfiguration = () => {
    let configuration;

    try {
      configuration = JSON.parse(form.configuration || "{}");
    } catch {
      throw new Error("Configuration must contain valid JSON.");
    }

    if (
      !configuration ||
      typeof configuration !== "object" ||
      Array.isArray(configuration)
    ) {
      throw new Error("Configuration must be a valid JSON object.");
    }

    return configuration;
  };

  const validateForm = () => {
    if (!editingPlanFeature && !form.subscriptionPlan) {
      return "Please select a subscription plan.";
    }

    if (!editingPlanFeature && !form.feature) {
      return "Please select a feature.";
    }

    try {
      parseConfiguration();
    } catch (error) {
      return getErrorMessage(error);
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      const configuration = parseConfiguration();

      if (editingPlanFeature) {
        await dispatch(
          updatePlanFeature({
            planFeatureId: getId(editingPlanFeature),
            payload: { configuration },
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Plan feature updated successfully.",
        });
      } else {
        const payload = {
          subscriptionPlan: form.subscriptionPlan,
          feature: form.feature,
          isEnabled: form.isEnabled,
          configuration,
        };

        await dispatch(createPlanFeature(payload)).unwrap();

        showToast({
          type: "success",
          message: "Plan feature created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingPlanFeature(null);
      setForm(INITIAL_FORM);
      setFormError("");

      await loadPlanFeatures().unwrap();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  // ---------------------------------------------------------------------------
  // Delete Handler
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!deletingPlanFeature) return;

    try {
      await dispatch(deletePlanFeature(getId(deletingPlanFeature))).unwrap();

      showToast({
        type: "success",
        message: "Plan feature deleted successfully.",
      });

      setDeletingPlanFeature(null);

      const shouldGoPreviousPage = planFeatures.length === 1 && page > 1;

      if (shouldGoPreviousPage) {
        setPage((current) => current - 1);
      } else {
        await loadPlanFeatures(page, limit).unwrap();
      }
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Enable / Disable Handler
  // ---------------------------------------------------------------------------

  const handleStatusChange = async () => {
    if (!actionPlanFeature) return;

    const planFeatureId = getId(actionPlanFeature);

    try {
      if (actionPlanFeature.isEnabled) {
        await dispatch(disablePlanFeature(planFeatureId)).unwrap();

        showToast({
          type: "success",
          message: "Plan feature disabled successfully.",
        });
      } else {
        await dispatch(enablePlanFeature(planFeatureId)).unwrap();

        showToast({
          type: "success",
          message: "Plan feature enabled successfully.",
        });
      }

      setActionPlanFeature(null);
      await loadPlanFeatures();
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
        key: "subscriptionPlan",
        label: "Subscription Plan",
        render: (row) => {
          const planId = getReferenceId(row.subscriptionPlan);
          const plan = plans.find((item) => getId(item) === planId);

          return (
            <div className="plan-feature-page__reference">
              <strong>{plan?.name || "Unknown Plan"}</strong>
              <span>{plan?.code || planId || "-"}</span>
            </div>
          );
        },
      },
      {
        key: "feature",
        label: "Feature",
        render: (row) => {
          const featureId = getReferenceId(row.feature);
          const feature = features.find((item) => getId(item) === featureId);

          return (
            <div className="plan-feature-page__reference">
              <strong>{feature?.name || "Unknown Feature"}</strong>
              <span>{feature?.key || featureId || "-"}</span>
            </div>
          );
        },
      },
      {
        key: "configuration",
        label: "Configuration",
        render: (row) => (
          <span className="plan-feature-page__configuration">
            {getConfigurationText(row.configuration)}
          </span>
        ),
      },
      {
        key: "isEnabled",
        label: "Status",
        render: (row) => (
          <Badge variant={row.isEnabled ? "success" : "neutral"}>
            {row.isEnabled ? "ENABLED" : "DISABLED"}
          </Badge>
        ),
      },
      {
        key: "createdAt",
        label: "Created At",
        render: (row) => formatDate(row.createdAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="plan-feature-page__table-actions">
            <Button variant="secondary" onClick={() => openEditModal(row)}>
              Edit
            </Button>

            <Button
              variant="secondary"
              onClick={() => setActionPlanFeature(row)}
            >
              {row.isEnabled ? "Disable" : "Enable"}
            </Button>

            <Button
              variant="danger"
              onClick={() => setDeletingPlanFeature(row)}
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [plans, features],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="plan-feature-page">
        <PageHeader
          title="Plan Features"
          description="Manage feature access and configuration for subscription plans."
          actions={
            <Button
              onClick={openCreateModal}
              disabled={!activePlans.length || !activeFeatures.length}
            >
              Create Plan Feature
            </Button>
          }
        />

        {/* Summary */}

        <Grid columns={3} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Mappings"
              value={summary.total}
              description="All plan-feature mappings"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Enabled on Current Page"
              value={summary.enabled}
              description="Currently enabled mappings"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Disabled on Current Page"
              value={summary.disabled}
              description="Currently disabled mappings"
            />
          </GridItem>
        </Grid>

        {/* Filters */}

        <div className="plan-feature-page__filters">
          <Input
            name="search"
            placeholder="Search current page..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <Select
            name="planFilter"
            value={planFilter}
            placeholder="All Subscription Plans"
            options={planFilterOptions}
            onChange={(event) => {
              setPlanFilter(event.target.value);
              setPage(1);
            }}
          />

          <Select
            name="featureFilter"
            value={featureFilter}
            placeholder="All Features"
            options={featureFilterOptions}
            onChange={(event) => {
              setFeatureFilter(event.target.value);
              setPage(1);
            }}
          />

          <Select
            name="enabledFilter"
            value={enabledFilter}
            placeholder="All Statuses"
            options={FILTER_ENABLED_OPTIONS}
            onChange={(event) => {
              setEnabledFilter(event.target.value);
              setPage(1);
            }}
          />
        </div>

        {/* Table */}

        {listError && !loading && (
          <div className="plan-feature-page__error">
            <p>{getErrorMessage(listError)}</p>

            <Button variant="secondary" onClick={() => loadPlanFeatures()}>
              Retry
            </Button>
          </div>
        )}

        <section className="plan-feature-page__table-section">
          <Table
            title="Plan Feature Mappings"
            columns={columns}
            data={filteredPlanFeatures}
            rowKey="id"
            loading={loading}
            emptyMessage={
              search
                ? "No mappings match your search."
                : "No plan feature mappings found."
            }
            pagination={pagination}
            onPageChange={setPage}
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
            editingPlanFeature ? "Edit Plan Feature" : "Create Plan Feature"
          }
          size="medium"
          closeOnOverlayClick={false}
        >
          <form className="plan-feature-page__form" onSubmit={handleSubmit}>
            {!editingPlanFeature && (
              <>
                <Select
                  label="Subscription Plan"
                  name="subscriptionPlan"
                  value={form.subscriptionPlan}
                  onChange={handleFormChange}
                  options={planOptions}
                  placeholder="Select subscription plan"
                  required
                />

                <Select
                  label="Feature"
                  name="feature"
                  value={form.feature}
                  onChange={handleFormChange}
                  options={featureOptions}
                  placeholder="Select feature"
                  required
                />

                <Select
                  label="Initial Status"
                  name="isEnabled"
                  value={String(form.isEnabled)}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isEnabled: event.target.value === "true",
                    }))
                  }
                  options={ENABLED_OPTIONS}
                />
              </>
            )}

            {editingPlanFeature && (
              <div className="plan-feature-page__edit-reference">
                <p>
                  Subscription Plan:{" "}
                  <strong>
                    {plans.find(
                      (item) =>
                        getId(item) ===
                        getReferenceId(editingPlanFeature.subscriptionPlan),
                    )?.name || "Unknown Plan"}
                  </strong>
                </p>

                <p>
                  Feature:{" "}
                  <strong>
                    {features.find(
                      (item) =>
                        getId(item) ===
                        getReferenceId(editingPlanFeature.feature),
                    )?.name || "Unknown Feature"}
                  </strong>
                </p>

                <p>
                  Mapping status can be changed using the Enable / Disable
                  action.
                </p>
              </div>
            )}

            <label className="plan-feature-page__configuration-label">
              Configuration JSON
              <textarea
                name="configuration"
                rows={10}
                value={form.configuration}
                onChange={handleFormChange}
                placeholder={'{\n  "limit": 100\n}'}
                spellCheck={false}
              />
            </label>

            <p className="plan-feature-page__hint">
              Enter a valid JSON object. The backend enforces the configuration
              size limit and validates the submitted data.
            </p>

            {formError && (
              <div className="plan-feature-page__error">{formError}</div>
            )}

            <div className="plan-feature-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeFormModal}
                disabled={creating || updating}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={creating || updating}
                loadingText="Saving..."
              >
                {editingPlanFeature
                  ? "Update Plan Feature"
                  : "Create Plan Feature"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}

        <Modal
          isOpen={Boolean(deletingPlanFeature)}
          onClose={() => {
            if (!deleting) setDeletingPlanFeature(null);
          }}
          title="Delete Plan Feature"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="plan-feature-page__confirm">
            <p>Are you sure you want to delete this plan-feature mapping?</p>

            <p>This action will soft-delete the mapping.</p>

            <div className="plan-feature-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeletingPlanFeature(null)}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={handleDelete}
                loading={deleting}
                loadingText="Deleting..."
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>

        {/* Enable / Disable Confirmation */}

        <Modal
          isOpen={Boolean(actionPlanFeature)}
          onClose={() => {
            if (!enabling && !disabling) setActionPlanFeature(null);
          }}
          title={
            actionPlanFeature?.isEnabled
              ? "Disable Plan Feature"
              : "Enable Plan Feature"
          }
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="plan-feature-page__confirm">
            <p>
              {actionPlanFeature?.isEnabled
                ? "Are you sure you want to disable this feature for the selected plan?"
                : "Are you sure you want to enable this feature for the selected plan?"}
            </p>

            <div className="plan-feature-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setActionPlanFeature(null)}
                disabled={enabling || disabling}
              >
                Cancel
              </Button>

              <Button
                onClick={handleStatusChange}
                loading={enabling || disabling}
                loadingText="Processing..."
              >
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default PlanFeaturePage;
