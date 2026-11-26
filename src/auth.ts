import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { authenticateUser } from "@/server/services/user.service";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  // Cookies are shared by every localhost port, so this demo cannot use Auth.js defaults.
  cookies: {
    sessionToken: { name: "jura-cache.session-token" },
    callbackUrl: { name: "jura-cache.callback-url" },
    csrfToken: { name: "jura-cache.csrf-token" },
    pkceCodeVerifier: { name: "jura-cache.pkce.code_verifier" },
    state: { name: "jura-cache.state" },
    nonce: { name: "jura-cache.nonce" },
    webauthnChallenge: { name: "jura-cache.challenge" },
  },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials) {
        const parsed = z
          .object({
            username: z.string().trim().min(1).max(100),
            password: z.string().min(1).max(200),
          })
          .safeParse(credentials);

        if (!parsed.success) return null;

        return authenticateUser(parsed.data.username, parsed.data.password);
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.sub = user.id;

      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;

      return session;
    },
  },
});
