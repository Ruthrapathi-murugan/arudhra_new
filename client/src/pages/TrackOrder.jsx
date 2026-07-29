import React, { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api.js";
import { Clock, CheckCircle2, ChevronLeft, MapPin, Phone, Truck } from "lucide-react";

export default function TrackOrder() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const mapRef = useRef(null);
  const scooterMarkerRef = useRef(null);

  const steps = [
    { label: "Pending", field: "createdAt" },
    { label: "Confirmed", field: "confirmedAt" },
    { label: "Packed", field: "packedAt" },
    { label: "Shipped", field: "shippedAt" },
    { label: "Out for Delivery", field: "outForDeliveryAt" },
    { label: "Delivered", field: "deliveredAt" }
  ];

  useEffect(() => {
    setLoading(true);
    api(`/orders/${id}`)
      .then(setOrder)
      .catch((err) => setError(err.message || "Failed to fetch order details"))
      .finally(() => setLoading(false));
  }, [id]);

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (!order || !window.L || mapRef.current) return;

    const showMap = ["Out for Delivery", "Delivered"].includes(order.status) || order.isOnTrip;
    if (!showMap) return;

    const L = window.L;
    const storeLatLng = [10.4534, 77.5195];
    const customerLatLng = [10.4610, 77.5100];
    const currentLatLng = [
      order.deliveryLocation?.lat || storeLatLng[0],
      order.deliveryLocation?.lng || storeLatLng[1]
    ];

    // Initialize Map on #live-map element
    const map = L.map("live-map", {
      center: currentLatLng,
      zoom: 15,
      zoomControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap"
    }).addTo(map);

    // Custom Emoji icons for a fun Swiggy/Zomato style
    const storeIcon = L.divIcon({
      html: `<div style="font-size: 26px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🏬</div>`,
      className: "store-map-icon",
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    const homeIcon = L.divIcon({
      html: `<div style="font-size: 26px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🏠</div>`,
      className: "home-map-icon",
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    const scooterIcon = L.divIcon({
      html: `<div style="font-size: 28px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); transform: scaleX(-1);">🛵</div>`,
      className: "scooter-map-icon",
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    L.marker(storeLatLng, { icon: storeIcon }).addTo(map).bindPopup("Aarudhra Smart Store");
    L.marker(customerLatLng, { icon: homeIcon }).addTo(map).bindPopup("Your Home");
    
    const scooterMarker = L.marker(currentLatLng, { icon: scooterIcon }).addTo(map).bindPopup("Ramesh Delivery");
    scooterMarkerRef.current = scooterMarker;

    L.polyline([storeLatLng, customerLatLng], {
      color: "var(--primary)",
      weight: 3,
      dashArray: "5, 10",
      opacity: 0.8
    }).addTo(map);
    
    mapRef.current = map;
    map.fitBounds([storeLatLng, customerLatLng], { padding: [40, 40] });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [order]);

  // Update scooter marker position dynamically
  useEffect(() => {
    if (scooterMarkerRef.current && order?.deliveryLocation) {
      const { lat, lng } = order.deliveryLocation;
      scooterMarkerRef.current.setLatLng([lat, lng]);
      
      if (order.status === "Out for Delivery" && mapRef.current) {
        mapRef.current.panTo([lat, lng]);
      }
    }
  }, [order?.deliveryLocation]);

  // Poll server for coordinates when order is Out for Delivery
  useEffect(() => {
    if (!order || order.status !== "Out for Delivery") return;

    const intervalId = setInterval(async () => {
      try {
        const data = await api(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error("Polling location error:", err);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(intervalId);
  }, [order?.status, id]);

  function getStepDate(stepLabel) {
    if (!order) return null;
    if (stepLabel === "Pending") return order.createdAt;
    
    const timeline = order.timeline || {};
    if (stepLabel === "Confirmed") return timeline.confirmedAt;
    if (stepLabel === "Packed") return timeline.packedAt;
    if (stepLabel === "Shipped") return timeline.shippedAt;
    if (stepLabel === "Out for Delivery") return timeline.outForDeliveryAt;
    if (stepLabel === "Delivered") return timeline.deliveredAt;
    return null;
  }

  function isStepCompleted(stepLabel) {
    if (!order) return false;
    const currentStatus = order.status;
    const statusSequence = ["Pending", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"];
    
    const currentIndex = statusSequence.indexOf(currentStatus);
    const stepIndex = statusSequence.indexOf(stepLabel);
    
    // If order is cancelled, highlight up to cancellation point
    if (currentStatus === "Cancelled") {
      return stepLabel === "Pending"; // only first step is completed
    }
    
    return stepIndex <= currentIndex && getStepDate(stepLabel) !== null;
  }

  if (loading) return <div className="page"><p className="notice">Loading order tracking timeline...</p></div>;
  if (error) return <div className="page"><p className="notice error">{error}</p></div>;
  if (!order) return <div className="page"><p className="notice">Order not found.</p></div>;

  return (
    <div className="page narrow">
      <Link to="/orders" className="back-link" style={{ marginBottom: "18px" }}>
        <ChevronLeft size={16} /> Back to My Orders
      </Link>

      <section className="detail-info" style={{ display: "grid", gap: "20px" }}>
        <div style={{ display: "flex", justifyBetween: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", borderBottom: "1px solid var(--border-color)", paddingBottom: "14px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", color: "white" }}>Order Tracking</h1>
            <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>Order ID: #{order._id.toUpperCase()}</span>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <span style={{ 
              background: order.status === "Cancelled" ? "rgba(244, 63, 94, 0.1)" : "rgba(16, 185, 129, 0.1)",
              color: order.status === "Cancelled" ? "var(--secondary)" : "#10b981",
              padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: 700 
            }}>
              Status: {order.status}
            </span>
            {order.expectedDeliveryDate && order.status !== "Delivered" && order.status !== "Cancelled" && (
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "6px" }}>
                Est. Delivery: {new Date(order.expectedDeliveryDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>

        {/* Visual Timeline Tracker */}
        <div style={{ padding: "10px 0", display: "grid", gap: "24px", position: "relative" }}>
          
          {/* Vertical line connector */}
          <div style={{ 
            position: "absolute", 
            left: "21px", 
            top: "20px", 
            bottom: "20px", 
            width: "3px", 
            background: "var(--border-color)", 
            zIndex: 1 
          }}></div>

          {order.status === "Cancelled" && (
            <div style={{ display: "flex", gap: "20px", alignItems: "center", position: "relative", zIndex: 2 }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "var(--secondary)", display: "grid", placeItems: "center", color: "white" }}>
                <Clock size={18} />
              </div>
              <div>
                <strong style={{ color: "var(--secondary)", fontSize: "16px" }}>Order Cancelled</strong>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  {order.timeline?.cancelledAt ? new Date(order.timeline.cancelledAt).toLocaleString() : new Date(order.updatedAt).toLocaleString()}
                </div>
              </div>
            </div>
          )}

          {steps.map((step) => {
            const completed = isStepCompleted(step.label);
            const stepDate = getStepDate(step.label);

            return (
              <div key={step.label} style={{ display: "flex", gap: "20px", alignItems: "center", position: "relative", zIndex: 2 }}>
                <div style={{ 
                  width: "42px", 
                  height: "42px", 
                  borderRadius: "50%", 
                  background: completed ? "var(--primary-gradient)" : "var(--bg-app)", 
                  border: completed ? "none" : "2px solid var(--border-color)",
                  display: "grid", 
                  placeItems: "center", 
                  color: completed ? "white" : "var(--text-muted)" 
                }}>
                  {completed ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                </div>
                <div>
                  <strong style={{ color: completed ? "white" : "var(--text-secondary)", fontSize: "15px" }}>
                    {step.label}
                  </strong>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                    {completed && stepDate ? new Date(stepDate).toLocaleString() : "Pending next steps"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Delivery Person Details */}
        {order.deliveryPerson && (
          <div style={{ 
            background: "rgba(255, 255, 255, 0.02)", 
            border: "1px solid var(--border-color)", 
            borderRadius: "var(--radius-md)", 
            padding: "16px",
            display: "grid",
            gap: "10px"
          }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: "6px", color: "white", margin: 0 }}>
              <Clock size={16} style={{ color: "var(--primary)" }} /> Delivery Agent Assigned
            </h3>
            <div style={{ fontSize: "14px", color: "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <strong>{order.deliveryPerson.name}</strong>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
                  Status: {order.status === "Delivered" ? "Delivered your order" : order.status === "Out for Delivery" ? "Out for your delivery" : "Assigned for delivery"}
                </div>
              </div>
              {order.deliveryPerson.phone && (
                <a 
                  href={`tel:${order.deliveryPerson.phone}`} 
                  style={{ 
                    background: "var(--primary-gradient)", 
                    color: "white", 
                    padding: "8px 16px", 
                    borderRadius: "20px", 
                    textDecoration: "none", 
                    fontWeight: 600,
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  <Phone size={14} /> Call Agent
                </a>
              )}
            </div>
          </div>
        )}

        {/* Live Tracking Map */}
        {(order.status === "Out for Delivery" || order.status === "Delivered") && (
          <div className="live-map-container">
            <div className="live-map-header">
              <h3>
                <Truck size={16} style={{ color: "var(--primary)" }} /> Live Delivery Route
              </h3>
              {order.status === "Out for Delivery" && (
                <span className="live-tracking-badge">LIVE TRACKING</span>
              )}
            </div>
            <div id="live-map"></div>
          </div>
        )}

        <hr style={{ border: 0, borderTop: "1px solid var(--border-color)" }} />

        {/* Shipping address summary */}
        <div style={{ display: "grid", gap: "8px" }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: "6px", color: "white", margin: 0 }}><MapPin size={16} /> Shipping Destination</h3>
          <div style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
            <div><strong>{order.shippingAddress.fullName}</strong></div>
            <div>{order.shippingAddress.address}</div>
            <div>{order.shippingAddress.city} - {order.shippingAddress.pincode}</div>
            <div>Phone: {order.shippingAddress.phone}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
