import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private firebaseApp: admin.app.App;

  onModuleInit() {
    if (!this.firebaseApp) {
      try {
        // Check if Firebase is already initialized
        this.firebaseApp = admin.app();
      } catch (error) {
        // If not initialized, create new app
        // Option 1: Using service account JSON file path (if provided)
        if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
          const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
          this.firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
          });
        }
        // Option 2: Using environment variables
        else if (
          process.env.FIREBASE_PROJECT_ID &&
          process.env.FIREBASE_PRIVATE_KEY &&
          process.env.FIREBASE_CLIENT_EMAIL
        ) {
          const firebaseConfig = {
            projectId: process.env.FIREBASE_PROJECT_ID,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          };
          this.firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(firebaseConfig as admin.ServiceAccount),
          });
        }
        // Option 3: Use Application Default Credentials
        // Make sure you have set GOOGLE_APPLICATION_CREDENTIALS environment variable
        // or run: gcloud auth application-default login
        else {
          this.firebaseApp = admin.initializeApp();
        }
      }
    }
  }

  getAuth(): admin.auth.Auth {
    return admin.auth();
  }

  getApp(): admin.app.App {
    return this.firebaseApp;
  }
}
