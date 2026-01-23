import { cookies } from "next/headers";

export interface AdminSession {
  adminId: string;
  email: string;
  type: "admin";
}

export interface CustomerSession {
  customerId: string;
  email: string;
  type: "customer";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin-session")?.value;

    if (!sessionToken) {
      return null;
    }

    const sessionData = JSON.parse(
      Buffer.from(sessionToken, "base64").toString("utf-8")
    );

    if (sessionData.type === "admin") {
      return sessionData;
    }

    return null;
  } catch (error) {
    console.error("Error getting admin session:", error);
    return null;
  }
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("customer-session")?.value;

    if (!sessionToken) {
      return null;
    }

    const sessionData = JSON.parse(
      Buffer.from(sessionToken, "base64").toString("utf-8")
    );

    if (sessionData.type === "customer") {
      return sessionData;
    }

    return null;
  } catch (error) {
    console.error("Error getting customer session:", error);
    return null;
  }
}

export async function getCurrentSession(): Promise<AdminSession | CustomerSession | null> {
  const adminSession = await getAdminSession();
  if (adminSession) return adminSession;

  const customerSession = await getCustomerSession();
  if (customerSession) return customerSession;

  return null;
}
