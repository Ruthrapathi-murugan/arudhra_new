const activeSimulations = {};

const routeCoordinates = [
  [10.4534, 77.5195], // Store (Aarudhra Smart Store)
  [10.4542, 77.5180],
  [10.4550, 77.5165],
  [10.4558, 77.5150],
  [10.4566, 77.5135],
  [10.4574, 77.5120],
  [10.4582, 77.5105],
  [10.4590, 77.5098],
  [10.4600, 77.5095],
  [10.4610, 77.5100]  // Customer Home
];

export async function startDeliverySimulation(orderId) {
  const key = orderId.toString();
  if (activeSimulations[key]) return;

  let stepIndex = 0;
  
  // Set initial location
  try {
    const Order = (await import("../models/Order.js")).default;
    const order = await Order.findById(orderId);
    if (order) {
      order.deliveryLocation = { 
        lat: routeCoordinates[0][0], 
        lng: routeCoordinates[0][1] 
      };
      order.isOnTrip = true;
      await order.save();
    }
  } catch (err) {
    console.error("Initial simulation set error:", err);
  }

  const intervalId = setInterval(async () => {
    try {
      const Order = (await import("../models/Order.js")).default;
      const order = await Order.findById(orderId);
      
      if (!order || order.status !== "Out for Delivery") {
        clearInterval(intervalId);
        delete activeSimulations[key];
        return;
      }

      stepIndex++;
      if (stepIndex >= routeCoordinates.length) {
        clearInterval(intervalId);
        delete activeSimulations[key];
        return;
      }

      const [lat, lng] = routeCoordinates[stepIndex];
      order.deliveryLocation = { lat, lng };
      await order.save();

      // If reached destination, end simulation
      if (stepIndex === routeCoordinates.length - 1) {
        clearInterval(intervalId);
        delete activeSimulations[key];
      }
    } catch (err) {
      console.error(`Simulation error for order ${orderId}:`, err);
      clearInterval(intervalId);
      delete activeSimulations[key];
    }
  }, 4000); // Update every 4 seconds

  activeSimulations[key] = intervalId;
}
