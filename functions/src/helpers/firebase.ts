import { initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

export const storage = getStorage(initializeApp());
