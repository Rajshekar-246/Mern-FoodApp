import { Orders } from "@/types/orderType";
import { MenuItem, RestaurantState } from "@/types/restaurantType";
import axios from "@/lib/axios";
import { toast } from "sonner";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const API_END_POINT = "/api/v1/restaurant";
axios.defaults.withCredentials = true;

// --- type for safety
type SearchResult = { success: boolean; data: any[] };

export const useRestaurantStore = create<RestaurantState>()(
  persist(
    (set, get) => ({
      loading: false,
      restaurant: null,
      // ✅ Always starts as an object with array (NEVER null)
      searchedRestaurant: { success: true, data: [] } as SearchResult,
      appliedFilter: [],
      singleRestaurant: null,
      restaurantOrder: [],

      // --- CREATE
      createRestaurant: async (formData: FormData) => {
        try {
          set({ loading: true });
          const response = await axios.post(`${API_END_POINT}/`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          if (response.data.success) {
            toast.success(response.data.message);
          } else {
            toast.error(response.data.message || "Failed to add restaurant.");
          }
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "Server error");
        } finally {
          set({ loading: false });
        }
      },

      // --- GET
      getRestaurant: async () => {
        try {
          set({ loading: true });
          const response = await axios.get(`${API_END_POINT}/`);
          if (response.data.success) {
            set({ restaurant: response.data.restaurant });
          } else {
            set({ restaurant: null });
          }
        } catch (error: any) {
          if (error.response?.status === 404) set({ restaurant: null });
        } finally {
          set({ loading: false });
        }
      },

      // --- UPDATE
      updateRestaurant: async (formData: FormData) => {
        try {
          set({ loading: true });
          const response = await axios.put(`${API_END_POINT}/`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          if (response.data.success) {
            toast.success(response.data.message);
          } else {
            toast.error(response.data.message || "Failed to update restaurant.");
          }
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "Server error");
        } finally {
          set({ loading: false });
        }
      },

      // --- SEARCH (main fix here)
      searchRestaurant: async (
        searchText: string,
        searchQuery: string,
        selectedCuisines: any
      ) => {
        try {
          set({ loading: true });

          const params = new URLSearchParams();
          params.set("searchQuery", searchQuery);
          params.set(
            "selectedCuisines",
            Array.isArray(selectedCuisines)
              ? selectedCuisines.join(",")
              : ""
          );

          const response = await axios.get(
            `${API_END_POINT}/search/${searchText}?${params.toString()}`
          );

          // --- Main safety: always give correct shape
          const data =
            Array.isArray(response.data?.data) ? response.data.data : [];
          set({
            searchedRestaurant: {
              success: !!response.data?.success,
              data,
            },
          });
        } catch (error) {
          set({
            searchedRestaurant: {
              success: false,
              data: [],
            },
          });
          toast.error("Search failed or no results.");
        } finally {
          set({ loading: false });
        }
      },

      // --- ADD MENU (local)
      addMenuToRestaurant: (menu: MenuItem) => {
        set((state: any) => ({
          restaurant: state.restaurant
            ? { ...state.restaurant, menus: [...state.restaurant.menus, menu] }
            : null,
        }));
      },

      // --- UPDATE MENU (local)
      updateMenuToRestaurant: (updatedMenu: MenuItem) => {
        set((state: any) => {
          if (state.restaurant) {
            const updatedMenuList = state.restaurant.menus.map((menu: any) =>
              menu._id === updatedMenu._id ? updatedMenu : menu
            );
            return {
              restaurant: {
                ...state.restaurant,
                menus: updatedMenuList,
              },
            };
          }
          return state;
        });
      },

      // --- FILTERS
      setAppliedFilter: (value: string) => {
        set((state) => {
          const isAlreadyApplied = state.appliedFilter.includes(value);
          const updatedFilter = isAlreadyApplied
            ? state.appliedFilter.filter((item) => item !== value)
            : [...state.appliedFilter, value];
          return { appliedFilter: updatedFilter };
        });
      },
      resetAppliedFilter: () => {
        set({ appliedFilter: [] });
      },

      // --- SINGLE RESTAURANT
      getSingleRestaurant: async (restaurantId: string) => {
        try {
          const response = await axios.get(`${API_END_POINT}/${restaurantId}`);
          if (response.data.success) {
            set({ singleRestaurant: response.data.restaurant });
          }
        } catch (error) {}
      },

      // --- ORDERS
      getRestaurantOrders: async () => {
        try {
          const response = await axios.get(`${API_END_POINT}/order`);
          if (response.data.success) {
            set({ restaurantOrder: response.data.orders });
          }
        } catch (error) {
          console.log(error);
        }
      },

      updateRestaurantOrder: async (orderId: string, status: string) => {
        try {
          const response = await axios.put(
            `${API_END_POINT}/order/${orderId}/status`,
            { status },
            {
              headers: { "Content-Type": "application/json" },
            }
          );
          if (response.data.success) {
            const updatedOrder = get().restaurantOrder.map((order: Orders) => {
              return order._id === orderId
                ? { ...order, status: response.data.status }
                : order;
            });
            set({ restaurantOrder: updatedOrder });
            toast.success(response.data.message);
          }
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "Failed to update order");
        }
      },
    }),
    {
      name: "restaurant-name",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
