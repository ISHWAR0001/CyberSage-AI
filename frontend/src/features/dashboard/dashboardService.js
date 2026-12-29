import api from "../../api/axios";

const dashboardService = {
  getOverview: async () => {
    const response = await api.get("/dashboard/overview");
    return response.data.data;
  },
};

export default dashboardService;