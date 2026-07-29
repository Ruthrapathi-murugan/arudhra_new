import express from "express";
import { 
  allOrders, 
  createOrder, 
  myOrders, 
  updateOrderStatus, 
  getOrderById,
  getDeliveryPersons,
  assignDeliveryPerson,
  getMyAssignedOrders,
  updateOrderDeliveryStatus
} from "../controllers/orderController.js";
import { adminOnly, protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/mine", protect, myOrders);
router.get("/delivery-persons", protect, adminOnly, getDeliveryPersons);
router.get("/delivery/orders", protect, getMyAssignedOrders);
router.get("/", protect, adminOnly, allOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);
router.put("/:id/assign-delivery", protect, adminOnly, assignDeliveryPerson);
router.put("/:id/delivery-status", protect, updateOrderDeliveryStatus);

export default router;
