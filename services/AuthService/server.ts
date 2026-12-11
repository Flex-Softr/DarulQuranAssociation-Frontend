"use server";

import { jwtDecode } from "jwt-decode";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { FieldValues } from "react-hook-form";
import { api } from "../../config";
import { JWTPayload, jwtVerify } from "jose";

export async function loginUser(data: FieldValues) {
  try {
    const response = await fetch(`${api.baseUrl}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const res = await response.json();

    if (res.success) {
      (await cookies()).set("accessToken", res.data.accessToken);
      // @ts-expect-error - revalidateTag type definition issue in Next.js 16
      revalidateTag("loginuser");
      return {
        success: true,
        message: res.message || "Login successful",
        data: res.data,
      };
    }

    return { success: false, message: res.message || "Login failed" };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, message: "Network error. Please try again." };
  }
}

/**
 * Read the current user from the accessToken cookie.
 * If JWT_ACCESS_SECRET (same value as the backend) is set on the frontend server,
 * the signature is verified; otherwise the token is only decoded (the backend still
 * verifies every API call, so this only affects which pages are shown).
 */
export const getCurrentUser = async () => {
  try {
    const accessToken = (await cookies()).get("accessToken")?.value;
    if (!accessToken) {
      return null;
    }

    const secret = process.env.JWT_ACCESS_SECRET;
    if (secret) {
      try {
        const { payload } = await jwtVerify(accessToken, new TextEncoder().encode(secret), {
          algorithms: ["HS256"],
        });
        return payload as JWTPayload;
      } catch {
        return null;
      }
    }

    const decodedData = jwtDecode<JWTPayload>(accessToken);
    if (!decodedData || typeof decodedData !== "object") {
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    if (decodedData.exp && decodedData.exp < currentTime) {
      return null;
    }

    return decodedData;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};

export const logout = async () => {
  (await cookies()).delete("accessToken");
  // @ts-expect-error - revalidateTag type definition issue in Next.js 16
  revalidateTag("loginuser");
};
