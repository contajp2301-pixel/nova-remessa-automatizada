import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/** Evita tratar o objeto de erro do Auth.js ({ message }) como sessão válida. */
function hasSessionUser(authValue: unknown): boolean {
  return (
    !!authValue &&
    typeof authValue === "object" &&
    "user" in authValue &&
    (authValue as { user?: unknown }).user != null
  );
}

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const loggedIn = hasSessionUser(req.auth);

  if (pathname.startsWith("/api/auth")) {
    return;
  }

  if (pathname === "/login") {
    if (loggedIn) {
      return Response.redirect(new URL("/", nextUrl));
    }
    return;
  }

  if (!loggedIn) {
    const login = new URL("/login", nextUrl.origin);
    login.searchParams.set("callbackUrl", pathname + nextUrl.search);
    return Response.redirect(login);
  }
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
