// init-firestore.js
// Script pour initialiser Firestore avec les données de base

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// Initialiser Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Catégories prédéfinies
const CATEGORIES = [
  { id: "alimentation", name: "Alimentation", icon: "🍽️", color: "#4CAF50" },
  { id: "transport", name: "Transport", icon: "🚗", color: "#2196F3" },
  { id: "sante", name: "Santé", icon: "💊", color: "#F44336" },
  { id: "logement", name: "Logement", icon: "🏠", color: "#FF9800" },
  { id: "energie", name: "Électricité/Eau", icon: "⚡", color: "#FFC107" },
  { id: "autres", name: "Autres", icon: "📦", color: "#607D8B" },
];

// Utilisateur admin par défaut
const ADMIN_USER = {
  code: "1234",
  name: "Admin",
  role: "admin",
  isActive: true,
};

async function initializeFirestore() {
  console.log("🚀 Initialisation de Firestore...\n");

  try {
    // 1. Créer les catégories
    console.log("📂 Création des catégories...");

    for (const category of CATEGORIES) {
      await db.collection("categories").doc(category.id).set({
        name: category.name,
        icon: category.icon,
        color: category.color,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`   ✅ ${category.name}`);
    }

    // 2. Créer l'utilisateur admin
    console.log("\n👤 Création de l'utilisateur admin...");

    const adminRef = await db.collection("users").add({
      code: ADMIN_USER.code,
      name: ADMIN_USER.name,
      role: ADMIN_USER.role,
      isActive: ADMIN_USER.isActive,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`   ✅ Admin créé avec code: ${ADMIN_USER.code}`);
    console.log(`   📝 ID: ${adminRef.id}`);

    // 3. Créer les collections vides (juste pour la structure)
    console.log("\n🏠 Création des collections vides...");

    // Collection houses (on créera les maisons plus tard)
    console.log('   ✅ Collection "houses" prête');

    // Collection expenses (les dépenses)
    console.log('   ✅ Collection "expenses" prête');

    // Collection labels (pour la normalisation)
    console.log('   ✅ Collection "labels" prête');

    // Collection budgets (pour les alertes)
    console.log('   ✅ Collection "budgets" prête');

    console.log("\n✨ Initialisation terminée avec succès !");
    console.log("\n📌 Informations importantes :");
    console.log(`   Code admin : ${ADMIN_USER.code}`);
    console.log(`   ID admin   : ${adminRef.id}`);
    console.log(
      "\n🎯 Prochaine étape : Tester la connexion avec ce code dans l'app mobile"
    );
  } catch (error) {
    console.error("❌ Erreur lors de l'initialisation :", error);
    process.exit(1);
  }

  process.exit(0);
}

// Lancer l'initialisation
initializeFirestore();
