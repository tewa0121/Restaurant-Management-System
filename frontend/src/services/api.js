// import {
//   initialMenuItems,
//   initialUsers,
//   initialTables,
//   initialOrders,
// } from "./mockData";

// const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
// const MOCK = {
//   menu: import.meta.env.VITE_USE_MOCK_MENU === "true",
//   users: import.meta.env.VITE_USE_MOCK_USERS !== "false",
//   orders: import.meta.env.VITE_USE_MOCK_ORDERS !== "false",
//   tables: import.meta.env.VITE_USE_MOCK_TABLES !== "false",
// };

// const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

// async function request(path, { method = "GET", body } = {}) {
//   const token =
//     localStorage.getItem("token") || sessionStorage.getItem("token");
//   const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

//   const headers = {
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     ...(!isFormData && body !== undefined
//       ? { "Content-Type": "application/json" }
//       : {}),
//   };

//   let res;
//   try {
//     res = await fetch(`${BASE_URL}${path}`, {
//       method,
//       headers,
//       body:
//         body === undefined
//           ? undefined
//           : isFormData
//           ? body
//           : JSON.stringify(body),
//     });
//   } catch (e) {
//     throw new Error("Cannot reach the server. Is the backend running?");
//   }
//   const payload = await res.json().catch(() => ({}));
//   if (!res.ok || payload.success === false) {
//     throw new Error(payload.message || `Request failed (${res.status})`);
//   }
//   return payload && payload.data !== undefined ? payload.data : payload;
// }

// const toMenuPayload = (item = {}) => {
//   if (typeof FormData !== "undefined" && item instanceof FormData) {
//     return item;
//   }
//   const payload = { ...item };
//   if (payload.price !== undefined && payload.price !== "") {
//     payload.price = Number(payload.price);
//   }
//   const cat = payload.categoryId ?? payload.category_id;
//   if (cat !== undefined && cat !== "") payload.categoryId = Number(cat);
//   delete payload.category_id;
//   if (payload.available !== undefined) {
//     payload.available = Boolean(payload.available);
//   }
//   if (typeof payload.image_url === "string") {
//     const trimmed = payload.image_url.trim();
//     payload.image_url = trimmed || null;
//   }
//   return payload;
// };

// const toTablePayload = (table = {}) => {
//   const payload = { ...table };
//   const number = payload.number ?? payload.table_number;
//   if (number !== undefined && number !== "") payload.number = String(number);
//   delete payload.table_number;
//   if (payload.capacity !== undefined && payload.capacity !== "") {
//     payload.capacity = Number(payload.capacity);
//   }
//   return payload;
// };

// const readMock = (key, fallback) => {
//   const stored = localStorage.getItem(key);
//   return stored ? JSON.parse(stored) : fallback;
// };
// const writeMock = (key, value) =>
//   localStorage.setItem(key, JSON.stringify(value));

// const mockCategories = () => {
//   const names = [
//     ...new Set(readMock("resto_menu", initialMenuItems).map((i) => i.category)),
//   ].filter(Boolean);
//   return names.map((name, i) => ({ id: i + 1, name, active: true }));
// };

// const apiService = {
//   request, // Fully exposed so all custom admin management pages can query the backend safely

//   // ================= MENU =================
//   getMenuItems: async (filters = {}) => {
//     if (MOCK.menu) {
//       await delay();
//       return readMock("resto_menu", initialMenuItems);
//     }
//     const qs = new URLSearchParams(filters).toString();
//     return request(`/menu${qs ? `?${qs}` : ""}`);
//   },
//   getManageMenuItems: async () => {
//     if (MOCK.menu) {
//       await delay();
//       return readMock("resto_menu", initialMenuItems);
//     }
//     return request("/menu/manage");
//   },
//   getMenuItem: async (id) => {
//     if (MOCK.menu) {
//       await delay();
//       return readMock("resto_menu", initialMenuItems).find(
//         (i) => String(i.id) === String(id),
//       );
//     }
//     return request(`/menu/${id}`);
//   },
//   createMenuItem: async (item) => {
//     if (MOCK.menu) {
//       await delay();
//       const items = readMock("resto_menu", initialMenuItems);
//       const created = { ...item, id: "MENU-" + Date.now() };
//       writeMock("resto_menu", [created, ...items]);
//       return created;
//     }
//     return request("/menu", { method: "POST", body: toMenuPayload(item) });
//   },
//   updateMenuItem: async (id, changes) => {
//     if (MOCK.menu) {
//       await delay();
//       const items = readMock("resto_menu", initialMenuItems).map((i) =>
//         String(i.id) === String(id) ? { ...i, ...changes } : i,
//       );
//       writeMock("resto_menu", items);
//       return items.find((i) => String(i.id) === String(id));
//     }
//     return request(`/menu/${id}`, {
//       method: "PUT",
//       body: toMenuPayload(changes),
//     });
//   },
//   setMenuItemAvailability: async (id, available) => {
//     if (MOCK.menu) {
//       await delay();
//       const items = readMock("resto_menu", initialMenuItems).map((i) =>
//         String(i.id) === String(id) ? { ...i, available } : i,
//       );
//       writeMock("resto_menu", items);
//       return items.find((i) => String(i.id) === String(id));
//     }
//     return request(`/menu/${id}/availability`, {
//       method: "PATCH",
//       body: { available: Boolean(available) },
//     });
//   },
//   deleteMenuItem: async (id) => {
//     if (MOCK.menu) {
//       await delay();
//       writeMock(
//         "resto_menu",
//         readMock("resto_menu", initialMenuItems).filter(
//           (i) => String(i.id) !== String(id),
//         ),
//       );
//       return { message: "Deleted" };
//     }
//     return request(`/menu/${id}`, { method: "DELETE" });
//   },
//   saveMenuItems: async (items) => {
//     if (!MOCK.menu) {
//       return items;
//     }
//     await delay();
//     writeMock("resto_menu", items);
//     return items;
//   },

//   // ================= MENU CATEGORIES =================
//   getCategories: async () => {
//     if (MOCK.menu) {
//       await delay();
//       return mockCategories();
//     }
//     return request("/menu/categories");
//   },
//   createCategory: async (category) => {
//     if (MOCK.menu) {
//       await delay();
//       return { ...category, id: Date.now() };
//     }
//     return request("/menu/categories", { method: "POST", body: category });
//   },
//   updateCategory: async (id, changes) => {
//     if (MOCK.menu) {
//       await delay();
//       return { id, ...changes };
//     }
//     return request(`/menu/categories/${id}`, { method: "PUT", body: changes });
//   },
//   deleteCategory: async (id) => {
//     if (MOCK.menu) {
//       await delay();
//       return { message: "Deleted" };
//     }
//     return request(`/menu/categories/${id}`, { method: "DELETE" });
//   },

//   // ================= TABLES =================
//   getTables: async (filters = {}) => {
//     if (MOCK.tables) {
//       await delay();
//       return readMock("resto_tables", initialTables);
//     }
//     const qs = new URLSearchParams(filters).toString();
//     return request(`/tables${qs ? `?${qs}` : ""}`);
//   },
//   getTable: async (id) => {
//     if (MOCK.tables) {
//       await delay();
//       return readMock("resto_tables", initialTables).find(
//         (t) => String(t.id) === String(id),
//       );
//     }
//     return request(`/tables/${id}`);
//   },
//   createTable: async (table) => {
//     if (MOCK.tables) {
//       await delay();
//       const tables = readMock("resto_tables", initialTables);
//       const created = { ...table, id: Date.now() };
//       writeMock("resto_tables", [...tables, created]);
//       return created;
//     }
//     return request("/tables", { method: "POST", body: toTablePayload(table) });
//   },
//   updateTable: async (id, changes) => {
//     if (MOCK.tables) {
//       await delay();
//       const tables = readMock("resto_tables", initialTables).map((t) =>
//         String(t.id) === String(id) ? { ...t, ...changes } : t,
//       );
//       writeMock("resto_tables", tables);
//       return tables.find((t) => String(t.id) === String(id));
//     }
//     return request(`/tables/${id}`, {
//       method: "PUT",
//       body: toTablePayload(changes),
//     });
//   },
//   updateTableStatus: async (id, status) => {
//     if (MOCK.tables) {
//       await delay();
//       const tables = readMock("resto_tables", initialTables).map((t) =>
//         String(t.id) === String(id) ? { ...t, status } : t,
//       );
//       writeMock("resto_tables", tables);
//       return tables.find((t) => String(t.id) === String(id));
//     }
//     return request(`/tables/${id}/status`, {
//       method: "PATCH",
//       body: { status },
//     });
//   },
//   deleteTable: async (id) => {
//     if (MOCK.tables) {
//       await delay();
//       writeMock(
//         "resto_tables",
//         readMock("resto_tables", initialTables).filter(
//           (t) => String(t.id) !== String(id),
//         ),
//       );
//       return { message: "Deleted" };
//     }
//     return request(`/tables/${id}`, { method: "DELETE" });
//   },

//   // ================= USERS =================
//   getUsers: async () => {
//     if (MOCK.users) {
//       await delay();
//       return readMock("resto_users", initialUsers);
//     }
//     return request("/users");
//   },
//   saveUsers: async (users) => {
//     if (!MOCK.users) {
//       return users;
//     }
//     await delay();
//     writeMock("resto_users", users);
//     return users;
//   },

//   // ================= ORDERS =================
//   getOrders: async (filters = {}) => {
//     if (MOCK.orders) {
//       await delay();
//       return readMock("resto_orders", initialOrders);
//     }
//     const qs = new URLSearchParams(filters).toString();
//     return request(`/orders${qs ? `?${qs}` : ""}`);
//   },
//   updateOrderStatus: async (id, status) => {
//     if (MOCK.orders) {
//       await delay();
//       const orders = readMock("resto_orders", initialOrders).map((o) =>
//         o.id === id ? { ...o, status } : o,
//       );
//       writeMock("resto_orders", orders);
//       return orders.find((o) => o.id === id);
//     }
//     return request(`/orders/${id}/status`, {
//       method: "PATCH",
//       body: { status },
//     });
//   },
//   saveOrders: async (orders) => {
//     if (!MOCK.orders) {
//       return orders;
//     }
//     await delay();
//     writeMock("resto_orders", orders);
//     return orders;
//   },
//   createOrder: async (orderData) => {
//     if (MOCK.orders) {
//       await delay();
//       const orders = readMock("resto_orders", initialOrders);
//       const newOrder = {
//         id: "ORD-" + Date.now(),
//         createdAt: new Date().toISOString(),
//         status: "Pending",
//         ...orderData,
//       };
//       writeMock("resto_orders", [newOrder, ...orders]);
//       return newOrder;
//     }
//     return request("/orders", { method: "POST", body: orderData });
//   },

//   // ================= KITCHEN =================
//   getKitchenQueue: (status = "pending", limit = 50) =>
//     request(`/kitchen/queue?status=${status}&limit=${limit}`),
//   getKitchenStats: () => request("/kitchen/stats"),
//   getKitchenIngredients: () => request("/kitchen/ingredients"),
//   getKitchenStockAlerts: () => request("/kitchen/stock-alerts"),
//   getKitchenPerformance: (days = 7) =>
//     request(`/kitchen/performance?days=${days}`),
//   startKitchenOrder: (orderId) =>
//     request(`/orders/${orderId}/status`, {
//       method: "PATCH",
//       body: { status: "preparing" },
//     }),
//   finishKitchenOrder: (orderId) =>
//     request(`/orders/${orderId}/status`, {
//       method: "PATCH",
//       body: { status: "ready" },
//     }),
//   updateKitchenItem: (orderId, itemId, body) =>
//     request(`/orders/${orderId}/items/${itemId}`, { method: "PATCH", body }),

//   getMyVip: () => request("/vip/me"),
// };

// apiService.getMenuCategories = apiService.getCategories;
// apiService.toggleMenuItemAvailability = apiService.setMenuItemAvailability;
// apiService.updateMenuItemAvailability = apiService.setMenuItemAvailability;
// apiService.getTableList = apiService.getTables;
// apiService.setTableStatus = apiService.updateTableStatus;

// export const createOrder = apiService.createOrder;
// export default apiService;

import {
  initialMenuItems,
  initialUsers,
  initialTables,
  initialOrders,
} from "./mockData";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const MOCK = {
  menu: import.meta.env.VITE_USE_MOCK_MENU === "true",
  users: import.meta.env.VITE_USE_MOCK_USERS !== "false",
  orders: import.meta.env.VITE_USE_MOCK_ORDERS !== "false",
  tables: import.meta.env.VITE_USE_MOCK_TABLES !== "false",
};

const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const LAST_ACTIVITY_KEY = "resto_last_activity_at";

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

function readStoredToken() {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("accessToken") ||
    ""
  );
}

