import "../styles/feature.scss";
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
  createFeature,
  getFeatures,
  updateFeature,
  deleteFeature,
} from "../store/feature.thunks.js";

import {
  selectFeatures,
  selectFeaturePagination,
  selectFeatureListLoading,
  selectFeatureCreateLoading,
  selectFeatureUpdateLoading,
  selectFeatureDeleteLoading,
  selectFeatureListError,
} from "../store/feature.selectors.js";

import { clearSelectedFeature } from "../store/feature.slice.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  key: "",
  name: "",
  description: "",
  status: "ACTIVE",
};

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

// -----------------------------------------------------------------------------
// Feature Page
// -----------------------------------------------------------------------------

const FeaturePage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Redux State
  const features = useSelector(selectFeatures);
  const pagination = useSelector(selectFeaturePagination);
  const loading = useSelector(selectFeatureListLoading);
  const creating = useSelector(selectFeatureCreateLoading);
  const updating = useSelector(selectFeatureUpdateLoading);
  const deleting = useSelector(selectFeatureDeleteLoading);
  const listError = useSelector(selectFeatureListError);

  // Local State
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [deletingFeature, setDeletingFeature] = useState(null);

  const page = pagination?.page || 1;
  const limit = pagination?.limit || 20;

  // ---------------------------------------------------------------------------
  // Load Features
  // ---------------------------------------------------------------------------

  const loadFeatures = useCallback(
    (targetPage = page, targetLimit = limit) => {
      return dispatch(
        getFeatures({
          page: targetPage,
          limit: targetLimit,
        }),
      );
    },
    [dispatch, page, limit],
  );

  useEffect(() => {
    dispatch(getFeatures({ page: 1, limit: 20 }));
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredFeatures = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return features;

    return features.filter((feature) =>
      [feature.key, feature.name, feature.description, feature.status].some(
        (value) =>
          String(value || "")
            .toLowerCase()
            .includes(searchValue),
      ),
    );
  }, [features, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = features.filter(
    (feature) => feature.status === "ACTIVE",
  ).length;

  const inactiveCount = features.filter(
    (feature) => feature.status === "INACTIVE",
  ).length;

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingFeature(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    dispatch(clearSelectedFeature());
    setIsFormOpen(true);
  };

  const openEditModal = (feature) => {
    setEditingFeature(feature);

    setForm({
      key: feature.key || "",
      name: feature.name || "",
      description: feature.description || "",
      status: feature.status || "ACTIVE",
    });

    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (creating || updating) return;

    setIsFormOpen(false);
    setEditingFeature(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!editingFeature) {
      const key = form.key.trim().toUpperCase();

      if (!key) {
        errors.key = "Feature key is required.";
      } else if (!/^[A-Z][A-Z0-9_]*$/.test(key)) {
        errors.key =
          "Use uppercase letters, numbers and underscores. Start with a letter.";
      } else if (key.length < 2 || key.length > 100) {
        errors.key = "Feature key must be between 2 and 100 characters.";
      }
    }

    const name = form.name.trim();

    if (!name) {
      errors.name = "Feature name is required.";
    } else if (name.length < 2 || name.length > 100) {
      errors.name = "Name must be between 2 and 100 characters.";
    }

    if (form.description.trim().length > 500) {
      errors.description = "Description cannot exceed 500 characters.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
    };

    try {
      if (editingFeature) {
        await dispatch(
          updateFeature({
            featureId: editingFeature.id,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Feature updated successfully.",
        });
      } else {
        await dispatch(
          createFeature({
            ...payload,
            key: form.key.trim().toUpperCase(),
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Feature created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingFeature(null);
      setForm(INITIAL_FORM);
      setFormErrors({});

      await loadFeatures(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Delete Handlers
  // ---------------------------------------------------------------------------

  const openDeleteModal = (feature) => {
    setDeletingFeature(feature);
    setIsDeleteOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setIsDeleteOpen(false);
    setDeletingFeature(null);
  };

  const handleDelete = async () => {
    if (!deletingFeature) return;

    try {
      await dispatch(deleteFeature(deletingFeature.id)).unwrap();

      showToast({
        type: "success",
        message: "Feature deleted successfully.",
      });

      setIsDeleteOpen(false);
      setDeletingFeature(null);

      // Refresh the current page.
      if (features.length === 1 && page > 1) {
        await loadFeatures(page - 1, limit).unwrap();
      } else {
        await loadFeatures(page, limit).unwrap();
      }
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
        key: "key",
        label: "Feature Key",
      },
      {
        key: "name",
        label: "Feature Name",
      },
      {
        key: "description",
        label: "Description",
        render: (row) => row.description || "-",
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
        key: "createdAt",
        label: "Created At",
        render: (row) => formatDate(row.createdAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="feature-page__table-actions">
            <Button variant="secondary" onClick={() => openEditModal(row)}>
              Edit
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
      <div className="feature-page">
        {/* Page Header */}

        <PageHeader
          title="Features"
          description="Manage the features available across EMBEX360 subscription plans."
          actions={<Button onClick={openCreateModal}>Create Feature</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={3} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Features"
              value={pagination?.total ?? 0}
              description="All registered features"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active Features"
              value={activeCount}
              description="Active on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Inactive Features"
              value={inactiveCount}
              description="Inactive on current page"
            />
          </GridItem>
        </Grid>

        {/* Feature Table */}

        <section className="feature-page__table-section">
          {listError && !loading && (
            <div className="feature-page__error">
              <p>{getErrorMessage(listError)}</p>

              <Button variant="secondary" onClick={loadFeatures}>
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Feature List"
            columns={columns}
            data={filteredFeatures}
            rowKey="id"
            loading={loading}
            emptyMessage={
              search
                ? "No features match your search."
                : "No features found. Create your first feature."
            }
            pagination={pagination}
            onPageChange={(nextPage) => {
              loadFeatures(nextPage, limit);
            }}
            onLimitChange={(nextLimit) => {
              loadFeatures(1, nextLimit);
            }}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search current page..."
          />
        </section>

        {/* Create / Edit Modal */}

        <Modal
          isOpen={isFormOpen}
          onClose={closeFormModal}
          title={editingFeature ? "Edit Feature" : "Create Feature"}
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleSubmit}>
            <div className="feature-page__form">
              <Input
                label="Feature Key"
                name="key"
                placeholder="e.g. INVENTORY"
                value={form.key}
                onChange={handleFormChange}
                error={formErrors.key}
                required
                disabled={Boolean(editingFeature)}
              />

              <Input
                label="Feature Name"
                name="name"
                placeholder="Enter feature name"
                value={form.name}
                onChange={handleFormChange}
                error={formErrors.name}
                required
              />

              <Input
                label="Description"
                name="description"
                placeholder="Enter feature description"
                value={form.description}
                onChange={handleFormChange}
                error={formErrors.description}
              />

              <Select
                label="Status"
                name="status"
                value={form.status}
                onChange={handleFormChange}
                options={STATUS_OPTIONS}
                placeholder="Select status"
                required
              />
            </div>

            <div className="feature-page__modal-actions">
              <Button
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
                {editingFeature ? "Update Feature" : "Create Feature"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}

        <Modal
          isOpen={isDeleteOpen}
          onClose={closeDeleteModal}
          title="Delete Feature"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="feature-page__delete-content">
            <p>
              Are you sure you want to delete{" "}
              <strong>{deletingFeature?.name}</strong>?
            </p>

            <p>This action will soft-delete the feature.</p>
          </div>

          <div className="feature-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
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
              Delete Feature
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default FeaturePage;
