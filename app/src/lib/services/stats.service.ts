import "server-only";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import {
  getLastWeekRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
} from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";
import type { OrderDTO, ProductDTO } from "@/types";

export const LOW_STOCK_THRESHOLD = 5;

export interface AdminDashboardStats {
  orders: {
    totalOrders: number;
    pendingOrders: number;
    confirmedShippedOrders: number;
    deliveredOrders: number;
    cancelledRejectedOrders: number;
    pendingReturnRequests: number;
  };
  catalog: {
    totalProducts: number;
    totalCustomers: number;
    lowStockProducts: number;
  };
  revenue: {
    todayRevenue: number;
    yesterdayRevenue: number;
    thisWeekRevenue: number;
    lastWeekRevenue: number;
  };
  recentOrders: OrderDTO[];
  lowStockItems: ProductDTO[];
}

export async function getAdminStats(): Promise<AdminDashboardStats> {
  await connectDB();

  const now = new Date();
  const today = getTodayRange(now);
  const yesterday = getYesterdayRange(now);
  const thisWeek = getThisWeekRange(now);
  const lastWeek = getLastWeekRange(now);

  const [
    orderCountsAgg,
    revenueAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    lowStockCount,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ["$status", "PENDING"] }, 1, 0] },
          },
          confirmedShippedOrders: {
            $sum: { $cond: [{ $in: ["$status", ["CONFIRMED", "SHIPPED"]] }, 1, 0] },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ["$status", "DELIVERED"] }, 1, 0] },
          },
          cancelledRejectedOrders: {
            $sum: { $cond: [{ $in: ["$status", ["CANCELLED", "REJECTED"]] }, 1, 0] },
          },
          pendingReturnRequests: {
            $sum: { $cond: [{ $eq: ["$status", "RETURN_REQUESTED"] }, 1, 0] },
          },
        },
      },
    ]),
    RevenueEntry.aggregate([
      {
        $group: {
          _id: null,
          todayRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$occurredAt", today.start] },
                    { $lte: ["$occurredAt", today.end] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          yesterdayRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$occurredAt", yesterday.start] },
                    { $lte: ["$occurredAt", yesterday.end] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeekRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$occurredAt", thisWeek.start] },
                    { $lte: ["$occurredAt", thisWeek.end] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          lastWeekRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$occurredAt", lastWeek.start] },
                    { $lte: ["$occurredAt", lastWeek.end] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]),
    Product.countDocuments({ isDeleted: { $ne: true } }),
    User.countDocuments({ role: "USER" }),
    Product.find({
      isDeleted: { $ne: true },
      isActive: true,
      stock: { $lte: LOW_STOCK_THRESHOLD },
    })
      .sort({ stock: 1 })
      .limit(5)
      .lean(),
    Product.countDocuments({
      isDeleted: { $ne: true },
      isActive: true,
      stock: { $lte: LOW_STOCK_THRESHOLD },
    }),
    Order.find({}).sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const orderSummary = orderCountsAgg[0] || {};
  const revSummary = revenueAgg[0] || {};

  return {
    orders: {
      totalOrders: Number(orderSummary.totalOrders || 0),
      pendingOrders: Number(orderSummary.pendingOrders || 0),
      confirmedShippedOrders: Number(orderSummary.confirmedShippedOrders || 0),
      deliveredOrders: Number(orderSummary.deliveredOrders || 0),
      cancelledRejectedOrders: Number(orderSummary.cancelledRejectedOrders || 0),
      pendingReturnRequests: Number(orderSummary.pendingReturnRequests || 0),
    },
    catalog: {
      totalProducts,
      totalCustomers,
      lowStockProducts: lowStockCount,
    },
    revenue: {
      todayRevenue: Number((revSummary.todayRevenue || 0).toFixed(2)),
      yesterdayRevenue: Number((revSummary.yesterdayRevenue || 0).toFixed(2)),
      thisWeekRevenue: Number((revSummary.thisWeekRevenue || 0).toFixed(2)),
      lastWeekRevenue: Number((revSummary.lastWeekRevenue || 0).toFixed(2)),
    },
    recentOrders: recentOrderDocs.map(serializeOrder),
    lowStockItems: lowStockDocs.map(serializeProduct),
  };
}
