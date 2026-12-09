import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Role Service
// -----------------------------------------------------------------------------

const roleService = Object.freeze({
  // Create Role
  createRole: async (accountId, payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ROLE.CREATE(accountId),
      payload,
    );

    return response.data;
  },

  // Get All Roles
  getRoles: async (accountId, params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.ROLE.LIST(accountId), {
      params,
    });

    return response.data;
  },

  // Get Role By ID
  getRoleById: async (accountId, roleId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ROLE.BY_ID(accountId, roleId),
    );

    return response.data;
  },

  // Get Role By Code
  getRoleByCode: async (accountId, code) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ROLE.BY_CODE(accountId, code),
    );

    return response.data;
  },

  // Update Role
  updateRole: async (accountId, roleId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ROLE.UPDATE(accountId, roleId),
      payload,
    );

    return response.data;
  },

  // Delete Role
  deleteRole: async (accountId, roleId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.ROLE.DELETE(accountId, roleId),
    );

    return response.data;
  },
});

export default roleService;
