import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Use true for port 465, false for port 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", 
    }),
    trustedOrigins: [process.env.APP_URL!],
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "USER",
                required: false
            },
            phone: {
                type: "string",
                required: false
            },
            status: {
                type: "string",
                defaultValue: "ACTIVE",
                required: false
            }
        }
    },
     emailAndPassword: { 
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: true
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
      sendVerificationEmail: async ( { user, url, token }, request) => {
     try {
         const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`
       const info = await transporter.sendMail({
    from: '"nurani" <nurani@gmail.com>',
    to: user.email,
    subject: "please verify your email address",
    html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Email Verification</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f4f6f8;
        font-family: Arial, Helvetica, sans-serif;
      }
      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }
      .header {
        background-color: #2563eb;
        color: #ffffff;
        padding: 24px;
        text-align: center;
      }
      .content {
        padding: 32px;
        color: #333333;
        line-height: 1.6;
      }
      .button {
        display: inline-block;
        margin: 24px 0;
        padding: 14px 28px;
        background-color: #2563eb;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 6px;
        font-weight: bold;
      }
      .footer {
        padding: 20px;
        text-align: center;
        font-size: 13px;
        color: #777777;
        background-color: #f9fafb;
      }
      .link {
        word-break: break-all;
        color: #2563eb;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Email Verification</h1>
      </div>

      <div class="content">
        <p>Hello <strong>${user.name}</strong>,</p>

        <p>
          Thank you for creating an account. Please verify your email address by
          clicking the button below.
        </p>

        <p style="text-align: center">
          <a href="${verificationUrl}" class="button">
            Verify Email
          </a>
        </p>

        <p>
          If the button doesn’t work, copy and paste the following link into your
          browser:
        </p>

        <p class="link">${url}</p>

        <p>
          This link will expire soon. If you did not create this account, you can
          safely ignore this email.
        </p>

        <p>Thanks,<br />Prisma Blog App Team</p>
      </div>

      <div class="footer">
        © 2026 Prisma Blog App. All rights reserved.
      </div>
    </div>
  </body>
</html>
`, 
  });

  console.log("Message sent:", info.messageId);
     } catch (error) {
        console.error("Error sending verification email:", error);
        throw new Error("Failed to send verification email");
     }
    },
  },

    socialProviders: {
        google: { 
          prompt: "select_account consent",
          accessType: "offline",
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },

});