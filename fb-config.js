// Firebase settings for this app (Firebase console > Project settings > Your apps > peds-cart).
// These values are not secret: access is controlled by the sign-in and the Firestore rules.
window.FB_CONFIG = {
  apiKey: "AIzaSyCNB9tZx_yskSbG_Nm25V4NpSjjEaC1xmA",
  authDomain: "peds---crash--cart.firebaseapp.com",
  projectId: "peds---crash--cart",
  appId: "1:853389986022:web:419fada733b6468d899327",
  // AI ECG reading (adult app): the server function deployed from functions/ (see scripts/setup-ecg-ai.sh).
  ecgUrl: "https://europe-west1-peds---crash--cart.cloudfunctions.net/ecgRead"
};
