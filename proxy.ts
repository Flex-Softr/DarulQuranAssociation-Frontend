import { getCurrentUser } from "./services/AuthService/server";
import { NextRequest, NextResponse } from "next/server";

// Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/login",
  "/about",
  "/contact",
  "/blog",
  "/events",
  "/courses",
  "/api",
  "/payment",
  "/donation",
];

// Dashboard sections only admins may open (their backend APIs are admin-only)
const adminOnlyDashboardRoutes = [
  "/dashboard/users",
  "/dashboard/admin-users",
  "/dashboard/donations",
  "/dashboard/payment-gateways",
  "/dashboard/members",
  "/dashboard/volunteers",
];

// Protected routes that require authentication
const protectedRoutes = [
  "/admin",
  "/user",
  "/dashboard",
  "/profile",
  "/settings",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes (exact match or starts with the route followed by /)
  const isPublicRoute = publicRoutes.some(route => {
    if (pathname === route) return true;
    if (route === '/') return false; // Handle root separately
    return pathname.startsWith(`${route}/`);
  });
  
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Check if it's a protected route
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      // Redirect to login with the original path
      return NextResponse.redirect(
        new URL(
          `/login?redirectPath=${encodeURIComponent(pathname)}`,
          request.url
        )
      );
    }

    // Role-based access control
    const role = (user as any).role;

    // Admin-only area
    if (pathname.startsWith('/admin')) {
      if (role !== 'admin') {
        return NextResponse.redirect(new URL('/profile', request.url));
      }
    }

    // Dashboard allows admin or editor
    if (pathname.startsWith('/dashboard')) {
      if (role !== 'admin' && role !== 'editor') {
        return NextResponse.redirect(new URL('/profile', request.url));
      }
      // Sections whose API is admin-only
      if (role !== 'admin' && adminOnlyDashboardRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // User is authenticated, allow access
    return NextResponse.next();
  } catch (error) {
    console.error("Middleware error:", error);
    return NextResponse.redirect(
      new URL(
        `/login?redirectPath=${encodeURIComponent(pathname)}`,
        request.url
      )
    );
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
};
