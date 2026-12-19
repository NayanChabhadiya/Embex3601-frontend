import "../styles/trial-configuration.scss";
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
  createTrialConfiguration,
  fetchTrialConfigurations,
  updateTrialConfiguration,
  setDefaultTrialConfiguration,
} from "../store/trial-configuration.thunks.js";

import { getFeatures } from "../../feature/store/feature.thunks.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  name: "",
  code: "",
  description: "",
  status: "ACTIVE",
  durationDays: "14",
  maxTrialsPerUser: "1",
  limits: {
    workspaces: "1",
    companies: "1",
    branches: "1",
    warehouses: "1",
    users: "2",
    storageMB: "100",
  },
  featureIds: [],
  isDefault: false,
};

const LIMIT_FIELDS = [
  { key: "workspaces", label: "Workspaces" },
  { key: "companies", label: "Companies" },
  { key: "branches", label: "Branches" },
  { key: "warehouses", label: "Warehouses" },
  { key: "users", label: "Users" },
  { key: "storageMB", label: "Storage (MB)" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getConfigurationId = (configuration) =>
  String(configuration?.id ?? configuration?._id ?? "");

const getFeatureId = (feature) => String(feature?.id ?? feature?._id ?? "");

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const toNumber = (value) => Number(value);

const buildFormFromConfiguration = (configuration) => ({
  name: configuration?.name ?? "",
  code: configuration?.code ?? "",
  description: configuration?.description ?? "",
  status: configuration?.status ?? "ACTIVE",
  durationDays: String(configuration?.durationDays ?? 14),
  maxTrialsPerUser: "1",
  limits: Object.fromEntries(
    LIMIT_FIELDS.map(({ key }) => [
      key,
      String(configuration?.limits?.[key] ?? 0),
    ]),
  ),
  featureIds: (configuration?.features ?? []).map((item) =>
    String(item.featureId?.id ?? item.featureId?._id ?? item.featureId),
  ),
  isDefault: Boolean(configuration?.isDefault),
});

const buildPayload = (form, editingConfiguration) => {
  const payload = {
    name: form.name.trim(),
    description: form.description.trim(),
    status: form.status,
    durationDays: toNumber(form.durationDays),
    maxTrialsPerUser: 1,
    limits: Object.fromEntries(
      LIMIT_FIELDS.map(({ key }) => [key, toNumber(form.limits[key])]),
    ),
    features: form.featureIds.map((featureId) => ({
      featureId,
      isEnabled: true,
      configuration: {},
    })),
  };

  if (editingConfiguration) {
    payload.expectedVersion = editingConfiguration.version;
  } else {
    payload.code = form.code.trim().toUpperCase();
    payload.isDefault = Boolean(form.isDefault);
  }

  return payload;
};

const validateForm = (form, editingConfiguration) => {
  if (!form.name.trim()) return "Configuration name is required.";

  if (!editingConfiguration && !form.code.trim()) {
    return "Configuration code is required.";
  }

  if (!editingConfiguration && !/^[A-Z0-9_-]+$/i.test(form.code.trim())) {
    return "Code can contain only letters, numbers, hyphens and underscores.";
  }

  const duration = Number(form.durationDays);

  if (!Number.isInteger(duration) || duration < 1 || duration > 365) {
    return "Trial duration must be between 1 and 365 days.";
  }

  for (const { key, label } of LIMIT_FIELDS) {
    const value = form.limits[key];

    if (value === "" || !Number.isInteger(Number(value)) || Number(value) < 0) {
      return `${label} must be a non-negative whole number.`;
    }
  }

  return null;
};

// -----------------------------------------------------------------------------
// Trial Configuration Page
// -----------------------------------------------------------------------------

const TrialConfigurationPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Redux State

  const configurations = useSelector(
    (state) => state.trialConfiguration.trialConfigurations,
  );

  const pagination = useSelector(
    (state) => state.trialConfiguration.pagination,
  );

  const loading = useSelector((state) => state.trialConfiguration.loading);

  const errors = useSelector((state) => state.trialConfiguration.error);

  const features = useSelector((state) => state.feature.features);

  const featureLoading = useSelector((state) => state.feature.loading?.list);

  // Local State

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingConfiguration, setEditingConfiguration] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  const [defaultConfiguration, setDefaultConfiguration] = useState(null);

  // ---------------------------------------------------------------------------
  // Load Configurations and Features
  // ---------------------------------------------------------------------------

  const loadConfigurations = useCallback(
    (targetPage = page, targetLimit = limit) =>
      dispatch(
        fetchTrialConfigurations({
          page: targetPage,
          limit: targetLimit,
          search: search.trim() || undefined,
          status: statusFilter || undefined,
        }),
      ),
    [dispatch, page, limit, search, statusFilter],
  );

  useEffect(() => {
    loadConfigurations(page, limit);
  }, [loadConfigurations, page, limit]);

  useEffect(() => {
    dispatch(getFeatures({ page: 1, limit: 100, status: "ACTIVE" }));
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = configurations || [];

    return {
      total: pagination?.total ?? items.length,
      active: items.filter((item) => item.status === "ACTIVE").length,
      inactive: items.filter((item) => item.status === "INACTIVE").length,
      defaults: items.filter((item) => item.isDefault).length,
    };
  }, [configurations, pagination]);

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingConfiguration(null);
    setForm({
      ...INITIAL_FORM,
      limits: { ...INITIAL_FORM.limits },
      featureIds: [],
    });
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (configuration) => {
    setEditingConfiguration(configuration);
    setForm(buildFormFromConfiguration(configuration));
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (loading?.create || loading?.update) return;

    setIsFormOpen(false);
    setEditingConfiguration(null);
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

  const toggleFeature = (featureId, checked) => {
    setForm((current) => ({
      ...current,
      featureIds: checked
        ? [...new Set([...current.featureIds, featureId])]
        : current.featureIds.filter((id) => id !== featureId),
    }));
  };

  // ---------------------------------------------------------------------------
  // Create / Update
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm(form, editingConfiguration);

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = buildPayload(form, editingConfiguration);

    try {
      if (editingConfiguration) {
        await dispatch(
          updateTrialConfiguration({
            configurationId: getConfigurationId(editingConfiguration),
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Trial configuration updated successfully.",
        });
      } else {
        await dispatch(createTrialConfiguration(payload)).unwrap();

        showToast({
          type: "success",
          message: "Trial configuration created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingConfiguration(null);
      setFormError("");

      await loadConfigurations(page, limit).unwrap();
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  // ---------------------------------------------------------------------------
  // Set Default
  // ---------------------------------------------------------------------------

  const handleSetDefault = async () => {
    if (!defaultConfiguration) return;

    try {
      await dispatch(
        setDefaultTrialConfiguration({
          configurationId: getConfigurationId(defaultConfiguration),
          payload: {
            expectedVersion: defaultConfiguration.version,
          },
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Default trial configuration updated successfully.",
      });

      setDefaultConfiguration(null);
      await loadConfigurations(page, limit).unwrap();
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
        label: "Configuration",
        render: (row) => (
          <div className="trial-configuration-page__config-info">
            <strong>{row.name}</strong>
            <span>{row.code}</span>
          </div>
        ),
      },
      {
        key: "durationDays",
        label: "Duration",
        render: (row) => `${row.durationDays} days`,
      },
      {
        key: "maxTrialsPerUser",
        label: "Trials / User",
        render: (row) => row.maxTrialsPerUser,
      },
      {
        key: "features",
        label: "Features",
        render: (row) => row.features?.length ?? 0,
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
        key: "isDefault",
        label: "Default",
        render: (row) =>
          row.isDefault ? (
            <Badge variant="success">Default</Badge>
          ) : (
            <Badge variant="neutral">No</Badge>
          ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="trial-configuration-page__table-actions">
            <Button variant="secondary" onClick={() => openEditModal(row)}>
              Edit
            </Button>

            {!row.isDefault && row.status === "ACTIVE" && (
              <Button
                variant="secondary"
                onClick={() => setDefaultConfiguration(row)}
              >
                Set Default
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
      <div className="trial-configuration-page">
        <PageHeader
          title="Trial Configurations"
          description="Manage trial duration, usage limits and enabled features."
          actions={
            <Button onClick={openCreateModal}>Create Configuration</Button>
          }
        />

        {/* Summary */}

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Configurations"
              value={summary.total}
              description="All configurations"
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
              title="Inactive"
              value={summary.inactive}
              description="Inactive on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Default"
              value={summary.defaults}
              description="Default on current page"
            />
          </GridItem>
        </Grid>

        {/* Filters */}

        <div className="trial-configuration-page__filters">
          <Input
            name="search"
            placeholder="Search configurations..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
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

        {/* Table */}

        <section className="trial-configuration-page__table-section">
          {errors?.list && !loading?.list && (
            <div className="trial-configuration-page__error">
              <p>{getErrorMessage(errors.list)}</p>
              <Button
                variant="secondary"
                onClick={() => loadConfigurations(page, limit)}
              >
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Trial Configuration List"
            columns={columns}
            data={configurations || []}
            rowKey="id"
            loading={Boolean(loading?.list)}
            emptyMessage={
              search || statusFilter
                ? "No trial configurations match your filters."
                : "No trial configurations found. Create your first configuration."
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
            editingConfiguration
              ? "Edit Trial Configuration"
              : "Create Trial Configuration"
          }
          size="large"
          closeOnOverlayClick={false}
        >
          <form
            className="trial-configuration-page__form"
            onSubmit={handleSubmit}
          >
            <h3>Basic Information</h3>

            <div className="trial-configuration-page__form-grid">
              <Input
                label="Configuration Name"
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="e.g. Standard Trial"
                required
              />

              <Input
                label="Configuration Code"
                name="code"
                value={form.code}
                onChange={handleFormChange}
                placeholder="e.g. STANDARD_TRIAL"
                required
                disabled={Boolean(editingConfiguration)}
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
                placeholder="Describe this trial configuration"
              />
            </div>

            <h3>Trial Settings</h3>

            <div className="trial-configuration-page__form-grid">
              <Input
                label="Trial Duration (Days)"
                name="durationDays"
                type="number"
                min="1"
                max="365"
                value={form.durationDays}
                onChange={handleFormChange}
                required
              />

              <Input
                label="Maximum Trials Per User"
                name="maxTrialsPerUser"
                type="number"
                value="1"
                disabled
              />
            </div>

            <h3>Trial Limits</h3>

            <p className="trial-configuration-page__hint">
              Enter 0 to disable the corresponding resource limit.
            </p>

            <div className="trial-configuration-page__form-grid">
              {LIMIT_FIELDS.map(({ key, label }) => (
                <Input
                  key={key}
                  label={label}
                  name={key}
                  type="number"
                  min="0"
                  value={form.limits[key]}
                  onChange={(event) => updateLimit(key, event.target.value)}
                  required
                />
              ))}
            </div>

            <h3>Available Features</h3>

            {featureLoading ? (
              <p>Loading features...</p>
            ) : features.length === 0 ? (
              <p className="trial-configuration-page__hint">
                No active features available.
              </p>
            ) : (
              <div className="trial-configuration-page__feature-list">
                {features
                  .filter((feature) => feature.status === "ACTIVE")
                  .map((feature) => {
                    const featureId = getFeatureId(feature);

                    return (
                      <label
                        key={featureId}
                        className="trial-configuration-page__feature-option"
                      >
                        <input
                          type="checkbox"
                          checked={form.featureIds.includes(featureId)}
                          onChange={(event) =>
                            toggleFeature(featureId, event.target.checked)
                          }
                        />

                        <span>
                          <strong>{feature.name}</strong>
                          <small>{feature.key}</small>
                        </span>
                      </label>
                    );
                  })}
              </div>
            )}

            {!editingConfiguration && (
              <>
                <h3>Default Configuration</h3>

                <label className="trial-configuration-page__checkbox">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        isDefault: event.target.checked,
                      }))
                    }
                  />
                  Set as default trial configuration
                </label>
              </>
            )}

            {formError && (
              <div className="trial-configuration-page__error">{formError}</div>
            )}

            <div className="trial-configuration-page__modal-actions">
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
                {editingConfiguration
                  ? "Update Configuration"
                  : "Create Configuration"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Set Default Confirmation */}

        <Modal
          isOpen={Boolean(defaultConfiguration)}
          onClose={() => {
            if (!loading?.setDefault) {
              setDefaultConfiguration(null);
            }
          }}
          title="Set Default Trial Configuration"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="trial-configuration-page__confirm">
            <p>
              Set <strong>{defaultConfiguration?.name}</strong> as the default
              trial configuration?
            </p>
            <p>
              New eligible account registrations will use this configuration.
              Existing trial allocations will not be changed.
            </p>
          </div>

          <div className="trial-configuration-page__modal-actions">
            <Button
              variant="secondary"
              onClick={() => setDefaultConfiguration(null)}
              disabled={loading?.setDefault}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSetDefault}
              loading={Boolean(loading?.setDefault)}
              loadingText="Updating..."
            >
              Confirm
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default TrialConfigurationPage;
