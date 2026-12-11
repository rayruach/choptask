import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM || "ChopTask <onboarding@resend.dev>";
const APP = process.env.APP_URL || "http://localhost:3000";

async function send(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === "paste_your_resend_key_here") {
    console.log(`[EMAIL SKIPPED - no key] To: ${to} | Subject: ${subject}`);
    return;
  }
  await resend.emails.send({ from: FROM, to, subject, html });
}

export async function sendProofReceived(to: string, taskTitle: string) {
  await send(to, "We got your proof - ChopTask", `
    <p>Hi,</p>
    <p>We received your proof for <b>${taskTitle}</b>. The sponsor is checking it now.</p>
    <p>Once it is approved, your reward will be waiting in your account.</p>
    <p>- ChopTask</p>
  `);
}

export async function sendProofApproved(to: string, taskTitle: string, rewardValue: number) {
  await send(to, "Your reward is ready - ChopTask", `
    <p>Hi,</p>
    <p>Your proof for <b>${taskTitle}</b> was approved. Your ₦${rewardValue.toLocaleString("en-NG")} reward is in your account.</p>
    <p><a href="${APP}/dashboard">Go to my account</a> to get your meal ticket or cash out.</p>
    <p>- ChopTask</p>
  `);
}

export async function sendProofRejected(to: string, taskTitle: string) {
  await send(to, "Proof not accepted - ChopTask", `
    <p>Hi,</p>
    <p>Your proof for <b>${taskTitle}</b> was not accepted. The sponsor could not verify it.</p>
    <p>Browse other tasks and try again: <a href="${APP}/#tasks">${APP}/#tasks</a></p>
    <p>- ChopTask</p>
  `);
}

export async function sendNewProofAlert(to: string, taskTitle: string, doerName: string) {
  await send(to, `New proof to review - ${taskTitle}`, `
    <p>Hi,</p>
    <p><b>${doerName}</b> submitted proof for your task <b>${taskTitle}</b>.</p>
    <p><a href="${APP}/dashboard">Go to your dashboard</a> to approve or reject it.</p>
    <p>- ChopTask</p>
  `);
}

export async function sendTaskLive(to: string, taskTitle: string) {
  await send(to, "Your task is now live - ChopTask", `
    <p>Hi,</p>
    <p>Your task <b>${taskTitle}</b> has been reviewed and is now live. People can start doing it right away.</p>
    <p><a href="${APP}/dashboard">Go to your dashboard</a> to track progress.</p>
    <p>- ChopTask</p>
  `);
}

export async function sendPaymentConfirmed(to: string, taskTitle: string, amountNaira: number) {
  await send(to, "Payment confirmed - ChopTask", `
    <p>Hi,</p>
    <p>We received your payment of ₦${amountNaira.toLocaleString("en-NG")} for <b>${taskTitle}</b>.</p>
    <p>Your task is now being reviewed and will go live shortly.</p>
    <p><a href="${APP}/dashboard">Go to your dashboard</a></p>
    <p>- ChopTask</p>
  `);
}

export async function sendPasswordReset(to: string, token: string) {
  const link = `${APP}/reset-password?token=${token}`;
  await send(to, "Reset your password - ChopTask", `
    <p>Hi,</p>
    <p>Someone requested a password reset for your ChopTask account.</p>
    <p><a href="${link}">Click here to reset your password</a></p>
    <p>This link expires in 1 hour. If you did not request this, ignore this email.</p>
    <p>- ChopTask</p>
  `);
}

export async function sendCashPayout(to: string, amountNaira: number, bankLabel: string) {
  await send(to, "Cash payout sent - ChopTask", `
    <p>Hi,</p>
    <p>We have sent <b>₦${amountNaira.toLocaleString("en-NG")}</b> to ${bankLabel}.</p>
    <p>It should arrive within a few minutes. If it doesn't, contact us at choptask@gmail.com.</p>
    <p>- ChopTask</p>
  `);
}
