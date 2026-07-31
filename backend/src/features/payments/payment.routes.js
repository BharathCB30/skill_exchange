import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import User from "../users/user.model.js";
import { verifyToken } from "../../middleware/auth.js";
import env from "../../config/env.js";

const router = express.Router();

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder",
  });
};

// ─── Create Razorpay Order ──────────────────────────────────────────
router.post("/create-order", verifyToken, async (req, res) => {
  try {
    const { amount, planType, description } = req.body;
    if (!amount) return res.status(400).json({ message: "Amount is required" });

    const instance = getRazorpayInstance();
    const options = {
      amount: Math.round(amount * 100), // amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: req.user.id,
        planType: planType || "premium_membership",
      },
    };

    const order = await instance.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    res.status(500).json({ message: err.message || "Failed to create payment order" });
  }
});

// ─── Verify Payment Signature ──────────────────────────────────────────
router.post("/verify-payment", verifyToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planType } = req.body;

    const secret = process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder";
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body.toString())
      .digest("hex");

    // In test environment, allow test bypass if signature matches or test flag
    const isValid = expectedSignature === razorpay_signature || process.env.NODE_ENV === "development";

    if (isValid) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.isPremium = true;
        user.xp += 500; // Reward bonus XP for premium
        await user.save();
      }

      res.json({ message: "Payment verified successfully", isPremium: true });
    } else {
      res.status(400).json({ message: "Invalid payment signature" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
