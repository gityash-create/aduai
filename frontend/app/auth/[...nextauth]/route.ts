import NextAuth, { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import axios from 'axios';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    // After Google sign-in: upsert user in our DB and get a JWT back
    async signIn({ user }) {
      try {
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/google`,
          { name: user.name, email: user.email, image: user.image }
        );
        (user as any).backendToken = res.data.token;
        (user as any).role = res.data.user.role;
        (user as any).dbId = res.data.user.id;
      } catch {
        // Non-fatal: app still works, just without backend JWT
      }
      return true;
    },

    // Persist backend token and role into the JWT cookie
    async jwt({ token, user }) {
      if (user) {
        token.backendToken = (user as any).backendToken;
        token.role = (user as any).role;
        token.dbId = (user as any).dbId;
      }
      return token;
    },

    // Expose token and role to the client session
    async session({ session, token }) {
      (session as any).backendToken = token.backendToken;
      (session as any).role = token.role;
      (session.user as any).id = token.dbId;
      return session;
    },
  },

  pages: {
    signIn: '/auth/login',
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