function readLastActivity() {
  const raw =
    localStorage.getItem(LAST_ACTIVITY_KEY) ||
    sessionStorage.getItem(LAST_ACTIVITY_KEY);
  const parsed = raw ? Number(raw) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function touchActivity(now = Date.now()) {
  const value = String(now);
  if (localStorage.getItem("token") || localStorage.getItem("user")) {
    localStorage.setItem(LAST_ACTIVITY_KEY, value);
  }
  if (sessionStorage.getItem("token") || sessionStorage.getItem("user")) {
    sessionStorage.setItem(LAST_ACTIVITY_KEY, value);
  }
}

function clearExpiredAuthSession() {
  ["token", "accessToken", "authToken", "user", LAST_ACTIVITY_KEY].forEach(
    (k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    },
  );
  window.dispatchEvent(new CustomEvent("resto:session-expired"));
}

function isTokenSessionExpired(now = Date.now()) {
  const token = readStoredToken();
  if (!token) return false;
  const lastActivity = readLastActivity();
  if (!lastActivity) return true;
  return now - lastActivity >= SESSION_TIMEOUT_MS;
}

async function request(
  path,
  { method = "GET", body, requireAuth = false } = {},
) {
  if (isTokenSessionExpired()) {
    clearExpiredAuthSession();
    if (
      requireAuth ||
      path.startsWith("/orders") ||
      path.startsWith("/payments")
    ) {
      throw new Error(
        "Session expired after 30 minutes. Please sign in again.",
      );
    }
  }

  const token = readStoredToken();
  if (requireAuth && !token) {
    throw new Error("Access denied. No token provided.");
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData && body !== undefined
      ? { "Content-Type": "application/json" }
      : {}),
  };

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch (e) {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    if (res.status === 401 && token) {
      clearExpiredAuthSession();
    }
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  if (token) {
    touchActivity();
  }
  return payload && payload.data !== undefined ? payload.data : payload;
}

const toMenuPayload = (item = {}) => {
  if (typeof FormData !== "undefined" && item instanceof FormData) {
    return item;
  }
  const payload = { ...item };
  if (payload.price !== undefined && payload.price !== "") {
    payload.price = Number(payload.price);
  }
  const cat = payload.categoryId ?? payload.category_id;
  if (cat !== undefined && cat !== "") payload.categoryId = Number(cat);
  delete payload.category_id;
  if (payload.available !== undefined) {
    payload.available = Boolean(payload.available);
  }
  if (typeof payload.image_url === "string") {
    const trimmed = payload.image_url.trim();
    payload.image_url = trimmed || null;
  }
  return payload;
};

const toTablePayload = (table = {}) => {
  const payload = { ...table };
  const number = payload.number ?? payload.table_number;
  if (number !== undefined && number !== "") payload.number = String(number);
  delete payload.table_number;
  if (payload.capacity !== undefined && payload.capacity !== "") {
    payload.capacity = Number(payload.capacity);
  }
  return payload;
};

const readMock = (key, fallback) => {
  const stored = localStorage.getItem(key) ?? sessionStorage.getItem(key);
  return stored ? JSON.parse(stored) : fallback;
};
const writeMock = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

const mockCategories = () => {
  const names = [
    ...new Set(readMock("resto_menu", initialMenuItems).map((i) => i.category)),
  ].filter(Boolean);
  return names.map((name, i) => ({ id: i + 1, name, active: true }));
};

const apiService = {
  request, // Fully exposed so all custom admin management pages can query the backend safely

  // ================= MENU =================
  getMenuItems: async (filters = {}) => {
    if (MOCK.menu) {
      await delay();
      return readMock("resto_menu", initialMenuItems);
    }
    const qs = new URLSearchParams(filters).toString();
    return request(`/menu${qs ? `?${qs}` : ""}`);
  },
  getManageMenuItems: async () => {
    if (MOCK.menu) {
      await delay();
      return readMock("resto_menu", initialMenuItems);
    }
    return request("/menu/manage", { requireAuth: true });
  },
  getMenuItem: async (id) => {
    if (MOCK.menu) {
      await delay();
      return readMock("resto_menu", initialMenuItems).find(
        (i) => String(i.id) === String(id),
      );
    }
    return request(`/menu/${id}`);
  },
  createMenuItem: async (item) => {
    if (MOCK.menu) {
      await delay();
      const items = readMock("resto_menu", initialMenuItems);
      const created = { ...item, id: "MENU-" + Date.now() };
      writeMock("resto_menu", [created, ...items]);
      return created;
    }
    return request("/menu", {
      method: "POST",
      body: toMenuPayload(item),
      requireAuth: true,
    });
  },
  updateMenuItem: async (id, changes) => {
    if (MOCK.menu) {
      await delay();
      const items = readMock("resto_menu", initialMenuItems).map((i) =>
        String(i.id) === String(id) ? { ...i, ...changes } : i,
      );
      writeMock("resto_menu", items);
      return items.find((i) => String(i.id) === String(id));
    }
    return request(`/menu/${id}`, {
      method: "PUT",
      body: toMenuPayload(changes),
      requireAuth: true,
    });
  },
  setMenuItemAvailability: async (id, available) => {
    if (MOCK.menu) {
      await delay();
      const items = readMock("resto_menu", initialMenuItems).map((i) =>
        String(i.id) === String(id) ? { ...i, available } : i,
      );
      writeMock("resto_menu", items);
      return items.find((i) => String(i.id) === String(id));
    }
    return request(`/menu/${id}/availability`, {
      method: "PATCH",
      body: { available: Boolean(available) },
      requireAuth: true,
    });
  },
  deleteMenuItem: async (id) => {
    if (MOCK.menu) {
      await delay();
      writeMock(
        "resto_menu",
        readMock("resto_menu", initialMenuItems).filter(
          (i) => String(i.id) !== String(id),
        ),
      );
      return { message: "Deleted" };
    }
    return request(`/menu/${id}`, { method: "DELETE", requireAuth: true });
  },
  saveMenuItems: async (items) => {
    if (!MOCK.menu) {
      return items;
    }
    await delay();
    writeMock("resto_menu", items);
    return items;
  },

  // ================= MENU CATEGORIES =================
  getCategories: async () => {
    if (MOCK.menu) {
      await delay();
      return mockCategories();
    }
    return request("/menu/categories");
  },
  createCategory: async (category) => {
    if (MOCK.menu) {
      await delay();
      return { ...category, id: Date.now() };
    }
    return request("/menu/categories", {
      method: "POST",
      body: category,
      requireAuth: true,
    });
  },
  updateCategory: async (id, changes) => {
    if (MOCK.menu) {
      await delay();
      return { id, ...changes };
    }
    return request(`/menu/categories/${id}`, {
      method: "PUT",
      body: changes,
      requireAuth: true,
    });
  },
  deleteCategory: async (id) => {
    if (MOCK.menu) {
      await delay();
      return { message: "Deleted" };
    }
    return request(`/menu/categories/${id}`, {
      method: "DELETE",
      requireAuth: true,
    });
  },

  // ================= TABLES =================
  getTables: async (filters = {}) => {
    if (MOCK.tables) {
      await delay();
      return readMock("resto_tables", initialTables);
    }
    const qs = new URLSearchParams(filters).toString();
    return request(`/tables${qs ? `?${qs}` : ""}`);
  },
  getTable: async (id) => {
    if (MOCK.tables) {
      await delay();
      return readMock("resto_tables", initialTables).find(
        (t) => String(t.id) === String(id),
      );
    }
    return request(`/tables/${id}`);
  },
  createTable: async (table) => {
    if (MOCK.tables) {
      await delay();
      const tables = readMock("resto_tables", initialTables);
      const created = { ...table, id: Date.now() };
      writeMock("resto_tables", [...tables, created]);
      return created;
    }
    return request("/tables", {
      method: "POST",
      body: toTablePayload(table),
      requireAuth: true,
    });
  },
  updateTable: async (id, changes) => {
    if (MOCK.tables) {
      await delay();
      const tables = readMock("resto_tables", initialTables).map((t) =>
        String(t.id) === String(id) ? { ...t, ...changes } : t,
      );
      writeMock("resto_tables", tables);
      return tables.find((t) => String(t.id) === String(id));
    }
    return request(`/tables/${id}`, {
      method: "PUT",
      body: toTablePayload(changes),
      requireAuth: true,
    });
  },
  updateTableStatus: async (id, status) => {
    if (MOCK.tables) {
      await delay();
      const tables = readMock("resto_tables", initialTables).map((t) =>
        String(t.id) === String(id) ? { ...t, status } : t,
      );
      writeMock("resto_tables", tables);
      return tables.find((t) => String(t.id) === String(id));
    }
    return request(`/tables/${id}/status`, {
      method: "PATCH",
      body: { status },
      requireAuth: true,
    });
  },
  deleteTable: async (id) => {
    if (MOCK.tables) {
      await delay();
      writeMock(
        "resto_tables",
        readMock("resto_tables", initialTables).filter(
          (t) => String(t.id) !== String(id),
        ),
      );
      return { message: "Deleted" };
    }
    return request(`/tables/${id}`, { method: "DELETE", requireAuth: true });
  },

  // ================= USERS =================
  getUsers: async () => {
    if (MOCK.users) {
      await delay();
      return readMock("resto_users", initialUsers);
    }
    return request("/users", { requireAuth: true });
  },
  saveUsers: async (users) => {
    if (!MOCK.users) {
      return users;
    }
    await delay();
    writeMock("resto_users", users);
    return users;
  },

  // ================= ORDERS =================
  getOrders: async (filters = {}) => {
    if (MOCK.orders) {
      await delay();
      return readMock("resto_orders", initialOrders);
    }
    const qs = new URLSearchParams(filters).toString();
    return request(`/orders${qs ? `?${qs}` : ""}`, { requireAuth: true });
  },
  updateOrderStatus: async (id, status) => {
    if (MOCK.orders) {
      await delay();
      const orders = readMock("resto_orders", initialOrders).map((o) =>
        o.id === id ? { ...o, status } : o,
      );
      writeMock("resto_orders", orders);
      return orders.find((o) => o.id === id);
    }
    return request(`/orders/${id}/status`, {
      method: "PATCH",
      body: { status },
      requireAuth: true,
    });
  },
  saveOrders: async (orders) => {
    if (!MOCK.orders) {
      return orders;
    }
    await delay();
    writeMock("resto_orders", orders);
    return orders;
  },
  createOrder: async (orderData) => {
    if (MOCK.orders) {
      await delay();
      const orders = readMock("resto_orders", initialOrders);
      const newOrder = {
        id: "ORD-" + Date.now(),
        createdAt: new Date().toISOString(),
        status: "Pending",
        ...orderData,
      };
      writeMock("resto_orders", [newOrder, ...orders]);
      return newOrder;
    }
    return request("/orders", {
      method: "POST",
      body: orderData,
      requireAuth: true,
    });
  },

  // ================= KITCHEN =================
  getKitchenQueue: (status = "pending", limit = 50) =>
    request(`/kitchen/queue?status=${status}&limit=${limit}`, {
      requireAuth: true,
    }),
  getKitchenStats: () => request("/kitchen/stats", { requireAuth: true }),
  getKitchenIngredients: () =>
    request("/kitchen/ingredients", { requireAuth: true }),
  getKitchenStockAlerts: () =>
    request("/kitchen/stock-alerts", { requireAuth: true }),
  getKitchenPerformance: (days = 7) =>
    request(`/kitchen/performance?days=${days}`, { requireAuth: true }),
  startKitchenOrder: (orderId) =>
    request(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: { status: "preparing" },
      requireAuth: true,
    }),
  finishKitchenOrder: (orderId) =>
    request(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: { status: "ready" },
      requireAuth: true,
    }),
  updateKitchenItem: (orderId, itemId, body) =>
    request(`/orders/${orderId}/items/${itemId}`, {
      method: "PATCH",
      body,
      requireAuth: true,
    }),

  getMyVip: () => request("/vip/me", { requireAuth: true }),
};

apiService.getMenuCategories = apiService.getCategories;
apiService.toggleMenuItemAvailability = apiService.setMenuItemAvailability;
apiService.updateMenuItemAvailability = apiService.setMenuItemAvailability;
apiService.getTableList = apiService.getTables;
apiService.setTableStatus = apiService.updateTableStatus;

export const createOrder = apiService.createOrder;
export default apiService;