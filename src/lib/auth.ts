import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import { compare } from 'bcryptjs';
import { adminDb } from '@/lib/firebase-admin';
import { FirestoreAdapter } from '@auth/firebase-adapter';
import { authConfig } from '@/lib/auth.config';

import { OrgRole } from '@/types/models';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: FirestoreAdapter(adminDb),
  session: { strategy: 'jwt' },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        // Recherche de l'utilisateur dans Firestore
        const userSnapshot = await adminDb.collection('users')
          .where('email', '==', email)
          .limit(1)
          .get();

        if (userSnapshot.empty) {
          return null;
        }

        const userDoc = userSnapshot.docs[0];
        const user = { id: userDoc.id, ...userDoc.data() } as any;

        if (!user || !user.hashedPassword) {
          return null;
        }

        const isPasswordValid = await compare(password, user.hashedPassword);
        if (!isPasswordValid) {
          return null;
        }

        // Recherche de l'organisation (premier membre trouvé)
        const memberSnapshot = await adminDb.collection('organization_members')
          .where('userId', '==', user.id)
          .limit(1)
          .get();

        let membership = null;
        let organization = null;

        if (!memberSnapshot.empty) {
          membership = memberSnapshot.docs[0].data();
          const orgDoc = await adminDb.collection('organizations')
            .doc(membership.organizationId)
            .get();
          if (orgDoc.exists) {
            organization = orgDoc.data();
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: membership?.role ?? null,
          organizationId: membership?.organizationId ?? null,
          organizationName: organization?.name ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role ?? null;
        token.organizationId = (user as any).organizationId ?? null;
        token.organizationName = (user as any).organizationName ?? null;
      }

      // Lors d'une connexion Google, charger les infos d'organisation
      if (account?.provider === 'google' && user) {
        const memberSnapshot = await adminDb.collection('organization_members')
          .where('userId', '==', user.id)
          .limit(1)
          .get();

        if (!memberSnapshot.empty) {
          const membership = memberSnapshot.docs[0].data();
          token.organizationId = membership.organizationId;
          token.role = membership.role;

          const orgDoc = await adminDb.collection('organizations')
            .doc(membership.organizationId)
            .get();
          if (orgDoc.exists) {
            token.organizationName = orgDoc.data()?.name ?? null;
          }
        }
      }

      if (trigger === 'update' && session) {
        token.organizationId = session.organizationId;
        token.organizationName = session.organizationName;
        token.role = session.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as OrgRole | null;
        session.user.organizationId = token.organizationId as string | null;
        session.user.organizationName = token.organizationName as string | null;
      }
      return session;
    },
  },
});
