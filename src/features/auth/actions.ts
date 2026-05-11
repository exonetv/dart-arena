'use server';

import { signIn } from '@/lib/auth';
import { adminDb } from '@/lib/firebase-admin';
import { hash } from 'bcryptjs';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe trop court'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Nom trop court'),
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Minimum 6 caractères'),
});

export async function loginAction(_prevState: any, formData: FormData) {
  const raw = { email: formData.get('email'), password: formData.get('password') };
  const parsed = loginSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const result = await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    
    if (!result) {
      return { error: 'Email ou mot de passe incorrect' };
    }
  } catch (error: any) {
    if (error?.digest?.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Erreur login:', error);
    return { error: 'Email ou mot de passe incorrect' };
  }

  redirect('/dashboard');
}

export async function registerAction(_prevState: any, formData: FormData) {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  let existingSnapshot;
  try {
    existingSnapshot = await adminDb.collection('users')
      .where('email', '==', parsed.data.email)
      .limit(1)
      .get();
  } catch (error: any) {
    console.error('Erreur vérification utilisateur:', error);
    return { error: `Erreur de connexion à la base de données: ${error.message || 'inconnue'}` };
  }

  if (!existingSnapshot.empty) {
    return { error: 'Un compte existe déjà avec cet email' };
  }

  const hashedPassword = await hash(parsed.data.password, 12);
  
  try {
    await adminDb.collection('users').add({
      name: parsed.data.name,
      email: parsed.data.email,
      hashedPassword,
      emailVerified: null,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Erreur création utilisateur:', error);
    return { error: 'Erreur lors de la création du compte' };
  }

  try {
    await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error: any) {
    // Ne pas attraper les erreurs de redirection NextJS
    if (error?.digest?.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    return { error: 'Compte créé mais connexion échouée. Reconnectez-vous.' };
  }

  redirect('/dashboard');
}

