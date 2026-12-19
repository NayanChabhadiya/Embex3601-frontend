import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

const rolePermissionService = Object.freeze({
  // Get Active Permissions Available For Account
  getAvailablePermissions: async (accountId, params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ROLE_PERMISSION.AVAILABLE(accountId),
      { params },
    );

    return response.data;
  },

  // Assign Permission To Role
  assignPermission: async (accountId, roleId, permissionId) => {
    const response = await apiClient.post(
      API_ENDPOINTS.ROLE_PERMISSION.ASSIGN(accountId, roleId),
      { permissionId },
    );

    return response.data;
  },

  // Get Role Permissions
  getRolePermissions: async (accountId, roleId, params = {}) => {
    const response = await apiClient.get(
      API_ENDPOINTS.ROLE_PERMISSION.LIST(accountId, roleId),
      { params },
    );

    return response.data;
  },

  // Update Role Permission
  updateRolePermission: async (accountId, mappingId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.ROLE_PERMISSION.UPDATE(accountId, mappingId),
      payload,
    );

    return response.data;
  },

  // Remove Permission From Role
  removePermission: async (accountId, mappingId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.ROLE_PERMISSION.REMOVE(accountId, mappingId),
    );

    return response.data;
  },
});

export default rolePermissionService;
