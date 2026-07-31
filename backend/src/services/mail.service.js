import env from "../config/env.js";
import nodemailer from "nodemailer";

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASSWORD,
      },
    });
  }
  return transporter;
};

export const sendMail = async ({ to, subject, text, html }) => {
  try {
    const info = await getTransporter().sendMail({
      from: `"SkillSwap" <${env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error.message);
    throw error;
  }
};

// Generate 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
export const sendOTPEmail = async (to, otp, purpose = "verification") => {
  const subject = purpose === "verification"
    ? "SkillSwap — Verify Your Email"
    : "SkillSwap — Reset Your Password";

  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px; background: #fafbfc;">
      <div style="background: white; border-radius: 16px; padding: 40px 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.08);">
        <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 800; background: linear-gradient(135deg, #6366f1, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
          SkillSwap
        </h1>
        <p style="color: #64748b; font-size: 14px; margin: 0 0 32px;">
          ${purpose === "verification" ? "Verify your email address" : "Reset your password"}
        </p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          Use the code below to ${purpose === "verification" ? "verify your email" : "reset your password"}. This code expires in <strong>10 minutes</strong>.
        </p>
        <div style="background: #f1f5f9; border-radius: 12px; padding: 20px; text-align: center; margin: 0 0 24px;">
          <span style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #1e293b;">${otp}</span>
        </div>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  return sendMail({ to, subject, html });
};

export default sendMail;
