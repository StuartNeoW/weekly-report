import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: { scope: "read:user public_repo" },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Persist GitHub access token so we can call the GitHub API
      if (account?.access_token) {
        token.githubAccessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.githubAccessToken = token.githubAccessToken as string;
      return session;
    },
  },
});
