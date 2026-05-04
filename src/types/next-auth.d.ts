import { OrgRole } from '@prisma/client';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string | null;
      image: string | null;
      role: OrgRole | null;
      organizationId: string | null;
      organizationName: string | null;
    };
  }

  interface User {
    role?: OrgRole | null;
    organizationId?: string | null;
    organizationName?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: OrgRole | null;
    organizationId: string | null;
    organizationName: string | null;
  }
}
